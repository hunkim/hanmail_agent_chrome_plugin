// 화면 조각을 HTML 문자열로 만든다. 다음 메일의 기존 모양(글꼴, 줄 높이, 색)을 그대로 따른다.
(function () {
  const HMA = (globalThis.HMA = globalThis.HMA || {});
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const won = (n) => (n == null ? '' : Number(n).toLocaleString('ko-KR') + '원');
  const p2 = (n) => String(n).padStart(2, '0');
  const WD = ['일', '월', '화', '수', '목', '금', '토'];
  const stamp = (d) => (d ? `${String(d.getFullYear()).slice(2)}.${p2(d.getMonth() + 1)}.${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}` : '');
  const day = (d) => (d ? `${d.getMonth() + 1}월 ${d.getDate()}일 (${WD[d.getDay()]})` : '');

  const svg = (d, c = '#333') => `<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const ICON = {
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="M4 7l8 6 8-6"></path>',
    check: '<circle cx="12" cy="12" r="9"></circle><path d="M8 12l3 3 5-6"></path>',
    clock: '<circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path>',
    loop: '<path d="M4 12a8 8 0 0 1 14-5l2 2M20 12a8 8 0 0 1-14 5l-2-2"></path>',
    receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"></path><path d="M9 8h6M9 12h6"></path>',
    tag: '<path d="M3 12V4h8l10 10-8 8z"></path><circle cx="8" cy="9" r="1.2"></circle>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>',
    gear: '<circle cx="12" cy="12" r="3"></circle><circle cx="12" cy="12" r="8"></circle>',
  };

  const BOXES = [
    { id: 'today', name: '오늘 챙길 것', icon: 'check' },
    { id: 'due', name: '마감·납부', icon: 'clock' },
    { id: 'subs', name: '구독관리', icon: 'loop' },
    { id: 'ledger', name: '가계부', icon: 'receipt' },
    { id: 'ads', name: '광고 모음', icon: 'tag' },
  ];
  const CHARS = [
    { id: 'daesik', name: '대식' }, { id: 'syahee', name: '샤희' }, { id: 'nolgu', name: '놀구' }, { id: 'kkangtae', name: '깡태' },
  ];
  const charSrc = (id) => HMA.asset('assets/char-' + (CHARS.some((c) => c.id === id) ? id : 'nolgu') + '.png');

  // ---------- 화면에 쓸 값 계산 ----------
  function model(st) {
    const d = st.data;
    if (!d) return null;
    const live = d.deadlines.filter((x) => !st.done.has(x.id));
    const replies = d.replies.filter((x) => !st.done.has(x.id));
    // 회신 기한이 있는 메일은 답장 칸에만 한 번 보여 준다.
    const urgent = live.filter((x) => x.dday != null && x.dday >= 0 && x.dday <= 2 && !replies.some((r) => r.id === x.id));
    const todos = (d.todos || []).filter((x) => !st.done.has(x.id));
    const waiting = (d.waiting || []).filter((x) => !st.done.has(x.id));
    const ship = (d.deliveries || []).filter((x) => !st.done.has(x.id));
    const sum = (max) => live.filter((x) => x.dday != null && x.dday >= 0 && x.dday <= max && x.amount).reduce((a, x) => a + x.amount, 0);
    // 챙긴 것으로 표시해 목록에서 뺀 메일. 오늘 챙길 것 아래에서 다시 보여 줄 수 있다.
    const ids = new Set();
    const doneList = [...d.deadlines, ...d.replies, ...(d.todos || []), ...(d.waiting || []), ...(d.deliveries || [])].filter((x) => st.done.has(x.id) && !ids.has(x.id) && ids.add(x.id));
    return { live, urgent, replies, todos, waiting, ship, doneList, week: sum(7), month: sum(30), counts: { today: urgent.length + replies.length + todos.length + waiting.length, due: live.length, subs: d.subs.length, ledger: 0, ads: d.ads.total } };
  }

  // 연 메일을 돕는 칸(요약, 다음 행동, 답장 후보)의 모양. Agent 화면과 다음 메일 화면에 같은 것을 쓴다.
  const ASSIST_CSS = `
.hma-as{box-sizing:border-box;background:#f5f8ff;border-radius:6px;padding:10px 14px;font-size:13px;line-height:1.7;color:#222;text-align:left}
.hma-as-sum b{display:block;font-size:12px;font-weight:700;color:#1e84ff}
.hma-as-wait{font-size:12px;color:#757575}
.hma-as-tip{display:flex;align-items:center;flex-wrap:wrap;gap:6px}
.hma-as-sum+.hma-as-tip{margin-top:8px;padding-top:8px;border-top:1px solid #e3ebfa}
.hma-as-tag{display:inline-block;border:1px solid #1e6fd9;border-radius:3px;font-size:11px;line-height:16px;padding:0 5px;color:#1e6fd9;white-space:nowrap}
.hma-as-txt{margin-right:4px}
.hma-as .hma-as-b{box-sizing:border-box;display:inline-flex;align-items:center;height:26px;padding:0 10px;border:1px solid rgba(0,0,0,.14);border-radius:4px;background:#fff;color:#111;font:inherit;font-size:13px;line-height:1;cursor:pointer;white-space:nowrap;text-decoration:none}
.hma-as .hma-as-b:hover{border-color:#1e84ff;color:#1e6fd9}
.hma-as .hma-as-b.on{background:#1e84ff;border-color:#1e84ff;color:#fff}
.hma-rp{display:flex;align-items:center;flex-wrap:wrap;gap:6px}
`;

  // ---------- 왼쪽 메뉴에 끼워 넣는 Agent 분류함 ----------
  const PAGE_CSS = ASSIST_CSS + `
#hma-assist .hma-as{margin:14px 0 6px}
#hma-preview .hma-as{margin:10px 0 8px}
#hma-replies .hma-as{border-radius:0}
.reply_fast #hma-replies .hma-as{border-bottom:1px solid #ebeeee}
.wrap_composer #hma-replies .hma-as{margin:8px 0;border-radius:6px}
#hma-menu{border-top:1px solid #eee;margin-top:8px;padding-top:6px;font-size:14px;line-height:1.5;color:#111}
#hma-menu .hma-tit{display:flex;align-items:center;height:26px;padding:0 20px;font-size:12px;font-weight:700;color:#7f7f7f}
#hma-menu .hma-tit span{flex:1}
#hma-menu .hma-pill{font-weight:700;font-size:10px;line-height:14px;border:1px solid #1e6fd9;border-radius:8px;padding:0 7px;margin-left:6px;color:#fff;background:#1e6fd9;cursor:pointer}
#hma-menu .hma-gear{width:20px;height:20px;border:0;background:none;padding:0;cursor:pointer;display:flex;align-items:center;justify-content:center}
#hma-menu ul{list-style:none;margin:0;padding:0}
#hma-menu li{margin:0;padding:0;height:auto}
#hma-menu .hma-item{display:flex;align-items:center;gap:8px;width:100%;height:32px;box-sizing:border-box;padding:0 20px;border:0;background:none;font:inherit;color:#111;text-align:left;cursor:pointer}
#hma-menu .hma-item:hover span{text-decoration:underline}
#hma-menu .hma-item.hma-on{background:#f2f8ff;font-weight:700}
#hma-menu .hma-item i{font-style:normal}
body.hma-open .snb_mail li.on{background:transparent!important}
body.hma-open .snb_mail li.on .link_mail{font-weight:400!important}
`;
  const unread = (g) => g.mails.filter((m) => (m.labelIds || []).includes('UNREAD')).length;
  function menu(st) {
    const m = model(st);
    const items = st.prefs.show ? BOXES.map((b) => {
      const n = m ? m.counts[b.id] : 0;
      return `<li><button type="button" class="hma-item${st.open && st.tab === b.id ? ' hma-on' : ''}" data-hma="tab" data-tab="${b.id}">${svg(ICON[b.icon])}<span>${b.name}</span>${n ? `<i>${n}</i>` : ''}</button></li>`;
    }).join('') + (st.groups || []).map((g) => {
      const n = unread(g);
      return `<li><button type="button" class="hma-item${st.open && st.tab === 'g:' + g.key ? ' hma-on' : ''}" data-hma="tab" data-tab="g:${esc(g.key)}">${svg(ICON.folder)}<span>${esc(g.name)}</span>${n ? `<i>${n}</i>` : ''}</button></li>`;
    }).join('') : '';
    return `<div class="hma-tit"><span>Agent 분류함<button type="button" class="hma-pill" data-hma="demo">데모</button></span><button type="button" class="hma-gear" data-hma="tab" data-tab="settings" aria-label="Agent 분류함 설정">${svg(ICON.gear, '#7f7f7f')}</button></div><ul>${items}</ul>`;
  }

  // ---------- 메일 영역을 덮는 화면 ----------
  const CSS = ASSIST_CSS + `
:host{all:initial}
#mail-assist .hma-as{margin:0 0 12px}
.tidy .hma-as{margin:0 0 6px 34px;border-radius:0 0 6px 6px}
*{box-sizing:border-box}
.root{position:fixed;left:0;top:0;right:0;bottom:0;pointer-events:none;z-index:2147483000;font-family:AppleSDGothicNeo-Regular,"Apple SD Gothic Neo","Malgun Gothic","맑은 고딕",dotum,sans-serif;font-size:14px;line-height:1.5;color:#111}
.root>div>*{pointer-events:auto}
button,input,select,textarea{font-family:inherit}
a{color:#1e6fd9;text-decoration:none}
.view{position:absolute;right:0;bottom:0;background:#fff;display:flex;flex-direction:column;padding:24px 30px 0}
.chips{display:flex;gap:8px;align-items:center;flex:none}
.chip{height:32px;padding:0 10px;border-radius:4px;border:1px solid rgba(0,0,0,.14);background:#fff;color:#000;font-size:14px;display:inline-flex;align-items:center;gap:4px;cursor:pointer;white-space:nowrap}
.chip.on{background:#1e84ff;border-color:#1e84ff;color:#fff}
.chip.sm{height:26px;font-size:13px;padding:0 8px}
.chip:disabled{color:#bbb;cursor:default}
.round{margin-left:auto;width:32px;height:32px;border-radius:16px;border:1px solid #d4d4d8;background:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer}
.mailhead{padding:14px 10px 12px;border-bottom:1px solid #e0e0e0}.mailhead h1{margin:0 0 6px;font-size:18px;font-weight:700;line-height:1.4}.mailhead div{font-size:13px;color:#414141;display:flex;gap:6px;align-items:baseline}.mailhead span{margin-left:auto;color:rgba(17,17,17,.5)}.mailbody{display:block;width:100%;height:calc(100vh - 290px);min-height:240px;border:0;margin-top:8px;background:#fff}
.tbar{display:flex;align-items:center;gap:4px;margin-top:22px;min-height:38px;flex:none;padding-left:11px}
.tb{height:32px;padding:0 11px;border:1px solid transparent;border-radius:3px;background:none;font-size:13px;color:#111;cursor:pointer}
.tb.on{font-weight:700;border-color:rgba(0,0,0,.14)}
.pri{height:32px;padding:0 14px;border:0;border-radius:4px;background:#1e84ff;color:#fff;font-size:13px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center}
.pri:disabled{background:#b9d6fb;cursor:default}
.hint{font-size:12px;color:#757575;margin-left:8px}
.list{flex:1;min-height:0;overflow-y:auto;margin-top:12px;border-top:1px solid #e0e0e0;padding-bottom:110px}
.row{display:flex;align-items:center;min-height:37px;border:0;border-bottom:1px solid #f2f2f2;color:#414141;width:100%;background:none;font-size:14px;text-align:left;padding:0}
.row.go{cursor:pointer}
.row.go:hover{background:#fafcff}
.row.un .fr,.row.un .sj b{font-weight:700;color:#111}
.ic{width:85px;flex:none;display:flex;align-items:center;gap:8px;padding-left:11px}
.fr{width:154px;flex:none;margin-left:46px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sj{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sj b{font-weight:400}
.sj em{font-style:normal;color:#767676}
.tag{display:inline-block;border:1px solid rgba(0,0,0,.2);border-radius:3px;font-size:11px;line-height:16px;padding:0 5px;margin-right:8px;font-weight:400;vertical-align:1px;color:#555}
.tag.r{color:#d0342c;border-color:#d0342c}
.tag.b{color:#1e6fd9;border-color:#1e6fd9}
.amt{width:104px;flex:none;text-align:right;color:#111;font-weight:700;white-space:nowrap}
.dt{width:120px;flex:none;text-align:right;padding-right:4px;font-size:13px;color:#767676;white-space:nowrap}
.rw{position:relative}
.rw .ck{position:absolute;left:6px;top:50%;margin-top:-15px;width:30px;height:30px;padding:0;border:0;border-radius:15px;background:none;cursor:pointer;display:flex;align-items:center;justify-content:center}
.rw .ck:hover{background:#eaf3ff}.rw .ck:hover svg,.rw .ck.on svg{stroke:#1e84ff}
.rw .ck input{width:14px;height:14px;margin:0;accent-color:#1e84ff;cursor:pointer}
.rw .act{position:absolute;right:124px;top:50%;margin-top:-14px;height:28px;padding:0 4px;border:0;border-radius:3px;background:none;font-size:14px;font-weight:700;color:#111;cursor:pointer;white-space:nowrap;display:flex;align-items:center;text-decoration:none}
.rw .act.l{right:228px}
.rw .act:hover{color:#1e6fd9;background:#eaf3ff}
.gap{width:88px;flex:none}
.rw.bye{opacity:0;transition:opacity .18s}
.rw.off .row,.rw.off .row b{color:#9e9e9e;font-weight:400}
.sec{height:30px;display:flex;align-items:center;padding-left:11px;font-size:12px;font-weight:700;color:#757575;border-bottom:1px solid #f2f2f2;background:#fafafa}
.note{padding:16px 11px;font-size:13px;color:#757575;line-height:1.7}
.pad{padding-left:11px}
.set{max-width:820px;border-top:1px solid #e0e0e0;margin-top:22px;overflow-y:auto;padding-bottom:110px}
.srow{display:flex;align-items:center;min-height:52px;border-bottom:1px solid #f2f2f2}
.srow>label,.srow>.lb{width:200px;flex:none;font-weight:700}
.srow .ct{flex:1;display:flex;align-items:center;gap:12px;color:#414141;flex-wrap:wrap}
.srow .ct small{font-size:13px;color:#757575}
.inp{height:34px;border:1px solid rgba(0,0,0,.2);border-radius:4px;padding:0 10px;font-size:14px;background:#fff;color:#111}
.pick{border:0;background:none;padding:6px 4px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:13px;color:#111;width:68px}
.pick img{width:52px;height:52px;border-radius:26px;box-shadow:0 0 0 1px rgba(0,0,0,.14)}
.pick.on img{box-shadow:0 0 0 3px #1e84ff}
.cmp{display:flex;align-items:center;min-height:36px}
.cmp>div:first-child{width:100px;flex:none}
.cmp>div:last-child{flex:1;min-height:30px;border-bottom:1px solid #e0e0e0;display:flex;align-items:center;gap:8px}
.agentbox{margin:18px 0 12px;background:#f2f8ff;border-radius:4px;padding:12px 14px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.float{position:absolute;right:28px;bottom:28px;display:flex;align-items:center;gap:10px}
.bub{background:#fff;border:1px solid rgba(0,0,0,.14);border-radius:16px;padding:6px 12px;font-size:13px;color:#111;box-shadow:0 2px 8px rgba(0,0,0,.08);cursor:pointer}
.fab{width:60px;height:60px;border-radius:30px;border:0;padding:0;background:#edf9df;box-shadow:0 4px 12px rgba(0,0,0,.18);cursor:pointer;animation:bob 3s ease-in-out infinite}
.fab img{width:60px;height:60px;border-radius:30px;display:block}
@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@media (prefers-reduced-motion:reduce){.fab{animation:none}}
.pop{position:absolute;right:28px;bottom:100px;width:440px;max-width:calc(100vw - 56px);max-height:calc(100vh - 140px);overflow-y:auto;background:#fff;border:1px solid rgba(0,0,0,.2);border-radius:8px;box-shadow:0 8px 28px rgba(0,0,0,.16);padding:16px}
.pop h2{margin:0;font-size:14px;flex:1}
.x{width:28px;height:28px;border:0;background:none;color:#757575;font-size:15px;cursor:pointer}
.ex{display:block;width:100%;text-align:left;border:0;background:none;padding:8px 0;border-bottom:1px solid #f2f2f2;color:#414141;font-size:14px;cursor:pointer}
.ex:hover{color:#1e6fd9}
.fl{font-size:12px;color:#757575;margin-top:10px;display:block}
.ta{width:100%;min-height:170px;border:1px solid rgba(0,0,0,.2);border-radius:4px;padding:10px;font-size:14px;line-height:1.7;resize:vertical;color:#111}
.kv{display:flex;gap:8px;padding:6px 0;border-bottom:1px solid #f2f2f2;font-size:13px}
.kv>span:first-child{width:64px;flex:none;color:#757575}
.kv>span:last-child{flex:1;min-width:0;word-break:break-all}
.toast{position:absolute;left:50%;bottom:28px;transform:translateX(-50%);background:#333;border-radius:4px;padding:0 6px 0 16px;min-height:44px;display:flex;align-items:center;gap:8px;color:#fff;font-size:14px;max-width:560px}
.toast button{height:44px;padding:0 12px;border:0;background:none;color:#9cc8ff;font-size:14px;font-weight:700;cursor:pointer}
.toast span{padding:10px 10px 10px 0}
.dim{position:absolute;left:0;top:0;right:0;bottom:0;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center}
.card{width:580px;max-width:calc(100vw - 32px);background:#fff;border-radius:8px;padding:24px 28px 20px;box-shadow:0 12px 40px rgba(0,0,0,.3)}
.card h1{margin:4px 0 0;font-size:22px}
.dots{flex:1;display:flex;justify-content:center;gap:6px}
.dots i{width:8px;height:8px;border-radius:4px;background:#d9d9d9}
.dots i.on{background:#1e84ff}
:focus-visible{outline:2px solid #1e84ff;outline-offset:1px}
`;

  const mailIcon = `<span class="ic">${svg(ICON.mail, '#9e9e9e')}</span>`;
  const ddayTag = (x) => {
    if (x.dday == null) return ['확인', ''];
    if (x.dday < 0) return ['지남', ''];
    if (x.dday === 0) return ['오늘', 'r'];
    return ['D-' + x.dday, x.dday <= 1 ? 'r' : x.dday <= 7 ? 'b' : ''];
  };
  // 목록의 모든 줄은 이 틀 하나로 만든다. 줄을 누르면 언제나 그 메일을 연다.
  // 왼쪽 자리(left): 메일 아이콘이 기본이고, 챙길 메일은 동그라미, 골라서 지우는 광고는 선택 상자를 둔다.
  // 따로 누르는 일(act)은 금액 칸 자리에 굵은 글씨 단추 하나로만 둔다. 금액도 있는 줄에서는 금액 왼쪽에 둔다.
  const line = (x, inner, o = {}) => `<div class="rw${o.cls ? ' ' + o.cls : ''}"><button type="button" class="row go${o.bold ? ' un' : ''}" data-act="open" data-id="${esc(x.id)}" data-folder="${esc(x.folderId)}">${o.left ? '<span class="ic"></span>' : mailIcon}${inner}</button>${o.act || ''}${o.left || ''}</div>`;
  // 줄 안의 칸: 보낸 곳 · [꼬리표] 제목 — 요약 · (금액) · 날짜. tag와 sum은 이미 HTML로 만든 값을 받는다.
  const cols = (who, tag, subject, sum, amt, date, o = {}) => `<span class="fr">${esc(who)}</span><span class="sj">${tag || ''}<b>${esc(subject || '(제목 없음)')}</b>${sum ? `<em> — ${sum}</em>` : ''}</span>${o.gap ? '<span class="gap"></span>' : ''}${amt == null ? '' : `<span class="amt"${o.amtTitle ? ` title="${esc(o.amtTitle)}"` : ''}>${amt}</span>`}<span class="dt">${stamp(date)}</span>`;
  const tagOf = (t, c = '') => `<span class="tag${c ? ' ' + c : ''}">${esc(t)}</span>`;
  const ck = (x) => `<button type="button" class="ck" data-act="done" data-id="${esc(x.id)}" title="챙겼어요 · 목록에서 빼기" aria-label="챙겼어요: ${esc(x.subject)}">${svg(ICON.check, '#9e9e9e')}</button>`;
  const actBtn = (label, act, attrs, wide) => `<button type="button" class="act${wide ? ' l' : ''}" data-act="${act}" ${attrs}>${label} ›</button>`;
  // 챙길 메일 한 줄. 한 번 연 메일은 굵게 보여 주지 않는다.
  const todo = (x, st, inner, act) => line(x, inner, { bold: !st.seen.has(x.id), left: ck(x), act });
  function dueRow(x, st) {
    const [t, c] = ddayTag(x);
    const sum = (x.secure ? '보안메일이라 열어서 확인해야 해요' : (x.sum || [x.label, day(x.date)].filter(Boolean).join(' · '))) + (x.delta ? ` · 지난번보다 ${won(x.delta)} 올랐어요` : '');
    return todo(x, st, cols(x.sender, tagOf(t, c), x.subject, esc(sum), (x.fx ? '약 ' : '') + won(x.amount), x.recv, { amtTitle: x.fx ? `${x.fx}을 오늘 환율로 환산` : '' }));
  }
  const notice = (tag, html) => `<div class="row pad"><span class="sj" style="color:#111"><span class="tag b">${tag}</span>${html}</span></div>`;
  const sec = (t) => `<div class="sec">${t}</div>`;
  const note = (t) => `<div class="note">${t}</div>`;

  function vToday(st, m) {
    const now = new Date();
    let h = notice('오늘', `${day(now)} · 챙길 메일 ${m.counts.today}통${m.week ? ` · 이번 주에 나갈 돈은 약 <b>${won(m.week)}</b>이에요.` : ''}`);
    if (m.urgent.length) h += sec('지금 챙기세요') + m.urgent.map((x) => dueRow(x, st)).join('');
    if (m.replies.length) {
      h += sec('답장이 필요해 보여요') + m.replies.map((x) =>
        todo(x, st, cols(x.sender, tagOf('답장', 'b'), x.subject, esc(x.sum || ''), '', x.recv), actBtn('답장 쓰기', 'reply', `data-id="${esc(x.id)}"`))).join('');
    }
    if (m.todos.length) {
      h += sec('처리할 요청') + m.todos.map((x) =>
        todo(x, st, cols(x.sender, tagOf('요청', 'b'), x.subject, esc(x.sum || ''), '', x.recv))).join('');
    }
    if (m.waiting.length) {
      h += sec('답을 기다리고 있어요') + m.waiting.map((x) =>
        line(x, cols(x.to.name || x.to.addr, tagOf(x.days + '일째'), x.subject, '보낸 뒤로 답이 없어요', '', x.sent), { left: ck(x), act: actBtn('확인 메일 쓰기', 'nudge', `data-id="${esc(x.id)}"`) })).join('');
    }
    if (m.ship.length) {
      h += sec('오는 중인 택배') + m.ship.map((x) =>
        todo(x, st, cols(x.merchant, tagOf(x.dday == null ? '배송 중' : x.dday === 0 ? '오늘 도착' : x.dday === 1 ? '내일 도착' : day(x.date) + ' 도착', x.dday != null && x.dday <= 1 ? 'b' : ''), x.subject, '', '', x.recv || x.date))).join('');
    }
    if (!m.counts.today) h += note('오늘 챙길 메일이 없어요. 새 메일이 오면 다시 살펴볼게요.');
    if (m.doneList.length) {
      h += note(`챙긴 메일 ${m.doneList.length}통은 목록에서 뺐어요. 답장을 보낸 메일과 날짜가 지난 메일도 저절로 빠져요. <a href="#" data-act="done-list">${st.showDone ? '접기' : '다시 보기'}</a>`);
      if (st.showDone) h += m.doneList.map((x) => line(x, cols(x.sender || x.merchant || (x.to && (x.to.name || x.to.addr)) || '', '', x.subject, '', '', x.recv || x.sent || x.date), { cls: 'off', left: `<button type="button" class="ck on" data-act="undone" data-id="${esc(x.id)}" title="다시 챙길 것에 넣기" aria-label="다시 챙길 것에 넣기: ${esc(x.subject)}">${svg(ICON.check, '#1e84ff')}</button>` })).join('');
    }
    if (!st.aiOn && !m.replies.length) h += note(st.cfg && st.cfg.enabled ? '설정에 Upstage API 키를 넣으면 답장이 필요한 메일도 여기에 모아 드려요.' : 'AI 분류를 켜면 답장이 필요한 메일도 여기에 모아 드려요.');
    return h;
  }

  function vDue(st, m) {
    const f = st.dueFilter;
    const items = m.live.filter((x) => (f === 'money' ? x.amount : f === 'date' ? !x.amount : true));
    let h = notice('마감·납부', `기한이 있는 메일 ${m.live.length}통${m.month ? ` · 30일 안에 나갈 돈은 약 <b>${won(m.month)}</b>이에요.` : ''}`);
    if (!items.length) return h + note('여기에 보여 줄 메일이 없어요.');
    const g = [
      ['오늘과 내일', items.filter((x) => x.dday != null && x.dday >= 0 && x.dday <= 1)],
      ['이번 주', items.filter((x) => x.dday != null && x.dday >= 2 && x.dday <= 7)],
      ['그 이후', items.filter((x) => x.dday != null && x.dday > 7)],
      ['날짜가 지났거나 열어서 확인해야 하는 메일', items.filter((x) => x.dday == null || x.dday < 0)],
    ];
    for (const [t, xs] of g) if (xs.length) h += sec(t) + xs.map((x) => dueRow(x, st)).join('');
    return h;
  }
  const dueBar = (st, m) => [['all', '전체 ' + m.live.length], ['money', '돈이 나가요 ' + m.live.filter((x) => x.amount).length], ['date', '마감이 있어요 ' + m.live.filter((x) => !x.amount).length]]
    .map(([k, t]) => `<button type="button" class="tb${st.dueFilter === k ? ' on' : ''}" data-act="due-filter" data-f="${k}">${t}</button>`).join('');

  function vSubs(st) {
    const d = st.data;
    let h = notice('구독관리', `돈이 나가는 구독 ${d.subs.length}개${d.subMonthly ? ` · 한 달에 <b>${won(d.subMonthly)}</b>, 1년이면 ${won(d.subMonthly * 12)}이에요.` : ''} 내 메일 주소는 ${d.services.length}곳과 연결돼 있어요.`);
    if (d.subs.length) {
      // 구독으로 본 바로 그 결제·갱신 메일을 연다. 해지·관리 페이지를 아는 곳만 단추를 둔다.
      h += sec('돈이 나가는 구독') + d.subs.map((s) => {
        const sm = s.mail;
        const sum = [esc(sm.sum || ''), s.monthly ? '' : '금액은 메일에서 찾지 못했어요'].filter(Boolean).join(' · ');
        return line(sm, cols(s.label, '', sm.subject, sum, s.monthly ? '월 ' + (s.monthlyFx ? '약 ' : '') + won(s.monthly) : '', sm.at, { gap: !!(s.manage && s.monthly), amtTitle: s.monthlyFx ? '외화 결제를 오늘 환율로 환산' : '' }),
          { act: s.manage ? `<a class="act${s.monthly ? ' l' : ''}" href="${esc(s.manage)}" target="_blank" rel="noopener noreferrer" title="${esc(s.label)} 구독 관리 페이지를 새 탭으로 열어요">해지·관리 ›</a>` : '' });
      }).join('');
    }
    const kinds = [['bill', '정기 납부·금융'], ['pay', '쇼핑·결제'], ['account', '가입·알림'], ['ad', '광고만 오는 곳']];
    h += sec('그 밖에 연결된 곳');
    for (const [k, t] of kinds) {
      const xs = d.services.filter((s) => s.kind === k);
      if (!xs.length) continue;
      const open = st.subOpen === k;
      h += `<button type="button" class="row go pad" data-act="sub-open" data-k="${k}" aria-expanded="${open}"><span class="sj" style="color:#111">${t}</span><span class="dt">${xs.length}곳 ${open ? '⌃' : '⌄'}</span></button>`;
      if (open) h += xs.map((s) => {
        const ad = k === 'ad';
        const row = line(s.mail, cols(s.label, '', s.mail.subject, [esc(s.mail.sum || ''), s.mail.n > 1 ? `외 ${s.mail.n - 1}통` : ''].filter(Boolean).join(' · '), ad ? '' : null, s.mail.at),
          ad ? { act: actBtn('정리', 'svc-tidy', `data-key="${esc(s.domain)}" aria-expanded="${st.tidy === s.domain}"`) } : {});
        if (!ad || st.tidy !== s.domain) return row;
        // 광고만 오는 곳: 수신거부하거나, 그곳에서 온 메일을 프로모션함이나 스팸메일함으로 한꺼번에 옮긴다.
        const inbox = (s.box.INBOX || []).length, promo = (s.box.PROMOTION || []).length, key = s.domain;
        const where = [inbox ? `받은메일함에 ${inbox}통` : '', promo ? `프로모션함에 ${promo}통` : ''].filter(Boolean).join(', ');
        return row + `<div class="tidy">${assist({ tip: { tag: '광고', text: `${s.label}에서 온 메일이 ${where || '다른 메일함에만'} 있어요.`, acts: [
          { label: '수신거부', act: 'tip-unsub', data: { id: s.mail.id } },
          inbox && { label: `프로모션함으로 옮기기`, act: 'svc-move', data: { key, to: 'PROMOTION', name: '프로모션함' } },
          inbox + promo && { label: '스팸메일함으로 옮기기', act: 'svc-move', data: { key, to: 'SPAM', name: '스팸메일함' } },
        ].filter(Boolean) } })}</div>`;
      }).join('');
    }
    return h;
  }

  function vLedger(st) {
    const d = st.data, now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const cur = d.purchases.filter((p) => p.time >= start), prev = d.purchases.filter((p) => p.time < start);
    const by = {};
    for (const p of cur) by[p.merchant] = (by[p.merchant] || 0) + p.amount;
    const top = Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => `${esc(k)} ${won(v)}`).join(', ');
    const mo = now.getMonth() + 1;
    let h = notice('가계부', `${mo}월에 쓴 돈 <b>${won(d.monthTotal)}</b> · 결제 ${d.monthCount}건${top ? ' · ' + top : ''}`);
    const row = (p) => line(p, cols(p.merchant, tagOf(p.card ? '카드 결제' : p.viaPg ? '대행결제' : '결제'), p.subject, [p.dupes > 1 ? `같은 결제를 알리는 메일 ${p.dupes}통을 합쳤어요` : '', p.fx ? `${esc(p.fx)}, 오늘 환율로 환산` : ''].filter(Boolean).join(' · '), (p.fx ? '약 ' : '') + won(p.amount), p.time));
    if (!d.purchases.length) return h + note('최근 한 달 동안 메일로 받은 영수증이 없어요.');
    if (cur.length) h += sec(`${mo}월`) + cur.map(row).join('') + `<div class="row pad" style="background:#fafafa;font-weight:700;color:#111"><span class="sj">${mo}월 합계</span><span class="amt">${won(d.monthTotal)}</span><span class="dt"></span></div>`;
    if (prev.length) h += sec('지난달 (최근 한 달 안)') + prev.map(row).join('');
    return h + note('메일로 받은 영수증과 결제 알림만 모았어요. 오프라인 카드 결제는 빠져 있어요.');
  }

  function vAds(st) {
    const d = st.data;
    let h = notice('광고', `광고 ${d.ads.total}통을 ${d.ads.campaigns.length}묶음으로 모았어요.`);
    if (!d.ads.total) return h + note('쌓인 광고가 없어요.');
    // 줄을 누르면 묶음에서 가장 최근에 온 광고를 연다. 지울 묶음은 왼쪽 상자로 고른다.
    h += d.ads.campaigns.map((c) => {
      const meta = c.soft ? 'AI 판단, 확실하지 않아요' : c.senders > 1 ? '이름만 바꿔 반복' : '';
      return line({ id: c.latestId, folderId: (c.folders || {})[c.latestId] }, cols(c.senders > 1 ? `발신자 ${c.senders}곳` : c.senderNames[0] || '', tagOf(c.count + '통'), c.title, meta, '', c.latest),
        { left: `<label class="ck" title="지울 광고로 고르기"><input type="checkbox" data-act="ad-toggle" data-key="${esc(c.key)}" ${st.adSel.has(c.key) ? 'checked' : ''} aria-label="지울 광고로 고르기: ${esc(c.title)}"></label>`, act: actBtn('수신거부', 'ad-unsub', `data-key="${esc(c.key)}"`) });
    }).join('');
    return h + note('같은 내용의 광고를 한 줄로 묶었어요. 줄을 누르면 가장 최근에 온 광고를 보여 줘요. "수신거부"를 누르면 그 광고의 수신거부 페이지를 새 탭으로 열어요. AI만 광고로 본 묶음은 선택하지 않고 남겨 둬요. 결제·금융 메일은 광고로 묶지 않아요.');
  }
  function adsBar(st) {
    const n = st.data.ads.campaigns.filter((c) => st.adSel.has(c.key)).reduce((a, c) => a + c.count, 0);
    return `<button type="button" class="pri" data-act="ad-clean" ${n ? '' : 'disabled'}>선택한 ${n}통 삭제</button><button type="button" class="tb" data-act="ad-all">전체 선택</button><span class="hint">휴지통으로 옮겨요. 바로 되돌릴 수 있어요.</span>`;
  }

  // 따로 묶은 알림 함. 최근 메일부터 한 줄로 보여 주고, 제목 앞 꼬리표([저장소] 등)가 여러 가지면 꼬리표 단추로 골라 본다.
  function vGroup(st, g) {
    const n = unread(g), T = HMA.engine.topicOf;
    const by = new Map();
    for (const m of g.mails) { const t = T(m.subject); if (t) by.set(t, (by.get(t) || 0) + 1); }
    const topics = [...by.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);
    const sel = st.groupTopic && by.has(st.groupTopic) ? st.groupTopic : '';
    const short = (t) => t.split('/').pop();
    let h = notice('묶은 알림', `${esc(g.name)} ${g.mails.length}통${n ? ` · 안 읽은 메일 ${n}통` : ''} · 보낸 곳 ${esc(g.key)}`);
    if (!g.mails.length) return h + note('지금 살펴본 범위에는 이 함에 들 메일이 없어요.');
    if (topics.length > 1) h += `<div style="display:flex;flex-wrap:wrap;gap:2px;padding:8px 0 8px 7px;border-bottom:1px solid #f2f2f2">${[['', `전체 ${g.mails.length}`]].concat(topics.map(([t, c]) => [t, `${short(t)} ${c}`])).map(([k, label]) => `<button type="button" class="tb${sel === k ? ' on' : ''}" data-act="group-topic" data-t="${esc(k)}" title="${esc(k)}">${esc(label)}</button>`).join('')}</div>`;
    const xs = sel ? g.mails.filter((m) => T(m.subject) === sel) : g.mails;
    const row = (m) => {
      const t = T(m.subject), subj = t && topics.length > 1 ? String(m.subject).replace('[' + t + ']', '').replace(/\s+/g, ' ').trim() : m.subject;
      return line(m, cols(m.from.name || m.from.addr, t && topics.length > 1 && !sel ? tagOf(short(t)) : '', subj, '', null, HMA.engine.parseTime(m.recvTime)), { bold: (m.labelIds || []).includes('UNREAD') && !st.seen.has(m.id) });
    };
    h += xs.slice(0, 100).map(row).join('');
    if (xs.length > 100) h += note(`최근 100통만 보여 줘요. 나머지 ${xs.length - 100}통은 다음 메일 편지함에 그대로 있어요.`);
    return h + note('메일은 받은메일함에 그대로 있어요. 이 함의 메일은 살펴볼 메일 수에 세지 않고, 마감·가계부 같은 분석에서도 빼요.');
  }

  function vSettings(st) {
    const p = st.prefs, c = st.cfg;
    const chars = CHARS.map((x) => `<button type="button" class="pick${p.ch === x.id ? ' on' : ''}" data-act="pick-char" data-ch="${x.id}" aria-pressed="${p.ch === x.id}"><img src="${charSrc(x.id)}" alt=""><span>${x.name}</span></button>`).join('');
    const counts = [500, 1000, 2000, 5000].map((n) => `<option value="${n}" ${p.count === n ? 'selected' : ''}>최근 ${n.toLocaleString('ko-KR')}통</option>`).join('');
    const ck = 'style="width:16px;height:16px;margin:0;accent-color:#1e84ff"';
    return `<h1 style="margin:0;font-size:18px;height:32px;display:flex;align-items:center">환경설정 <span style="color:#757575;font-weight:400;margin:0 8px">›</span> Agent 분류함</h1>
<div class="set">
<div class="srow"><label for="s-show">Agent 분류함 사용</label><div class="ct"><input id="s-show" type="checkbox" data-act="set-show" ${p.show ? 'checked' : ''} ${ck}><small>왼쪽 메뉴에 Agent 분류함을 보여 줘요.</small></div></div>
<div class="srow" style="min-height:96px"><div class="lb">둥둥이 캐릭터</div><div class="ct">${chars}<small>오른쪽 아래에 떠 있는 Agent 버튼이에요.</small></div></div>
<div class="srow"><label for="s-count">살펴볼 메일</label><div class="ct"><select id="s-count" class="inp" data-act="set-count">${counts}</select><small>많이 살펴볼수록 처음 정리하는 데 시간이 더 걸려요. GitHub·GitLab 저장소 알림과 따로 묶은 알림은 세지 않고 빼요. 이보다 오래된 두 달 치 메일은 제목과 보낸 곳만 보고 결제·청구·구독 메일을 150통까지 더 읽어요.</small></div></div>
<div class="srow"><label for="s-ai">AI 분류</label><div class="ct"><input id="s-ai" type="checkbox" data-act="set-ai" ${c.enabled ? 'checked' : ''} ${ck}><small>Solar Mini 4.5가 메일을 읽고 분류해요. 기본으로 켜져 있고, 아래에 API 키를 넣으면 동작해요.</small></div></div>
<div class="srow"><label for="s-key">Upstage API 키</label><div class="ct"><input id="s-key" class="inp" type="password" data-field="key" value="${esc(c.key)}" placeholder="up_로 시작하는 키" autocomplete="off" style="width:300px"><small>이 브라우저에만 보관해요.</small></div></div>
<div class="note" style="padding-left:200px;border-bottom:1px solid #f2f2f2">API 키를 넣으면 광고 표시가 없는 메일의 발신자, 제목, 본문 앞 700자를 Upstage로 보내요.<br>"(광고)" 메일과 프로모션함 메일은 보내지 않아요.<br>AI 결과는 분류와 초안 작성에만 쓰고, 메일을 보내거나 지우는 일은 AI가 하지 않아요.</div>
<div style="display:flex;align-items:center;gap:8px;padding-top:20px"><button type="button" class="pri" style="height:36px;padding:0 20px;font-size:14px" data-act="set-save">저장</button><button type="button" class="chip" style="height:36px;padding:0 20px" data-act="close">닫기</button><button type="button" data-act="wipe" style="margin-left:auto;height:36px;border:0;background:none;color:#c0271f;font-size:13px;text-decoration:underline;cursor:pointer">분석 결과와 API 키 지우기</button></div>
</div>`;
  }

  // 샘플 편지함에서만 쓰는 메일쓰기 화면. 실제 다음 메일에서는 다음 메일의 메일쓰기 창에 넣는다.
  function vCompose(st) {
    const c = st.composeMock;
    return `<div style="display:flex;align-items:center;gap:4px;height:32px"><button type="button" class="chip" style="border-color:#111;font-weight:700" data-act="mock-send">보내기</button><button type="button" class="tb" data-act="close">닫기</button></div>
<div class="agentbox"><div style="flex:1;min-width:0;line-height:1.6"><span class="tag b">Agent</span><b>메일을 써서 넣어 뒀어요.</b><br><span style="font-size:13px;color:#414141">확인하고 보내기만 누르면 돼요. Agent는 보내기를 누르지 않아요. 여기는 샘플 화면이라 실제로 보내지지 않아요.</span></div></div>
<div class="cmp"><div>받는사람</div><div><span style="border:1px solid rgba(0,0,0,.2);border-radius:3px;padding:2px 8px">${esc(c.toName ? `${c.toName} <${c.to}>` : c.to)}</span></div></div>
<div class="cmp"><div>제목</div><div>${esc(c.subject)}</div></div>${st.draft && st.draft.placed && st.draft.options.length > 1 ? `<div style="margin-top:12px">${replyBar({ options: st.draft.options, pick: st.draft.pick }, 'data-act', 'draft-pick')}</div>` : ''}
<div style="margin-top:14px;border-top:1px solid #e0e0e0;padding:18px 4px;max-width:700px;line-height:1.85;white-space:pre-wrap;overflow-y:auto">${esc(c.body)}${c.quote ? `\n\n${esc(c.quote.head)}<div style="margin-left:6px;padding-left:10px;border-left:2px solid #ccc;color:#555">${esc(c.quote.text)}</div>` : ''}</div>`;
  }

  // 메일 한 통을 Agent 화면 안에서 보여 준다. 본문은 스크립트가 돌지 않는 틀 안에 넣는다.
  // 위 단추 줄에는 어느 메일에나 있는 것만 두고, 메일 내용에 따라 달라지는 일(일정 추가, 챙겼어요 등)은 도움 칸에 둔다.
  // 연 메일을 돕는 칸: 긴 메일·대화의 요약과, 메일 내용에 맞는 다음 행동 한 줄.
  // a: { summary: 'loading' | [줄, ...] | null, tip: { tag, text, acts: [{ label, act, data } | { label, href }] } | null }
  // attr: 단추에 붙일 속성 이름. Agent 화면은 data-act, 다음 메일 화면에 끼워 넣을 때는 data-hma.
  function assist(a, attr = 'data-act') {
    const s = a && a.summary, tip = a && a.tip;
    if (!s && !tip) return '';
    const sum = !s ? '' : `<div class="hma-as-sum"><b>Agent 요약</b>${s === 'loading' ? '<span class="hma-as-wait">요약하는 중이에요…</span>' : s.map((l) => `<div>· ${esc(l)}</div>`).join('')}</div>`;
    const btn = (b) => (b.href
      ? `<a class="hma-as-b" href="${esc(b.href)}" target="_blank" rel="noopener noreferrer">${esc(b.label)}</a>`
      : `<button type="button" class="hma-as-b" ${attr}="${esc(b.act)}"${Object.entries(b.data || {}).map(([k, v]) => ` data-${k}="${esc(v)}"`).join('')}>${esc(b.label)}</button>`);
    const line = !tip ? '' : `<div class="hma-as-tip"><span class="hma-as-tag">${esc(tip.tag)}</span><span class="hma-as-txt">${esc(tip.text)}</span>${tip.acts.map(btn).join('')}</div>`;
    return `<div class="hma-as">${sum}${line}</div>`;
  }
  // 답장 칸 위에 붙는 답장 후보. 누르면 그 답을 답장 칸에 써 넣는다.
  // r: 'loading' | { options: [{ label, body }], pick }
  function replyBar(r, attr = 'data-act', act = 'reply-pick') {
    if (!r) return '';
    const inner = r === 'loading'
      ? '<span class="hma-as-wait">답장 후보를 쓰는 중이에요…</span>'
      : r.options.map((o, i) => `<button type="button" class="hma-as-b${i === r.pick ? ' on' : ''}" ${attr}="${act}" data-i="${i}" aria-pressed="${i === r.pick}">${esc(o.label)}</button>`).join('') + `<span class="hma-as-wait">${r.pick >= 0 ? '다른 답으로 바꿀 수 있어요. 보내기는 직접 눌러요.' : '누르면 답장을 써 넣어요. 보내기는 직접 눌러요.'}</span>`;
    return `<div class="hma-as hma-rp"><span class="hma-as-tag">Agent 답장</span>${inner}</div>`;
  }
  function vMail(st) {
    const x = st.mail;
    const doc = `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src https: data:; style-src 'unsafe-inline'; font-src https: data:"><base target="_blank"><style>body{margin:0;padding:4px 2px;font:14px/1.6 AppleSDGothicNeo-Regular,'Malgun Gothic',sans-serif;color:#111;word-break:break-word}img{max-width:100%;height:auto}table{max-width:100%}</style>${x.html || ''}`;
    const body = x.error ? note(esc(x.error)) : x.html == null ? note('메일을 불러오는 중이에요') : `<iframe class="mailbody" sandbox="allow-popups allow-popups-to-escape-sandbox" referrerpolicy="no-referrer" title="메일 본문" srcdoc="${esc(doc)}"></iframe>`;
    return `<div class="tbar"><button type="button" class="tb" data-act="mail-back">‹ 목록</button>${x.folder === 'SENT' || /no-?reply|donotreply|do-not-reply/i.test(x.addr || '') ? '' : `<button type="button" class="tb" data-act="reply" data-id="${esc(x.id)}">답장 쓰기</button>`}<button type="button" class="tb" data-act="mail-orig" style="margin-left:auto">다음 메일에서 열기</button></div>
<div class="mailhead"><h1>${esc(x.subject || '(제목 없음)')}</h1><div><b>${esc(x.name || x.addr || '')}</b>${x.name && x.addr ? ` &lt;${esc(x.addr)}&gt;` : ''}<span>${x.time ? stamp(x.time) : ''}</span></div></div><div id="mail-assist">${assist(x.assist)}</div>${body}`;
  }
  function view(st) {
    if (!st.open) return '';
    const pos = `left:${st.rect.left}px;top:${st.rect.top}px`;
    if (st.tab === 'settings') return `<div class="view" style="${pos}">${vSettings(st)}</div>`;
    if (st.tab === 'compose' && st.composeMock) return `<div class="view" style="${pos}">${vCompose(st)}</div>`;
    const m = model(st);
    const chips = `<div class="chips" style="flex-wrap:wrap">${BOXES.map((b) => `<button type="button" class="chip${st.tab === b.id ? ' on' : ''}" data-act="tab" data-tab="${b.id}">${b.name}${m && m.counts[b.id] ? ' ' + m.counts[b.id] : ''}</button>`).join('')}${(st.groups || []).map((g) => `<button type="button" class="chip${st.tab === 'g:' + g.key ? ' on' : ''}" data-act="tab" data-tab="g:${esc(g.key)}">${esc(g.name)}</button>`).join('')}<button type="button" class="round" data-act="tab" data-tab="settings" aria-label="Agent 분류함 설정">${svg(ICON.gear)}</button></div>`;
    if (st.mail) return `<div class="view" style="${pos}">${chips}${vMail(st)}</div>`;
    let bar = '', body = '';
    if (st.error) body = notice('오류', esc(st.error)) + note('<button type="button" class="chip" data-act="refresh">다시 시도</button>');
    else if (!m) body = notice('Agent', esc(st.progress || '편지함을 살펴보는 중이에요'));
    else {
      if (st.tab === 'due') bar = dueBar(st, m);
      if (st.tab === 'ads') bar = adsBar(st);
      if (st.tab === 'ledger') bar = '<button type="button" class="tb" data-act="csv">표로 내보내기</button>';
      const g = (st.groups || []).find((x) => 'g:' + x.key === st.tab);
      if (g) bar = `<button type="button" class="tb" data-act="group-off" data-key="${esc(g.key)}">묶음 풀기</button><span class="hint">풀면 이 메일들을 다시 살펴보고 분석해요.</span>`;
      body = g ? vGroup(st, g) : st.tab.startsWith('g:') ? note('이 묶음은 풀렸어요.') : st.tab === 'today' ? vToday(st, m) : st.tab === 'due' ? vDue(st, m) : st.tab === 'subs' ? vSubs(st) : st.tab === 'ledger' ? vLedger(st) : vAds(st);
      if (st.aiNote) body += note(esc(st.aiNote));
    }
    const min = st.loadedAt ? Math.floor((Date.now() - st.loadedAt) / 60000) : null;
    const age = st.loading || min == null ? '' : `<span style="margin-left:auto;color:#999;font-size:12px">${min < 1 ? '방금' : min < 60 ? min + '분 전' : Math.floor(min / 60) + '시간 전'}</span>`;
    bar += age + `<button type="button" class="tb" data-act="refresh" style="${age ? '' : 'margin-left:auto'}"${st.loading ? ' disabled' : ''}>${st.loading ? '새 메일 확인 중…' : '새로고침'}</button>`;
    return `<div class="view" style="${pos}">${chips}<div class="tbar">${bar}</div><div class="list" data-scroll>${body}</div></div>`;
  }

  // ---------- 둥둥이와 시키기 창 ----------
  const EXAMPLES = ['오늘 온 메일 중에 중요한 것만 알려 줘', '쿠팡에서 온 메일 찾아 줘', '이번 달에 얼마 썼어?', '어제 주문한 거 환불 요청 메일 써 줘'];
  function popDraft(st) {
    const d = st.draft;
    if (d.loading) return `<div style="padding:18px 0;color:#414141">${esc(d.loading)}</div>`;
    if (d.error) return `<div style="padding:14px 0;color:#414141;line-height:1.7">${esc(d.error)}</div><div style="display:flex;gap:8px">${d.needAi ? '<button type="button" class="pri" data-act="tab" data-tab="settings">설정 열기</button>' : ''}<button type="button" class="chip" data-act="ask-back">다시 시키기</button></div>`;
    if (d.chat) return popChat(st);
    const opts = d.options.length > 1 ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 2px">${d.options.map((o, i) => `<button type="button" class="chip sm${i === d.pick ? ' on' : ''}" data-act="draft-pick" data-i="${i}">${esc(o.label)}</button>`).join('')}</div>` : '';
    if (d.placed) return `<div style="font-size:13px;color:#414141;margin:8px 0 2px;line-height:1.6">메일쓰기 창에 넣었어요. 다른 답으로 바꿀 수 있어요.</div>${opts}`;
    return `<div style="font-size:13px;color:#414141;margin:8px 0 6px;line-height:1.6">${esc(d.note || '초안을 써 뒀어요. 고쳐 쓴 다음 메일쓰기 창에 넣으세요.')}</div>
<div class="kv"><span>받는사람</span><span>${esc(d.toName ? `${d.toName} <${d.to}>` : d.to || '찾지 못했어요. 직접 넣어 주세요.')}</span></div>
<div class="kv"><span>제목</span><span>${esc(d.subject)}</span></div>${opts}
<label class="fl" for="draft-body">본문</label><textarea id="draft-body" class="ta" data-field="draft">${esc(d.options[d.pick].body)}</textarea>
<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button type="button" class="pri" data-act="draft-put">메일쓰기 창에 넣기</button><button type="button" class="chip" data-act="draft-copy">본문 복사</button>${d.srcId ? `<button type="button" class="chip" data-act="open" data-id="${esc(d.srcId)}" data-folder="${esc(d.srcFolder)}">원문 보기</button>` : ''}</div>
<span class="fl">Agent는 보내기를 누르지 않아요. 확인하고 직접 보내 주세요.</span>`;
  }
  // 대화: 묻고 답한 것을 위에 쌓고, 맨 아래 입력창에서 바로 이어서 시킨다.
  function popChat(st) {
    const mail = (x) => `<button type="button" class="ex" data-act="open" data-id="${esc(x.id)}" data-folder="${esc(x.folderId)}" style="display:flex;gap:8px;align-items:baseline"><b style="flex:none;max-width:110px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.sender)}</b><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.subject)}</span><span style="flex:none;font-size:12px;color:rgba(17,17,17,.5)">${stamp(x.time).slice(0, 8)}</span></button>`;
    const turns = st.chat.map((t) => `<div style="font-size:12px;color:#757575;margin-top:10px">${esc(t.q)}</div>${t.a == null ? '<div style="font-size:14px;color:#757575;margin:4px 0 8px">편지함을 살펴보고 있어요…</div>' : `<div style="font-size:14px;line-height:1.6;margin:4px 0 8px">${esc(t.a)}</div>${t.found && t.found.length ? `<div style="border-top:1px solid #f2f2f2">${t.found.map(mail).join('')}</div>` : ''}`}`).join('');
    const busy = st.chat.some((t) => t.a == null);
    return `<div id="chat" style="max-height:340px;overflow-y:auto">${turns}</div>
<div style="display:flex;gap:8px;margin-top:10px"><input id="ask" class="inp" data-field="ask" value="${esc(st.askText)}" aria-label="이어서 시킬 일" placeholder="이어서 물어보기" style="flex:1;min-width:0;height:40px;border-color:#1e84ff"><button type="button" class="pri" style="height:40px;font-size:14px" data-act="ask-go"${busy ? ' disabled' : ''}>시키기</button></div>
<button type="button" class="ex" data-act="ask-back" style="font-size:12px;color:#757575;margin-top:4px">대화 지우고 처음으로</button>`;
  }
  function popAsk(st) {
    return `<div style="display:flex;gap:8px;margin-top:10px"><input id="ask" class="inp" data-field="ask" value="${esc(st.askText)}" aria-label="Agent에게 시킬 일" placeholder="메일 찾기, 물어보기, 메일 쓰기" style="flex:1;min-width:0;height:40px;border-color:#1e84ff"><button type="button" class="pri" style="height:40px;font-size:14px" data-act="ask-go">시키기</button></div>
<div style="font-size:12px;font-weight:700;color:#757575;margin-top:14px">이렇게 시켜 보세요</div>
${EXAMPLES.map((e) => `<button type="button" class="ex" data-act="ask-ex" data-text="${esc(e)}">${esc(e)}</button>`).join('')}
<span class="fl">메일을 찾고, 편지함에 대해 답하고, 메일을 써 둬요. 보내기와 지우기는 직접 눌러요.</span>`;
  }
  function float(st) {
    let pop = '';
    const head = (t) => `<div style="display:flex;align-items:center"><h2>${t}</h2><button type="button" class="x" data-act="pop-close" aria-label="닫기">✕</button></div>`;
    if (st.pop === 'ask') pop = `<div class="pop" role="dialog" aria-label="Agent에게 시키기">${head(st.draft ? esc(st.draft.title || 'Agent가 쓴 메일') : 'Agent에게 시키기')}${st.draft ? popDraft(st) : popAsk(st)}</div>`;
    else if (st.offer && st.prefs.seenIntro) {
      const o = st.offer;
      pop = `<div class="pop" role="dialog" aria-label="알림 묶기 제안" style="width:380px">${head('자주 오는 알림을 묶을까요?')}
<div style="margin-top:8px;line-height:1.6">최근 ${o.days}일 동안 같은 곳에서 <b>${o.count}통</b>이 왔어요${o.unread >= o.count * 0.7 ? '. 대부분 아직 안 읽으셨어요' : ''}. <b>${esc(o.name)}</b> 함으로 따로 묶어 둘까요?</div>
<div style="font-size:12px;color:#757575;margin-top:6px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(o.key)} · ${esc(o.sample)}</div>
<div style="display:flex;gap:8px;margin-top:12px"><button type="button" class="pri" data-act="group-yes">묶기</button><button type="button" class="chip" data-act="group-no">괜찮아요</button></div>
<span class="fl">메일은 옮기거나 지우지 않아요. 왼쪽 Agent 분류함에 함이 생기고, 이 메일들은 분석에서 빼요.</span></div>`;
    }
    const toast = st.toast ? `<div class="toast" role="status"><span>${esc(st.toast.text)}</span>${st.toast.undo ? '<button type="button" data-act="undo">되돌리기</button>' : ''}</div>` : '';
    const otp = st.otp ? `<div class="toast" role="status" style="bottom:150px"><span>${esc(st.otp.sender)} 인증번호 <b style="font-size:16px;letter-spacing:1px">${esc(st.otp.code)}</b></span><button type="button" data-act="otp-copy">복사</button><button type="button" data-act="otp-close" aria-label="닫기">✕</button></div>` : '';
    const bub = st.pop ? '' : `<button type="button" class="bub" data-act="${st.prefs.seenIntro ? 'fab' : 'demo'}">${st.prefs.seenIntro ? 'Agent에게 시키기' : 'Agent 분류함이 생겼어요 · 데모 보기'}</button>`;
    return `${pop}${otp}${toast}<div class="float">${bub}<button type="button" class="fab" data-act="fab" aria-label="Agent에게 시키기"><img src="${charSrc(st.prefs.ch)}" alt=""></button></div>`;
  }

  // ---------- 데모 카드 ----------
  const SLIDES = [
    { title: '오늘 챙길 것', desc: '오늘 놓치면 손해 보는 메일만 골라서 맨 위에 보여 줘요. 답장이 필요한 메일과 처리할 요청(공유 요청, 일정 변경 제안)도 여기에 모여요.', ex: [['오늘 마감', '[가정통신문] 방과후학교 신청 안내', ''], ['D-1', '[밀리의서재] 정기결제 예정 안내', '9,900원'], ['답장', '전세 계약 갱신 의사 확인 부탁드립니다', '답장 쓰기 ›']] },
    { title: '마감·납부', desc: '납부일, 자동 결제일, 신청 마감을 날짜순으로 모아요. 메일마다 며칠 남았는지와 금액이 붙어요.', ex: [['D-2', 'Notion 무료 체험이 3일 후 종료됩니다', '14,000원'], ['D-3', 'KT 통신요금 청구서', '67,430원'], ['D-8', '자동차세 납부 안내', '213,400원']] },
    { title: '구독관리', desc: '매달 돈이 나가는 구독을 한곳에 모으고, 해지·관리 페이지로 바로 갈 수 있어요.', ex: [['인상', '넷플릭스 · 요금 인상 예정', '월 15,500원'], ['내일', '밀리의서재 · 내일 결제', '월 9,900원'], ['합계', '돈이 나가는 구독 6개', '월 66,590원']] },
    { title: '가계부', desc: '영수증과 결제 알림 메일을 모아 이번 달에 쓴 돈을 더해 줘요. 같은 결제를 알리는 메일은 하나로 합쳐요.', ex: [['결제', '[쿠팡] 주문하신 내역을 확인해주세요', '69,120원'], ['대행결제', '[토스페이먼츠] 결제 내역 안내 — 마켓컬리', '42,300원'], ['합계', '이번 달에 쓴 돈 · 결제 5건', '160,210원']] },
    { title: '광고 모음', desc: '이름만 바꿔 반복해서 오는 광고를 한 줄로 묶어요. 체크하고 한 번에 지우면 되고, 바로 되돌릴 수 있어요.', ex: [['9통', '(광고)인터넷 가입 최대 120만원', '발신자 8곳'], ['7통', '(광고)월3천원으로 타이어 교체', '발신자 5곳'], ['5통', '(광고)49% 선착순 할인', '발신자 3곳']] },
    { title: 'Agent에게 시키기', desc: '오른쪽 아래 캐릭터를 누르고 말로 시키세요. 메일을 써서 보내기 직전까지 준비해 두고, 보내기는 직접 눌러요. 메일은 읽기만 하고, 옮길 때는 먼저 물어봐요.', ex: [['나', '"어제 주문한 거 환불 요청 메일 써 줘"', ''], ['Agent', '주문 메일을 찾아 받는사람, 제목, 본문을 채워요', ''], ['나', '내용을 확인하고 보내기', '']] },
  ];
  function demo(st) {
    if (st.demo == null) return '';
    const i = st.demo, s = SLIDES[i], last = i === SLIDES.length - 1;
    return `<div class="dim" data-act="demo-close"><div class="card" role="dialog" aria-label="Agent 분류함 데모" data-stop>
<div style="display:flex;align-items:center;gap:14px"><img src="${charSrc(st.prefs.ch)}" alt="" style="width:52px;height:52px;border-radius:26px"><div style="flex:1"><div style="font-size:12px;color:#757575">Agent 분류함 데모 · ${i + 1} / ${SLIDES.length}</div><h1>${s.title}</h1></div><button type="button" class="x" data-act="demo-close" aria-label="데모 닫기">✕</button></div>
<div style="margin-top:14px;line-height:1.7;color:#414141;min-height:72px">${s.desc}</div>
<div style="margin-top:12px;border:1px solid #e0e0e0;border-radius:4px;padding:0 4px">${s.ex.map(([t, x, a]) => `<div class="row" style="padding:0 10px;min-height:44px"><span class="sj" style="color:#111"><span class="tag b">${t}</span>${esc(x)}</span><span class="amt">${a}</span></div>`).join('')}</div>
<div style="display:flex;align-items:center;margin-top:18px"><button type="button" class="chip" data-act="demo-prev" ${i ? '' : 'disabled'}>‹ 이전</button><div class="dots">${SLIDES.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>${last ? '<button type="button" class="pri" data-act="demo-done">오늘 챙길 것 열기</button>' : '<button type="button" class="pri" data-act="demo-next">다음 ›</button>'}</div>
</div></div>`;
  }

  HMA.ui = { CSS, PAGE_CSS, BOXES, CHARS, SLIDES, model, menu, view, float, demo, assist, replyBar, won, day, stamp };
})();
