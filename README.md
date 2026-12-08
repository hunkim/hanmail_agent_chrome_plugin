# 한메일 Agent 분류함 (크롬 확장 프로그램 프로토타입)

다음 메일(mail.daum.net) 왼쪽 메뉴에 **Agent 분류함**을 더합니다. 새 화면을 배우지 않아도 되도록, 받은메일함과 같은 모양의 메일함 다섯 개로 보여 줍니다.

| 오늘 챙길 것 | 마감·납부 | 구독관리 |
|---|---|---|
| ![오늘 챙길 것](docs/screens/1-today.jpg) | ![마감·납부](docs/screens/2-due.jpg) | ![구독관리](docs/screens/3-subs.jpg) |

| 가계부 | 광고 모음 | 답장 초안 |
|---|---|---|
| ![가계부](docs/screens/4-ledger.jpg) | ![광고 모음](docs/screens/5-ads.jpg) | ![답장 초안](docs/screens/6-reply.jpg) |

| Agent에게 시키기 | 환경설정 | 데모 카드 |
|---|---|---|
| ![Agent에게 시키기](docs/screens/7-ask.jpg) | ![환경설정](docs/screens/8-settings.jpg) | ![데모](docs/screens/9-demo.jpg) |

## 기능

- **오늘 챙길 것**: 오늘·내일 마감인 메일, 답장이 필요한 메일, 처리할 요청(아직 지나지 않은 캘린더 초대와 새 시간 제안, 문서·폴더 공유 요청, 문서에서 나에게 할당된 작업, 전자서명 요청), 내가 보내고 이틀 넘게 답을 못 받은 메일, 오는 중인 택배를 모읍니다. 줄을 누르면 메일 내용을 바로 보여 주고, "답장 쓰기"나 "확인 메일 쓰기"를 누르면 초안을 메일쓰기 창에 넣습니다. 답장은 원문과 같은 말(영어 메일이면 영어)로 쓰고, 그 메일을 열어 다음 메일의 [답장]으로 창을 열기 때문에 받는사람·원본 메일 인용·대화 묶음이 다음 메일 답장과 똑같습니다([답장]을 찾지 못하면 새 메일로 쓰고 원문을 인용해 붙입니다). 참조로만 받은 메일, 이미 답장한 메일, 내가 보낸 메일, 캘린더 수락·거절 알림은 빼고, 다 챙긴 메일은 줄 왼쪽 동그라미(또는 메일을 열어 "챙겼어요")를 누르면 목록에서 내립니다. 바로 되돌릴 수 있고, 내린 메일은 목록 아래 "다시 보기"에서 찾을 수 있습니다. 한 번 연 메일은 굵게 보여 주지 않습니다.
- **마감·납부**: 납부, 대출 만기, 자동 갱신, 무료 체험 종료, 요금 인상, 소멸·만료, 신청 마감, 예약, 반품 기한(배송 완료 후 7일)을 날짜순으로 보여 줍니다. 청구 금액이 지난번보다 크게 오르면 표시하고, 메일을 열어 "일정 추가"를 누르면 캘린더 파일(.ics)로 내려받습니다.
- **구독관리**: 돈이 나가는 구독과 내 메일 주소에 연결된 서비스를 보여 줍니다. 구독·납부·결제 줄은 그렇게 본 근거 메일(결제·갱신·청구 메일)과 그 메일을 보낸 이름을 보여 주고, 같은 주소에서 온 다른 메일은 끼어들지 않습니다. 관리 페이지를 아는 곳은 "해지·관리" 단추가 붙습니다.
- **가계부**: 메일로 받은 영수증과 결제 알림으로 이번 달 지출을 정리합니다. 외화 결제는 오늘 환율로 환산해 "약 ○원"으로 보여 줍니다(AI를 켠 경우). 표(CSV)로 내보낼 수 있습니다.
- **광고 모음**: 발신자 이름만 바꿔 반복해서 오는 광고를 내용 기준으로 묶어 한 번에 휴지통으로 옮깁니다. 되돌릴 수 있습니다. 줄을 누르면 묶음에서 가장 최근에 온 광고를 보여 주고, 지울 묶음은 왼쪽 상자로 고릅니다. 묶음마다 "수신거부"를 누르면 그 광고의 수신거부 페이지를 새 탭으로 엽니다.
- **둥둥이(Agent에게 시키기)**: 오른쪽 아래 캐릭터(대식·샤희·놀구·깡태 중 선택)를 누르고 "어제 주문한 거 환불 요청 메일 써 줘"처럼 시키면, 관련 메일을 찾아 메일쓰기 창에 받는사람·제목·본문을 채워 둡니다. **보내기는 누르지 않습니다.**
- **메일 요약과 인증번호**: Agent 화면에서 메일을 열면 서너 줄 요약이 붙습니다. 방금 온 인증번호 메일은 번호를 화면 아래에 띄워 바로 복사할 수 있습니다.
- **모든 함이 같은 방식**: 어느 함에서든 줄을 누르면 그 메일을 바로 보여 줍니다. 줄은 왼쪽 아이콘(메일, 챙김 동그라미, 선택 상자), 보낸 곳, 제목과 요약, 금액, 날짜 순서로 같고, 따로 누르는 일(답장 쓰기, 확인 메일 쓰기, 해지·관리, 수신거부)은 금액 칸 자리의 단추 하나로만 둡니다. 동그라미가 있는 메일은 메일 보기에서도 "챙겼어요"로 내릴 수 있습니다.
- **알림이 쏟아지는 편지함**: GitHub·GitLab 저장소 알림은 "살펴볼 메일" 수에 세지 않고 분석에서도 뺍니다. 마감·결제·구독·답장에 쓰인 메일은 새 메일에 밀려 범위를 벗어나도 기억해 두고 계속 보여 줍니다. 메일이 많아 살펴볼 범위가 며칠 치밖에 안 되면, 그보다 오래된 두 달 치 메일은 제목과 보낸 곳만 보고 결제·청구·구독·예약 메일을 150통까지 더 읽어 가계부, 구독관리, 지난번 청구 금액 비교에 씁니다. 한 번 훑은 기간은 다시 훑지 않습니다. 자동 새로고침은 새로 온 메일만 받습니다. 다른 기관의 메일링 리스트로 온 신청 안내는 마감에 넣지 않고, 같은 회사 동료가 쓴 메일은 광고로 보내지 않습니다.
- **자주 오는 알림 묶기**: 같은 곳에서 최근 2주 동안 20통 넘게 온 메일(GitHub·Jira·모니터링 알림, 뉴스레터 등)을 찾으면 둥둥이가 "따로 묶어 둘까요?" 하고 묻습니다. AI를 켜면 Solar가 보낸 곳과 제목을 보고 묶을 만한 알림인지 판단해 함 이름을 짓습니다(사람이 직접 쓴 메일, 결제·보안 메일은 묻지 않습니다). [묶기]를 누르면 왼쪽 Agent 분류함에 함이 생기고, 제목 앞 꼬리표(저장소·프로젝트)별로 나눠 보여 줍니다. 메일은 옮기지 않으며, 묶은 메일은 "살펴볼 메일" 수에 세지 않고 분석에서도 뺍니다. [괜찮아요]나 [묶음 풀기]를 누른 곳은 다시 묻지 않습니다.
- **데모**: 메뉴의 [데모] 버튼을 누르면 기능을 카드 여섯 장으로 넘겨 봅니다.

## 설치

1. 크롬에서 `chrome://extensions`를 엽니다.
2. 오른쪽 위 "개발자 모드"를 켭니다.
3. "압축해제된 확장 프로그램을 로드합니다"를 누르고 이 폴더를 고릅니다.
4. 로그인한 상태로 https://mail.daum.net 을 엽니다.

로그인 없이 화면만 보려면 샘플 편지함 데모를 엽니다.

```bash
python3 -m http.server 8765
```

그다음 http://localhost:8765/demo/index.html 을 엽니다.

## AI 켜기

Agent 분류함 옆 톱니 → Upstage API 키를 넣고 저장합니다. AI 분류는 기본으로 켜져 있어 키만 넣으면 동작합니다. 답장 초안과 "Agent에게 시키기"는 AI를 켜야 동작합니다. 키는 이 브라우저의 확장 프로그램 저장소에만 보관합니다.

- "(광고)" 표시가 붙은 메일과 프로모션함 메일은 보내지 않습니다.
- 나머지 메일은 발신자, 제목, 본문 앞부분 700자(초안을 쓸 때는 해당 메일 1,500자, Agent 화면에서 메일을 열어 요약할 때는 그 메일 6,000자)를 Upstage API로 보냅니다. 자주 오는 알림을 묶을지 판단할 때는 그 묶음의 보낸 주소·이름과 최근 제목 8개만 보냅니다.
- 받는 주소는 AI가 정하지 않고 원문 메일의 발신 주소를 씁니다. 메일을 보내거나 지우는 동작은 AI가 하지 않습니다.

## 정확도

직접 만든 샘플 편지함 35통으로 비교한 수치입니다. 실제 편지함의 정확도는 아닙니다.

| | 화면 분류 | 답장 필요 | 처리할 요청 |
|---|---|---|---|
| 규칙만 | 29/35 (83%) | 0/2 | 2/2 |
| 규칙 + Solar Mini 4.5 | 35/35 (100%) | 2/2 | 2/2 |

실제 편지함에서 놓쳤거나 잘못 분류한 메일 32통(협력·후원·특강 요청, 영업 메일, 캘린더 초대·응답 알림, 문서 요청 알림, 메일링 리스트 공지, 외화 영수증, 카드 승인 알림, 인증번호, 계좌 명세서, 동료의 메일 등)으로 만든 시험에서는 고치기 전 19통이 틀렸고, 지금은 함께 분류하는 메일의 순서를 섞어 14번 돌렸을 때 한 번(후원 요청 1통이 광고로 감)을 빼고 모두 맞습니다(메일 원문은 저장소에 넣지 않았습니다).

```bash
SOLAR_API_KEY=... node test/eval.js
```

## 구조

| 파일 | 역할 |
|---|---|
| `src/api.js` | 다음 메일 내부 API 호출(목록, 본문, 폴더 이동) |
| `src/engine.js` | 규칙 기반 분석과 AI 결과 병합 |
| `src/llm.js` | Solar Mini 4.5 분류, 답장·메일 초안, 결과 검증, 캐시 |
| `src/compose.js` | 다음 메일의 메일쓰기 창을 열어 초안 채우기 |
| `src/background.js` | API 키를 읽어 Upstage를 호출하는 서비스 워커 |
| `src/ui.js` | 메뉴, 메일함 화면, 둥둥이, 데모 카드 |
| `src/main.js` | 상태와 이벤트 |
| `src/sample.js` | 샘플 편지함 |
| `store/` | 크롬 웹 스토어 등록 문구, 개인정보 처리방침, 스크린샷 |

스토어 업로드용 묶음은 `./pack.sh`로 만듭니다(`dist/`에 zip 생성).



## 이메일 연결 AI 에이전트 기능 카탈로그

이 확장을 만들기 전에, 이메일에 연결된 AI 에이전트(Instinct, Pickle, Muse, 범용 에이전트, AI 메일 클라이언트, 메일 사업자 자체 AI)가 하는 일을 조사해 97개 기능으로 정리했습니다. 2026년 12월 기준이며, 출처 링크가 달린 전체 표는 [docs/agent-features.md](docs/agent-features.md)에 있습니다.

| 분류 | 기능 수 | 뜻 |
|---|---|---|
| 읽기 | 18 | 요약, 검색, 분류 |
| 추출 | 27 | 메일에서 할 일·돈·일정 같은 정보를 뽑기 |
| 알림 | 10 | 먼저 알려 주기 |
| 초안 | 11 | 대신 써 두기 |
| 실행 | 31 | 대신 보내기·정리하기·바깥에서 처리하기 |

이 확장은 97개 가운데 18개를 구현했고 20개를 일부 구현했습니다(표의 "이 확장" 열: ○ 구현, △ 일부 구현, ✕ 없음). 보내기·결제·해지처럼 되돌리기 어려운 실행은 하지 않습니다.

- **트리거**: OD 사용자 요청, SCH 스케줄, EVT 새 메일 같은 이벤트, PRO 에이전트가 먼저 제안
- **자율성**: R 읽기 전용, D 초안까지, A 승인 후 실행, F 설정하면 승인 없이 실행
- **근거**: 강(제품사 공식 문서), 중(언론·리뷰), 약(사용자 일화·검색 요약), 제안(해당 제품을 찾지 못한 유스케이스)
- 표에 없는 제품이 그 기능을 갖지 않는다는 뜻은 아닙니다.

<details>
<summary><b>읽기 (Read)</b></summary>

| # | 기능 | 트리거 | 자율성 | 지원 제품 | 근거 | 이 확장 |
|---|---|---|---|---|---|---|
| 1 | 받은편지함·미읽음 요약 | OD/SCH | R | Poke, Martin, Lindy, Manus, ChatGPT, Claude, GenMail, OpenClaw, Copilot, Instinct, Pickle, Muse | 강 | △ "오늘 중요한 메일" 질문 |
| 2 | 긴 스레드 요약(상단 자동 카드 포함) | OD/EVT | R | Gmail(무료, 한국어), Yahoo(한 줄 요약), Outlook, Apple Mail, Zoho, 네이버웍스, Superhuman, Shortwave | 강 | △ 메일을 열면 요약(인용된 앞 메일 포함) |
| 3 | 메일함 전체 자연어 Q&A·의미 검색 | OD | R | Gmail AI Overviews, ChatGPT, Claude, Copilot, Shortwave, Superhuman Ask AI, GenMail, Extra, Zero | 강 | ○ Agent에게 시키기 |
| 4 | 기본 카테고리 자동 분류(답장 필요/회신 대기/FYI/마케팅) | EVT | F | Fyxer, Jace, Superhuman, Cora, Inbox Zero, Spark, Apple(4분류), GenMail(5분류), Perplexity | 강 | ○ 답장 필요·광고 분류 |
| 5 | 평문 커스텀 라벨·AI 필터 | EVT | F | Shortwave AI filters, Jace, Superhuman, Inbox Zero AI Rules, Martin Email Triage, Cora, Notion Mail(종료) | 강 | ✕ |
| 6 | 행동 학습 기반 분류·랭킹 | EVT | F | SaneBox, Fyxer, Yahoo Priority Inbox | 중 | ✕ |
| 7 | VIP·관계 자동 추론 | PRO | R | Gmail AI Inbox, Poke | 강 | ✕ |
| 8 | 우선순위 등급 + 중요한 이유 표시 | EVT | R | Outlook Prioritize my inbox | 중(검색요약) | ✕ |
| 9 | 콜드메일·피치 차단 | EVT | F | Inbox Zero, Superhuman(Pitch), Spark Gatekeeper | 중 | △ 영업 메일을 답장 필요에서 제외 |
| 10 | 첨부 문서 이해(PDF·Excel·이미지) | OD/EVT | R | Mail Manus, ChatGPT, Shortwave, MailMaestro, Martin. Claude 커넥터는 불가 | 중 | ✕ |
| 11 | 발신자 리서치·회의 전 브리핑 | PRO/SCH | R | Lindy, Manus, Inbox Zero Meeting Briefs, Fyxer Flows | 강 | ✕ |
| 12 | 뉴스레터 스토리 요약 | SCH | R | Cora Brief | 중 | ✕ |
| 13 | 다중 계정·타사 메일 통합 | — | — | GenMail(20계정, Daum/Hanmail·NAVER IMAP), Martin, ChatGPT, Muse, Yahoo "Bring your own inbox", Pickle(네이버 IMAP) | 강 | ✕ |
| 14 | 메일 기반 개인 메모리(선호·사실·근무표) | PRO | R | Pickle, Muse, ChatGPT 메모리, Shortwave AI memory, GenMail Email Brain, Lindy | 중 | ✕ |
| 15 | 주제별 캐치업·부재 후 따라잡기 | OD/SCH | R | Gmail "Topics to catch up on", Outlook(Frontier), GenMail "Catch me up", Yahoo Catch Up(검색요약) | 강 | ✕ |
| 16 | 발신 전 메일 점검(첨부 누락 등 지적) | PRO | R | Instinct(사용자 보고) | 약 | ✕ |
| 17 | 피싱·사칭 탐지와 설명 | EVT | R | Canary Mail(탐지). "설명" 기능은 제안 | 약 | ✕ |
| 18 | 음성으로 메일 듣기·묻기 | OD | R | Martin(낭독), Gmail Live, Gemini Live daily brief(검색요약) | 중 | ✕ |

</details>

<details>
<summary><b>추출 (Extract)</b></summary>

| # | 기능 | 트리거 | 자율성 | 지원 제품 | 근거 | 이 확장 |
|---|---|---|---|---|---|---|
| 19 | 할 일·산출물·마감 추출 | PRO/EVT | R | Gmail "Suggested to-dos", Yahoo Planner, 네이버웍스(B2B), Shortwave, Cora, Canary, Jace, GenMail, Perplexity, Manus(Top5), Instinct, Pickle | 강 | ○ 마감·납부 |
| 20 | 내가 한 약속(commitment) 추적 | PRO | R | Serif | 중(2차 출처) | ✕ |
| 21 | 회신 대기(waiting-for) 목록 | EVT | R | Jace "Waiting", Superhuman Auto Labels, Inbox Zero Reply Zero | 강 | ○ 답을 기다리는 메일 |
| 22 | 영수증·주문 모아보기 | EVT | R | Gmail Purchases, Yahoo Receipts, Apple Mail Transactions, Upstream | 강 | ○ 가계부 |
| 23 | 영수증 → 경비·회계 시스템 적재 | EVT | F(기록) | Mail Manus `expenses@`, WellyBox, Receiptor AI, OpenClaw | 강 | ✕ |
| 24 | 인보이스 필드 추출 + 결제 리마인더 | EVT | F/A(고액) | Mail Manus `invoices@`, OpenClaw+AgentMail | 강 | ✕ |
| 25 | **월간 지출 요약·카테고리 분석(메일 기반)** | SCH/OD | R | 메일 기반 1급 기능은 미발견. 근접 사례: Yahoo Receipts의 "지출 패턴", Cora Brief의 payment summaries, Muse용 "Bill hunt" 프롬프트(제3자 라이브러리). Gemini의 지출 차트는 Wallet·Plaid 계좌 기반 | 공백 | ○ 가계부 월 합계 |
| 26 | 카드 승인·결제 알림 메일 집계 | EVT | R | — | 제안 | ○ 가계부(결제 알림 합치기) |
| 27 | 유료 구독 목록화 | PRO | R | Rocket Money(주 데이터는 은행 거래), Instinct subscription audit(2차 출처), 왓섭·토스(결제수단 기반) | 중 | ○ 구독관리 |
| 28 | 무료체험 종료 사전 감지 | EVT | R | Yahoo Free Trial Tracker, Rowan(검색요약) | 중 | ○ 마감·납부 |
| 29 | 기프트카드·할인코드·스토어 크레딧 발굴 | EVT | R | Yahoo Gift card 뷰, Shopping Saver(검색요약) | 중 | ✕ |
| 30 | 가격 인상·약관 변경·자동 갱신 예고 감지 | EVT | R | 메일 기반 전용 제품 미확보 | 제안 | ○ 마감·납부 |
| 31 | 청구서 납부기한 추출 | EVT/PRO | R | Gmail Bill card·AI Inbox, Yahoo Planner·"view bills", Poke | 강 | ○ 마감·납부 |
| 32 | 공과금·통신 요금 전월 대비 변동, 보험·도메인 갱신, 세금·정부 고지 감지 | EVT | R | — | 제안 | △ 청구 금액이 오르면 표시 |
| 33 | 배송 추적 카드 | EVT | R | Gmail, Yahoo, Apple(iOS 27 Wallet), Shop 앱 | 강 | ○ 오는 중인 택배 |
| 34 | 여행 예약 → 통합 여정·체크인 정보 | EVT | R | Gmail Travel card·schema.org, TripIt, Gemini, Mail Manus `travel@`, Instinct 항공편 감시(사용자 보고) | 강 | △ 예약 날짜만 |
| 35 | 이벤트·티켓·초대 인식 | EVT | R | Gmail Event card, Yahoo Quick action, Apple Suggestions, 네이버웍스, Superhuman Instant Event | 강 | △ 예약 날짜만 |
| 36 | 학교·가족 공지 → 일정·준비물·동의서 | EVT | R | Ohai, Maple, Fambot, Babs, Doubtfire, Norton Family Assistant, Yahoo Planner | 강 | △ 신청 마감만 |
| 37 | 구직 지원 상태·면접 일정 추적 | EVT | R(제안만) | Simplify, ApplyTrack, Applendium | 강 | ✕ |
| 38 | 인증코드(OTP) 추출·복사 | EVT | R | Yahoo Quick action "verification codes", OpenClaw+AgentMail. Muse는 반대로 필터링 | 강 | ○ 인증번호 복사 |
| 39 | 가입 서비스 목록화(디지털 풋프린트) | OD | R | Mine | 강 | ○ 구독관리의 연결된 곳 |
| 40 | 주제별 서류 수집("올해 세금 서류 전부") | OD | R | Gmail Q&A(검색요약), Muse "Receipts only" 프롬프트(제3자). 전용 제품은 제안 | 약 | ✕ |
| 41 | 첨부 자동 파일링(Drive·폴더) | EVT | F | Inbox Zero Smart Filing, Tasklet | 강 | ✕ |
| 42 | CRM 기록 추출 | EVT | F | Superhuman, Fyxer "Post-call CRM note" | 중 | ✕ |
| 43 | 뉴스레터 발신자 목록·발송 빈도 | PRO | R | Gmail Manage subscriptions, Yahoo Subscriptions 뷰 | 강(검색요약 포함) | △ 광고만 오는 곳 |
| 44 | 반품 기한·환불 처리·보증기간 추적 | EVT | R | Yahoo Receipts가 반품 편의를 언급한 정도. 전용 제품은 제안 | 제안 | △ 배송 완료 후 7일 반품 기한 |
| 45 | 보상·합의금 자격 매칭(항공 지연, 집단소송) | OD | R | ClassAction.org Mobile(2차 출처), AirHelp(수동 검색 안내) | 약 | ✕ |

</details>

<details>
<summary><b>알림 (Notify)</b></summary>

| # | 기능 | 트리거 | 자율성 | 지원 제품 | 근거 | 이 확장 |
|---|---|---|---|---|---|---|
| 46 | 아침 브리핑(일 1~2회) | SCH | R | GenMail Morning brief, Cora(하루 2회 Brief), Fyxer, Martin digest, Manus 대시보드, OpenClaw, Pickle(06:30), ChatGPT Tasks, Muse 예약 작업(2차 출처, 일부 미검증) | 강 | △ 오늘 챙길 것(화면) |
| 47 | 주간 미리보기·리캡 | SCH | R | Martin, Poke(일요일 미리보기), Fyxer "Friday client wrap", Muse "Weekly inbox recap" 프롬프트(제3자) | 중 | ✕ |
| 48 | 중요 메일 즉시 푸시(메신저·SMS) | EVT/PRO | R | Poke, Martin(라벨 → SMS), OpenClaw VIP 알림, Yahoo 카테고리별 알림 | 강 | ✕ |
| 49 | 마감·신청 기한 알림과 재리마인드 | PRO | R | Pickle(후기), Gmail AI Inbox, Poke | 중 | △ 화면 표시, 푸시 없음 |
| 50 | 결제 예정 메일 → 해지 권유 | PRO | R | Pickle(후기) | 약 | △ 해지·관리 링크 |
| 51 | 무응답 팔로업 넛지 | SCH/PRO | R→D | Superhuman Auto Reminders, Jace(3일), Outlook(24시간, Frontier), Inbox Zero, Fyxer, SaneBox, Upstream, Pickle | 강 | △ 확인 메일 초안(알림은 화면에만) |
| 52 | 시의성 상단 카드("Happening soon", 체험 만료) | EVT | R | Gmail, Yahoo | 강 | ○ 오늘 챙길 것 |
| 53 | 자동 보관분 일일 recap(오분류 안전망) | SCH | R | Superhuman, Cora "Next Brief", SaneBox digest | 강 | ✕ |
| 54 | 항공편 변경·체크인 시점 감시 | PRO | R | Instinct(사용자 보고), Gmail Travel card | 약 | ✕ |
| 55 | 메모리·위치 결합 선제 메시지 | PRO | R | Pickle(근무표 기반 메시지), Instinct(위치 트리거) | 약 | ✕ |

</details>

<details>
<summary><b>초안 (Draft)</b></summary>

| # | 기능 | 트리거 | 자율성 | 지원 제품 | 근거 | 이 확장 |
|---|---|---|---|---|---|---|
| 56 | 프롬프트 → 작성, 톤 변경, 번역, 교정 | OD | D | 전 제품 + Ellie, MailMaestro, Proton Scribe | 강 | ○ Agent에게 시키기 |
| 57 | 문체 학습 답장 초안 | OD | D | Gmail Suggested Replies, Apple(iOS 27), Lindy, Perplexity, GenMail, Cora, Shortwave, Superhuman, Spark, 네이버웍스 AI 추천 답장 | 강 | △ 답장 초안 3종(문체 학습 없음) |
| 58 | 열기 전 사전 초안(기존 Drafts 폴더에 저장) | EVT | D | Fyxer, Superhuman Auto Drafts, Cora, Jace, Inbox Zero, Martin Proactive Drafts, OpenClaw, HeyHelp | 강 | ✕ |
| 59 | 대안 변형 제시 + 가용 시간·웹·지식베이스 접지 | EVT | D | Superhuman, Jace(MCP), Missive(MCP), Inbox Zero(KB) | 강 | △ 대안 3종 |
| 60 | 팔로업 초안을 넛지에 동봉 | SCH | D | Superhuman, Jace, Outlook(Frontier) | 강 | ○ 확인 메일 초안 |
| 61 | 회의 후 팔로업 메일 초안 | EVT | D | Fyxer, Lindy | 강 | ✕ |
| 62 | 스레드 일괄 답장 초안, 프로젝트 업데이트 복합 초안 | OD | D | Outlook(Frontier), Muse "Reply pile" 프롬프트(제3자) | 중 | ✕ |
| 63 | 판매자 대상 요청문 초안(크레딧 적용 등) | PRO | D | Yahoo Shopping Saver(검색요약) | 중 | ✕ |
| 64 | 메일 → 덱·문서·대시보드·스프레드시트 | OD/SCH | D | Manus, Pickle(PDF/Word/Excel/PPT/HWP 생성, 2차 출처) | 강 | ✕ |
| 65 | RSVP·초대 응답 초안 | OD | D | Muse "Draft RSVP" 프롬프트(제3자), Yahoo RSVP Quick action | 약 | ✕ |
| 66 | 청구 오류 이의·배송 지연 보상·예약 변경 요청 초안 | OD | D | — | 제안 | ○ 환불·문의 메일 초안 |

</details>

<details>
<summary><b>실행 (Act)</b></summary>

| # | 기능 | 트리거 | 자율성 | 지원 제품 | 근거 | 이 확장 |
|---|---|---|---|---|---|---|
| 67 | 승인 후 발송·답장·전달 | OD/EVT | A | ChatGPT, Claude, dots, Muse(기본 ask), Pickle, GenMail, Perplexity, Shortwave Tasklet, Missive, QQ Agently Mail(검색요약) | 강 | △ 메일쓰기 창까지, 보내기는 사용자 |
| 68 | 무승인 자율 발송 | EVT/SCH | F | ChatGPT "Allow all", Claude Auto mode, dots, GenMail auto-run, Jace opt-in auto-send, OpenClaw, Instinct(무승인 발송 사례) | 중 | ✕ |
| 69 | FAQ·지원함 자동 답장(복잡 건 이관) | EVT | F | OpenClaw+AgentMail, Front Autopilot(2차 출처) | 중 | ✕ |
| 70 | 예약 발송, 실행 취소(Undo send) | OD | A | GenMail | 강 | ✕ |
| 71 | 라벨·보관·읽음·휴지통 일괄 정리 | OD/EVT | A→F | Gemini in Gmail(1만 스레드 한도, 검색요약), ChatGPT, Claude, Muse, Pickle, Spark, Apple Siri, GenMail Skills, Superhuman Auto Archive, Zoho Cleanup Agent | 강 | △ 광고 묶음 휴지통(되돌리기) |
| 72 | 뉴스레터 원클릭·일괄 수신거부 | OD | A | Gmail Manage subscriptions(사업자가 대리 전송), Yahoo, ChatGPT, Muse, Instinct, Inbox Zero, Canary, Extra, 에이전틱 브라우저 | 강 | △ 수신거부 페이지 열기(누르는 것은 사용자) |
| 73 | 자연어 → 받은편지함 규칙·필터 생성 | OD | A | Outlook(Frontier), Claude(필터), Shortwave, Fyxer Flows | 강 | ✕ |
| 74 | 캘린더 이벤트·할 일 등록, 잠정 홀드 | EVT/OD | D~A(일부 자동) | Gmail(Tasks 리마인더, schema.org 자동 등록), Yahoo, Apple, Martin "Forward to Martin", Manus, GenMail AI booking, Pickle, Jace | 강 | △ 캘린더 파일(.ics)로 내보내기 |
| 75 | cc·스레드 참여로 일정 조율 | EVT | A~F | Martin "Cc to Schedule", Lindy, Perplexity, Howie, Calendly Callie(2차 출처), Gmail Help me schedule(검색요약) | 강 | ✕ |
| 76 | 초대 응답·충돌 재조정 자율 수행 | PRO | F(선호 기반) | Outlook Copilot(Frontier) | 강 | ✕ |
| 77 | 에이전트 간 일정 조율 | OD | A | Instinct, Pickle, Blockit(2차 출처) | 중 | ✕ |
| 78 | 유료 구독·정기결제 해지 실행 | PRO/OD | A | Rocket Money(사람 컨시어지), Rowan(문자 한 단어 승인), Pine(음성 AI), Muse(후기), Pickle, Instinct | 중 | ✕ |
| 79 | 제3자에게 해지·환불·문의 메일 대리 발송 | OD | A | Instinct(전용 주소로 기업·식당 문의), Pine, Pickle(반품 요청) | 중 | △ 초안까지 |
| 80 | 답장 스레드 추적·재반박(환불 협상) | EVT | A | Pine(자사 주장, 단일 사례) | 약 | ✕ |
| 81 | 반품 처리(주문 확인 전달 → 라벨 회신) | EVT | A | Instinct | 중 | ✕ |
| 82 | 요금 인하 협상 | OD | A | Instinct(Comcast 사례), Muse(공식 예시), Pine, Rocket Money. 전화·채팅 위주이며 메일 스레드 협상 자동화 사례는 미확인 | 중 | ✕ |
| 83 | 전화 대행(예약·문의·고객센터) | OD | A | Pickle, Instinct Concierge, Muse(유료), Genspark Call for Me(검색요약), Poke Human(사람), Google Duplex·Gemini | 중 | ✕ |
| 84 | 클라우드 브라우저로 예약·구매·폼 제출 | OD | A(takeover) | Instinct, Pickle, Muse, dots, ChatGPT agent | 강 | ✕ |
| 85 | 웹메일 UI 직접 조작(대량 삭제·unsubscribe 클릭) | OD | A | Claude in Chrome, ChatGPT Atlas, Comet, Chrome+Gemini | 중(검색요약) | ✕ |
| 86 | 결제 실행 | OD | A | Instinct(Stripe), Muse(Stripe Link 일회용 카드), Pickle(Vault), Poke(Apple Pay) | 강 | ✕ |
| 87 | 에이전트 주소 cc·forward 인터페이스 | EVT | — | Martin, Perplexity, Mail Manus(Approved Senders), TripIt, 학교 메일 앱군 | 강 | ✕ |
| 88 | 에이전트 전용 메일함(자기 명의 가입·교신) | EVT | F/A | Instinct, AgentMail+OpenClaw, Muse @muse.ai(검색요약), dots(테스트 중, 검색요약), QQ Agently Mail(검색요약) | 중 | ✕ |
| 89 | 놓친 인보이스 발견 후 발송 | PRO | A | dots | 중 | ✕ |
| 90 | 메일 트리거 크로스앱 워크플로(템플릿 포함) | EVT/SCH | F/A | Tasklet(3,000+ 앱), Fyxer Flows, Jace Flows, Poke recipes, Missive AI Rules, Inbox Zero(webhook) | 강 | ✕ |
| 91 | 메신저 프런트엔드로 인박스 제어 | OD/PRO | — | Poke(iMessage·SMS·Telegram), Lindy, Martin, Manus(Telegram), dots(Slack·Teams), Inbox Zero(Slack·Telegram), Instinct, Muse(WhatsApp) | 강 | ✕ |
| 92 | to-do 카드·스레드 단위 에이전트 위임 | OD | A | Gmail "Start with Gemini"(APK 분석, 미출시), Extra "Handle it" | 약 | ✕ |
| 93 | 데이터 삭제 요청 메일 발송 | OD | A | Mine | 강 | ✕ |
| 94 | 조건부 대리 메일(지각 예상 시 일정 변경 메일) | EVT | F | Poke 사용자 자동화(검색요약) | 약 | ✕ |
| 95 | 제3자에게 문자 발송 | OD | A | Martin(자체 번호) | 중 | ✕ |
| 96 | 외부 에이전트용 MCP 서버 제공 | — | — | Superhuman, Fyxer, Missive, Jace, Shortwave, Upstream | 강 | ✕ |
| 97 | 가격 인하 차액 환불 청구 | PRO | A | Paribus(2023-01 종료) | 종료 | ✕ |

</details>

## 알려진 한계

- 프로토타입입니다. 다음 메일의 비공개 내부 API와 화면 구조에 의존하므로 다음 메일이 바뀌면 동작하지 않을 수 있습니다.
- 실제 편지함에서 메뉴 삽입, 메일쓰기 창 자동 채우기, 광고를 휴지통으로 옮기는 호출은 아직 시험하지 않았습니다. 샘플 데모 화면에서만 확인했습니다.
- 보안메일(암호가 걸린 첨부 명세서)은 내용을 읽지 못합니다.
