// 패널을 페이지에 붙이고 데이터를 불러와 화면을 갱신한다.
(function () {
  const HMA = globalThis.HMA;
  if (!HMA || document.getElementById('hma-root')) return;

  const STORE = 'hma.v1';
  const saved = (() => { try { return JSON.parse(localStorage.getItem(STORE) || '{}'); } catch (e) { return {}; } })();
  const canLive = location.hostname === 'mail.daum.net';

  const st = {
    open: !!HMA.startOpen, tab: 'today', canLive,
    mode: canLive && saved.mode !== 'sample' ? 'live' : 'sample',
    loading: true, progress: '', error: null, data: null,
    done: new Set(saved.done || []), adSel: new Set(), toast: null, lastMove: null,
    cfg: { enabled: false, key: '' }, aiNote: '',
  };
  const persist = () => { try { localStorage.setItem(STORE, JSON.stringify({ mode: st.mode, done: [...st.done] })); } catch (e) {} };

  const host = document.createElement('div');
  host.id = 'hma-root';
  const shadow = host.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.textContent = HMA.ui.CSS;
  const mount = document.createElement('div');
  shadow.append(style, mount);
  document.documentElement.append(host);

  function paint() {
    const sc = shadow.querySelector('[data-scroll]');
    const top = sc ? sc.scrollTop : 0;
    mount.innerHTML = HMA.ui.render(st);
    const sc2 = shadow.querySelector('[data-scroll]');
    if (sc2) sc2.scrollTop = top;
  }

  let toastTimer;
  function toast(text, undo) {
    st.toast = { text, undo: !!undo };
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { st.toast = null; paint(); }, undo ? 9000 : 3500);
    paint();
  }

  let mailsCache = [];
  let llmCache = null;
  const pickAds = () => new Set(st.data.ads.campaigns.filter((c) => !c.soft).map((c) => c.key));
  async function load() {
    st.loading = true; st.error = null; st.progress = '편지함을 살펴보는 중이에요'; paint();
    try {
      let mails;
      if (st.mode === 'sample') {
        mails = HMA.buildSample();
      } else {
        mails = await HMA.api.list();
        const ids = HMA.engine.needsBody(mails, new Date());
        const bodies = await HMA.api.bodies(ids, (a, b) => { st.progress = `메일 ${b}통 가운데 ${a}통을 읽었어요`; paint(); });
        for (const m of mails) if (bodies[m.id] != null) m.text = HMA.engine.htmlToText(bodies[m.id]);
      }
      mailsCache = mails;
      llmCache = null; st.aiNote = '';
      if (st.cfg.enabled && st.cfg.key) {
        const targets = mails.filter((m) => !HMA.engine.isAd(m) && m.text != null);
        st.progress = 'AI가 메일을 분류하는 중이에요'; paint();
        const out = await HMA.llm.classify(targets, { key: st.cfg.key, onProgress: (a, b) => { st.progress = `AI가 ${b}통 가운데 ${a}통을 분류했어요`; paint(); } });
        llmCache = out.result;
        if (out.failed) st.aiNote = `${out.failed}통은 AI 분류에 실패해 규칙으로 분류했어요. ${out.error ? out.error.message : ''}`;
        else st.aiNote = `AI가 ${Object.keys(out.result).length}통을 분류했어요. 새로 보낸 메일은 ${out.fresh}통이에요.`;
      }
      st.data = HMA.engine.analyze(mails, new Date(), llmCache);
      st.adSel = pickAds();
    } catch (e) {
      st.error = e && e.message ? e.message : String(e);
    }
    st.loading = false; paint();
  }

  function reanalyze() {
    st.data = HMA.engine.analyze(mailsCache, new Date(), llmCache);
    st.adSel = pickAds();
  }

  async function cleanAds() {
    const picked = st.data.ads.campaigns.filter((c) => st.adSel.has(c.key));
    const ids = picked.flatMap((c) => c.ids);
    if (!ids.length) return;
    const folders = Object.assign({}, ...picked.map((c) => c.folders));
    try {
      if (st.mode === 'live') await HMA.api.move(ids, 'TRASH');
      st.lastMove = { ids, folders, mails: mailsCache.filter((m) => ids.includes(m.id)) };
      mailsCache = mailsCache.filter((m) => !ids.includes(m.id));
      reanalyze();
      toast(`광고 ${ids.length}통을 휴지통으로 옮겼어요`, true);
    } catch (e) { toast('옮기지 못했어요. ' + (e.message || '')); }
  }

  async function undoMove() {
    const mv = st.lastMove;
    if (!mv) return;
    try {
      if (st.mode === 'live') {
        const byFolder = {};
        for (const id of mv.ids) (byFolder[mv.folders[id] || 'INBOX'] = byFolder[mv.folders[id] || 'INBOX'] || []).push(id);
        for (const f of Object.keys(byFolder)) await HMA.api.move(byFolder[f], f);
      }
      mailsCache = mailsCache.concat(mv.mails);
      st.lastMove = null;
      reanalyze();
      toast(`${mv.ids.length}통을 원래 자리로 되돌렸어요`);
    } catch (e) { toast('되돌리지 못했어요. 휴지통에서 직접 옮겨 주세요.'); }
  }

  function act(el, ev) {
    const a = el.dataset.act;
    if (a === 'toggle') { st.open = !st.open; paint(); }
    else if (a === 'tab') { st.tab = el.dataset.tab; paint(); const sc = shadow.querySelector('[data-scroll]'); if (sc) sc.scrollTop = 0; }
    else if (a === 'refresh') load();
    else if (a === 'mode') { if (el.dataset.mode === 'live' && !canLive) return; st.mode = el.dataset.mode; persist(); load(); }
    else if (a === 'done') { ev.stopPropagation(); st.done.add(el.dataset.id); persist(); toast('챙긴 것으로 표시했어요'); }
    else if (a === 'undone') { st.done.clear(); persist(); paint(); }
    else if (a === 'open') {
      if (st.mode === 'sample') toast('샘플 메일이라 열 수 없어요');
      else location.assign(`https://mail.daum.net/top/${encodeURIComponent(el.dataset.folder)}/${encodeURIComponent(el.dataset.id)}`);
    }
    else if (a === 'ad-toggle') { const k = el.dataset.key; st.adSel.has(k) ? st.adSel.delete(k) : st.adSel.add(k); paint(); }
    else if (a === 'ad-all') { const all = st.data.ads.campaigns; st.adSel = st.adSel.size === all.length ? new Set() : new Set(all.map((c) => c.key)); paint(); }
    else if (a === 'ad-clean') cleanAds();
    else if (a === 'undo') undoMove();
    else if (a === 'ai-toggle') { st.cfg.enabled = !st.cfg.enabled; paint(); }
    else if (a === 'ai-save') {
      st.cfg.key = (st.cfg.key || '').trim();
      if (st.cfg.enabled && !st.cfg.key) { toast('API 키를 입력해 주세요'); return; }
      HMA.llm.saveConfig(st.cfg).then(() => { st.tab = 'today'; load(); });
    }
  }

  shadow.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-act]');
    if (el && !el.disabled) act(el, ev);
  });
  shadow.addEventListener('input', (ev) => { if (ev.target.dataset && ev.target.dataset.field === 'key') st.cfg.key = ev.target.value; });
  shadow.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && st.open) { st.open = false; paint(); return; }
    if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches('[tabindex][data-act]')) { ev.preventDefault(); act(ev.target, ev); }
  });

  paint();
  HMA.llm.config().then((c) => { st.cfg = { enabled: !!c.enabled, key: c.key || '' }; }).catch(() => {}).then(load);
})();
