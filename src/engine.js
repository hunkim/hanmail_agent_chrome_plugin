// 분류·추출 엔진. 규칙 기반이며 메일 내용을 외부로 보내지 않는다.
(function () {
  const HMA = (globalThis.HMA = globalThis.HMA || {});
  const DAY = 86400000;

  // ---------- 기본 도구 ----------
  function parseTime(s) {
    if (s instanceof Date) return s;
    s = String(s || '');
    return new Date(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8), +s.slice(8, 10) || 0, +s.slice(10, 12) || 0, +s.slice(12, 14) || 0);
  }
  const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const dday = (date, now) => Math.round((startOfDay(date) - startOfDay(now)) / DAY);

  // 메일 머리에 넣는 보이지 않는 채움 문자(미리보기 문구를 숨기는 데 쓴다)를 지운다. AI에는 본문 앞부분만 보내므로 이런 문자가 자리를 차지하면 안 된다.
  const INVISIBLE_RE = /[­͏؜ᅟᅠ᠎​-‏⁠-⁤⠀ㅤ﻿ﾠ]/g;
  const tidyText = (t) => String(t || '').replace(INVISIBLE_RE, '').replace(/\s+/g, ' ').trim();

  // 열었을 때 요약을 붙일 만한 메일: 본문이 길거나, 앞선 메일이 둘 넘게 인용된 대화(메일 3통 이상).
  const QUOTE_RE = /-{2,}\s*(original message|forwarded message|원본\s*메일)\s*-{2,}|\bon .{6,90}? wrote:|님이 작성:|\bfrom:\s[^:]{2,80}\s(sent|date):/gi;
  const longRead = (text) => { const t = String(text || ''); return t.length >= 700 || (t.match(QUOTE_RE) || []).length >= 2; };

  function htmlToText(html) {
    if (!html) return '';
    if (typeof DOMParser !== 'undefined') {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      doc.querySelectorAll('style,script,head,title').forEach((n) => n.remove());
      doc.querySelectorAll('br,td,th,tr,p,div,li').forEach((n) => n.append(' '));
      return tidyText(doc.body ? doc.body.textContent : '');
    }
    return tidyText(html.replace(/<(style|script)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' '));
  }

  function rootDomain(addr) {
    const d = (String(addr || '').split('@')[1] || '').toLowerCase();
    // co.kr, edu.cn, co.jp처럼 끝 두 마디가 공용인 주소는 세 마디까지 봐야 기관이 갈린다.
    const n = /\.(com?|org|net|edu|gov|ac|or|ne|go|re|pe)\.[a-z]{2}$/.test(d) ? 3 : 2;
    return d.split('.').slice(-n).join('.');
  }

  // 사람이 직접 쓴 메일이 아니라 서비스가 자동으로 보낸 메일(알림, 소식지, 영업 메일)인지 본다. 이런 메일은 답장할 대상이 아니다.
  const AUTO_ADDR_RE = /(^|[._+-])(no-?reply|do-?not-?reply|notifications?|notify|alerts?|news(letter)?|digest|updates?|mailer|bounces?|marketing|promo(tions?)?|info|support|help|hello|team|billing|receipts?|orders?|service|admin|system|auto|bot|noti|webmaster|postmaster)([._+-]|@)/i;
  const AUTO_DOMAIN_RE = /@(.*\.)?(github\.com|gitlab\.com|atlassian\.net|atlassian\.com|slack\.com|linkedin\.com|facebookmail\.com|google\.com|youtube\.com|notion\.so|medium\.com|substack\.com|mailchimp\.com|sendgrid\.net|amazonses\.com)$|@(e|eg|em|email|mail|mailer|news|mkt|marketing|info|notify|reply)\./i;
  const AUTO_SUBJECT_RE = /^\s*((re|fwd?)\s*:\s*)*\[[\w.-]+\/[\w.-]+\]|\(PR #\d+\)|\(Issue #\d+\)|^\s*\[(github|jira|gitlab|slack)\]/i;
  const BULK_TEXT_RE = /unsubscribe|opt[ -]?out|manage (your )?(email )?preferences|view (this email )?in (your )?browser|수신\s*거부|수신을 원(하지|치)|구독\s*(취소|해지)|메일\s*수신\s*동의|발신\s*전용|본 메일은 발신전용/i;
  // 개발 도구가 보내는 저장소 알림(GitHub·GitLab의 이슈·PR·빌드 알림). 하루에 수백 통씩 오기도 해서 살펴볼 메일 수에 세지 않고 분석에서도 뺀다.
  const REPO_RE = /^\s*((re|fwd?)\s*:\s*)*\[[\w.-]+\/[\w.-]+\]|\((PR|Issue|MR) #\d+\)/i;
  const isNoise = (m) => /(^|\.)(github|gitlab)\.com$/i.test(String((m.from && m.from.addr) || '').split('@')[1] || '') && REPO_RE.test(m.subject || '');
  const isAutomated = (m) => {
    const addr = (m.from && m.from.addr) || '', name = (m.from && m.from.name) || '';
    return AUTO_ADDR_RE.test(addr) || AUTO_DOMAIN_RE.test(addr) || /\[bot\]|\bbot$/i.test(name) || AUTO_SUBJECT_RE.test(m.subject || '') || BULK_TEXT_RE.test(String(m.text || ''));
  };
  // AI가 읽은 금액이 원화인지 확인한다. 외화 결제(HK$, USD 등)를 원으로 잘못 보여 주지 않기 위해서다.
  const FOREIGN_RE = /[A-Z]{1,3}\$|\$\s?\d|\b(USD|HKD|EUR|JPY|CNY|GBP|SGD|PHP|THB|VND|TWD|MYR|IDR|INR|AUD|CAD|CHF)\b|[¥€£₱฿₫₹]|港幣|美元|달러|엔화|유로|위안|페소|바트/;
  // AI가 준 금액은 원화로 적힌 것이 확인될 때만 쓴다. 외화 표식이 있거나 본문에 그 숫자가 그대로 없으면 버린다.
  function wonAmount(n, text) {
    if (!n) return null;
    const num = String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',?');
    const won = new RegExp('(₩|KRW)\\s?' + num + '(?!\\d)|(^|[^\\d,.])' + num + '\\s?(원|KRW)');
    if (won.test(text)) return n;
    if (FOREIGN_RE.test(text)) return null;
    return new RegExp('(^|[^\\d,.])' + num + '(?!\\d|[.,]\\d)').test(text) ? n : null;
  }
  const SHIP_RE = /배송|발송|출고|shipped|on its way|out for delivery/i;
  const DELIVERED_RE = /배송\s*완료|배달\s*완료|배송이\s*완료|배송을\s*완료|도착\s*완료|has been delivered|was delivered|\bdelivered\b/i;
  const OTP_RE = /인증\s*번호|인증\s*코드|보안\s*코드|확인\s*코드|로그인\s*코드|일회용|verification code|security code|sign[- ]?in code|log[- ]?in code|code to sign in|your code is|one[- ]time|\bOTP\b|passcode/i;
  // 받는 사람이 직접 처리해야 하는 요청 알림: 캘린더 새 시간 제안, 문서·폴더 공유 요청, 문서에서 할당된 작업, 전자서명 요청.
  const TODO_RE = /proposed new time|새로운 시간을 제안|새 시간을 제안|share request|requesting access|requested access|request to edit|공유 요청|액세스 권한을 요청|액세스를 요청|편집 권한을 요청|assigned you an action item|작업 항목을 할당|작업을 할당|please docusign|review and sign|서명 요청|서명을 요청/i;
  // 캘린더 응답 알림(수락·거절·미정·취소)은 동료 주소로 오지만 답장할 메일이 아니다.
  const CAL_NOTE_RE = /^\s*(accepted|declined|tentatively accepted|tentative|canceled|cancelled|canceled event|cancelled event|수락함|수락됨|거절함|거절됨|미정|취소된 일정|취소됨)(\s+with note)?\s*:/i;
  // 캘린더 초대는 참석 여부를 정해야 하니 처리할 요청으로 본다. "제목 @ 날짜" 꼴만 캘린더 초대로 본다.
  const CAL_INVITE_RE = /^\s*(invitation|updated invitation|초대|업데이트된 초대)(\s+with note)?\s*:.*\s@\s/i;
  const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  // 캘린더 초대 제목의 일정 날짜("@ Mon Dec 7, 2026", "@ 2026년 12월 7일"). 모르면 null.
  const eventDate = (subject) => {
    const s = String(subject || '').split(/\s@\s/)[1] || '';
    let m = s.match(/\b([A-Za-z]{3})[a-z]*\.?\s+(\d{1,2}),?\s+(20\d{2})/);
    if (m && MONTHS.includes(m[1].toLowerCase())) return new Date(+m[3], MONTHS.indexOf(m[1].toLowerCase()), +m[2]);
    m = s.match(/(20\d{2})\s*년\s*(\d{1,2})\s*월\s*(\d{1,2})\s*일/);
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  };
  // 방금(10분 안에) 온 인증번호 메일에서 코드를 꺼낸다.
  function otp(mails, now = new Date()) {
    for (const m of mails.slice(0, 15)) {
      const recv = parseTime(m.recvTime);
      if (now - recv > 10 * 60000 || now - recv < -60000) continue;
      const text = (m.subject || '') + ' ' + (m.text || '');
      const k = OTP_RE.exec(text);
      if (!k) continue;
      const near = text.slice(Math.max(0, k.index - 40), k.index + 200);
      const codes = (near.match(/(?<![\d.,-])\d{4,8}(?!\d|[.,-]\d|년|원)/g) || []).filter((c) => !/^20\d{2}$/.test(c));
      const code = codes.find((c) => c.length === 6) || codes[0];
      if (code) return { id: m.id, code, sender: m.from.name || m.from.addr || '', time: recv };
    }
    return null;
  }
  const EVENT_RE = /webinar|seminar|conference|workshop|meetup|summit|register now|event alert|웨비나|세미나|컨퍼런스|콘퍼런스|워크숍|워크샵|밋업|강연|포럼|설명회/i;
  // AI가 준 금액을 원화로 바꾼다. 외화는 본문에 그 숫자가 있을 때만 오늘 환율로 환산한다.
  function money(ai, text, rates) {
    if (!ai || !ai.amount) return null;
    if (!ai.cur || ai.cur === 'KRW') { const n = wonAmount(ai.amount, text); return n ? { amount: n } : null; }
    const rate = rates && rates[ai.cur];
    if (!rate) return null;
    const [i, f] = String(ai.amount).split('.');
    const num = i.replace(/\B(?=(\d{3})+(?!\d))/g, ',?') + (f ? '\\.' + f + '0?' : '(\\.0+)?');
    if (!new RegExp('(^|[^\\d,.])' + num + '(?!\\d|[.,]\\d)').test(text)) return null;
    return { amount: Math.round(ai.amount / rate), fx: ai.cur + ' ' + ai.amount.toLocaleString('en-US') };
  }
  const isAd = (m) => /^\s*[\(\[（]\s*광고\s*[\)\]）]/.test(m.subject || '') || m.folderId === 'PROMOTION';
  const cleanSubject = (s) => String(s || '').replace(/^\s*[\(\[（]\s*광고\s*[\)\]）]\s*/, '').replace(/^[\s★☆▶■●◆\-~]+/, '').trim();

  // ---------- 날짜·금액 추출 ----------
  function extractDates(text, base) {
    const out = [];
    const push = (y, mo, d, index) => {
      if (mo < 1 || mo > 12 || d < 1 || d > 31) return;
      out.push({ date: new Date(y, mo - 1, d), index });
    };
    let m;
    const full = /(20\d{2})\s*[.\-\/년]\s*(\d{1,2})\s*[.\-\/월]\s*(\d{1,2})\s*일?/g;
    const taken = [];
    while ((m = full.exec(text))) { push(+m[1], +m[2], +m[3], m.index); taken.push([m.index, m.index + m[0].length]); }
    const inTaken = (i) => taken.some(([a, b]) => i >= a && i < b);
    const guessYear = (mo, d) => {
      let y = base.getFullYear();
      const cand = new Date(y, mo - 1, d);
      if (cand < new Date(base.getTime() - 45 * DAY)) y += 1;
      return y;
    };
    const md = /(?<!\d)(\d{1,2})\s*월\s*(\d{1,2})\s*일/g;
    while ((m = md.exec(text))) if (!inTaken(m.index)) push(guessYear(+m[1], +m[2]), +m[1], +m[2], m.index);
    const slash = /(?<![\d\/.])(\d{1,2})\/(\d{1,2})(?![\d\/])/g;
    while ((m = slash.exec(text))) if (!inTaken(m.index)) push(guessYear(+m[1], +m[2]), +m[1], +m[2], m.index);
    return out;
  }

  const DUE_WORDS = /만기일?|납부\s*기한|납부일|납기일?|결제\s*예정일|결제일|출금일|종료일?|만료일?|마감일?|갱신일|소멸\s*예정일?|까지|기한|부터\s*적용|적용일|체크인|출발|탑승|공연일|관람일|이용일|일시|도착/g;

  function pickDate(text, base, { futureOnly = true } = {}) {
    const dates = extractDates(text, base).filter((d) => !futureOnly || d.date >= new Date(startOfDay(base).getTime() - DAY));
    if (!dates.length) return null;
    const anchors = [];
    let m;
    DUE_WORDS.lastIndex = 0;
    while ((m = DUE_WORDS.exec(text))) anchors.push(m.index);
    let best = null;
    for (const d of dates) for (const a of anchors) {
      const dist = Math.abs(d.index - a);
      if (dist <= 40 && (!best || dist < best.dist)) best = { date: d.date, dist };
    }
    if (best) return best.date;
    return dates.sort((a, b) => a.date - b.date)[0].date;
  }

  function pickAmount(text) {
    const re = /(\d{1,3}(?:,\d{3})+|\d{4,7})\s*원/g;
    const hits = [];
    let m;
    while ((m = re.exec(text))) hits.push({ value: +m[1].replace(/,/g, ''), index: m.index });
    if (!hits.length) return null;
    const key = /총\s*결제\s*금액|최종\s*결제|결제\s*금액|청구\s*금액|납부\s*금액|납부하실\s*금액|합계|월\s*요금|이용\s*요금|구독료/g;
    let best = null;
    while ((m = key.exec(text))) for (const h of hits) {
      const dist = h.index - m.index;
      if (dist >= 0 && dist <= 40 && (!best || dist < best.dist)) best = { value: h.value, dist };
    }
    return best ? best.value : hits[0].value;
  }

  // ---------- 기한 규칙 ----------
  const RULES = [
    { type: 'loan', label: '대출 만기', re: /대출[^.]{0,12}만기|만기\s*도래|만기\s*안내/ },
    { type: 'price', label: '요금 인상', re: /(요금|가격|구독료|이용료|멤버십\s*가격)[^.]{0,8}(인상|변경|조정)/ },
    { type: 'trial', label: '무료 체험 종료', re: /(무료\s*체험|체험\s*기간|무료\s*이용)[^.]{0,12}(종료|만료|끝)|free trial/i },
    { type: 'renew', label: '자동 갱신', re: /자동\s*갱신|정기\s*결제\s*(예정|안내)|갱신\s*예정|결제\s*예정\s*안내|자동\s*연장/ },
    { type: 'expire', label: '소멸·만료', re: /(포인트|쿠폰|마일리지|적립금|캐시)[^.]{0,10}(소멸|만료)|소멸\s*예정|유효\s*기간\s*만료|(도메인|인증서|보험|여권|면허)[^.]{0,10}만료/ },
    { type: 'bill', label: '납부·청구', re: /납부|청구서|청구\s*금액|이용\s*대금|명세서|고지서|자동\s*이체|요금\s*(안내|청구)/ },
    { type: 'apply', label: '신청 마감', re: /(신청|접수|등록|제출|응모|수강)\s*(마감|기한|기간)|까지\s*(신청|제출|등록)/ },
    { type: 'booking', label: '예약 일정', re: /예약\s*(확인|확정|완료)|예매\s*(완료|내역|확인)|e-?티켓|탑승권|체크인\s*안내|일정\s*안내/i },
  ];
  const SECURE_RE = /보안\s*메일|암호화된|생년월일\s*6자리|secure mail/i;
  // 마감 안내(apply) 메일은 회신을 부탁할 때만 답장 필요로 본다. 학교·기관의 신청 안내는 답장할 일이 아니다.
  const ASK_RE = /회신|답장|답변|알려\s*주|reply|respond|let (me|us) know/i;
  const BOOKING_RE = /예약|예매|e-?티켓|탑승권|체크인|booking|reservation|itinerary|e-?ticket|boarding pass|check-?in/i;

  // ---------- 결제·배송 ----------
  const PAY_RE = /주문|결제|구매|영수증|receipt|order|invoice|payment|승인\s*내역/i;
  const PG_RE = /나이스|nice|이니시스|inicis|토스페이먼츠|kcp|다날|페이코|payco|카카오페이|네이버페이/i;
  // AI가 자동 갱신 예정(renew)으로 봐도 제목에 결제 완료·영수증이라고 적힌 메일은 이미 끝난 결제다.
  const PAID_RE = /결제\s*완료|결제가\s*완료|결제되었|결제됐|영수증|receipt|payment (was )?(successful|received|confirmed|complete)/i;
  // 카드사·은행이 보낸 카드 승인 알림도 결제 대행사 메일처럼 가맹점 이름을 쓴다.
  const ISSUER_RE = /카드|은행|銀行|\bbank\b|\bcard\b/i;
  const NOT_PURCHASE = /결제\s*예정|요금\s*(인상|변경)|명세서|청구서|취소|환불/;

  // ---------- 서비스 사전 ----------
  // manage 주소는 각 서비스의 공식 구독·계정 관리 화면이다.
  const BRANDS = [
    { re: /netflix/, name: '넷플릭스', manage: 'https://www.netflix.com/cancelplan', sub: true },
    { re: /youtube/, name: 'YouTube', manage: 'https://www.youtube.com/paid_memberships', sub: false },
    { re: /google/, name: 'Google', manage: 'https://myaccount.google.com/payments-and-subscriptions', sub: false },
    { re: /apple/, name: 'Apple', manage: 'https://apps.apple.com/account/subscriptions', sub: false },
    { re: /spotify/, name: 'Spotify', manage: 'https://www.spotify.com/account/overview/', sub: true },
    { re: /disneyplus|disney/, name: '디즈니+', manage: 'https://www.disneyplus.com/account', sub: true },
    { re: /coupang/, name: '쿠팡', manage: 'https://www.coupang.com', sub: false },
    { re: /naver/, name: '네이버', manage: 'https://www.naver.com', sub: false },
    { re: /tving/, name: '티빙', manage: 'https://www.tving.com', sub: true },
    { re: /wavve/, name: '웨이브', manage: 'https://www.wavve.com', sub: true },
    { re: /millie/, name: '밀리의서재', manage: 'https://www.millie.co.kr', sub: true },
    { re: /melon/, name: '멜론', manage: 'https://www.melon.com', sub: true },
    { re: /notion/, name: 'Notion', manage: 'https://www.notion.so', sub: true },
    { re: /openai|chatgpt/, name: 'ChatGPT', manage: 'https://chatgpt.com', sub: true },
    { re: /adobe/, name: 'Adobe', manage: 'https://account.adobe.com/plans', sub: true },
    { re: /microsoft/, name: 'Microsoft', manage: 'https://account.microsoft.com/services', sub: false },
    { re: /kt\.com/, name: 'KT', manage: 'https://www.kt.com', sub: false },
    { re: /gabia/, name: '가비아', manage: 'https://www.gabia.com', sub: false },
  ];
  const SUB_RE = /구독|멤버십|정기\s*결제|membership|subscription|프리미엄|premium|와우\s*회원|월\s*이용권/i;
  // 영수증에 한 달이나 1년 단위 청구 기간이 적혀 있으면 정기 결제로 본다. 예: Oct 31–Nov 30, 2026 / 2026.11.01 ~ 2026.11.30
  const MON = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
  function billingPeriod(text) {
    const t = String(text || '');
    let m = /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(?:,\s*(20\d{2}))?\s*[–—~-]\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2}),?\s+(20\d{2})/i.exec(t);
    let a = null, b = null;
    if (m) {
      b = new Date(+m[6], MON[m[4].toLowerCase()], +m[5]);
      a = new Date(m[3] ? +m[3] : +m[6], MON[m[1].toLowerCase()], +m[2]);
      if (a > b) a.setFullYear(a.getFullYear() - 1);
    } else if ((m = /(20\d{2})[.\/-]\s?(\d{1,2})[.\/-]\s?(\d{1,2})\.?\s*[~–—-]\s*(20\d{2})[.\/-]\s?(\d{1,2})[.\/-]\s?(\d{1,2})/.exec(t))) {
      a = new Date(+m[1], +m[2] - 1, +m[3]); b = new Date(+m[4], +m[5] - 1, +m[6]);
    }
    if (!a) return false;
    const days = Math.round((b - a) / DAY);
    return (days >= 27 && days <= 31) || (days >= 360 && days <= 366);
  }
  const SIGNUP_RE = /가입[^.]{0,6}(환영|완료|축하)|환영합니다|welcome|회원\s*가입|이메일\s*인증|계정\s*(생성|확인)/i;

  // ---------- 광고 묶기 ----------
  function bigrams(s) {
    const t = cleanSubject(s).replace(/[^가-힣a-zA-Z]/g, '');
    const set = new Set();
    for (let i = 0; i < t.length - 1; i++) set.add(t.slice(i, i + 2));
    return set;
  }
  function similarity(a, b) {
    if (!a.size || !b.size) return 0;
    let inter = 0;
    for (const x of a) if (b.has(x)) inter++;
    return inter / Math.min(a.size, b.size);
  }
  function clusterAds(ads, softIds = new Set()) {
    const groups = [];
    for (const m of ads) {
      const g = bigrams(m.subject);
      let home = null, best = 0;
      for (const c of groups) {
        const s = Math.max(...c.grams.map((x) => similarity(g, x)));
        if (s > best) { best = s; home = c; }
      }
      if (home && best >= 0.5) { home.mails.push(m); home.grams.push(g); }
      else groups.push({ mails: [m], grams: [g] });
    }
    return groups.map((c, i) => {
      const senders = new Set(c.mails.map((m) => m.from.addr || m.from.name));
      const latest = c.mails.reduce((a, b) => (parseTime(a.recvTime) > parseTime(b.recvTime) ? a : b));
      return {
        key: 'c' + i + '_' + latest.id, latestId: latest.id,
        title: cleanSubject(latest.subject),
        count: c.mails.length,
        senders: senders.size,
        senderNames: [...new Set(c.mails.map((m) => m.from.name || m.from.addr))].slice(0, 4),
        size: c.mails.reduce((s, m) => s + (m.size || 0), 0),
        ids: c.mails.map((m) => m.id),
        folders: Object.fromEntries(c.mails.map((m) => [m.id, m.folderId])),
        latest: parseTime(latest.recvTime),
        soft: c.mails.every((m) => softIds.has(m.id)),
      };
    }).sort((a, b) => b.count - a.count || b.latest - a.latest);
  }

  // ---------- 오래된 돈 메일 고르기 ----------
  // 최근 메일보다 오래된 메일은 제목과 보낸 곳만 보고 결제·청구·구독·예약 메일을 고른다. 배송 안내와 혜택·할인 홍보는 뺀다.
  const MONEY_HINT_RE = /결제|영수증|청구|명세서|납부|고지서|요금|관리비|보험료|세금|대출|상환|자동\s*이체|이용\s*(내역|대금)|승인\s*내역|구독|멤버십|갱신|이용권|주문|구매|예약|예매|인보이스|invoice|receipt|payment|billing|\bbill\b|statement|subscription|membership|renew|trial|\border\b|purchase|charged|booking|reservation|itinerary/i;
  const MONEY_FROM_RE = /(^|[._+-])(billing|receipts?|payments?|invoices?|orders?)([._+-]|@)/i;
  const MONEY_NAME_RE = /\b(receipts?|billing|payments?|invoices?)\b|영수증|결제/i; // 보낸 사람 이름. 예: Uber Receipts
  const SHIP_HINT_RE = /배송|출고|shipped|on its way|out for delivery|delivered/i;
  const PROMO_HINT_RE = /혜택|이벤트|할인|쿠폰|특가|세일|프로모션|적립|증정|\bsale\b|% off|\bdeals?\b|\boffers?\b/i;
  const moneyHint = (m) => {
    const s = m.subject || '', f = m.from || {};
    if (isAd(m) || isNoise(m) || SHIP_HINT_RE.test(s) || (PROMO_HINT_RE.test(s) && !PAID_RE.test(s))) return false;
    return MONEY_HINT_RE.test(s) || MONEY_FROM_RE.test(f.addr || '') || MONEY_NAME_RE.test(f.name || '') || PG_RE.test(f.name || '') || ISSUER_RE.test(f.name || '');
  };

  // ---------- 자주 오는 알림 묶기 ----------
  // 같은 주소에서 온 메일을 한 묶음으로 본다. 주소의 +꼬리표와 긴 일련번호는 떼고 본다(reply+AB12…@, 1234567@).
  function groupKey(m) {
    const [local, dom] = String((m.from && m.from.addr) || '').toLowerCase().trim().split('@');
    if (!local || !dom) return '';
    const l = local.replace(/\+.*/, '');
    return /[0-9a-f]{12,}|\d{6,}/.test(l) ? '@' + dom : l + '@' + dom;
  }
  // 제목 앞 대괄호 꼬리표. 예: [UpstageAI/studio-pipeline], [JIRA]
  const topicOf = (s) => { const x = /^\s*(?:(?:re|fwd?)\s*:\s*)*\[([^\]]{1,40})\]/i.exec(s || ''); return x ? x[1].trim() : ''; };
  const tops = (xs, n) => { const c = {}; for (const x of xs) if (x) c[x] = (c[x] || 0) + 1; return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, n).map((e) => e[0]); };
  const BRAND = { github: 'GitHub', gitlab: 'GitLab', linkedin: 'LinkedIn', youtube: 'YouTube' };
  // 묶을 만한 후보: 최근 14일 동안 이틀 넘게 20통 이상 온 곳. 광고(광고 모음에서 다룬다)와 결제·청구 메일이 많은 곳, skip에 있는 곳은 뺀다.
  function groupCandidates(mails, now, skip) {
    const by = new Map();
    for (const m of mails) {
      if (isAd(m) || ['SENT', 'DRAFT', 'SPAM', 'TRASH'].includes(m.folderId) || now - parseTime(m.recvTime) > 14 * DAY) continue;
      const k = groupKey(m);
      if (!k || skip.has(k)) continue;
      if (!by.has(k)) by.set(k, []);
      by.get(k).push(m);
    }
    const out = [];
    for (const [key, xs] of by) {
      if (xs.length < 20 || new Set(xs.map((m) => String(m.recvTime).slice(0, 8))).size < 2) continue;
      if (xs.filter(moneyHint).length > xs.length * 0.3) continue;
      const names = tops(xs.map((m) => (m.from && m.from.name) || ''), 3);
      const brand = (rootDomain(key).split('.')[0] || key).toLowerCase();
      const topics = xs.map((m) => topicOf(m.subject));
      const topic = tops(topics, 1)[0];
      const main = topic && topics.filter((t) => t === topic).length >= xs.length * 0.8 ? topic.split('/').pop() : '';
      out.push({
        key, count: xs.length, names, topics: tops(topics, 5),
        unread: xs.filter((m) => (m.labelIds || []).includes('UNREAD')).length,
        days: Math.max(1, Math.ceil((now - Math.min(...xs.map((m) => parseTime(m.recvTime)))) / DAY)),
        subjects: xs.slice(0, 8).map((m) => String(m.subject || '').slice(0, 90)),
        auto: xs.filter((m) => isNoise(m) || isAutomated(m)).length / xs.length,
        // AI가 없을 때 쓰는 이름: 대부분 같은 꼬리표면 그 꼬리표, 보낸 이름이 하나뿐이면 그 이름, 아니면 도메인 이름
        name: (main || (names.length === 1 && names[0]) || BRAND[brand] || brand.charAt(0).toUpperCase() + brand.slice(1)).slice(0, 14) + ' 알림',
      });
    }
    return out.sort((a, b) => b.count - a.count);
  }

  // ---------- 본문이 필요한 메일 고르기 ----------
  // 최근 400통은 모두 읽고, 그보다 오래된 메일은 결제·청구·구독 메일만 150통까지 더 읽는다.
  function needsBody(mails, now) {
    const ok = mails.filter((m) => !isAd(m) && now - parseTime(m.recvTime) < 120 * DAY);
    return ok.slice(0, 400).concat(ok.slice(400).filter(moneyHint).slice(0, 150)).map((m) => m.id);
  }

  // ---------- 전체 분석 ----------
  const WEBMAIL = new Set(['gmail.com', 'googlemail.com', 'hanmail.net', 'daum.net', 'naver.com', 'kakao.com', 'nate.com', 'hotmail.com', 'outlook.com', 'live.com', 'yahoo.com', 'icloud.com', 'me.com', 'proton.me', 'protonmail.com']);
  const LABELS = Object.fromEntries(RULES.map((r) => [r.type, r.label]));
  const MONEY_TYPES = ['bill', 'renew', 'price', 'trial', 'loan'];
  const parseIso = (v) => { const [y, mo, d] = v.split('-').map(Number); return new Date(y, mo - 1, d); };
  // 회사 이름 꼬리(주식회사, Inc. 등)와 "Receipts" 같은 발신용 꼬리를 떼고 보여 준다.
  const tidyName = (v) => String(v || '').replace(/\(주\)|주식회사|㈜/g, '').replace(/,?\s*\b(Inc|LLC|Ltd|Corp|Co)\b\.?/gi, '').replace(/\s+(Receipts?|Billing|Payments?)$/i, '').trim();
  // "곽동현 (via Google Drive)", "Cindy (Google Docs)"처럼 서비스가 붙인 꼬리를 떼고 사람 이름만 남긴다.
  const personName = (v) => String(v || '').replace(/\s*\((via\s+)?(Google|구글)[^()]*\)\s*$/i, '').trim();

  // llm: 메일 id → AI 분류 결과. 있으면 규칙보다 우선하고, 없으면 규칙만으로 판단한다.
  function analyze(mails, now = new Date(), llm = null, rates = null, sent = []) {
    const L = (m) => (llm && llm[m.id]) || null;
    const fullText = (m) => (m.subject || '') + ' ' + (m.text || '');
    const live = mails.filter((m) => !['SPAM', 'TRASH', 'SENT', 'DRAFT', 'MINE'].includes(m.folderId));

    // 내 주소: 3곳 넘는 곳에서 메일을 받은 주소와 보낸메일함의 보낸 주소, 그리고 이 주소들과 아이디(@ 앞)가 같은 주소.
    // 받는 사람이 다른 사람이고 나는 참조로만 받은 메일은 답장할 메일로 보지 않는다.
    const one = (t) => (Array.isArray(t) ? t[0] : t) || {};
    const lower = (v) => String(v || '').toLowerCase();
    const fromDomains = {};
    for (const m of live) { const a = lower(one(m.to).addr); if (a) (fromDomains[a] = fromDomains[a] || new Set()).add(rootDomain(m.from.addr)); }
    const mine = new Set(Object.keys(fromDomains).filter((a) => fromDomains[a].size >= 3));
    for (const m of sent) if (m.from && m.from.addr) mine.add(lower(m.from.addr));
    const myIds = new Set([...mine].map((a) => a.split('@')[0]));
    const toMe = (m) => { const a = lower(one(m.to).addr); return !a || !mine.size || mine.has(a) || myIds.has(a.split('@')[0]); };
    // 보낸메일함에 그 사람에게 그 뒤로 보낸 메일이 있으면 이미 답장한 것으로 본다.
    const answered = (m, recv) => { const a = lower(m.from.addr); return !!a && sent.some((x) => lower(one(x.to).addr) === a && parseTime(x.sendTime || x.recvTime) > recv); };
    // 내 회사 도메인(웹메일이 아닌 내 주소의 도메인). 여기서 온 메일은 동료가 쓴 것이라 광고로 보지 않는다.
    const orgDomains = new Set([...mine].map((a) => a.split('@')[1]).filter((d) => d && !WEBMAIL.has(d)));
    const internal = (m) => orgDomains.has(lower(m.from.addr).split('@')[1]);
    // 다른 기관의 메일링 리스트로 받은 메일: 받는 주소가 내 주소도, 보낸 사람 자신도, 내 회사 주소도 아니다.
    const toList = (m) => { const a = lower(one(m.to).addr); return !!a && !toMe(m) && a !== lower(m.from.addr) && !orgDomains.has(a.split('@')[1]); };
    // 광고 표시는 없지만 AI가 광고로 본 메일. 보안메일과 같은 회사 동료가 쓴 메일은 광고로 넘기지 않는다.
    const softAd = (m) => !isAd(m) && !!L(m) && L(m).cat === 'ad' && !SECURE_RE.test(fullText(m)) && !internal(m);
    const softIds = new Set(live.filter(softAd).map((m) => m.id));
    const ads = live.filter((m) => isAd(m) || softIds.has(m.id));
    const rest = live.filter((m) => !isAd(m) && !softIds.has(m.id));

    const deadlines = [];
    const purchases = [];
    const deliveries = [];
    const deliveredAt = {}; // 보낸 곳 → 배송 완료 메일이 온 시각
    const billHist = {};    // 보낸 곳 → 지난 청구 금액들
    const replies = [];
    const todos = [];
    const keepIds = new Set(); // 분석에 쓰인 중요한 메일. 살펴볼 범위 밖으로 밀려나도 기억해 둔다.
    const svc = new Map();
    let aiCount = 0;


    const touch = (m) => {
      const domain = rootDomain(m.from.addr) || (m.from.name || '알 수 없음');
      if (!svc.has(domain)) {
        const brand = BRANDS.find((b) => b.re.test(domain));
        svc.set(domain, {
          domain, name: brand ? brand.name : (tidyName(m.from.name) || domain), manage: brand ? brand.manage : null, brand: !!brand, ev: {},
          knownSub: !!(brand && brand.sub), count: 0, adCount: 0, box: {}, last: new Date(0), kinds: new Set(), monthly: null, sampleId: m.id, sampleFolder: m.folderId,
        });
      }
      const s = svc.get(domain);
      s.count++;
      (s.box[m.folderId] = s.box[m.folderId] || []).push(m.id); // 메일함별 메일 id. 보낸 곳 단위로 옮길 때 쓴다
      const t = parseTime(m.recvTime);
      if (t > s.last) { s.last = t; s.sampleId = m.id; s.sampleFolder = m.folderId; s.sampleFrom = tidyName(m.from.name); s.sampleSubject = cleanSubject(m.subject); s.sampleSum = (L(m) && !SECURE_RE.test(fullText(m)) && L(m).sum) || ''; }
      return s;
    };

    // 한 도메인에서도 여러 사람·부서가 메일을 보낸다. 줄에 보여 줄 이름은 이름을 아는 서비스가 아니면 그 메일을 보낸 이름을 쓴다.
    const who = (s, m) => (s.brand ? s.name : (tidyName(m.from.name) || s.name));
    // 서비스를 구독·납부·결제로 본 근거 메일을 종류마다 기억한다. 연결된 곳 목록에는 같은 곳에서 온 다른 메일이 아니라 이 메일을 보여 준다.
    const mark = (s, kind, m, recv, sum) => {
      s.kinds.add(kind);
      const e = s.ev[kind], n = (e ? e.n : 0) + 1;
      if (!e || recv >= e.at) s.ev[kind] = { id: m.id, folderId: m.folderId, subject: cleanSubject(m.subject), sum: sum || '', at: recv, from: tidyName(m.from.name), n };
      else e.n = n;
    };
    const markSub = (s, m, recv, amount, fx, sum) => {
      const newer = !s.ev.sub || recv >= s.ev.sub.at;
      mark(s, 'sub', m, recv, sum); keepIds.add(m.id);
      if (amount && (newer || !s.monthly)) { s.monthly = amount; s.monthlyFx = !!fx; }
    };

    for (const m of ads) { const s = touch(m); s.adCount++; s.kinds.add('ad'); }

    for (const m of rest) {
      const recv = parseTime(m.recvTime);
      const text = fullText(m);
      const s = touch(m);
      const secure = SECURE_RE.test(text);
      const ai0 = L(m);
      const ai = ai0 && ai0.cat === 'renew' && PAID_RE.test(m.subject || '') ? { ...ai0, cat: 'purchase', sub: true } : ai0;
      if (ai) aiCount++;

      // 기한
      const rule = RULES.find((r) => r.re.test(m.subject || '')) || RULES.find((r) => r.re.test(text.slice(0, 600)));
      let type = rule ? rule.type : null;
      if (ai && !secure) type = LABELS[ai.cat] ? ai.cat : null;
      // 결제 금액이 함께 적힌 예약(항공권·숙박)은 가계부에 넣고, 앞으로 이용할 날이 있으면 예약 일정으로도 보여 준다.
      if (ai && !secure && ai.cat === 'purchase' && BOOKING_RE.test(text)) {
        const use = ai.due ? parseIso(ai.due) : pickDate(text, recv);
        if (use && dday(use, now) >= 0) type = 'booking';
      }
      if (type) {
        let date = null, amount = null, fx = '';
        if (!secure) {
          date = ai && ai.due ? parseIso(ai.due) : pickDate(text, recv);
          const mo = money(ai, text, rates);
          amount = mo ? mo.amount : (MONEY_TYPES.includes(type) ? pickAmount(text) : null);
          fx = (mo && mo.fx) || '';
        }
        const d = date ? dday(date, now) : null;
        const fresh = now - recv < 45 * DAY;
        if (type === 'bill') {
          // 본문을 읽지 않은 예전 청구서는 저장해 둔 AI 금액(원화)을 쓴다.
          const past = amount || (ai && ai.amount && (!ai.cur || ai.cur === 'KRW') && m.text == null ? ai.amount : null);
          if (past) { (billHist[s.name] = billHist[s.name] || []).push({ recv, amount: past }); if (now - recv < 70 * DAY) keepIds.add(m.id); }
        }
        // 세미나·웨비나 같은 행사 홍보, 한 달 넘게 남은 신청 안내, 다른 기관의 메일링 리스트로 온 신청 안내는 챙길 마감으로 보지 않는다.
        const promo = type === 'apply' && (EVENT_RE.test(m.subject || '') || (d != null && d > 30) || toList(m));
        if (!promo && ((date && d >= -7) || (!date && fresh))) {
          keepIds.add(m.id);
          deadlines.push({
            id: m.id, folderId: m.folderId, type, label: LABELS[type], sender: who(s, m), svc: s.name, subject: m.subject,
            date, dday: d, amount, fx, secure, recv, sum: ai && !secure ? ai.sum : '', ai: !!ai,
          });
        }
        if (type === 'bill' || type === 'loan') mark(s, 'bill', m, recv, ai && !secure ? ai.sum : '');
        if (type === 'renew' || type === 'price' || type === 'trial') markSub(s, m, recv, amount, fx, ai && !secure ? ai.sum : '');
      }

      // 결제
      const rulePay = PAY_RE.test(m.subject || '') && !NOT_PURCHASE.test(m.subject || '');
      const isPay = !secure && (ai ? (ai.cat === 'purchase' || (ai.cat === 'delivery' && !!ai.amount && rulePay)) : rulePay);
      if (isPay) {
        const mo = money(ai, text, rates);
        const amount = mo ? mo.amount : pickAmount(text);
        if (amount) {
          const pg = PG_RE.test(m.from.name || '') || PG_RE.test(m.from.addr || '');
          const card = !pg && ISSUER_RE.test(m.from.name || '');
          const viaPg = pg || card;
          const mm = /([가-힣A-Za-z0-9]+)\s*(?:\(주\))?\s*에서\s*결제/.exec(m.subject || '');
          const merchant = viaPg ? tidyName((ai && ai.merchant) || (mm && mm[1]) || s.name) : who(s, m);
          if (now - recv < 62 * DAY) keepIds.add(m.id);
          purchases.push({ id: m.id, folderId: m.folderId, merchant, amount, fx: (mo && mo.fx) || '', time: recv, viaPg, card, subject: m.subject, sum: ai ? ai.sum : '' });
          mark(s, 'pay', m, recv, ai ? ai.sum : '');
          if ((ai ? ai.sub : SUB_RE.test(text.slice(0, 400))) || s.knownSub || billingPeriod(text)) markSub(s, m, recv, amount, mo && mo.fx, ai ? ai.sum : '');
        }
      }
      if (!secure && (isPay || (ai ? ai.cat === 'delivery' : (SHIP_RE.test(m.subject || '') || DELIVERED_RE.test(m.subject || ''))))) {
        const arrive = ai ? (ai.arrive ? parseIso(ai.arrive) : null) : (/도착\s*(보장|예정)|배송\s*예정/.test(text) ? pickDate(text, recv) : null);
        const shipMail = ai ? ai.cat === 'delivery' : SHIP_RE.test(m.subject || '');
        if (DELIVERED_RE.test(m.subject || '')) {
          if (!deliveredAt[s.name] || recv > deliveredAt[s.name]) deliveredAt[s.name] = recv;
          // 받은 날부터 7일까지 반품(청약철회)할 수 있다. 판매처에 따라 다를 수 있다.
          const until = new Date(recv.getFullYear(), recv.getMonth(), recv.getDate() + 7);
          if (dday(until, now) >= 0) {
            keepIds.add(m.id);
            deadlines.push({ id: m.id, folderId: m.folderId, type: 'return', label: '반품 기한', sender: who(s, m), svc: s.name, subject: m.subject, date: until, dday: dday(until, now), amount: null, fx: '', secure: false, recv, sum: '받은 날부터 7일까지 반품할 수 있어요(판매처마다 다를 수 있어요)', ai: false });
          }
        } else if (arrive ? (dday(arrive, now) >= 0 && dday(arrive, now) <= 10) : (shipMail && now - recv < 5 * DAY)) {
          keepIds.add(m.id);
          deliveries.push({ id: m.id, folderId: m.folderId, merchant: who(s, m), svc: s.name, date: arrive, dday: arrive ? dday(arrive, now) : null, subject: m.subject, recv });
        }
      }

      // 답장 필요는 사람이 나에게 직접 보낸 최근 2주 메일만 인정한다. AI가 답장 필요라고 해도 자동 발송 메일, 참조로만 받은 메일, 이미 답장한 메일은 뺀다.
      // 캘린더 초대·새 시간 제안, 공유 요청처럼 다른 앱에서 처리할 요청은 AI가 답장할 메일로 봐도 처리할 요청에 넣는다.
      const askSubj = TODO_RE.test(m.subject || '') || CAL_INVITE_RE.test(m.subject || '');
      const isReply = ai && ai.reply && !['ad', 'newsletter', 'security', 'account', 'purchase', 'delivery'].includes(ai.cat) && (ai.cat !== 'apply' || ASK_RE.test(text)) && !isAd(m) && !isAutomated(m) && !CAL_NOTE_RE.test(m.subject || '') && !askSubj && !mine.has(lower(m.from.addr)) && dday(recv, now) >= -14 && toMe(m) && !answered(m, recv);
      // 처리할 요청은 캘린더·문서 서비스가 보낸 알림이어도 최근 일주일 것은 챙긴다. 캘린더 초대는 일정이 지나면 뺀다.
      const ev = CAL_INVITE_RE.test(m.subject || '') ? eventDate(m.subject) : null;
      const invite = CAL_INVITE_RE.test(m.subject || '') && (!ev || dday(ev, now) >= 0);
      const isTodo = !isReply && !secure && dday(recv, now) >= -7 && (invite || TODO_RE.test((m.subject || '') + ' ' + String(m.text || '').slice(0, 300)));
      if (isReply || isTodo) keepIds.add(m.id);
      if (isReply) replies.push({ id: m.id, folderId: m.folderId, sender: personName(m.from.name) || s.name, subject: m.subject, sum: ai.sum, recv });
      else if (isTodo) todos.push({ id: m.id, folderId: m.folderId, sender: personName(m.from.name) || s.name, subject: m.subject, sum: (ai && ai.sum) || '', recv });
      if (ai && ai.sub && !secure && !s.ev.sub) mark(s, 'sub', m, recv, ai.sum);
      if (SIGNUP_RE.test(m.subject || '')) s.kinds.add('account');
      if (!s.kinds.size) s.kinds.add('account');
    }

    // 같은 구매가 판매자 메일과 결제 대행사 메일로 두 번 오는 경우를 하나로 합친다.
    purchases.sort((a, b) => a.time - b.time);
    const merged = [];
    for (const p of purchases) {
      // 금액이 같거나, 한쪽이 외화 환산값이고 5% 안쪽으로 가까우면 같은 결제로 본다(해외 결제 영수증과 간편결제 알림).
      const same = (q) => q.amount === p.amount || ((!!q.fx !== !!p.fx) && Math.abs(q.amount - p.amount) / Math.max(q.amount, p.amount) < 0.05);
      const dup = merged.find((q) => same(q) && Math.abs(q.time - p.time) < 2 * 3600000);
      if (dup) {
        dup.dupes = (dup.dupes || 1) + 1;
        // 결제 대행사·카드사 알림보다 판매처가 보낸 메일의 이름과 제목이 알아보기 쉽다.
        if (dup.viaPg && !p.viaPg) Object.assign(dup, { merchant: p.merchant, id: p.id, folderId: p.folderId, subject: p.subject, sum: p.sum, viaPg: false, card: false });
        // 금액은 실제로 빠져나간 원화 금액을 쓴다.
        if (dup.fx && !p.fx) { dup.amount = p.amount; dup.fx = ''; }
      }
      else merged.push({ ...p });
    }
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthItems = merged.filter((p) => p.time >= monthStart).sort((a, b) => b.time - a.time);
    const recentItems = merged.filter((p) => now - p.time < 31 * DAY).sort((a, b) => b.time - a.time);

    // 청구 금액이 지난번보다 15% 넘게(3,000원 이상) 올랐으면 표시한다.
    for (const d of deadlines) {
      if (d.type !== 'bill' || !d.amount) continue;
      const prev = (billHist[d.svc] || []).filter((h) => d.recv - h.recv > 20 * DAY).sort((a, b) => b.recv - a.recv)[0];
      if (prev && d.amount - prev.amount >= 3000 && d.amount >= prev.amount * 1.15) d.delta = d.amount - prev.amount;
    }

    // 회신 대기: 이틀 넘게 지난 보낸 메일 가운데, 받는 사람이 그 뒤로 메일을 보내오지 않은 것.
    const baseSubject = (v) => String(v || '').replace(/^(\s*(re|fw|fwd|답장|전달|회신)\s*[:：]\s*)+/i, '').trim();
    const waiting = [];
    const seenWait = new Set();
    for (const m of sent.slice().sort((a, b) => parseTime(b.sendTime || b.recvTime) - parseTime(a.sendTime || a.recvTime))) {
      const to = one(m.to), at = parseTime(m.sendTime || m.recvTime);
      const addr = String(to.addr || '').toLowerCase();
      const age = (now - at) / DAY;
      if (!addr || age < 2 || age > 21 || isAutomated({ from: to, subject: '' }) || addr === String((m.from || {}).addr || '').toLowerCase()) continue;
      const key = addr + '|' + baseSubject(m.subject);
      if (seenWait.has(key)) continue;
      seenWait.add(key);
      if (live.some((x) => String(x.from.addr || '').toLowerCase() === addr && parseTime(x.recvTime) > at)) continue;
      waiting.push({ id: m.id, folderId: 'SENT', to: { name: to.name || '', addr: to.addr }, subject: m.subject, sent: at, days: Math.floor(age) });
    }

    deadlines.sort((a, b) => (a.date ? a.date.getTime() : Infinity) - (b.date ? b.date.getTime() : Infinity) || b.recv - a.recv);

    const services = [...svc.values()].map((s) => {
      const kind = s.kinds.has('sub') ? 'sub' : s.kinds.has('bill') ? 'bill' : s.kinds.has('pay') ? 'pay' : (s.kinds.has('account') ? 'account' : 'ad');
      // 줄에 보여 줄 메일: 그 종류로 본 근거 메일. 근거가 따로 없는 가입·알림·광고는 가장 최근 메일.
      const mail = s.ev[kind] || { id: s.sampleId, folderId: s.sampleFolder, subject: s.sampleSubject, sum: s.sampleSum, at: s.last, from: s.sampleFrom, n: s.count };
      return { ...s, kind, kinds: [...s.kinds], mail, label: s.brand ? s.name : (mail.from || s.name) };
    }).filter((s) => !(PG_RE.test(s.name) || PG_RE.test(s.domain)) || s.kind === 'sub' || /naver|kakao/.test(s.domain))
      .sort((a, b) => b.mail.at - a.mail.at);

    const campaigns = clusterAds(ads, softIds);
    return {
      now, total: live.length,
      deadlines,
      ads: { total: ads.length, campaigns, size: ads.reduce((s, m) => s + (m.size || 0), 0), share: live.length ? ads.length / live.length : 0 },
      services,
      subs: services.filter((s) => s.kind === 'sub'),
      subMonthly: services.filter((s) => s.kind === 'sub' && s.monthly).reduce((a, s) => a + s.monthly, 0),
      purchases: recentItems, monthTotal: monthItems.reduce((a, p) => a + p.amount, 0), monthCount: monthItems.length,
      deliveries: deliveries.filter((x) => !(deliveredAt[x.svc] && deliveredAt[x.svc] > (x.recv || 0))).sort((a, b) => (a.date || a.recv) - (b.date || b.recv)).slice(0, 8),
      waiting: waiting.slice(0, 5),
      replies: replies.sort((a, b) => b.recv - a.recv).slice(0, 7),
      todos: todos.sort((a, b) => b.recv - a.recv).slice(0, 5),
      keepIds,
      ai: { count: aiCount, soft: softIds.size },
    };
  }

  // 원문이 한국어가 아니면(글자 대부분이 라틴 문자) 영어로 답한다. 인용된 앞선 메일보다 제목과 본문 앞부분을 본다.
  function isEnglish(m) {
    const t = `${m.subject || ''}\n${String(m.text || '').slice(0, 800)}`;
    const ko = (t.match(/[가-힣]/g) || []).length, en = (t.match(/[A-Za-z]/g) || []).length;
    return en >= 20 && ko * 8 < en;
  }

  HMA.engine = { analyze, isEnglish, longRead, otp, wonAmount, money, needsBody, moneyHint, isNoise, groupKey, topicOf, groupCandidates, htmlToText, tidyText, billingPeriod, tidyName, parseTime, dday, extractDates, pickDate, pickAmount, isAd, clusterAds };
})();
