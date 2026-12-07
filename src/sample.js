// 샘플 편지함. 일반적인 한국 개인 편지함을 가정해 만든 가상 데이터이며 날짜는 오늘 기준으로 계산된다.
(function () {
  const HMA = (globalThis.HMA = globalThis.HMA || {});
  const DAY = 86400000;
  const p2 = (n) => String(n).padStart(2, '0');
  const stamp = (d) => `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}${p2(d.getHours())}${p2(d.getMinutes())}00`;
  const ago = (days, h = 10, m = 0) => { const d = new Date(Date.now() - days * DAY); d.setHours(h, m, 0, 0); return stamp(d); };
  const on = (days) => { const d = new Date(Date.now() + days * DAY); return `${d.getFullYear()}.${p2(d.getMonth() + 1)}.${p2(d.getDate())}`; };
  const kor = (days) => { const d = new Date(Date.now() + days * DAY); return `${d.getMonth() + 1}월 ${d.getDate()}일`; };

  let seq = 0;
  const mail = (folderId, name, addr, subject, recvTime, text, extra = {}) => ({
    id: 'S' + String(++seq).padStart(4, '0'), folderId, labelIds: extra.read ? [] : ['UNREAD'], size: extra.size || 18000 + seq * 310,
    subject, recvTime, from: { name, addr }, text, sample: true, ...(extra.to ? { to: extra.to, sendTime: recvTime } : {}),
  });

  HMA.buildSample = function () {
    seq = 0;
    const m = [];

    // 기한이 있는 메일
    m.push(mail('INBOX', '하나은행', 'hanamail@hanafn.com', '대출금 만기도래 안내', ago(5, 10, 56),
      '하나은행 보안메일 본 메일은 고객님의 정보보호를 위해 암호화된 보안메일입니다. 첨부보안메일을 클릭하시고 생년월일 6자리를 입력해 주시기 바랍니다.', { read: true }));
    m.push(mail('BILL', '신한카드', 'shinhancard@shinhancard.com', '신한카드 이용대금 명세서가 도착했습니다', ago(2, 9, 10),
      '본 메일은 암호화된 보안메일입니다. 생년월일 6자리를 입력하면 명세서를 확인하실 수 있습니다.'));
    m.push(mail('BILL', 'KT', 'kt-bill@kt.com', '[KT] 이번 달 통신요금 청구서 안내', ago(3, 8, 30),
      `고객님의 이번 달 요금 안내입니다. 청구 금액 67,430원 납부 기한 ${on(4)} 자동이체 계좌에서 출금됩니다. 전월 대비 5,500원 증가했습니다.`));
    m.push(mail('INBOX', 'Netflix', 'info@account.netflix.com', '멤버십 요금 변경 안내', ago(1, 7, 2),
      `회원님의 스탠다드 멤버십 요금이 변경됩니다. ${on(12)}부터 적용되며 월 요금 15,500원으로 조정됩니다. 변경을 원하지 않으시면 언제든지 해지하실 수 있습니다.`));
    m.push(mail('INBOX', 'Notion', 'team@mail.notion.so', '무료 체험이 3일 후 종료됩니다', ago(0, 6, 40),
      `Notion Plus 무료 체험 기간이 ${on(3)} 종료됩니다. 종료일 이후에는 등록하신 카드로 월 요금 14,000원이 자동 결제됩니다.`));
    m.push(mail('INBOX', '밀리의서재', 'no-reply@millie.co.kr', '[밀리의서재] 정기결제 예정 안내', ago(1, 11, 20),
      `구독 중인 월 정기구독이 ${on(2)} 자동 갱신됩니다. 결제 예정일 ${on(2)} 결제 금액 9,900원`));
    m.push(mail('INBOX', '네이버페이', 'naverpay@navercorp.com', '네이버페이 포인트 소멸 예정 안내', ago(4, 14, 5),
      `보유하신 포인트 중 3,240원이 ${on(6)} 소멸 예정입니다. 소멸 예정일 이전에 사용해 주세요.`));
    m.push(mail('INBOX', '가비아', 'help@gabia.com', '[가비아] 도메인 만료 예정 안내 (mysite.kr)', ago(6, 10, 0),
      `보유하신 도메인 mysite.kr의 만료일은 ${on(21)}입니다. 만료일까지 연장하지 않으면 서비스가 중단됩니다. 연장 비용 22,000원`));
    m.push(mail('INBOX', '새솔초등학교', 'office@saesol.es.kr', '겨울방학 방과후학교 수강 신청 안내', ago(2, 15, 30),
      `겨울방학 방과후학교 수강 신청 기간은 ${on(1)}까지입니다. 신청 마감 이후에는 추가 접수가 어렵습니다.`));
    m.push(mail('INBOX', '대한항공', 'no-reply@koreanair.com', 'e-티켓 확인증 (김포-제주)', ago(9, 20, 12),
      `예약번호 7XK2LM 출발 ${on(15)} 08:10 김포(GMP) 도착 09:20 제주(CJU) 총 결제금액 128,600원`, { read: true }));
    m.push(mail('INBOX', '위택스', 'wetax@wetax.go.kr', '자동차세 납부 안내', ago(7, 9, 0),
      `자동차세 연납분 납부 안내입니다. 납부 금액 213,400원 납부 기한 ${on(9)}`));

    // 결제·주문 영수증
    m.push(mail('SHOPPING', '쿠팡', 'noreply@e.coupang.com', '[쿠팡] 김*님 주문하신 내역을 확인해주세요.', ago(0, 18, 40),
      `구매하신 내역을 확인해 주세요. 로켓배송 상품 ${kor(1)} 새벽 7시 전 도착 보장 뉴트리코어 코엔자임Q10 30정 3개 총 결제금액 69,120원`, { read: true }));
    m.push(mail('SHOPPING', '나이스정보통신', 'nicepay@nicepay.co.kr', '김*님, 쿠팡(주)에서 결제하신 내역입니다.', ago(0, 18, 48),
      '쿠팡(주) 결제 금액 69,120원 KB국민카드 할부 5개월'));
    m.push(mail('SHOPPING', '쿠팡', 'noreply@e.coupang.com', '[쿠팡] 김*님 주문하신 내역을 확인해주세요.', ago(6, 21, 3),
      '구매하신 내역을 확인해 주세요. 크리넥스 3겹 화장지 30롤 총 결제금액 23,900원', { read: true }));
    m.push(mail('SHOPPING', 'YouTube', 'noreply-purchases@youtube.com', 'YouTube Premium 결제 영수증', ago(8, 3, 15),
      'YouTube Premium 멤버십 월 구독 결제가 완료되었습니다. 결제 금액 14,900원', { read: true }));
    m.push(mail('SHOPPING', '쿠팡', 'noreply@e.coupang.com', '[쿠팡] 와우 멤버십 결제 완료 안내', ago(11, 6, 0),
      '와우 멤버십 월회비 결제가 완료되었습니다. 결제 금액 7,890원 다음 결제일은 한 달 후입니다.', { read: true }));
    m.push(mail('SHOPPING', '배달의민족', 'noreply@woowahan.com', '[배달의민족] 주문 영수증', ago(2, 19, 44),
      '교촌치킨 허니콤보 1개 배달팁 3,000원 총 결제금액 26,000원', { read: true }));
    m.push(mail('SHOPPING', 'Apple', 'no_reply@email.apple.com', 'Apple에서 발행한 영수증입니다', ago(4, 2, 30),
      'iCloud+ 200GB 저장 공간 월 구독 결제 금액 4,400원', { read: true }));
    m.push(mail('SHOPPING', '무신사', 'noreply@musinsa.com', '[무신사] 주문이 완료되었습니다', ago(13, 22, 10),
      '무신사 스탠다드 헤비웨이트 후디 1개 총 결제금액 49,900원', { read: true }));
    m.push(mail('SHOPPING', '네이버페이', 'naverpay@navercorp.com', '[네이버페이] 결제가 완료되었습니다', ago(3, 13, 25),
      `스마트스토어 오늘의원두 에티오피아 예가체프 500g 결제 금액 18,500원 ${kor(2)} 도착 예정`, { read: true }));

    // 가입·계정
    m.push(mail('INBOX', '당근', 'noreply@daangn.com', '당근 가입을 환영합니다', ago(40, 12, 0), '회원 가입이 완료되었습니다.', { read: true }));
    m.push(mail('INBOX', '토스', 'no-reply@toss.im', '새 기기에서 로그인했어요', ago(10, 8, 12), '새 기기에서 로그인되었습니다.', { read: true }));
    m.push(mail('INBOX', '인프런', 'info@inflearn.com', '인프런 회원 가입을 환영합니다', ago(25, 16, 0), '가입이 완료되었습니다.', { read: true }));
    m.push(mail('SOCIAL', 'LinkedIn', 'messages-noreply@linkedin.com', '회원님의 프로필을 조회한 사람이 있습니다', ago(1, 5, 0), '', {}));

    // 규칙만으로는 판단하기 어려운 메일
    m.push(mail('INBOX', '근로안전복지지원', 'info@safework-support.co.kr', '중소기업이라면 필수 확인! - 차량용 소화기 지원 안내 -', ago(3, 9, 12),
      '차량용 소화기 의무 비치 시행! 지금 상담 신청하시면 특별 할인가로 설치해 드립니다. 무료 상담 전화 1600-0000 수신을 원치 않으시면 수신거부를 눌러 주세요.'));
    m.push(mail('INBOX', '박지훈', 'jihoon.park@gmail.com', '다음 주 동창 모임 장소', ago(0, 21, 5),
      `한나야, 다음 주 토요일 동창 모임 장소를 정해야 하는데 강남이랑 합정 중에 어디가 편해? ${kor(2)}까지 알려 주면 예약할게.`));
    m.push(mail('INBOX', '국민건강보험공단', 'webmaster@nhis.or.kr', '일반건강검진 대상자 안내', ago(8, 10, 30),
      `올해 일반건강검진 대상자입니다. ${on(26)}까지 검진을 받지 않으시면 내년에는 받으실 수 없습니다. 가까운 검진기관에서 예약 후 방문하세요.`));
    m.push(mail('INBOX', '한빛공인중개사', 'hanbit.realty@naver.com', '전세 계약 갱신 의사 확인 부탁드립니다', ago(1, 16, 40),
      `안녕하세요, 임대인께서 계약 갱신 여부를 여쭤보셨습니다. 계약 만료가 다가와 ${on(10)}까지 갱신 의사를 회신해 주셔야 합니다. 보증금 조정 의견도 함께 알려 주세요.`));
    m.push(mail('SHOPPING', '토스페이먼츠', 'noreply@tosspayments.com', '[토스페이먼츠] 결제 내역 안내', ago(1, 20, 18),
      '가맹점 마켓컬리 상품명 [컬리] 샐러드 외 4건 승인금액 42,300원 결제수단 신용카드 일시불', { read: true }));
    m.push(mail('INBOX', '외교부 여권안내', 'passport@mofa.go.kr', '여권 유효기간이 6개월 남았습니다', ago(5, 11, 0),
      `소지하신 여권의 유효기간이 ${on(180)} 끝납니다. 많은 국가가 입국 시 유효기간 6개월 이상을 요구하므로 출국 계획이 있다면 미리 재발급하세요.`));
    m.push(mail('INBOX', '인프런', 'info@inflearn.com', '연말 얼리버드 수강 신청 마감 임박! 최대 40% 할인', ago(2, 12, 0),
      '올해 마지막 할인 이벤트. 인기 강의를 최대 40% 할인된 가격에 만나 보세요. 지금 바로 수강 신청하기.'));
    m.push(mail('INBOX', '요즘IT', 'newsletter@yozm.wishket.com', '이번 주 인기 글: 결제 시스템 장애를 겪고 배운 것', ago(4, 7, 30),
      '이번 주 가장 많이 읽힌 글을 모았습니다. 1. 결제 시스템 장애를 겪고 배운 것 2. 주문 서버를 다시 만든 이야기', { read: true }));
    m.push(mail('INBOX', '서울아산병원', 'no-reply@amc.seoul.kr', '진료 예약이 접수되었습니다', ago(3, 14, 22),
      `김*님 진료 예약 안내 진료과 소화기내과 진료 일시 ${on(5)} 오후 2시 30분 예약 변경은 전날까지 가능합니다.`, { read: true }));

    // 광고: 같은 문구가 발신자 이름만 바꿔 반복된다.
    const camps = [
      ['(광고)★업계최고혜택★ 인터넷 가입 최대 120만원+넷플릭스,디즈니 등 OTT 6가지 3년무료 등 모두 증정!', ['WOOSUBIZ', '네임피알', 'ModuStar', '저스틴', 'JOBSOSIK', '투데이', 'Mohabee', '해피비스'], 9],
      ['(광고)월3천원으로 타이어 교체하시고 더이상 바가지 쓰지 마세요. 철저한 관리까지 한번에 OK', ['Mohabee', '투데이', '해피비스', 'JOBSOSIK', '네임피알'], 7],
      ['(광고)★49%선착순 할인★"젊어지는 30분" 탄력 넘치는 예쁜피부로 만들어드립니다.', ['에이치뉴스', '파트라', 'ONEBIZ'], 5],
      ['(광고)"식후 혈당상승 억제"순수 국내산으로 만든 당티 마지막특가', ['올리고'], 3],
      ['(광고)전단지 명함 제작, 디자인부터 인쇄까지 A4 전단지 2,000장 80,000원부터~', ['JAVAS'], 2],
      ['(광고)100만통 발송 성과를 숫자로 확인하고 브랜드 인지도를 높일 방향과 기회를 만들어보세요.', ['MyGo'], 2],
      ['(광고)블랙프라이데이 비공개 창고대방출 특가(남은 수량이 소진시 즉시 마감됩니다.)', ['티모스'], 1],
    ];
    let k = 0;
    for (const [subject, senders, n] of camps) {
      for (let i = 0; i < n; i++) {
        const s = senders[i % senders.length];
        const slug = s.toLowerCase().replace(/[^a-z]/g, '') || 'mailer' + [...s].reduce((a, c) => a + c.charCodeAt(0), 0);
        m.push(mail('PROMOTION', s, `news@${slug}.co.kr`, subject, ago((k++ % 12), 9 + (k % 9), (k * 7) % 60), ''));
      }
    }
    m.push(mail('SHOPPING', '오늘의책상', 'help@todaydesk.example', '[오늘의책상] 주문이 완료되었습니다 (주문번호 TD-10482)', ago(1, 14, 12),
      '주문해 주셔서 감사합니다. 주문번호 TD-10482 주문 상품 원목 모니터 받침대 1개 결제 금액 89,000원 카드 결제. 교환과 환불 문의는 이 메일로 회신해 주세요.', { read: true }));
    // 회신 대기, 배송, 반품 기한, 요금 변동을 보여 주는 메일
    m.push(mail('SENT', '홍길동', 'gildong@daum.net', '견적서 검토 부탁드립니다', ago(4, 11, 20),
      '이 과장님, 지난주 말씀드린 사무실 이전 견적서를 첨부합니다. 총액과 일정이 괜찮은지 확인 부탁드립니다.', { read: true, to: { name: '이수진', addr: 'sujin.lee@partner.example' } }));
    m.push(mail('SHOPPING', '오늘의책상', 'help@todaydesk.example', '[오늘의책상] 상품이 발송되었습니다 (주문번호 TD-10482)', ago(0, 9, 5),
      `주문하신 원목 모니터 받침대가 발송되었습니다. CJ대한통운 운송장 5501-2233-8890 도착 예정 ${on(1)}`));
    m.push(mail('SHOPPING', '무신사', 'noreply@musinsa.example', '[무신사] 배송이 완료되었습니다', ago(2, 16, 40),
      '주문하신 상품의 배송이 완료되었습니다. 상품을 받으신 날부터 7일 이내에 교환·반품을 신청할 수 있습니다.'));
    m.push(mail('BILL', 'KT', 'kt-bill@kt.com', '[KT] 지난달 통신요금 청구서 안내', ago(33, 8, 30),
      '고객님의 요금 안내입니다. 청구 금액 52,100원 자동이체 계좌에서 출금됩니다.', { read: true }));
    // 처리할 요청: 서비스가 보낸 알림이지만 받는 사람이 눌러서 처리해야 한다.
    m.push(mail('INBOX', '이수진 (Google 캘린더)', 'calendar-notification@google.com', '새로운 시간 제안: 사무실 이전 회의 @ ' + kor(3) + ' 오후 3시', ago(0, 11, 30),
      `이수진님이 "참석 미정"으로 답하고 새로운 시간을 제안했습니다: ${kor(3)} 오후 3시~4시. 원래 일정은 ${kor(2)} 오후 2시입니다.`));
    m.push(mail('INBOX', '김민지 (Google Drive)', 'drive-shares-dm-noreply@google.com', '공유 요청: "2026 가족 여행 사진"', ago(1, 22, 10),
      '김민지(minji.kim@gmail.com)님이 다음 폴더에 대한 액세스 권한을 요청했습니다: 2026 가족 여행 사진. 공유 설정 관리'));
    // 캘린더 응답 알림: 동료 주소로 오지만 할 일이 없다(답장 필요에 넣지 않는다).
    m.push(mail('INBOX', '박서준', 'seojun.park@gmail.com', '수락함: 사무실 이전 회의 @ ' + kor(3) + ' 오후 3시', ago(0, 12, 5),
      `박서준님이 이 초대를 수락했습니다. 사무실 이전 회의 일시: ${kor(3)} 오후 3시~4시. 참석자: 한나(주최자), 박서준. Google 캘린더 초대`));
    // 업무 도구 알림: 같은 곳에서 하루에도 여러 통 온다. Agent가 따로 묶을지 묻는다.
    const JIRA = ['로그인 화면 버튼 정렬 수정', '결제 페이지 오류 메시지 개선', '알림 설정 저장 안 됨', '검색 결과 정렬 옵션 추가', '프로필 사진 업로드 실패'];
    for (let i = 0; i < 26; i++) {
      const k = JIRA[i % JIRA.length], n = 140 + (i % JIRA.length);
      m.push(mail('INBOX', ['김민준', '이서연', '박도윤'][i % 3] + ' (Jira)', 'jira@acme.atlassian.net', `[JIRA] (WEB-${n}) ${k}${i % 2 ? ' — 댓글이 달렸어요' : ' — 상태가 바뀌었어요'}`, ago(Math.floor(i / 5), 9 + (i % 9), (i * 7) % 60),
        `WEB-${n} ${k} 이슈가 업데이트되었습니다.`, { read: i % 6 === 0 }));
    }
    return m.sort((a, b) => (a.recvTime < b.recvTime ? 1 : -1));
  };

  // AI를 켜지 않은 샘플 화면에서도 답장과 시키기를 볼 수 있도록 미리 써 둔 결과.
  const R = (sum) => ({ cat: 'personal', due: null, arrive: null, amount: null, merchant: null, sub: false, reply: true, sum });
  HMA.sampleLlm = function (mails) {
    const out = {};
    for (const x of mails) {
      if (/전세 계약 갱신/.test(x.subject)) out[x.id] = R('갱신할지 알려 달라고 해요');
      else if (/동창 모임/.test(x.subject)) out[x.id] = R('모임 장소를 어디로 할지 물어봐요');
    }
    return out;
  };
  HMA.sampleDrafts = {
    reply(mail) {
      if (/전세 계약 갱신/.test(mail.subject)) return [
        { label: '갱신할게요', body: '안녕하세요.\n\n전세 계약은 갱신하려고 합니다. 임대인께 전달 부탁드립니다.\n갱신 조건에 달라지는 점이 있으면 알려 주세요.\n\n감사합니다.' },
        { label: '갱신하지 않을게요', body: '안녕하세요.\n\n전세 계약은 갱신하지 않고 만기에 맞춰 이사하려고 합니다.\n보증금 반환 일정과 필요한 절차를 안내해 주시면 감사하겠습니다.\n\n감사합니다.' },
        { label: '조건부터 물어볼게요', body: '안녕하세요.\n\n갱신 여부를 정하기 전에 갱신 조건을 먼저 확인하고 싶습니다.\n보증금과 계약 기간에 달라지는 점이 있는지 알려 주시면 곧 답을 드리겠습니다.\n\n감사합니다.' },
      ];
      return [
        { label: '강남이 좋아요', body: '지훈아, 나는 강남이 편해.\n시간 정해지면 알려 줘. 예약 고마워!' },
        { label: '합정이 좋아요', body: '지훈아, 나는 합정이 편해.\n시간 정해지면 알려 줘. 예약 고마워!' },
        { label: '어디든 괜찮아요', body: '지훈아, 나는 어디든 괜찮아.\n다른 친구들 편한 쪽으로 정해 줘. 예약 고마워!' },
      ];
    },
    command(text, mails) {
      if (!/써\s*줘|써줘|답장/.test(text)) {
        // 샘플 화면에서는 낱말이 들어 있는 메일을 찾아서 보여 준다.
        const words = String(text).toLowerCase().split(/[^0-9a-z가-힣]+/).filter((w) => w.length >= 2);
        const ql = String(text).toLowerCase();
        const found = mails.filter((m) => { const name = String(m.from.name || '').toLowerCase(); const t = `${name} ${m.subject}`.toLowerCase(); return (name.length >= 2 && ql.includes(name)) || words.some((w) => w.length >= 3 && t.includes(w)); }).slice(0, 8);
        return { kind: 'answer', answer: found.length ? `관련 메일을 ${found.length}통 찾았어요.` : '맞는 메일을 찾지 못했어요. 보낸 곳 이름으로 물어보세요.', mails: found };
      }
      const mail = mails.find((x) => /오늘의책상/.test(x.from.name));
      if (!mail) return { notFound: true };
      return { mail, subject: '[환불 요청] 주문번호 TD-10482', body: '안녕하세요, 오늘의책상 고객센터 담당자님.\n\n어제 주문한 상품의 환불을 요청드립니다.\n\n주문번호: TD-10482\n주문 상품: 원목 모니터 받침대 1개\n결제 금액: 89,000원 (카드 결제)\n환불 사유: [환불 사유를 적어 주세요]\n\n결제한 수단으로 환불 부탁드리며, 반품이 필요하면 절차를 안내해 주시기 바랍니다.\n\n감사합니다.' };
    },
  };
})();
