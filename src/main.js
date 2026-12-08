// 다음 메일 화면에 Agent 분류함과 둥둥이를 붙이고, 누르는 동작을 처리한다.
(function () {
  const HMA = globalThis.HMA;
  if (!HMA || document.getElementById('hma-root')) return;

  const hasExt = typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.id;
  // 확장 프로그램을 새로 고치거나 업데이트하면 이미 열려 있던 탭의 이 코드는 더 이상 확장 기능을 쓸 수 없다.
  const alive = () => { try { return !hasExt || !!chrome.runtime.id; } catch (e) { return false; } };
  HMA.asset = (p) => {
    if (!hasExt) return (HMA.assetBase || '../') + p;
    try { return chrome.runtime.getURL(p); } catch (e) { return ''; }
  };
  const isLive = location.hostname === 'mail.daum.net' || HMA.live === true; // HMA.live: 가짜 API로 실제 편지함처럼 시험할 때(test/live-sim.html)
  const STORE = 'hma.v2', CACHE = 'hma.mails', BODIES = 'hma.bodies.v1', KEEP = 'hma.keep.v1', SCAN = 'hma.scan.v1', GROUPS = 'hma.groups.v1', PENDING = 'hma.pendingReply';
  const read = (s, k) => { try { return JSON.parse(s.getItem(k) || 'null'); } catch (e) { return null; } };
  const saved = read(localStorage, STORE) || {};

  const st = {
    open: false, tab: 'today', mode: isLive ? 'live' : 'sample',
    loading: true, progress: '', error: null, data: null,
    done: new Set(saved.done || []), seen: new Set(saved.seen || []), adSel: new Set(), toast: null, lastMove: null,
    cfg: { enabled: true, key: '' }, aiOn: false, aiNote: '',
    prefs: { show: saved.show !== false, ch: saved.ch || 'nolgu', count: saved.count || 500, seenIntro: !!saved.seenIntro },
    dueFilter: 'all', subOpen: null, offer: null, groups: [], mail: null, pop: null, askText: '', chat: [], draft: null, demo: null, composeMock: null,
    rect: { left: 251, top: 71 },
  };
  const persist = () => { try { localStorage.setItem(STORE, JSON.stringify({ done: [...st.done].slice(-500), seen: [...st.seen].slice(-300), ...st.prefs })); } catch (e) {} };

  // ---------- 화면에 붙이기 ----------
  const host = document.createElement('div');
  host.id = 'hma-root';
  const shadow = host.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.textContent = HMA.ui.CSS;
  const root = document.createElement('div');
  root.className = 'root';
  const vMount = document.createElement('div'), fMount = document.createElement('div'), mMount = document.createElement('div');
  root.append(vMount, fMount, mMount);
  shadow.append(style, root);
  document.documentElement.append(host);

  const pageStyle = document.createElement('style');
  pageStyle.id = 'hma-page-css';
  pageStyle.textContent = HMA.ui.PAGE_CSS;
  document.head.append(pageStyle);

  function measure() {
    const header = document.querySelector('header.doc-header, .doc-header');
    const nav = document.querySelector('nav.doc-gnb, .doc-gnb');
    st.rect = { top: header ? Math.round(header.getBoundingClientRect().bottom) : 71, left: nav ? Math.round(nav.getBoundingClientRect().right) : 251 };
  }

  // 다음 메일 화면에 끼워 넣은 것(왼쪽 메뉴, 메일 도움 칸, 답장 후보)을 눌렀을 때. 링크는 그대로 열리게 둔다.
  function onPageClick(ev) {
    const b = ev.target.closest('[data-hma]');
    if (!b) return;
    ev.preventDefault(); ev.stopPropagation();
    act(b.dataset.hma, b.dataset, ev);
  }
  let menuHtml = '';
  function paintMenu() {
    const snb = document.querySelector('.snb_mail');
    if (!snb) return;
    let el = document.getElementById('hma-menu');
    if (!el) {
      el = document.createElement('div');
      el.id = 'hma-menu';
      el.addEventListener('click', onPageClick);
      const first = snb.querySelector('.menu_group');
      if (first) first.after(el); else snb.prepend(el);
      menuHtml = '';
    }
    const html = HMA.ui.menu(st);
    if (html !== menuHtml) { el.innerHTML = html; menuHtml = html; }
    document.body.classList.toggle('hma-open', st.open && st.tab !== 'settings' && st.tab !== 'compose');
  }
  function paintView() {
    const sc = shadow.querySelector('[data-scroll]');
    const top = sc ? sc.scrollTop : 0;
    measure();
    if (st.mail && helps.has(st.mail.id)) st.mail.assist = assistOf(helps.get(st.mail.id));
    vMount.innerHTML = HMA.ui.view(st);
    const sc2 = shadow.querySelector('[data-scroll]');
    if (sc2) sc2.scrollTop = top;
  }
  const paintFloat = () => { fMount.innerHTML = HMA.ui.float(st); };
  const paintModal = () => { mMount.innerHTML = HMA.ui.demo(st); };
  function paint() { paintMenu(); paintView(); paintFloat(); paintModal(); }

  let toastTimer;
  function toast(text, undo) {
    st.toast = { text, undo: !!undo };
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { st.toast = null; paintFloat(); }, undo ? 9000 : 4500);
    paintFloat();
  }

  // ---------- 메일 불러오기와 분석 ----------
  let mailsCache = [];
  let sentCache = []; // 보낸메일함. 회신 대기를 찾을 때 쓴다.
  let llmCache = null;
  let fxRates = null;
  const pickAds = () => new Set(st.data.ads.campaigns.filter((c) => !c.soft).map((c) => c.key));

  // 따로 묶은 알림. on: 묶은 함 [{key, name}], no: 묶지 않겠다고 한 곳, ai: Solar가 판단한 결과 {key: {ok, name}}
  let groups = { on: [], no: [], ai: {} };
  let gset = new Set();
  let noiseCache = []; // 살펴볼 메일에서 뺀 메일(저장소 알림, 묶은 알림)의 목록 정보. 묶은 함에 보여 준다.
  const saveGroups = () => { gset = new Set(groups.on.map((g) => g.key)); Promise.resolve(HMA.llm.store.set(GROUPS, groups)).catch(() => {}); };
  const slim = (m) => ({ id: m.id, folderId: m.folderId, subject: m.subject, recvTime: m.recvTime, from: m.from, labelIds: m.labelIds });
  const findMail = (id) => mailsCache.find((x) => x.id === id) || noiseCache.find((x) => x.id === id) || sentCache.find((x) => x.id === id);
  // GitHub·GitLab 저장소 알림과 따로 묶은 알림은 세지 않고 뺀다
  const notNoise = (m) => !HMA.engine.isNoise(m) && !gset.has(HMA.engine.groupKey(m));
  // 메일이 많이 오는 편지함은 살펴볼 범위(기본 500통)가 며칠 치밖에 안 된다. 그보다 오래된 두 달 치 메일은 목록(제목·보낸 곳)만 훑어
  // 결제·청구·구독 메일을 150통까지 더 가져온다. 훑은 때를 기억해 두고, 다음에는 그 뒤로 범위 밖으로 밀려난 기간만 훑는다.
  async function scanOlder(mails, offset, kept) {
    const last = mails[mails.length - 1];
    if (!last) return [];
    const P = HMA.engine.parseTime;
    const rec = (await HMA.llm.store.get(SCAN)) || {};
    const until = Math.max(Date.now() - 62 * 86400000, rec.to || 0);
    if (P(last.recvTime) <= until) return [];
    const have = new Set(mails.map((m) => m.id).concat(Object.keys(kept)));
    st.progress = '지난 두 달 치 메일에서 결제·청구 메일을 찾는 중이에요'; paintView();
    return HMA.api.scan(offset, {
      pick: (m) => !have.has(m.id) && P(m.recvTime) >= until && HMA.engine.moneyHint(m),
      stop: (m) => P(m.recvTime) < until,
    });
  }
  let lastFull = 0;
  // quick: 자동 새로고침. 지난번 목록 뒤로 새로 온 메일만 받는다. 지운 메일을 반영하도록 30분마다 한 번은 전부 다시 받는다.
  async function fetchMails(force, quick) {
    if (st.mode === 'sample') { const all = HMA.buildSample(); sentCache = all.filter((m) => m.folderId === 'SENT'); noiseCache = all.filter((m) => !notNoise(m)); return all.filter(notNoise); }
    const c = !force && read(sessionStorage, CACHE);
    if (c && c.count === st.prefs.count && Date.now() - c.t < 15 * 60000) { sentCache = c.sent || []; noiseCache = c.noise || []; return c.mails; }
    const prev = quick && Date.now() - lastFull < 30 * 60000 ? mailsCache.filter((m) => !m.kept && !m.scanned) : [];
    const got = await HMA.api.list(st.prefs.count, 'ALL', { keep: notNoise, stopAt: prev.length ? new Set(prev.map((m) => m.id)) : null });
    const seen = new Set(got.map((m) => m.id));
    let mails = got.concat(prev.filter((m) => !seen.has(m.id))).slice(0, st.prefs.count);
    if (!prev.length) lastFull = Date.now();
    const nseen = new Set(got.skipped.map((m) => m.id));
    noiseCache = got.skipped.map(slim).concat(prev.length ? noiseCache.filter((m) => !nseen.has(m.id)) : []).slice(0, 1500);
    try { sentCache = await HMA.api.list(100, 'SENT'); } catch (e) { sentCache = []; }
    const kept = (await HMA.llm.store.get(KEEP)) || {};
    if (!prev.length && st.mode === 'live') {
      try {
        const extra = await scanOlder(mails, got.offset, kept);
        mails = mails.concat(extra.map((m) => ({ ...m, scanned: true })));
        if (got.length) await HMA.llm.store.set(SCAN, { to: HMA.engine.parseTime(got[0].recvTime).getTime() });
      } catch (e) { console.warn('[HMA] 지난 메일 훑기 실패: ' + (e && e.message)); }
    }
    // 읽어 둔 본문은 브라우저에 남겨 두고, 새로 온 메일만 읽는다.
    const ids = HMA.engine.needsBody(mails, new Date());
    const saved = (await HMA.llm.store.get(BODIES)) || {};
    const todo = ids.filter((id) => !saved[id]);
    const bodies = todo.length ? await HMA.api.bodies(todo, (a, b) => { st.progress = `메일 ${b}통 가운데 ${a}통을 읽었어요`; paintView(); }) : {};
    const texts = {};
    for (const id of ids) {
      // 예전에 저장한 본문에도 보이지 않는 채움 문자가 들어 있을 수 있어 한 번 더 지운다.
      const t = saved[id] ? HMA.engine.tidyText(saved[id]) : (bodies[id] ? HMA.engine.htmlToText(bodies[id]).slice(0, 2000) : '');
      if (t) texts[id] = t;
    }
    const want = new Set(ids);
    for (const m of mails) if (want.has(m.id)) m.text = texts[m.id] || '';
    mails = mails.filter((m) => !m.scanned || want.has(m.id)); // 본문을 읽지 못한 지난 메일은 쓰지 않는다
    if (todo.length || Object.keys(saved).length !== Object.keys(texts).length) await HMA.llm.store.set(BODIES, texts);
    // 살펴볼 범위 밖으로 밀려난 중요한 메일(마감·결제·구독·답장)은 기억해 둔 것을 함께 쓴다.
    const have = new Set(mails.map((m) => m.id));
    for (const k of Object.values(kept)) if (!have.has(k.id)) mails.push({ ...k, kept: true });
    mails.sort((a, b) => (a.recvTime < b.recvTime ? 1 : -1));
    try { sessionStorage.setItem(CACHE, JSON.stringify({ t: Date.now(), count: st.prefs.count, mails, sent: sentCache, noise: noiseCache })); } catch (e) {}
    return mails;
  }
  // 분석에 쓰인 메일을 최근 것부터 300통까지 기억해 둔다(본문 앞 2,000자 포함). 분석할 때마다 다시 고르므로 기한이 지나거나 오래된 메일은 저절로 빠진다.
  function saveKept(mails, ids) {
    const kept = {};
    let n = 0;
    for (const m of mails) if (ids.has(m.id) && n++ < 300) kept[m.id] = { id: m.id, folderId: m.folderId, subject: m.subject, recvTime: m.recvTime, from: m.from, to: m.to, text: m.text };
    Promise.resolve(HMA.llm.store.set(KEEP, kept)).catch(() => {});
  }

  // quiet: 자동 새로고침. 쓰고 있던 입력창과 말풍선은 건드리지 않고 목록만 다시 그린다.
  async function load(force, quiet) {
    st.loading = true; st.error = null; st.progress = '편지함을 살펴보는 중이에요'; quiet ? paintView() : paint();
    try {
      const mails = await fetchMails(force, quiet);
      mailsCache = mails;
      setGroups();
      llmCache = null; st.aiNote = '';
      st.aiOn = !!(st.cfg.enabled && st.cfg.key);
      if (st.aiOn) {
        const targets = mails.filter((m) => !HMA.engine.isAd(m)); // 본문을 읽지 않은 예전 메일은 저장해 둔 분류만 쓴다
        st.progress = 'AI가 메일을 분류하는 중이에요'; paintView();
        const out = await HMA.llm.classify(targets, { key: st.cfg.key, onProgress: (a, b) => { st.progress = `AI가 ${b}통 가운데 ${a}통을 분류했어요`; paintView(); } });
        llmCache = out.result;
        if (out.failed) st.aiNote = `${out.failed}통은 AI 분류에 실패해 규칙으로 분류했어요. ${out.error ? out.error.message : ''}`;
      } else if (st.mode === 'sample' && HMA.sampleLlm) {
        llmCache = HMA.sampleLlm(mails);
      }
      fxRates = await HMA.llm.rates();
      st.data = HMA.engine.analyze(mails, new Date(), llmCache, fxRates, sentCache);
      if (st.mode === 'live') saveKept(mails, st.data.keepIds);
      checkOtp();
      st.adSel = pickAds();
      st.loadedAt = Date.now();
    } catch (e) {
      st.error = !alive() || /context invalidated/i.test(String(e && e.message)) ? 'Agent 분류함이 업데이트됐어요. 이 페이지를 새로 고쳐 주세요.' : (e && e.message ? e.message : String(e));
    }
    st.loading = false;
    if (quiet) { paintMenu(); paintView(); } else paint();
    if (st.data) suggest();
  }

  // ---------- 자주 오는 알림 묶기 ----------
  function setGroups() {
    const K = HMA.engine.groupKey;
    st.groups = groups.on.map((g) => ({ ...g, mails: noiseCache.filter((m) => K(m) === g.key) }));
  }
  // 같은 곳에서 자주 오는 메일 묶음을 찾아, Solar가 묶을 만하다고 본 것 하나를 둥둥이가 묻는다.
  // AI가 꺼져 있으면 자동 발신 메일이 대부분인 묶음만 묻는다. 묶지 않겠다고 한 곳은 다시 묻지 않는다.
  let asking = false;
  const later = new Set(); // ✕로 닫은 제안. 이 탭에서는 다시 묻지 않는다.
  async function suggest() {
    if (asking) return;
    const skip = new Set([...gset, ...groups.no, ...later, ...Object.keys(groups.ai).filter((k) => !groups.ai[k].ok)]);
    const cands = HMA.engine.groupCandidates(mailsCache.concat(noiseCache), new Date(), skip).slice(0, 3);
    let pick = null;
    if (st.aiOn) {
      const need = cands.filter((c) => !groups.ai[c.key]);
      if (need.length) {
        asking = true;
        try { Object.assign(groups.ai, await HMA.llm.group(need, { key: st.cfg.key })); saveGroups(); }
        catch (e) { console.warn('[HMA] 묶음 판단 실패: ' + (e && e.message)); }
        asking = false;
      }
      const c = cands.find((x) => groups.ai[x.key] && groups.ai[x.key].ok);
      if (c) pick = { ...c, name: groups.ai[c.key].name };
    } else pick = cands.find((c) => c.auto >= 0.8) || null;
    const was = st.offer && st.offer.key;
    st.offer = pick ? { key: pick.key, name: pick.name, count: pick.count, days: pick.days, unread: pick.unread, sample: pick.subjects[0] || '' } : null;
    if (was !== (st.offer && st.offer.key)) paintFloat();
  }
  function groupYes() {
    const o = st.offer;
    if (!o) return;
    groups.on.push({ key: o.key, name: o.name });
    groups.no = groups.no.filter((k) => k !== o.key);
    saveGroups();
    // 이미 받은 메일 가운데 이 묶음에 든 것은 분석에서 빼고 묶은 함으로 옮겨 보여 준다. 다음에 불러올 때 빈자리만큼 더 받는다.
    const K = HMA.engine.groupKey;
    noiseCache = mailsCache.filter((m) => K(m) === o.key).concat(noiseCache).sort((a, b) => (a.recvTime < b.recvTime ? 1 : -1));
    mailsCache = mailsCache.filter((m) => K(m) !== o.key);
    sessionStorage.removeItem(CACHE);
    st.offer = null;
    reanalyze(); setGroups(); openTab('g:' + o.key);
    toast(`'${o.name}' 함을 만들었어요. 메일은 옮기지 않았어요.`);
  }
  function groupOff(key) {
    const g = groups.on.find((x) => x.key === key);
    if (!g) return;
    groups.on = groups.on.filter((x) => x !== g);
    if (!groups.no.includes(key)) groups.no.push(key);
    saveGroups(); setGroups();
    sessionStorage.removeItem(CACHE);
    st.tab = 'today';
    load(true);
    toast(`'${g.name}' 묶음을 풀었어요. 다시 묻지 않을게요.`);
  }
  // 방금 온 인증번호 메일이 있으면 둥둥이 옆에 코드를 띄운다. 한 번 닫은 코드는 다시 띄우지 않는다.
  const otpSeen = new Set();
  function checkOtp() {
    const o = HMA.engine.otp(mailsCache, new Date());
    st.otp = o && !otpSeen.has(o.id) ? o : null;
    paintFloat();
  }
  // 20초마다 새 메일이 왔는지 보고, 왔거나 5분이 지났으면 조용히 새로 고친다. 메일을 읽거나 무언가 쓰는 중에는 하지 않는다.
  const autoRefresh = async () => {
    if (!alive() || st.loading || st.error || !st.data || document.hidden) return;
    if (st.mail || st.pop || st.tab === 'settings' || st.tab === 'compose') return;
    let fresh = false;
    if (st.mode === 'live') {
      try { const id = await HMA.api.newest(notNoise); fresh = !!id && !!mailsCache[0] && id !== mailsCache[0].id; } catch (e) { return; }
    }
    if (fresh || Date.now() - (st.loadedAt || 0) > 5 * 60000) load(true, true);
    else if (++idleTicks % 3 === 0) paintView(); // '몇 분 전' 표시는 1분에 한 번만 고친다
    if (st.otp && Date.now() - st.otp.time > 10 * 60000) { st.otp = null; paintFloat(); }
  };
  let idleTicks = 0;
  setInterval(autoRefresh, 20000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) autoRefresh(); }); // 탭으로 돌아오면 바로 확인
  function reanalyze() {
    st.data = HMA.engine.analyze(mailsCache, new Date(), llmCache, fxRates, sentCache);
    st.adSel = pickAds();
  }

  // ---------- 화면 열고 닫기 ----------
  function openTab(tab) {
    st.open = true; st.tab = tab; st.mail = null; st.groupTopic = '';
    paint();
    const sc = shadow.querySelector('[data-scroll]');
    if (sc) sc.scrollTop = 0;
  }
  function closeView() {
    if (!st.open) return;
    if (st.tab === 'compose' && st.draft && st.draft.placed) st.draft = null; // 샘플 메일쓰기 화면을 닫으면 쓰던 초안도 접는다
    st.open = false; st.mail = null; paintMenu(); paintView();
  }

  // ---------- 연 메일 돕기: 요약, 다음 행동, 답장 후보 ----------
  // Agent 화면에서 연 메일과 다음 메일 읽기 화면에서 연 메일을 같은 방식으로 돕는다.
  const escText = (t) => String(t || '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const helps = new Map(); // 메일 id → { mail, text, html, summary, replies, pick }. 이 탭에서 연 메일만 기억한다.
  let folderNames = {};    // 사용자가 만든 메일함 id → 이름
  function helpOf(id, folder) {
    let h = helps.get(id);
    if (h) return h;
    h = { id, mail: null, text: null, html: null, summary: null, replies: null, pick: -1 };
    helps.set(id, h);
    if (helps.size > 40) helps.delete(helps.keys().next().value);
    const m = findMail(id);
    const ready = (mail, text, html) => { h.mail = mail; h.text = text || ''; h.html = html; afterHelp(h); };
    if (st.mode === 'sample') { if (m) ready(m, m.text, null); else h.error = true; }
    // 본문 조회는 읽음 표시를 바꾸지 않는다.
    else HMA.api.mail(id).then((f) => ready({ ...(m || {}), id, folderId: f.folderId || (m && m.folderId) || folder, labelIds: f.labelIds, subject: f.subject, recvTime: f.recvTime, from: f.from, to: f.to }, HMA.engine.htmlToText(f.html), f.html),
      () => { h.error = true; afterHelp(h); });
    return h;
  }
  // 열려 있는 Agent 메일 보기에 본문을 채운다.
  function syncMail(h) {
    const x = st.mail;
    if (!x || x.id !== h.id) return false;
    if (h.error) x.error = '메일을 불러오지 못했어요. "다음 메일에서 열기"로 열어 보세요.';
    else if (h.text != null && x.html == null) x.html = st.mode === 'sample' ? `<div style="white-space:pre-wrap">${escText(h.text)}</div>` : (h.html || '<p>본문이 비어 있어요.</p>');
    return true;
  }
  function afterHelp(h) { if (syncMail(h)) paintView(); summarize(h); paintNative(); }
  // 요약이나 다음 행동이 바뀌었을 때. 본문 틀은 다시 그리지 않고 도움 칸만 바꾼다.
  function paintHelp(h) {
    if (st.mail && st.mail.id === h.id) { const el = shadow.getElementById('mail-assist'); if (el) el.innerHTML = HMA.ui.assist(assistOf(h)); }
    paintNative();
  }
  // 긴 메일이나 3통 넘게 이어진 대화만 요약한다. 짧은 메일은 그냥 읽는 편이 빠르다.
  function summarize(h) {
    if (h.summary != null || !st.aiOn || h.text == null || !h.mail || HMA.engine.isAd(h.mail) || !HMA.engine.longRead(h.text)) return; // "(광고)" 메일은 AI로 보내지 않는다
    h.summary = 'loading'; paintHelp(h);
    HMA.llm.summary({ ...h.mail, text: h.text }, { key: st.cfg.key }).then((lines) => { h.summary = lines; }, () => { h.summary = false; }).then(() => paintHelp(h));
  }
  // 메일 내용에 맞는 다음 행동 한 줄. 편지함 분석 결과에서 고르고, AI를 따로 부르지 않는다.
  function tipFor(h) {
    const d = st.data, id = h.id, m = h.mail;
    if (!d || !m) return null;
    const won = HMA.ui.won, day = HMA.ui.day;
    const done = { label: '챙겼어요', act: 'done', data: { id } };
    if (!st.done.has(id)) {
      const dl = d.deadlines.find((x) => x.id === id);
      if (dl) {
        const svc = d.services.find((s) => s.name === (dl.svc || dl.sender));
        const left = dl.secure ? '보안메일이라 열어서 확인해야 해요' : dl.dday == null ? '' : dl.dday < 0 ? '날짜가 지났어요' : dl.dday === 0 ? '오늘까지예요' : `${dl.dday}일 남았어요`;
        return { tag: dl.label || '기한', text: [dl.date ? day(dl.date) : '', left, dl.amount ? (dl.fx ? '약 ' : '') + won(dl.amount) : ''].filter(Boolean).join(' · ') || '기한이 있는 메일이에요',
          acts: [dl.date && { label: '일정 추가', act: 'ics', data: { id } }, svc && svc.manage && ['renew', 'price', 'trial'].includes(dl.type) && { label: '해지·관리', href: svc.manage }, done].filter(Boolean) };
      }
      if (d.replies.some((x) => x.id === id)) return { tag: '답장', text: '답장이 필요해 보여요.', acts: [done] };
      if ((d.todos || []).some((x) => x.id === id)) return { tag: '요청', text: '처리할 요청이 들어 있어요.', acts: [done] };
      const w = (d.waiting || []).find((x) => x.id === id);
      if (w) return { tag: '회신 대기', text: `보낸 지 ${w.days}일째 답이 없어요.`, acts: [{ label: '확인 메일 쓰기', act: 'nudge', data: { id } }, done] };
      if ((d.deliveries || []).some((x) => x.id === id)) return { tag: '택배', text: '오는 중인 택배예요.', acts: [done] };
    }
    if (m.folderId !== 'SENT' && (HMA.engine.isAd(m) || d.ads.campaigns.some((c) => c.ids.includes(id)))) {
      return { tag: '광고', text: '광고 메일로 보여요.', acts: [{ label: '수신거부', act: 'tip-unsub', data: { id } }, m.folderId === 'INBOX' && { label: '프로모션함으로 옮기기', act: 'tip-move', data: { id, to: 'PROMOTION', name: '프로모션함' } }, m.folderId !== 'SPAM' && { label: '스팸메일함으로 옮기기', act: 'tip-move', data: { id, to: 'SPAM', name: '스팸메일함' } }].filter(Boolean) };
    }
    const gk = HMA.engine.groupKey(m);
    const g = groups.on.find((x) => x.key === gk);
    if (g) return { tag: '묶음', text: `'${g.name}' 함에 묶어 둔 알림이에요.`, acts: [{ label: '묶음 보기', act: 'tab', data: { tab: 'g:' + g.key } }] };
    if (st.offer && st.offer.key === gk) return { tag: '알림', text: `같은 곳에서 최근 ${st.offer.days}일 동안 ${st.offer.count}통이 왔어요.`, acts: [{ label: `'${st.offer.name}' 함으로 묶기`, act: 'group-yes' }] };
    // 같은 사람이 보낸 메일을 이미 한 메일함에 모아 두고 있으면 그 메일함을 권한다.
    const addr = String(m.from.addr || '').toLowerCase();
    if (addr && m.folderId === 'INBOX') {
      const n = {};
      for (const x of mailsCache.concat(noiseCache)) if (x.id !== id && folderNames[x.folderId] && String(x.from.addr || '').toLowerCase() === addr) n[x.folderId] = (n[x.folderId] || 0) + 1;
      const top = Object.keys(n).sort((a, b) => n[b] - n[a])[0];
      if (top && n[top] >= 2) return { tag: '정리', text: `이 보낸 곳의 메일 ${n[top]}통이 '${folderNames[top]}'에 있어요.`, acts: [{ label: `'${folderNames[top]}'(으)로 옮기기`, act: 'tip-move', data: { id, to: top, name: folderNames[top] } }] };
    }
    return null;
  }
  // 다음 행동은 분석 결과나 챙김 표시가 바뀔 때만 다시 고른다.
  function assistOf(h) {
    const key = [st.loadedAt, st.done.size, st.offer && st.offer.key, groups.on.length, h.mail && h.mail.folderId, Object.keys(folderNames).length].join('|');
    if (h.tipKey !== key) { h.tipKey = key; h.tip = tipFor(h); }
    return { summary: h.summary || null, tip: h.tip };
  }

  // 메일을 Agent 화면 안에서 바로 보여 준다.
  function openMail(id, folder) {
    const m = findMail(id);
    if (!m) return st.mode === 'sample' ? toast('샘플 메일이라 열 수 없어요') : openOrig(id, folder);
    st.seen.add(id); persist(); // 한 번 연 메일은 챙길 것 목록에서 굵게 보여 주지 않는다
    const sc = shadow.querySelector('[data-scroll]');
    if (sc) st.listScroll = sc.scrollTop;
    if (!st.open) { st.open = true; paintMenu(); }
    const h = helpOf(id, folder || m.folderId);
    st.mail = { id, folder: folder || m.folderId, subject: m.subject, name: m.from.name, addr: m.from.addr, time: HMA.engine.parseTime(m.recvTime), html: null };
    syncMail(h);
    paintView();
    summarize(h);
  }
  function openOrig(id, folder) {
    if (st.mode === 'sample') { toast('샘플 화면이라 다음 메일로 이동하지 않아요'); return; }
    location.assign(`https://mail.daum.net/top/${encodeURIComponent(folder || 'INBOX')}/${encodeURIComponent(id)}`);
  }
  // 답장할 메일로 옮겨 온 뒤 하던 답장을 이어서 넣는다.
  function resumeReply() {
    const p = read(sessionStorage, PENDING);
    sessionStorage.removeItem(PENDING);
    if (!p || !p.draft || Date.now() - p.at > 60000 || !location.pathname.includes('/' + encodeURIComponent(p.draft.srcId))) return;
    st.draft = p.draft;
    putDraft();
  }

  // ---------- 다음 메일 읽기 화면과 답장 칸에 붙이기 ----------
  // 주소가 /top/메일함/메일id 꼴이면 메일 한 통을 보고 있는 것이다. 답장 창을 열어도 주소에 메일 id가 남는다.
  const pageMail = () => {
    const m = /^\/top\/([^/]+)\/([^/]+)/.exec(location.pathname);
    return m ? { folder: decodeURIComponent(m[1]), id: decodeURIComponent(m[2]) } : null;
  };
  const dropEl = (id) => { const e = document.getElementById(id); if (e) e.remove(); };
  // 다음 메일이 화면을 다시 그리면 끼워 넣은 칸이 사라질 수 있어서, 주기적으로 제자리에 있는지 보고 내용이 바뀐 때만 고친다.
  function mount(id, html, place) {
    if (!html) return dropEl(id);
    let el = document.getElementById(id);
    if (!el || !place(el, true)) {
      if (el) el.remove();
      el = document.createElement('div');
      el.id = id;
      el.addEventListener('click', onPageClick);
      place(el, false);
      el._html = '';
    }
    if (el._html !== html) { el.innerHTML = html; el._html = html; }
  }
  const noReply = (addr) => /no-?reply|donotreply|do-not-reply/i.test(addr || '');
  // 다음 메일 목록의 미리보기: 줄에 마우스를 올려 두면 다음 메일이 본문 앞부분을 띄운다. 긴 메일이면 그 위에 요약을 붙인다.
  let hoverMail = null, previewMail = null, previewText = null, previewBox = null;
  const previewWatch = new MutationObserver(() => paintPreview());
  function trackHover(ev) {
    const li = ev.target && ev.target.closest && ev.target.closest('li.mail_item');
    const a = li && li.querySelector('a.link_subject');
    const m = a && /\/top\/([^/]+)\/([^/?#]+)/.exec(a.getAttribute('href') || '');
    if (m) hoverMail = { folder: decodeURIComponent(m[1]), id: decodeURIComponent(m[2]) };
  }
  function paintPreview() {
    // 미리보기 칸은 목록 화면에 늘 있고, 미리보기가 뜰 때 안이 채워진다. 채워지는 때를 지켜본다.
    const box = document.getElementById('mail-list-summary');
    if (box !== previewBox) { previewWatch.disconnect(); previewBox = box; if (box) previewWatch.observe(box, { childList: true, subtree: true, characterData: true }); }
    const p = box && box.querySelector('.info_preview .txt_preview');
    if (!p) { previewText = previewMail = null; return; }
    // 미리보기가 새로 떴거나 내용이 바뀐 때, 그때 마우스가 올라가 있던 줄의 메일이다.
    if (p.textContent !== previewText) { previewText = p.textContent; previewMail = hoverMail; }
    const h = previewMail && helpOf(previewMail.id, previewMail.folder);
    if (h) summarize(h);
    mount('hma-preview', h && h.summary ? HMA.ui.assist({ summary: h.summary, tip: null }, 'data-hma') : '', (el, check) => (check ? el.nextElementSibling === p : p.before(el)));
  }
  function paintNative() {
    if (st.mode !== 'live') return;
    paintPreview();
    const pm = pageMail();
    if (!pm) { dropEl('hma-assist'); dropEl('hma-replies'); return; }
    const h = helpOf(pm.id, pm.folder);
    summarize(h);
    // 1) 메일 본문 위: 요약과 다음 행동
    const body = document.querySelector('#mailViewer .viewer_body');
    mount('hma-assist', body ? HMA.ui.assist(assistOf(h), 'data-hma') : '', (el, check) => (check ? el.nextElementSibling === body : body.before(el)));
    // 2) 답장 칸 위: 답장 후보. 빠른 답장 칸이나, [답장]으로 연 답장 창에 붙인다.
    const quick = document.querySelector('.reply_fast .box_write');
    const top = quick && quick.querySelector('#fastWrite') ? quick.querySelector('.write_top') : null;
    const subj = document.querySelector('#mailSubject');
    const editor = !quick && /[?&]composer/.test(location.search) && subj && /^\s*re\s*:/i.test(subj.value || '') ? document.querySelector('.wrap_composer .wrap_editor') : null;
    let bar = '';
    if ((top || editor) && h.mail) {
      // 답장 칸을 연 때에만 답장 후보를 쓴다. 회신을 받지 않는 주소에는 쓰지 않는다.
      if (h.replies == null && st.aiOn && !noReply(h.mail.from.addr) && !HMA.engine.isAd(h.mail)) {
        h.replies = 'loading';
        HMA.llm.reply({ ...h.mail, text: h.text }, { key: st.cfg.key }).then((o) => { h.replies = o; }, () => { h.replies = false; }).then(paintNative);
      }
      bar = HMA.ui.replyBar(h.replies === 'loading' ? 'loading' : h.replies ? { options: h.replies, pick: h.pick } : null, 'data-hma');
    }
    mount('hma-replies', bar, (el, check) => (check ? (top ? el.previousElementSibling === top : el.nextElementSibling === editor) : (top ? top.after(el) : editor.before(el))));
  }
  // 답장 후보를 눌렀을 때: 열려 있는 답장 칸에 그 답을 넣는다.
  function pickReply(i) {
    const pm = pageMail(), h = pm && helps.get(pm.id);
    if (!h || !Array.isArray(h.replies) || !h.replies[i]) return;
    const prev = h.pick >= 0 ? h.replies[h.pick].body : null;
    if (!HMA.compose.fill(h.replies[i].body, prev)) return toast('답장 칸을 찾지 못했어요');
    h.pick = i;
    paintNative();
  }
  // 보고 있는 메일 한 통을 다른 메일함으로 옮긴다. 알림 줄에서 바로 되돌릴 수 있다.
  // 메일을 한 메일함으로 옮긴다. 스팸메일함·휴지통으로 간 메일은 살펴볼 목록에서 빼고, 다른 메일함으로 간 메일은 자리만 바꿔 적는다.
  async function moveMails(ids, to, name) {
    const gone = to === 'SPAM' || to === 'TRASH', folders = {};
    for (const id of ids) { const h = helps.get(id), m = findMail(id); folders[id] = (h && h.mail && h.mail.folderId) || (m && m.folderId) || 'INBOX'; }
    try {
      if (st.mode === 'live') await HMA.api.move(ids, to);
      st.lastDone = null;
      st.lastMove = { ids, folders, mails: gone ? mailsCache.filter((x) => ids.includes(x.id)) : [] };
      if (gone) mailsCache = mailsCache.filter((x) => !ids.includes(x.id));
      else for (const x of mailsCache) if (ids.includes(x.id)) x.folderId = to;
      for (const id of ids) { const h = helps.get(id); if (h && h.mail) h.mail.folderId = to; }
      sessionStorage.removeItem(CACHE);
      if (st.data) reanalyze();
      if (st.mail && ids.includes(st.mail.id)) st.mail = null;
      paintMenu(); paintView();
      // 다음 메일 읽기 화면에서 옮겼으면 목록으로 돌아간다.
      const pm = pageMail();
      const back = pm && ids.includes(pm.id) && [...document.querySelectorAll('#mailViewer .viewer_header a, #mailViewer .viewer_header button')].find((e) => (e.textContent || '').trim() === '목록');
      if (back) back.click();
      toast(ids.length > 1 ? `${ids.length}통을 '${name}'(으)로 옮겼어요` : `'${name}'(으)로 옮겼어요`, true);
    } catch (e) { toast('옮기지 못했어요. ' + ((e && e.message) || '')); }
  }
  const moveOne = (id, to, name) => moveMails([id], to, name);

  // ---------- 광고 치우기 ----------
  async function cleanAds() {
    const picked = st.data.ads.campaigns.filter((c) => st.adSel.has(c.key));
    const ids = picked.flatMap((c) => c.ids);
    if (!ids.length) return;
    const folders = Object.assign({}, ...picked.map((c) => c.folders));
    try {
      if (st.mode === 'live') await HMA.api.move(ids, 'TRASH');
      st.lastDone = null;
      st.lastMove = { ids, folders, mails: mailsCache.filter((m) => ids.includes(m.id)) };
      mailsCache = mailsCache.filter((m) => !ids.includes(m.id));
      sessionStorage.removeItem(CACHE);
      reanalyze(); paintMenu(); paintView();
      toast(`${ids.length}통을 휴지통으로 옮겼어요`, true);
    } catch (e) { toast('옮기지 못했어요. ' + (e.message || '')); }
  }
  async function undoMove() {
    const mv = st.lastMove;
    if (!mv) return;
    try {
      if (st.mode === 'live') {
        const byFolder = {};
        for (const id of mv.ids) { const f = mv.folders[id] || 'INBOX'; (byFolder[f] = byFolder[f] || []).push(id); }
        for (const f of Object.keys(byFolder)) await HMA.api.move(byFolder[f], f);
      }
      mailsCache = mailsCache.concat(mv.mails);
      for (const x of mailsCache) if (mv.folders[x.id]) x.folderId = mv.folders[x.id]; // 자리만 바꿔 적었던 메일
      for (const id of mv.ids) { const h = helps.get(id); if (h && h.mail) h.mail.folderId = mv.folders[id] || 'INBOX'; }
      st.lastMove = null;
      sessionStorage.removeItem(CACHE);
      reanalyze(); paintMenu(); paintView();
      toast(`${mv.ids.length}통을 원래 자리로 되돌렸어요`);
    } catch (e) { toast('되돌리지 못했어요. 휴지통에서 직접 옮겨 주세요.'); }
  }

  // ---------- 초안 쓰기 ----------
  async function textOf(mail) {
    if (mail.text == null && st.mode === 'live') mail.text = HMA.engine.htmlToText(await HMA.api.body(mail.id));
    return mail.text || '';
  }
  // extra.reply: 다음 메일의 [답장]으로 창을 연다. extra.quote: 새 메일로 쓸 때 붙일 원문 인용
  function showDraft(mail, title, subject, options, note, extra = {}) {
    const to = mail.from.addr || '';
    st.draft = {
      title, to, toName: mail.from.name || '', subject, options, pick: 0, srcId: mail.id, srcFolder: mail.folderId, quote: extra.quote || null, reply: !!extra.reply,
      note: note + (noReply(to) ? ' 받는 주소가 회신을 받지 않는 주소일 수 있어요.' : ''),
    };
    return putDraft(); // 따로 확인하는 단계 없이 메일쓰기 창에 바로 넣는다.
  }
  const needAi = (what) => {
    const error = st.cfg.key
      ? `${what} AI 분류를 켜야 해요. API 키는 들어 있으니, 설정에서 "AI 분류"를 체크하고 [저장]을 눌러 주세요.`
      : `${what} Upstage API 키가 필요해요. 설정에서 키를 넣고 [저장]을 눌러 주세요.`;
    st.draft = { title: 'Agent에게 시키기', error, needAi: true }; paintFloat();
  };

  // 답장 아래에 붙일 원문 인용. 원문이 영어면 머리말도 영어로 쓴다.
  function quoteOf(mail, text) {
    const t = HMA.engine.parseTime(mail.recvTime), who = `${mail.from.name || ''} <${mail.from.addr || ''}>`.trim();
    if (!t || !String(text || '').trim()) return null;
    const p2 = (n) => String(n).padStart(2, '0'), h = t.getHours() % 12 || 12, am = t.getHours() < 12;
    const head = HMA.engine.isEnglish({ subject: mail.subject, text })
      ? `On ${t.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })} at ${h}:${p2(t.getMinutes())} ${am ? 'AM' : 'PM'}, ${who} wrote:`
      : `${t.getFullYear()}년 ${t.getMonth() + 1}월 ${t.getDate()}일 (${'일월화수목금토'[t.getDay()]}) ${am ? '오전' : '오후'} ${h}:${p2(t.getMinutes())}, ${who}님이 작성:`;
    return { head, text: String(text).trim().slice(0, 20000) };
  }
  async function draftReply(id) {
    const mail = findMail(id);
    if (!mail) return;
    st.pop = 'ask'; st.draft = { title: '답장 초안', loading: '답장을 쓰는 중이에요' }; paintFloat();
    const note = '답장을 미리 써 뒀어요. 어떻게 답할지 고르고, 고쳐 쓴 다음 메일쓰기 창에 넣으세요.';
    try {
      let options;
      const text = await textOf(mail);
      const had = helps.get(id);
      if (had && Array.isArray(had.replies)) options = had.replies; // 답장 칸에서 이미 쓴 후보가 있으면 그대로 쓴다
      else if (st.aiOn) options = await HMA.llm.reply({ ...mail, text }, { key: st.cfg.key });
      else if (st.mode === 'sample' && HMA.sampleDrafts) options = HMA.sampleDrafts.reply(mail);
      else return needAi('답장 초안을 쓰려면');
      const subj = mail.subject || '';
      showDraft(mail, '답장 초안', /^\s*(re|답장)\s*:/i.test(subj) ? subj : 'RE: ' + subj, options, note, { quote: quoteOf(mail, text), reply: true });
    } catch (e) { st.draft = { title: '답장 초안', error: '답장을 쓰지 못했어요. ' + (e.message || '') }; paintFloat(); }
  }

  // 답이 없는 보낸 메일에 이어 보낼 확인 메일을 써서 메일쓰기 창에 넣는다.
  async function draftNudge(id) {
    const w = st.data && st.data.waiting.find((x) => x.id === id);
    const src = sentCache.find((m) => m.id === id);
    if (!w || !src) return;
    const title = '확인 메일';
    st.pop = 'ask'; st.draft = { title, loading: '확인 메일을 쓰는 중이에요' }; paintFloat();
    const when = `${w.sent.getMonth() + 1}월 ${w.sent.getDate()}일`;
    let body = `안녕하세요.\n\n${when}에 보내 드린 메일("${w.subject || ''}") 관련해 확인차 다시 연락드립니다. 편하실 때 회신 부탁드립니다.\n\n감사합니다.`;
    let quote = null;
    try {
      const text = await textOf(src);
      if (src.from) quote = quoteOf(src, text); // 내가 보낸 원문을 아래에 붙인다
      if (st.aiOn) body = await HMA.llm.nudge({ ...src, to: w.to, text }, w.days, { key: st.cfg.key });
    } catch (e) { /* AI가 실패하면 기본 문구를 쓴다 */ }
    showDraft({ id, folderId: 'SENT', from: { name: w.to.name, addr: w.to.addr } }, title, /^re\s*:/i.test(w.subject || '') ? w.subject : 'RE: ' + (w.subject || ''), [{ label: '확인', body }], '', { quote });
  }

  // 마감·예약 날짜를 캘린더 파일(.ics)로 내려받는다. 어느 캘린더 앱에서나 열 수 있다.
  function exportIcs(id) {
    const x = st.data && st.data.deadlines.find((d) => d.id === id);
    if (!x || !x.date) return toast('날짜를 찾지 못해 일정으로 만들 수 없어요');
    const p2 = (n) => String(n).padStart(2, '0');
    const ymd = (d) => `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}`;
    const next = new Date(x.date.getFullYear(), x.date.getMonth(), x.date.getDate() + 1);
    const esc = (s) => String(s || '').replace(/[\\;,]/g, (c) => '\\' + c).replace(/\r?\n/g, '\\n');
    const title = `[${x.label || '마감'}] ${x.sender}${x.amount ? ' ' + HMA.ui.won(x.amount) : ''}`;
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Hanmail Agent//KO', 'BEGIN:VEVENT', `UID:${x.id}@hanmail-agent`, `DTSTAMP:${ymd(new Date())}T000000Z`, `DTSTART;VALUE=DATE:${ymd(x.date)}`, `DTEND;VALUE=DATE:${ymd(next)}`, `SUMMARY:${esc(title)}`, `DESCRIPTION:${esc((x.sum ? x.sum + '\n' : '') + '메일 제목: ' + (x.subject || ''))}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(title), 'TRIGGER:-PT15H', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
    a.download = '일정.ics';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast('일정 파일을 내려받았어요. 열면 캘린더에 추가돼요.');
  }

  // 광고 메일에서 수신거부 링크를 찾아 새 탭으로 연다. 누르는 것은 사용자가 한다.
  async function openUnsub(id) {
    if (!id) return;
    if (st.mode === 'sample') return toast('샘플 화면이라 수신거부 페이지를 열지 않아요');
    toast('수신거부 링크를 찾는 중이에요');
    try {
      const h = helps.get(id);
      const doc = new DOMParser().parseFromString((h && h.html) || await HMA.api.body(id), 'text/html');
      const RE = /수신\s*거부|수신을 원(하지|치)|수신\s*해지|구독\s*(취소|해지)|unsubscribe|opt[\s-]?out|d[ée]sabonner|d[ée]sinscri|abmelden|darse de baja|配信停止|退订|取消订阅|取消訂閱/i;
      const link = [...doc.querySelectorAll('a[href]')].find((a) => /^https?:/i.test(a.getAttribute('href')) && (RE.test(a.textContent || '') || RE.test((a.querySelector('img') || {}).alt || '') || /unsub|optout|opt-out|reject|refuse|deny|수신거부/i.test(a.getAttribute('href'))));
      if (!link) return toast('이 광고에서 수신거부 링크를 찾지 못했어요. 메일 본문에서 확인해 주세요.');
      window.open(link.getAttribute('href'), '_blank', 'noopener,noreferrer');
      toast('수신거부 페이지를 새 탭으로 열었어요');
    } catch (e) { toast('수신거부 링크를 찾지 못했어요'); }
  }

  // 편지함 요약. 질문에 답할 때 근거로 쓴다.
  function facts() {
    const d = st.data;
    if (!d) return '';
    const won = HMA.ui.won, day = HMA.ui.day;
    const due = d.deadlines.filter((x) => x.dday != null && x.dday >= 0).slice(0, 6).map((x) => `${x.sender} ${x.label || ''} ${day(x.date)}${x.amount ? ' ' + won(x.amount) : ''}`);
    return [
      `이번 달 메일로 확인된 지출 ${won(d.monthTotal)}(${d.monthCount}건)`,
      `돈이 나가는 구독 ${d.subs.length}개${d.subMonthly ? ', 한 달 ' + won(d.subMonthly) : ''}${d.subs.length ? ': ' + d.subs.map((x) => x.name).join(', ') : ''}`,
      `다가오는 마감·납부: ${due.join(' / ') || '없음'}`,
      `쌓인 광고 ${d.ads.total != null ? d.ads.total : d.ads.campaigns.reduce((a, c) => a + c.ids.length, 0)}통`,
    ].join('. ');
  }

  // 대화 화면을 다시 그리고, 맨 아래로 내려 입력창에 커서를 둔다.
  function paintChat() {
    paintFloat();
    const c = shadow.getElementById('chat'); if (c) c.scrollTop = c.scrollHeight;
    const i = shadow.getElementById('ask'); if (i) i.focus();
  }
  async function runCommand() {
    const text = st.askText.trim();
    if (!text || st.chat.some((t) => t.a == null)) return;
    const title = 'Agent에게 시키기';
    const turn = { q: text, a: null, found: [] };
    const say = (a, found) => { turn.a = a; turn.found = found || []; st.draft = { title, chat: true }; paintChat(); };
    const history = st.chat.slice(-3).map((t) => ({ q: t.q, a: t.a, ids: t.found.map((x) => x.id) }));
    st.chat.push(turn); st.askText = ''; st.draft = { title, chat: true }; paintChat();
    try {
      let r;
      const pool = mailsCache.filter((m) => !HMA.engine.isAd(m) && !['SPAM', 'TRASH', 'SENT', 'DRAFT'].includes(m.folderId));
      if (st.aiOn) {
        if (llmCache) for (const m of pool) m.hint = llmCache[m.id] || null;
        r = await HMA.llm.command(text, pool, textOf, { key: st.cfg.key, facts: facts(), history });
      }
      else if (st.mode === 'sample' && HMA.sampleDrafts) r = HMA.sampleDrafts.command(text, pool);
      else { st.chat.pop(); return needAi('시킨 일을 하려면'); }
      if (r.kind === 'answer') {
        if (r.go && r.tab) openTab(r.tab);
        return say(r.answer, r.mails.map((m) => ({ id: m.id, folderId: m.folderId, sender: m.from.name || m.from.addr, subject: m.subject, time: HMA.engine.parseTime(m.recvTime) })));
      }
      if (r.unsupported) return say(r.answer || '메일을 찾거나, 편지함에 대해 묻거나, 메일을 써 달라고 시킬 수 있어요. 보내기·지우기는 직접 해 주세요.');
      if (r.notFound) return say('관련된 메일을 찾지 못했어요. 보낸 곳이나 날짜를 넣어서 다시 시켜 보세요.');
      // 근거 메일에 대한 답장으로 쓴다. 원문 인용과 대화 묶음이 남고, 제목도 그 메일을 따른다.
      turn.a = '답장으로 메일을 썼어요.';
      const subj = r.mail.subject || '';
      showDraft(r.mail, 'Agent가 쓴 메일', /^\s*(re|답장)\s*:/i.test(subj) ? subj : 'RE: ' + subj, [{ label: '초안', body: r.body }], '', { quote: quoteOf(r.mail, await textOf(r.mail)), reply: true });
    } catch (e) { say('시킨 일을 하지 못했어요. ' + (e.message || '')); }
  }

  // 초안을 메일쓰기 창에 넣는다. 답이 여러 개면 작은 말풍선에서 다른 답으로 바꿀 수 있다.
  async function putDraft() {
    const d = st.draft;
    if (!d || !d.options) return;
    const payload = { to: d.to, toName: d.toName, subject: d.subject, body: d.options[d.pick].body, quote: d.quote, tag: d.srcId };
    const more = d.options.length > 1;
    if (st.mode === 'sample') {
      st.composeMock = payload; d.placed = true; st.pop = null;
      if (!more) st.draft = null; // 답이 여러 개면 메일쓰기 화면의 답장 후보에서 바꿀 수 있게 남겨 둔다
      return openTab('compose');
    }
    // 쓰고 있는 메일쓰기 창은 덮어쓰지 않는다. 이 초안을 넣었던 창이거나, 답장할 그 메일의 답장 창일 때만 넣는다.
    const own = HMA.compose.owner(), here = location.pathname.includes('/' + encodeURIComponent(d.srcId));
    const subjEl = document.querySelector('#mailSubject');
    const sameReply = d.reply && own != null && here && /[?&]composer/.test(location.search) && /^\s*re\s*:/i.test((subjEl && subjEl.value) || '');
    if (own != null && own !== String(d.srcId) && !sameReply) {
      d.placed = false;
      d.note = '쓰고 있는 메일이 있어서 넣지 않았어요. 그 메일을 보내거나 닫은 다음 [메일쓰기 창에 넣기]를 눌러 주세요.';
      st.pop = 'ask'; paintFloat();
      return;
    }
    // 답장은 그 메일을 열고 다음 메일의 [답장]을 눌러 쓴다. 다른 메일을 보고 있으면 그 메일로 옮겨 간 뒤 이어서 넣는다.
    if (d.reply && !here) {
      try { sessionStorage.setItem(PENDING, JSON.stringify({ at: Date.now(), draft: d })); } catch (e) { d.reply = false; return putDraft(); }
      toast('답장할 메일을 여는 중이에요');
      location.assign(`https://mail.daum.net/top/${encodeURIComponent(d.srcFolder || 'INBOX')}/${encodeURIComponent(d.srcId)}`);
      return;
    }
    closeView();
    st.pop = null; paintFloat();
    let ok, inline = false;
    if (d.reply) {
      // 쓴 답들은 답장 창 위의 답장 후보로 넘긴다. 거기서 다른 답으로 바꿀 수 있다.
      const h = helpOf(d.srcId, d.srcFolder);
      h.replies = d.options; h.pick = d.pick;
      ok = inline = await HMA.compose.reply({ subject: d.subject, body: payload.body, tag: d.srcId });
      if (!ok) { d.reply = false; ok = await HMA.compose.open(payload); } // [답장]을 못 찾으면 새 메일로 쓰고 원문을 인용해 붙인다
    } else ok = await HMA.compose.open(payload);
    if (ok) {
      d.placed = true; st.pop = more && !inline ? 'ask' : null;
      if (!more || inline) st.draft = null;
      paintNative();
      paintFloat();
      toast('메일쓰기 창에 넣었어요. 확인하고 보내기를 눌러 주세요.' + (noReply(d.to) ? ' 받는 주소가 회신을 받지 않는 주소일 수 있어요.' : ''));
    } else { st.pop = 'ask'; paintFloat(); toast('메일쓰기 창에 다 넣지 못했어요. 본문을 복사해서 붙여 넣어 주세요.'); }
  }
  function pickDraft(i) {
    const d = st.draft;
    d.pick = i;
    if (d.placed) {
      const body = d.options[i].body;
      if (st.mode === 'sample') { st.composeMock.body = body; paintView(); return; }
      else if (!HMA.compose.setBody(body)) toast('메일쓰기 창을 찾지 못했어요');
    }
    paintFloat();
  }

  function exportCsv() {
    const q = (s) => `"${String(s == null ? '' : s).replace(/"/g, '""')}"`;
    const lines = [['날짜', '쓴 곳', '금액', '외화', '메일 제목'].map(q).join(',')].concat(st.data.purchases.map((p) => [HMA.ui.stamp(p.time), p.merchant, p.amount, p.fx || '', p.subject].map(q).join(',')));
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + lines.join('\n')], { type: 'text/csv;charset=utf-8' }));
    a.download = '가계부.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  // ---------- 누르는 동작 ----------
  function act(a, ds, ev) {
    if (a === 'tab') openTab(ds.tab);
    else if (a === 'close') closeView();
    else if (a === 'refresh') { sessionStorage.removeItem(CACHE); load(true); }
    else if (a === 'open') { if (ev) ev.preventDefault(); openMail(ds.id, ds.folder); }
    else if (a === 'reply') { st.seen.add(ds.id); persist(); draftReply(ds.id); }
    else if (a === 'mail-back') { st.mail = null; paintView(); const sc = shadow.querySelector('[data-scroll]'); if (sc) sc.scrollTop = st.listScroll || 0; }
    else if (a === 'mail-orig') { if (st.mail) openOrig(st.mail.id, st.mail.folder); }
    else if (a === 'done') {
      // 챙긴 메일은 목록에서 뺀다. 줄을 잠깐 흐리게 한 뒤 빼고, 알림 줄에서 되돌릴 수 있다.
      const finish = () => {
        st.done.add(ds.id); persist(); st.pop = null;
        const fromMail = st.mail && st.mail.id === ds.id;
        if (fromMail) st.mail = null; // 메일 보기에서 눌렀으면 목록으로 돌아간다
        paint(); paintNative();
        if (fromMail) { const sc = shadow.querySelector('[data-scroll]'); if (sc) sc.scrollTop = st.listScroll || 0; }
        st.lastDone = ds.id; st.lastMove = null;
        toast('챙긴 것으로 표시하고 목록에서 뺐어요', true);
      };
      const rw = ev && ev.target.closest && ev.target.closest('.rw');
      if (rw) { rw.classList.add('bye'); setTimeout(finish, 180); } else finish();
    }
    else if (a === 'undone') { st.done.delete(ds.id); persist(); paint(); paintNative(); toast('다시 챙길 것에 넣었어요'); }
    else if (a === 'done-list') { if (ev) ev.preventDefault(); st.showDone = !st.showDone; paintView(); }
    else if (a === 'due-filter') { st.dueFilter = ds.f; paintView(); }
    else if (a === 'sub-open') { st.subOpen = st.subOpen === ds.k ? null : ds.k; paintView(); }
    else if (a === 'csv') exportCsv();
    else if (a === 'nudge') draftNudge(ds.id);
    else if (a === 'ics') exportIcs(ds.id);
    else if (a === 'ad-unsub') { ev.preventDefault(); const c = st.data && st.data.ads.campaigns.find((x) => x.key === ds.key); openUnsub(c && c.latestId); }
    else if (a === 'tip-unsub') openUnsub(ds.id);
    else if (a === 'svc-tidy') { st.tidy = st.tidy === ds.key ? null : ds.key; paintView(); }
    else if (a === 'svc-move') {
      // 광고만 오는 곳의 메일을 한꺼번에 옮긴다. 프로모션함으로는 받은메일함에 있는 것만, 스팸메일함으로는 프로모션함에 있는 것까지.
      const s = st.data && st.data.services.find((x) => x.domain === ds.key);
      const ids = s ? (s.box.INBOX || []).concat(ds.to === 'SPAM' ? s.box.PROMOTION || [] : []) : [];
      if (ids.length) moveMails(ids, ds.to, ds.name);
    }
    else if (a === 'tip-move') moveOne(ds.id, ds.to, ds.name);
    else if (a === 'reply-pick') pickReply(+ds.i);
    else if (a === 'otp-copy') { const o = st.otp; if (o) { otpSeen.add(o.id); navigator.clipboard.writeText(o.code).then(() => toast('인증번호를 복사했어요'), () => toast('복사하지 못했어요. 번호는 ' + o.code)); st.otp = null; paintFloat(); } }
    else if (a === 'otp-close') { if (st.otp) otpSeen.add(st.otp.id); st.otp = null; paintFloat(); }
    else if (a === 'ad-toggle') { st.adSel.has(ds.key) ? st.adSel.delete(ds.key) : st.adSel.add(ds.key); paintView(); }
    else if (a === 'ad-all') { const all = st.data.ads.campaigns; st.adSel = st.adSel.size === all.length ? new Set() : new Set(all.map((c) => c.key)); paintView(); }
    else if (a === 'ad-clean') cleanAds();
    else if (a === 'undo') {
      if (st.lastDone) { st.done.delete(st.lastDone); st.lastDone = null; persist(); st.toast = null; paint(); paintNative(); }
      else undoMove();
    }
    else if (a === 'group-yes') groupYes();
    else if (a === 'group-no') { if (st.offer) { groups.no.push(st.offer.key); saveGroups(); st.offer = null; paintFloat(); toast('알겠어요. 이 메일은 다시 묻지 않을게요.'); } }
    else if (a === 'group-off') groupOff(ds.key);
    else if (a === 'group-topic') { st.groupTopic = ds.t; paintView(); const sc = shadow.querySelector('[data-scroll]'); if (sc) sc.scrollTop = 0; }
    else if (a === 'fab') {
      st.prefs.seenIntro = true; persist();
      st.pop = st.pop === 'ask' ? null : 'ask';
      if (st.pop && !st.draft && st.chat.length) st.draft = { title: 'Agent에게 시키기', chat: true }; // 하던 대화를 이어서 보여 준다
      paintChat();
    }
    else if (a === 'pop-close') { if (!st.pop && st.offer) { later.add(st.offer.key); st.offer = null; } st.pop = null; st.draft = null; paintFloat(); }
    else if (a === 'ask-ex') { st.askText = ds.text; runCommand(); }
    else if (a === 'ask-go') runCommand();
    else if (a === 'ask-back') { st.draft = null; st.chat = []; paintFloat(); const i = shadow.getElementById('ask'); if (i) i.focus(); }
    else if (a === 'draft-pick') pickDraft(+ds.i);
    else if (a === 'draft-put') putDraft();
    else if (a === 'draft-copy') { navigator.clipboard.writeText(st.draft.options[st.draft.pick].body).then(() => toast('본문을 복사했어요'), () => toast('복사하지 못했어요')); }
    else if (a === 'mock-send') toast('샘플 화면이라 실제로 보내지 않아요');
    else if (a === 'demo') { st.demo = 0; st.prefs.seenIntro = true; persist(); paintModal(); paintFloat(); }
    else if (a === 'demo-prev') { st.demo = Math.max(0, st.demo - 1); paintModal(); }
    else if (a === 'demo-next') { st.demo = Math.min(HMA.ui.SLIDES.length - 1, st.demo + 1); paintModal(); }
    else if (a === 'demo-close') { st.demo = null; paintModal(); }
    else if (a === 'demo-done') { st.demo = null; paintModal(); openTab('today'); }
    else if (a === 'set-show') { st.prefs.show = !st.prefs.show; persist(); paintMenu(); paintView(); }
    else if (a === 'pick-char') { st.prefs.ch = ds.ch; persist(); paintView(); paintFloat(); }
    else if (a === 'set-count') { st.prefs.count = +ev.target.value || 500; persist(); }
    else if (a === 'set-ai') { st.cfg.enabled = !st.cfg.enabled; paintView(); }
    else if (a === 'set-save') {
      st.cfg.key = (st.cfg.key || '').trim();
      HMA.llm.saveConfig(st.cfg).then(() => { sessionStorage.removeItem(CACHE); st.tab = 'today'; load(true); toast(st.cfg.enabled && !st.cfg.key ? '저장했어요. AI 기능은 API 키를 넣으면 켜져요' : '저장했어요'); });
    }
    else if (a === 'wipe') {
      if (!window.confirm('분석 결과와 API 키를 지울까요? 메일은 지워지지 않아요.')) return;
      st.cfg = { enabled: true, key: '' }; st.done = new Set(); st.seen = new Set();
      groups = { on: [], no: [], ai: {} }; saveGroups(); setGroups(); st.offer = null;
      sessionStorage.removeItem(CACHE);
      Promise.all([HMA.llm.saveConfig(st.cfg), HMA.llm.store.set(HMA.llm.CACHE_KEY, {}), HMA.llm.store.set(BODIES, {}), HMA.llm.store.set(KEEP, {}), HMA.llm.store.set(SCAN, {})]).then(() => { persist(); load(true); toast('지웠어요'); });
    }
  }

  shadow.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-act]');
    if (!el || el.disabled) return;
    if (el.matches('input,select')) return;
    if (el.classList.contains('dim') && ev.target.closest('[data-stop]')) return;
    act(el.dataset.act, el.dataset, ev);
  });
  shadow.addEventListener('change', (ev) => {
    const el = ev.target;
    if (el.matches && el.matches('input[data-act],select[data-act]')) act(el.dataset.act, el.dataset, ev);
  });
  shadow.addEventListener('input', (ev) => {
    const f = ev.target.dataset && ev.target.dataset.field;
    if (f === 'key') {
      st.cfg.key = ev.target.value;
      // 키를 넣으면 AI 분류를 함께 켠다. 입력 중인 칸의 초점을 잃지 않도록 다시 그리지 않고 체크만 바꾼다.
      if (st.cfg.key.trim() && !st.cfg.enabled) {
        st.cfg.enabled = true;
        const box = shadow.getElementById('s-ai');
        if (box) box.checked = true;
      }
    }
    else if (f === 'ask') st.askText = ev.target.value;
    else if (f === 'draft' && st.draft && st.draft.options) st.draft.options[st.draft.pick].body = ev.target.value;
  });
  shadow.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter' && ev.target.id === 'ask' && !ev.isComposing) { ev.preventDefault(); runCommand(); }
    else if (ev.key === 'Escape') {
      if (st.demo != null) { st.demo = null; paintModal(); }
      else if (st.pop) { st.pop = null; paintFloat(); }
    }
    ev.stopPropagation();
  });

  // 다음 메일의 메뉴를 누르거나 주소가 바뀌면 Agent 화면을 닫는다.
  document.addEventListener('click', (ev) => {
    if (st.open && ev.target.closest && ev.target.closest('.doc-gnb, .doc-header') && !ev.target.closest('#hma-menu')) closeView();
  }, true);
  document.addEventListener('mouseover', trackHover, true);
  let lastHref = location.href;
  const tick = setInterval(() => {
    if (!alive()) {
      // 옛 코드는 화면에서 물러나고, 새로 고침을 안내한다.
      clearInterval(tick);
      previewWatch.disconnect(); document.removeEventListener('mouseover', trackHover, true);
      const old = document.getElementById('hma-menu'); if (old) old.remove();
      document.body.classList.remove('hma-open');
      root.innerHTML = '<div style="position:fixed;right:24px;bottom:24px;z-index:2147483000;background:#333;color:#fff;font:13px/1.5 sans-serif;padding:12px 16px;border-radius:6px;box-shadow:0 4px 16px rgba(0,0,0,.2)">Agent 분류함이 업데이트됐어요. 이 페이지를 새로 고쳐 주세요.</div>';
      return;
    }
    paintMenu();
    paintNative();
    if (location.href === lastHref) return;
    lastHref = location.href;
    closeView();
  }, 700);
  window.addEventListener('resize', () => { if (st.open) paintView(); });

  paint();
  resumeReply();
  Promise.all([HMA.llm.config().catch(() => null), Promise.resolve(HMA.llm.store.get(GROUPS)).catch(() => null)]).then(([c, g]) => {
    if (c) st.cfg = { enabled: !!c.enabled, key: c.key || '' };
    if (g && Array.isArray(g.on)) { groups = { on: g.on, no: g.no || [], ai: g.ai || {} }; gset = new Set(groups.on.map((x) => x.key)); }
  }).then(() => load(false)).then(() => {
    if (st.mode !== 'live') return;
    // 사용자가 만든 메일함 이름. 같은 보낸 곳의 메일을 모아 둔 메일함을 권할 때 쓴다.
    HMA.api.folders().then((fs) => { folderNames = Object.fromEntries(fs.filter((f) => f.type === 'user').map((f) => [f.id, f.name])); }, () => {});
  });
  if (HMA.startOpen) openTab('today');
})();
