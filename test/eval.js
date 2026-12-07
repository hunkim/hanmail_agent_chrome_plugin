// 샘플 편지함으로 규칙만 쓸 때와 AI 분류를 더했을 때의 정확도를 비교한다.
// 실행: SOLAR_API_KEY=... node test/eval.js
require('../src/sample.js');
require('../src/engine.js');
require('../src/llm.js');
const HMA = globalThis.HMA;

// 정답: 제목 일부 → 이 메일이 속해야 하는 화면. due=기한, pay=가계부, ad=광고, none=어디에도 안 나옴
const GOLD = [
  ['대출금 만기도래', 'due'], ['이용대금 명세서', 'due'], ['통신요금 청구서', 'due'], ['멤버십 요금 변경', 'due'], ['무료 체험이 3일', 'due'],
  ['정기결제 예정', 'due'], ['포인트 소멸', 'due'], ['도메인 만료', 'due'], ['방과후학교', 'due'], ['e-티켓', 'due'], ['자동차세', 'due'],
  ['일반건강검진', 'due'], ['여권 유효기간', 'due'], ['진료 예약', 'due'], ['전세 계약 갱신', 'due'],
  ['주문하신 내역', 'pay'], ['쿠팡(주)에서 결제', 'pay'], ['YouTube Premium 결제', 'pay'], ['와우 멤버십 결제', 'pay'], ['주문 영수증', 'pay'],
  ['Apple에서 발행한', 'pay'], ['주문이 완료', 'pay'], ['결제가 완료', 'pay'], ['[토스페이먼츠] 결제 내역', 'pay'],
  ['차량용 소화기', 'ad'], ['얼리버드', 'ad'],
  ['동창 모임', 'none'], ['가입을 환영', 'none'], ['새 기기에서 로그인', 'none'], ['프로필을 조회', 'none'], ['인기 글', 'none'],
];
const REPLY = ['동창 모임', '전세 계약 갱신'];
const TODO = ['새로운 시간 제안', '공유 요청'];
const MERCHANT = [['[토스페이먼츠] 결제 내역', '마켓컬리'], ['쿠팡(주)에서 결제', '쿠팡']];

function score(mails, r, name) {
  const due = new Set(r.deadlines.map((d) => d.id));
  const pay = new Set(r.rawPurchaseIds);
  const ad = new Set(r.ads.campaigns.flatMap((c) => c.ids));
  let ok = 0, n = 0;
  const wrong = [];
  for (const m of mails) {
    if (m.folderId === 'PROMOTION') continue;
    const g = GOLD.find(([k]) => m.subject.includes(k));
    if (!g) continue;
    n++;
    const got = ad.has(m.id) ? 'ad' : due.has(m.id) ? 'due' : pay.has(m.id) ? 'pay' : 'none';
    if (got === g[1]) ok++; else wrong.push(`   틀림: "${m.subject.slice(0, 30)}" 정답 ${g[1]} → ${got}`);
  }
  console.log(`\n[${name}] 화면 분류 ${ok}/${n} (${Math.round((ok / n) * 100)}%)`);
  wrong.forEach((w) => console.log(w));
  const replyHit = REPLY.filter((k) => r.replies.some((x) => x.subject.includes(k))).length;
  console.log(`   답장 필요 ${replyHit}/${REPLY.length}, 잘못 잡은 답장 ${r.replies.length - replyHit}건`);
  r.replies.filter((x) => !REPLY.some((k) => x.subject.includes(k))).forEach((x) => console.log(`   잘못 잡은 답장: "${x.subject.slice(0, 30)}"`));
  const todoHit = TODO.filter((k) => r.todos.some((x) => x.subject.includes(k))).length;
  console.log(`   처리할 요청 ${todoHit}/${TODO.length}, 잘못 잡은 요청 ${r.todos.length - todoHit}건`);
  r.todos.filter((x) => !TODO.some((k) => x.subject.includes(k))).forEach((x) => console.log(`   잘못 잡은 요청: "${x.subject.slice(0, 30)}"`));
  const mer = MERCHANT.filter(([k, v]) => r.purchases.some((p) => (p.subject.includes(k) || p.merchant === v) && p.merchant === v)).length;
  console.log(`   결제 대행사 메일의 가맹점 이름 ${mer}/${MERCHANT.length}`);
  return ok / n;
}

// 가계부 중복 합치기 전의 결제 메일 id를 알기 위해, 중복이 합쳐진 결과에 원본 id 목록을 덧붙인다.
function run(mails, llm) {
  const r = HMA.engine.analyze(mails, new Date(), llm);
  const ids = new Set(r.purchases.map((p) => p.id));
  for (const p of r.purchases) if (p.dupes > 1) for (const m of mails) if (/결제|주문/.test(m.subject) && HMA.engine.pickAmount(m.subject + ' ' + m.text) === p.amount) ids.add(m.id);
  r.rawPurchaseIds = [...ids];
  return r;
}

(async () => {
  const mails = HMA.buildSample();
  const a = score(mails, run(mails, null), '규칙만');
  const key = process.env.SOLAR_API_KEY;
  if (!key) { console.log('\nSOLAR_API_KEY가 없어 AI 분류 비교는 건너뜁니다.'); return; }
  const targets = mails.filter((m) => !HMA.engine.isAd(m));
  const t0 = Date.now();
  const { result, failed, error } = await HMA.llm.classify(targets, { key, useCache: false });
  console.log(`\nSolar Mini 4.5: ${targets.length}통 분류, 실패 ${failed}통, ${((Date.now() - t0) / 1000).toFixed(1)}초${error ? ' / ' + error.message : ''}`);
  const b = score(mails, run(mails, result), '규칙 + AI');
  console.log(`\n정확도 ${Math.round(a * 100)}% → ${Math.round(b * 100)}%`);
  if (process.argv.includes('--dump')) for (const m of targets) console.log(m.subject.slice(0, 28).padEnd(30), JSON.stringify(result[m.id]));
})();
