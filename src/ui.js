// 패널 화면. 다음 메일 화면의 스타일과 섞이지 않도록 Shadow DOM 안에 그린다.
(function () {
  const HMA = (globalThis.HMA = globalThis.HMA || {});

  const CSS = `
:host { all: initial; }
* { box-sizing: border-box; margin: 0; padding: 0; }
.root {
  --bg: #f6f7f9; --card: #ffffff; --ink: #14171f; --sub: #5b6474; --faint: #8a93a3; --line: #e6e9ef;
  --accent: #2b62f6; --accent-soft: #eaf0ff; --red: #e5484d; --red-soft: #ffecec; --orange: #e8730c; --orange-soft: #fff1e3;
  --amber: #a16a00; --amber-soft: #fff6d6; --violet: #6b4fd8; --violet-soft: #f0ecff; --green: #1a8f5c; --green-soft: #e4f6ed;
  --shadow: 0 18px 50px rgba(15, 23, 42, .18), 0 2px 8px rgba(15, 23, 42, .08);
  font-family: -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Pretendard", "Noto Sans KR", "Malgun Gothic", sans-serif;
  font-size: 14px; line-height: 1.45; color: var(--ink); -webkit-font-smoothing: antialiased; letter-spacing: -0.01em;
}
@media (prefers-color-scheme: dark) {
  .root { --bg: #111318; --card: #1b1e26; --ink: #f1f3f7; --sub: #a7afbd; --faint: #7d8696; --line: #2a2e39;
    --accent: #6f95ff; --accent-soft: #1d2740; --red: #ff6b6f; --red-soft: #3a1d1f; --orange: #ff9a45; --orange-soft: #38260f;
    --amber: #f0c04a; --amber-soft: #33290d; --violet: #a591ff; --violet-soft: #272045; --green: #4fd195; --green-soft: #12301f;
    --shadow: 0 18px 50px rgba(0,0,0,.55); }
}
button { font: inherit; color: inherit; background: none; border: 0; cursor: pointer; }
button:focus-visible, a:focus-visible, [tabindex]:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; border-radius: 8px; }
svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; flex: none; }

.launcher { position: fixed; right: 22px; bottom: 22px; z-index: 2147483000; display: flex; align-items: center; gap: 8px;
  height: 46px; padding: 0 16px 0 14px; border-radius: 23px; background: var(--ink); color: var(--bg); box-shadow: var(--shadow);
  font-weight: 650; font-size: 14px; transition: transform .15s ease; }
.launcher:hover { transform: translateY(-2px); }
.launcher .badge { min-width: 22px; height: 22px; padding: 0 6px; border-radius: 11px; background: var(--red); color: #fff; font-size: 12px;
  display: inline-flex; align-items: center; justify-content: center; }
.launcher.hidden { display: none; }

.panel { position: fixed; top: 0; right: 0; z-index: 2147483001; width: 432px; max-width: 100vw; height: 100vh; background: var(--bg);
  box-shadow: var(--shadow); display: flex; flex-direction: column; transform: translateX(105%); transition: transform .22s cubic-bezier(.2,.8,.2,1); }
.panel.open { transform: none; }
@media (prefers-reduced-motion: reduce) { .panel, .launcher { transition: none; } }

.head { padding: 16px 18px 0; background: var(--card); border-bottom: 1px solid var(--line); }
.head-row { display: flex; align-items: center; gap: 8px; }
.brand { font-size: 16px; font-weight: 750; flex: 1; display: flex; align-items: center; gap: 8px; }
.brand i { width: 26px; height: 26px; border-radius: 8px; background: var(--accent); color: #fff; display: inline-flex; align-items: center; justify-content: center; font-style: normal; }
.brand i svg { width: 15px; height: 15px; stroke-width: 2.2; }
.icon-btn { width: 32px; height: 32px; border-radius: 8px; display: inline-flex; align-items: center; justify-content: center; color: var(--sub); }
.icon-btn:hover { background: var(--bg); color: var(--ink); }
.mode { display: inline-flex; padding: 2px; border-radius: 9px; background: var(--bg); font-size: 12px; font-weight: 600; }
.mode button { padding: 4px 9px; border-radius: 7px; color: var(--sub); }
.mode button[aria-pressed="true"] { background: var(--card); color: var(--ink); box-shadow: 0 1px 2px rgba(0,0,0,.12); }
.tabs { display: flex; gap: 2px; margin-top: 12px; }
.tab { flex: 1; padding: 9px 0 10px; font-size: 13px; font-weight: 600; color: var(--faint); border-bottom: 2px solid transparent; white-space: nowrap; }
.tab:hover { color: var(--ink); }
.tab[aria-selected="true"] { color: var(--ink); border-bottom-color: var(--ink); }
.tab small { margin-left: 3px; font-size: 11px; font-weight: 700; color: var(--accent); }

.body { flex: 1; overflow-y: auto; padding: 16px 16px 28px; scrollbar-width: thin; }
.foot { padding: 9px 16px; font-size: 11.5px; color: var(--faint); background: var(--card); border-top: 1px solid var(--line); display: flex; align-items: center; gap: 6px; }
.foot svg { width: 13px; height: 13px; }

h2 { font-size: 21px; font-weight: 750; letter-spacing: -0.03em; line-height: 1.3; }
h2 em { font-style: normal; color: var(--accent); }
.lede { color: var(--sub); margin-top: 4px; font-size: 13.5px; }
.sec { margin-top: 22px; }
.sec-h { display: flex; align-items: baseline; gap: 8px; margin: 0 2px 8px; }
.sec-h b { font-size: 13px; font-weight: 700; }
.sec-h span { font-size: 12px; color: var(--faint); }
.sec-h .more { margin-left: auto; font-size: 12px; font-weight: 600; color: var(--accent); }

.list { background: var(--card); border: 1px solid var(--line); border-radius: 14px; overflow: hidden; }
.item { display: flex; align-items: center; gap: 12px; padding: 12px 12px 12px 14px; cursor: pointer; }
.item + .item { border-top: 1px solid var(--line); }
.item:hover { background: color-mix(in srgb, var(--accent-soft) 45%, transparent); }
.item .main { flex: 1; min-width: 0; }
.item .t { font-weight: 650; display: flex; align-items: center; gap: 6px; }
.item .t .name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.item .s { font-size: 12.5px; color: var(--sub); margin-top: 1px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.item .s b { color: var(--ink); font-weight: 650; }
.tag { flex: none; font-size: 11px; font-weight: 650; padding: 1px 6px; border-radius: 5px; background: var(--bg); color: var(--sub); }
.dd { flex: none; width: 48px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 750; text-align: center; line-height: 1.1; }
.dd.red { background: var(--red-soft); color: var(--red); } .dd.orange { background: var(--orange-soft); color: var(--orange); }
.dd.amber { background: var(--amber-soft); color: var(--amber); } .dd.gray { background: var(--bg); color: var(--sub); }
.dd.violet { background: var(--violet-soft); color: var(--violet); font-size: 11.5px; } .dd.green { background: var(--green-soft); color: var(--green); }
.check { flex: none; width: 30px; height: 30px; border-radius: 15px; border: 1.5px solid var(--line); color: var(--faint); display: inline-flex; align-items: center; justify-content: center; }
.check:hover { border-color: var(--green); color: var(--green); background: var(--green-soft); }
.check svg { width: 15px; height: 15px; stroke-width: 2.4; }

.tiles { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; }
.tile { text-align: left; padding: 12px; border-radius: 14px; background: var(--card); border: 1px solid var(--line); }
.tile:hover { border-color: var(--accent); }
.tile .k { font-size: 11.5px; color: var(--sub); font-weight: 600; }
.tile .v { font-size: 18px; font-weight: 750; letter-spacing: -0.03em; margin-top: 2px; white-space: nowrap; }
.tile .v small { font-size: 12px; font-weight: 650; }
.tile .h { font-size: 11.5px; color: var(--faint); margin-top: 1px; }

.hero { padding: 16px; border-radius: 16px; background: var(--card); border: 1px solid var(--line); }
.hero .big { font-size: 30px; font-weight: 780; letter-spacing: -0.04em; margin-top: 2px; }
.hero .big small { font-size: 15px; font-weight: 650; color: var(--sub); margin-left: 4px; }
.bar { height: 8px; border-radius: 4px; background: var(--bg); overflow: hidden; margin-top: 12px; }
.bar i { display: block; height: 100%; background: var(--accent); border-radius: 4px; }
.note { font-size: 12px; color: var(--faint); margin-top: 10px; display: flex; gap: 6px; }
.note svg { width: 14px; height: 14px; margin-top: 1px; }

.rows { background: var(--card); border: 1px solid var(--line); border-radius: 14px; overflow: hidden; }
.row { display: flex; align-items: center; gap: 12px; padding: 11px 14px; }
.row + .row { border-top: 1px solid var(--line); }
.row.click { cursor: pointer; } .row.click:hover { background: color-mix(in srgb, var(--accent-soft) 45%, transparent); }
.row .main { flex: 1; min-width: 0; }
.row .t { font-weight: 650; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.row .s { font-size: 12.5px; color: var(--sub); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.row .amt { font-weight: 700; font-variant-numeric: tabular-nums; white-space: nowrap; }
.av { flex: none; width: 34px; height: 34px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-weight: 750; font-size: 14px; color: #fff; }
.link { flex: none; font-size: 12px; font-weight: 650; color: var(--accent); padding: 5px 9px; border-radius: 8px; background: var(--accent-soft); text-decoration: none; }
.link:hover { filter: brightness(.96); }
.mbar { flex: none; width: 70px; height: 6px; border-radius: 3px; background: var(--bg); overflow: hidden; }
.mbar i { display: block; height: 100%; background: var(--accent); }

.cb { flex: none; width: 20px; height: 20px; border-radius: 6px; border: 1.5px solid var(--faint); display: inline-flex; align-items: center; justify-content: center; color: transparent; }
.cb[aria-checked="true"] { background: var(--accent); border-color: var(--accent); color: #fff; }
.cb svg { width: 13px; height: 13px; stroke-width: 3; }
.cta { position: sticky; bottom: -28px; margin: 14px -16px -28px; padding: 12px 16px 16px; background: linear-gradient(to top, var(--bg) 70%, transparent); }
.btn { width: 100%; height: 46px; border-radius: 12px; background: var(--ink); color: var(--bg); font-weight: 700; font-size: 14.5px; display: flex; align-items: center; justify-content: center; gap: 8px; }
.btn:hover { opacity: .92; } .btn[disabled] { opacity: .35; cursor: default; }
.btn.ghost { background: var(--card); color: var(--ink); border: 1px solid var(--line); height: 38px; font-size: 13px; }

.item .s2 { font-size: 12px; color: var(--faint); margin-top: 1px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.aichip { display: inline-flex; align-items: center; gap: 4px; font-size: 11.5px; font-weight: 650; color: var(--violet); background: var(--violet-soft); padding: 2px 8px; border-radius: 10px; margin-left: 6px; vertical-align: middle; }
.tag.ai { background: var(--violet-soft); color: var(--violet); }
.card { background: var(--card); border: 1px solid var(--line); border-radius: 14px; padding: 16px; }
.switch-row { display: flex; align-items: center; gap: 12px; }
.switch-row .main { flex: 1; } .switch-row b { font-size: 15px; } .switch-row p { font-size: 12.5px; color: var(--sub); margin-top: 2px; }
.switch { flex: none; width: 46px; height: 28px; border-radius: 14px; background: var(--line); position: relative; transition: background .15s; }
.switch::after { content: ""; position: absolute; top: 3px; left: 3px; width: 22px; height: 22px; border-radius: 11px; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25); transition: transform .15s; }
.switch[aria-checked="true"] { background: var(--accent); } .switch[aria-checked="true"]::after { transform: translateX(18px); }
label.fl { display: block; font-size: 12.5px; font-weight: 650; color: var(--sub); margin: 16px 0 6px; }
input.tx { width: 100%; height: 42px; padding: 0 12px; border-radius: 10px; border: 1px solid var(--line); background: var(--bg); color: var(--ink); font: inherit; }
input.tx:focus { outline: 2px solid var(--accent); outline-offset: 1px; }
ul.facts { list-style: none; margin-top: 4px; } ul.facts li { display: flex; gap: 8px; font-size: 13px; color: var(--sub); padding: 5px 0; }
ul.facts li svg { width: 15px; height: 15px; margin-top: 2px; color: var(--violet); }
.empty { text-align: center; padding: 44px 20px; color: var(--sub); }
.empty .ic { width: 52px; height: 52px; margin: 0 auto 12px; border-radius: 26px; background: var(--green-soft); color: var(--green); display: flex; align-items: center; justify-content: center; }
.empty .ic svg { width: 24px; height: 24px; }
.empty b { display: block; color: var(--ink); font-size: 15px; margin-bottom: 2px; }
.loading { padding: 60px 20px; text-align: center; color: var(--sub); }
.spin { width: 26px; height: 26px; margin: 0 auto 14px; border-radius: 50%; border: 3px solid var(--line); border-top-color: var(--accent); animation: sp .8s linear infinite; }
@keyframes sp { to { transform: rotate(360deg); } }

.toast { position: absolute; left: 16px; right: 16px; bottom: 46px; padding: 12px 14px; border-radius: 12px; background: var(--ink); color: var(--bg);
  display: flex; align-items: center; gap: 10px; font-size: 13.5px; font-weight: 600; box-shadow: var(--shadow); }
.toast span { flex: 1; }
.toast button { color: #8fb0ff; font-weight: 700; padding: 2px 4px; }
`;

  const ICON = {
    spark: '<svg viewBox="0 0 24 24"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    refresh: '<svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
    gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.3l2-1.5-2-3.4-2.3.9a7 7 0 0 0-2.2-1.3L14 3h-4l-.4 2.4a7 7 0 0 0-2.2 1.3l-2.3-.9-2 3.4 2 1.5A7 7 0 0 0 5 12c0 .4 0 .9.1 1.3l-2 1.5 2 3.4 2.3-.9a7 7 0 0 0 2.2 1.3L10 21h4l.4-2.4a7 7 0 0 0 2.2-1.3l2.3.9 2-3.4-2-1.5c.1-.4.1-.9.1-1.3z"/></svg>',
    trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
  };

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const won = (n) => Number(n).toLocaleString('ko-KR') + '원';
  const WD = ['일', '월', '화', '수', '목', '금', '토'];
  const fmtDate = (d) => `${d.getMonth() + 1}월 ${d.getDate()}일 (${WD[d.getDay()]})`;
  const fmtShort = (d) => `${d.getMonth() + 1}/${d.getDate()}`;
  const fmtSize = (b) => (b > 1048576 ? (b / 1048576).toFixed(1) + 'MB' : Math.max(1, Math.round(b / 1024)) + 'KB');
  const hue = (s) => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
  const avatar = (name) => `<div class="av" style="background:hsl(${hue(name)} 52% 46%)">${esc(String(name).trim().charAt(0).toUpperCase())}</div>`;

  function ddChip(d) {
    if (d.dday == null) return `<div class="dd violet">날짜<br>확인</div>`;
    const n = d.dday;
    const cls = n <= 1 ? 'red' : n <= 3 ? 'orange' : n <= 7 ? 'amber' : 'gray';
    const txt = n < 0 ? '지남' : n === 0 ? '오늘' : n === 1 ? '내일' : 'D-' + n;
    return `<div class="dd ${cls}">${txt}</div>`;
  }

  function deadlineItem(d) {
    const parts = [];
    if (d.date) parts.push(`<b>${fmtDate(d.date)}</b>`);
    if (d.amount) parts.push(won(d.amount));
    if (d.secure) parts.push('보안메일이라 열어서 확인해야 해요');
    if (!parts.length) parts.push(esc(d.subject));
    return `<div class="item" data-act="open" data-id="${esc(d.id)}" data-folder="${esc(d.folderId)}" tabindex="0" role="button">
      ${ddChip(d)}
      <div class="main"><div class="t"><span class="name">${esc(d.sender)}</span><span class="tag">${esc(d.label)}</span></div>
      <div class="s" title="${esc(d.subject)}">${parts.join(' · ')}</div>${d.sum ? `<div class="s2">${esc(d.sum)}</div>` : ''}</div>
      <button class="check" data-act="done" data-id="${esc(d.id)}" title="챙겼어요" aria-label="챙겼어요">${ICON.check}</button>
    </div>`;
  }

  const empty = (title, text) => `<div class="empty"><div class="ic">${ICON.check}</div><b>${title}</b>${text}</div>`;

  // ---------- 탭별 화면 ----------
  function viewToday(st) {
    const r = st.data;
    const open = r.deadlines.filter((d) => !st.done.has(d.id));
    const urgent = open.filter((d) => d.dday == null || d.dday <= 7);
    const hour = r.now.getHours();
    const hello = hour < 11 ? '좋은 아침이에요' : hour < 18 ? '안녕하세요' : '좋은 저녁이에요';
    const top = urgent.slice().sort((a, b) => (a.dday == null ? 2.5 : a.dday) - (b.dday == null ? 2.5 : b.dday)).slice(0, 4);
    const soon = r.deliveries.filter((d) => d.dday <= 2);
    return `
      <div class="lede" style="margin:0 2px">${fmtDate(r.now)}${r.ai.count ? `<span class="aichip">AI 분류 ${r.ai.count}통</span>` : ''}</div>
      <h2 style="margin:2px 2px 0">${hello}.<br>${urgent.length ? `챙길 것이 <em>${urgent.length}가지</em> 있어요` : '오늘은 챙길 것이 없어요'}</h2>
      ${top.length ? `<div class="sec"><div class="sec-h"><b>놓치면 손해 보는 것</b><button class="more" data-act="tab" data-tab="due">전체 ${open.length}건</button></div>
        <div class="list">${top.map(deadlineItem).join('')}</div></div>` : ''}
      ${r.replies.length ? `<div class="sec"><div class="sec-h"><b>답장이 필요해 보여요</b><span>${r.replies.length}통</span></div><div class="rows">${r.replies.slice(0, 3).map((x) => `
        <div class="row click" data-act="open" data-id="${esc(x.id)}" data-folder="${esc(x.folderId)}" tabindex="0" role="button">${avatar(x.sender)}
          <div class="main"><div class="t">${esc(x.sender)}</div><div class="s" title="${esc(x.subject)}">${esc(x.sum || x.subject)}</div></div></div>`).join('')}</div></div>` : ''}
      ${soon.length ? `<div class="sec"><div class="sec-h"><b>곧 도착해요</b></div><div class="list">${soon.map((d) => `
        <div class="item" data-act="open" data-id="${esc(d.id)}" data-folder="${esc(d.folderId)}" tabindex="0" role="button">
          <div class="dd green">${d.dday === 0 ? '오늘' : d.dday === 1 ? '내일' : fmtShort(d.date)}</div>
          <div class="main"><div class="t"><span class="name">${esc(d.merchant)}</span><span class="tag">배송</span></div><div class="s">${fmtDate(d.date)} 도착 예정</div></div>
        </div>`).join('')}</div></div>` : ''}
      <div class="sec"><div class="sec-h"><b>편지함 한눈에</b></div>
        <div class="tiles">
          <button class="tile" data-act="tab" data-tab="ads"><div class="k">치울 광고</div><div class="v">${r.ads.total}<small>통</small></div><div class="h">전체의 ${Math.round(r.ads.share * 100)}%</div></button>
          <button class="tile" data-act="tab" data-tab="ledger"><div class="k">이번 달 결제</div><div class="v">${r.monthTotal ? Math.round(r.monthTotal / 1000).toLocaleString('ko-KR') : 0}<small>천원</small></div><div class="h">${r.monthCount}건</div></button>
          <button class="tile" data-act="tab" data-tab="subs"><div class="k">구독</div><div class="v">${r.subs.length}<small>개</small></div><div class="h">${r.subMonthly ? '월 ' + won(r.subMonthly) : '가입 ' + r.services.filter((s) => s.kind !== 'ad').length + '곳'}</div></button>
        </div></div>`;
  }

  function viewDue(st) {
    const open = st.data.deadlines.filter((d) => !st.done.has(d.id));
    if (!open.length) return empty('모두 챙겼어요', '기한이 있는 메일이 오면 여기에 먼저 알려 드릴게요.');
    const groups = [
      ['오늘·내일', open.filter((d) => d.dday != null && d.dday <= 1)],
      ['이번 주', open.filter((d) => d.dday != null && d.dday > 1 && d.dday <= 7)],
      ['그 이후', open.filter((d) => d.dday != null && d.dday > 7)],
      ['날짜를 확인해야 해요', open.filter((d) => d.dday == null)],
    ].filter(([, a]) => a.length);
    const sum = open.filter((d) => d.amount && d.dday != null && d.dday <= 30).reduce((a, d) => a + d.amount, 0);
    return `<h2 style="margin:0 2px">기한이 있는 메일 <em>${open.length}건</em></h2>
      <div class="lede" style="margin:4px 2px 0">${sum ? `30일 안에 나갈 돈은 약 <b style="color:var(--ink)">${won(sum)}</b>이에요.` : '납부, 갱신, 만료, 신청 마감을 모았어요.'}</div>
      ${groups.map(([name, arr]) => `<div class="sec"><div class="sec-h"><b>${name}</b><span>${arr.length}건</span></div><div class="list">${arr.map(deadlineItem).join('')}</div></div>`).join('')}
      ${st.done.size ? `<div class="sec"><button class="btn ghost" data-act="undone">챙긴 항목 ${st.done.size}건 다시 보기</button></div>` : ''}`;
  }

  function viewLedger(st) {
    const r = st.data;
    if (!r.purchases.length) return empty('아직 영수증이 없어요', '주문·결제 메일이 오면 자동으로 가계부에 적어 둘게요.');
    const by = new Map();
    for (const p of r.purchases) by.set(p.merchant, (by.get(p.merchant) || 0) + p.amount);
    const merchants = [...by.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
    const max = merchants[0][1];
    const total31 = r.purchases.reduce((a, p) => a + p.amount, 0);
    const dupes = r.purchases.filter((p) => p.dupes > 1).length;
    return `<div class="hero"><div class="tile-k" style="font-size:12.5px;color:var(--sub);font-weight:600">${r.now.getMonth() + 1}월 결제</div>
        <div class="big">${won(r.monthTotal)}<small>${r.monthCount}건</small></div>
        <div class="note">${ICON.info}<span>메일로 받은 영수증 기준이에요. 오프라인 카드 결제는 포함되지 않아요.</span></div></div>
      <div class="sec"><div class="sec-h"><b>어디에 썼나</b><span>최근 한 달 ${won(total31)}</span></div><div class="rows">
        ${merchants.map(([name, v]) => `<div class="row">${avatar(name)}<div class="main"><div class="t">${esc(name)}</div></div><div class="mbar"><i style="width:${Math.max(6, (v / max) * 100)}%"></i></div><div class="amt">${won(v)}</div></div>`).join('')}
      </div></div>
      <div class="sec"><div class="sec-h"><b>결제 내역</b><span>${dupes ? `중복 메일 ${dupes}건을 합쳤어요` : ''}</span></div><div class="rows">
        ${r.purchases.map((p) => `<div class="row click" data-act="open" data-id="${esc(p.id)}" data-folder="${esc(p.folderId)}" tabindex="0" role="button">
          <div class="main"><div class="t">${esc(p.merchant)}${p.dupes > 1 ? ' <span class="tag">메일 ' + p.dupes + '통</span>' : ''}</div><div class="s">${fmtShort(p.time)} · ${esc(p.subject)}</div></div>
          <div class="amt">${won(p.amount)}</div></div>`).join('')}
      </div></div>`;
  }

  function viewAds(st) {
    const a = st.data.ads;
    if (!a.total) return empty('치울 광고가 없어요', '광고 메일이 쌓이면 같은 것끼리 묶어서 보여 드릴게요.');
    const sel = a.campaigns.filter((c) => st.adSel.has(c.key));
    const n = sel.reduce((s, c) => s + c.count, 0);
    const repeated = a.campaigns.filter((c) => c.senders > 1).length;
    return `<h2 style="margin:0 2px">광고 <em>${a.total}통</em>, 한 번에 치울까요?</h2>
      <div class="lede" style="margin:4px 2px 0">같은 내용끼리 ${a.campaigns.length}묶음으로 정리했어요.${repeated ? ` ${repeated}묶음은 발신자 이름만 바꿔 반복해서 온 광고예요.` : ''}</div>
      <div class="sec"><div class="sec-h"><b>광고 묶음</b><button class="more" data-act="ad-all">${sel.length === a.campaigns.length ? '전체 해제' : '전체 선택'}</button></div><div class="rows">
        ${a.campaigns.map((c) => `<div class="row click" data-act="ad-toggle" data-key="${esc(c.key)}" tabindex="0" role="checkbox" aria-checked="${st.adSel.has(c.key)}">
          <span class="cb" aria-checked="${st.adSel.has(c.key)}">${ICON.check}</span>
          <div class="main"><div class="t" title="${esc(c.title)}">${esc(c.title)}</div>
          <div class="s">${c.soft ? '<span class="tag ai">AI 판단</span> 광고 표시는 없지만 광고로 보여요 · ' : ''}${c.senders > 1 ? `<b>발신자 ${c.senders}곳</b>이 같은 내용 발송` : esc(c.senderNames[0])} · ${fmtSize(c.size)}</div></div>
          <div class="amt">${c.count}통</div></div>`).join('')}
      </div></div>
      <div class="note" style="margin:10px 2px 0">${ICON.info}<span>휴지통으로 옮기며, 바로 되돌릴 수 있어요. 금융·결제·기한 메일은 광고로 분류하지 않아요.</span></div>
      <div class="cta"><button class="btn" data-act="ad-clean" ${n ? '' : 'disabled'}>${ICON.trash}${n ? `선택한 ${n}통 휴지통으로` : '치울 묶음을 선택하세요'}</button></div>`;
  }

  function viewSubs(st) {
    const r = st.data;
    const sec = (title, hint, arr, render) => (arr.length ? `<div class="sec"><div class="sec-h"><b>${title}</b><span>${hint}</span></div><div class="rows">${arr.map(render).join('')}</div></div>` : '');
    const action = (s) => (s.manage
      ? `<a class="link" href="${esc(s.manage)}" target="_blank" rel="noopener noreferrer">${s.kind === 'sub' ? '구독 관리' : '바로가기'}</a>`
      : `<button class="link" data-act="open" data-id="${esc(s.sampleId)}" data-folder="${esc(s.sampleFolder)}">메일 보기</button>`);
    const row = (s, meta) => `<div class="row">${avatar(s.name)}<div class="main"><div class="t">${esc(s.name)}</div><div class="s">${meta}</div></div>${action(s)}</div>`;
    const last = (s) => `최근 메일 ${fmtShort(s.last)}`;
    const subs = r.subs, bills = r.services.filter((s) => s.kind === 'bill'), pays = r.services.filter((s) => s.kind === 'pay');
    const accts = r.services.filter((s) => s.kind === 'account'), adOnly = r.services.filter((s) => s.kind === 'ad');
    const known = r.services.length - adOnly.length;
    return `<h2 style="margin:0 2px">내 메일 주소로 <em>${known}곳</em>과 연결돼 있어요</h2>
      <div class="lede" style="margin:4px 2px 0">${subs.length ? `그중 구독은 ${subs.length}개${r.subMonthly ? `, 확인된 금액만 월 <b style="color:var(--ink)">${won(r.subMonthly)}</b>` : ''}이에요.` : '편지함에 남은 흔적으로 가입·결제한 서비스를 찾았어요.'}</div>
      ${sec('돈이 나가는 구독', r.subMonthly ? '월 ' + won(r.subMonthly) : '', subs, (s) => row(s, (s.monthly ? `<b>월 ${won(s.monthly)}</b> · ` : '') + last(s)))}
      ${sec('정기 납부·금융', bills.length + '곳', bills, (s) => row(s, last(s)))}
      ${sec('결제한 곳', pays.length + '곳', pays, (s) => row(s, `메일 ${s.count}통 · ` + last(s)))}
      ${sec('가입한 곳', accts.length + '곳', accts, (s) => row(s, last(s)))}
      ${sec('광고만 보내는 곳', adOnly.length + '곳', adOnly.slice(0, 8), (s) => row(s, `광고 ${s.adCount}통`))}`;
  }

  function viewSettings(st) {
    const c = st.cfg;
    return `<h2 style="margin:0 2px">AI 분류</h2>
      <div class="lede" style="margin:4px 2px 14px">규칙으로 놓치는 메일을 Solar Mini 4.5가 읽고 분류해요. 기한, 금액, 가맹점 이름, 답장 필요 여부를 더 정확하게 잡아요.</div>
      <div class="card">
        <div class="switch-row"><div class="main"><b>AI 분류 사용</b><p>${c.enabled ? '켜져 있어요' : '꺼져 있어요. 지금은 규칙만으로 분류해요'}</p></div>
          <button class="switch" role="switch" aria-checked="${!!c.enabled}" data-act="ai-toggle" aria-label="AI 분류 사용"></button></div>
        <label class="fl" for="hma-key">Upstage API 키</label>
        <input class="tx" id="hma-key" type="password" autocomplete="off" spellcheck="false" placeholder="up_로 시작하는 키" value="${esc(c.key || '')}" data-field="key">
        <div style="margin-top:14px"><button class="btn" data-act="ai-save">저장하고 다시 살펴보기</button></div>
      </div>
      <div class="sec"><div class="sec-h"><b>켜면 이렇게 동작해요</b></div><div class="card"><ul class="facts">
        <li>${ICON.info}<span>광고 표시가 없는 메일의 발신자, 제목, 본문 앞부분 700자를 Upstage API로 보내요.</span></li>
        <li>${ICON.info}<span>"(광고)" 표시가 붙은 메일과 프로모션함 메일은 보내지 않아요.</span></li>
        <li>${ICON.info}<span>한 번 분류한 메일은 결과를 저장해 두고 다시 보내지 않아요.</span></li>
        <li>${ICON.info}<span>AI 결과는 화면 분류에만 써요. 메일을 보내거나 지우는 동작은 AI가 하지 않아요.</span></li>
        <li>${ICON.info}<span>API 키는 이 브라우저의 확장 프로그램 저장소에만 보관해요.</span></li>
      </ul></div></div>
      ${st.aiNote ? `<div class="note" style="margin:12px 2px 0">${ICON.info}<span>${esc(st.aiNote)}</span></div>` : ''}`;
  }

  const VIEWS = { settings: viewSettings, today: viewToday, due: viewDue, ledger: viewLedger, ads: viewAds, subs: viewSubs };

  HMA.ui = {
    CSS, ICON,
    render(st) {
      const r = st.data;
      const dueN = r ? r.deadlines.filter((d) => !st.done.has(d.id)).length : 0;
      const urgentN = r ? r.deadlines.filter((d) => !st.done.has(d.id) && (d.dday == null || d.dday <= 7)).length : 0;
      const tabs = [['today', '오늘', ''], ['due', '기한', dueN || ''], ['ledger', '가계부', ''], ['ads', '광고', r && r.ads.total ? r.ads.total : ''], ['subs', '구독', '']];
      let body;
      if (st.error) body = `<div class="empty"><b>편지함을 읽지 못했어요</b>${esc(st.error)}<div style="margin-top:14px"><button class="btn ghost" data-act="refresh">다시 시도</button></div></div>`;
      else if (st.tab === 'settings') body = viewSettings(st);
      else if (st.loading || !r) body = `<div class="loading"><div class="spin"></div>${esc(st.progress || '편지함을 살펴보는 중이에요')}</div>`;
      else body = VIEWS[st.tab](st);
      return `<div class="root">
        <button class="launcher ${st.open ? 'hidden' : ''}" data-act="toggle" aria-label="한메일 비서 열기">${ICON.spark}<span>${urgentN ? '챙길 것' : '한메일 비서'}</span>${urgentN ? `<span class="badge">${urgentN}</span>` : ''}</button>
        <aside class="panel ${st.open ? 'open' : ''}" aria-label="한메일 비서" ${st.open ? '' : 'inert'}>
          <div class="head"><div class="head-row">
            <div class="brand"><i>${ICON.spark}</i>한메일 비서</div>
            <div class="mode" role="group" aria-label="편지함 선택">
              <button data-act="mode" data-mode="live" aria-pressed="${st.mode === 'live'}" ${st.canLive ? '' : 'disabled style="opacity:.4"'}>내 편지함</button>
              <button data-act="mode" data-mode="sample" aria-pressed="${st.mode === 'sample'}">샘플</button></div>
            <button class="icon-btn" data-act="tab" data-tab="settings" title="AI 분류 설정" aria-label="AI 분류 설정" ${st.cfg.enabled ? 'style="color:var(--violet)"' : ''}>${ICON.gear}</button>
            <button class="icon-btn" data-act="refresh" title="새로 살펴보기" aria-label="새로 살펴보기">${ICON.refresh}</button>
            <button class="icon-btn" data-act="toggle" title="닫기" aria-label="닫기">${ICON.x}</button></div>
            <div class="tabs" role="tablist">${tabs.map(([k, name, n]) => `<button class="tab" role="tab" data-act="tab" data-tab="${k}" aria-selected="${st.tab === k}">${name}${n ? `<small>${n}</small>` : ''}</button>`).join('')}</div>
          </div>
          <div class="body" data-scroll>${body}</div>
          ${st.toast ? `<div class="toast" role="status"><span>${esc(st.toast.text)}</span>${st.toast.undo ? '<button data-act="undo">되돌리기</button>' : ''}</div>` : ''}
          <div class="foot">${ICON.lock}<span>${st.mode === 'sample' ? '샘플 편지함을 보고 있어요. 실제 메일이 아닙니다.' : st.cfg.enabled && st.cfg.key ? 'AI 분류 사용 중. 광고가 아닌 메일의 제목과 본문 일부를 Upstage로 보내요.' : '분석은 이 브라우저 안에서만 이루어지고, 메일 내용은 밖으로 나가지 않아요.'}</span></div>
        </aside></div>`;
    },
  };
})();
