# 이메일 연결 AI 에이전트 기능 카탈로그 (출처 포함)

2026년 12월에 조사한 내용입니다. 제품 기능은 빠르게 바뀌므로 출처 링크로 다시 확인해 주세요.

## 97개 기능: 읽기 18, 추출 27, 알림 10, 초안 11, 실행 31

범례는 다음과 같다. **트리거**는 OD(사용자 요청), SCH(스케줄), EVT(새 메일 도착 등 이벤트), PRO(에이전트가 먼저 제안)다. **자율성**은 R(읽기 전용), D(초안까지), A(승인 후 실행), F(설정 시 무승인 자율)다. **근거 강도**는 강(제품사 1차 문서·공식 발표로 확인), 중(언론·리뷰·경쟁사 블로그 등 2차 출처), 약(검색요약·자사 주장·사용자 일화·제3자 프롬프트), 제안(전용 제품 근거를 확보하지 못한 유스케이스로, 조사 노트가 "제안"으로 분류)이다. 제품 매핑의 깊이는 제품마다 다르며, 표에 없는 제품이 해당 기능을 갖지 않는다는 뜻은 아니다.

### 읽기 (Read)

| # | 기능 | 트리거 | 자율성 | 지원 제품 | 근거 | 대표 출처 |
|---|---|---|---|---|---|---|
| 1 | 받은편지함·미읽음 요약 | OD/SCH | R | Poke, Martin, Lindy, Manus, ChatGPT, Claude, GenMail, OpenClaw, Copilot, Instinct, Pickle, Muse | 강 | [GenMail](https://www.genspark.ai/helpcenter/genmail), [TechCrunch](https://techcrunch.com/2026/04/08/poke-makes-ai-agents-as-easy-as-sending-a-text/) |
| 2 | 긴 스레드 요약(상단 자동 카드 포함) | OD/EVT | R | Gmail(무료, 한국어), Yahoo(한 줄 요약), Outlook, Apple Mail, Zoho, 네이버웍스, Superhuman, Shortwave | 강 | [Google](https://blog.google/products-and-platforms/products/gmail/gmail-is-entering-the-gemini-era/), [Yahoo](https://www.yahooinc.com/press/yahoo-mail-launches-a-new-app-experience-with-mobile-first-ai-features) |
| 3 | 메일함 전체 자연어 Q&A·의미 검색 | OD | R | Gmail AI Overviews, ChatGPT, Claude, Copilot, Shortwave, Superhuman Ask AI, GenMail, Extra, Zero | 강 | [Google](https://blog.google/products-and-platforms/products/gmail/gmail-is-entering-the-gemini-era/), [Shortwave](https://www.shortwave.com/pricing/) |
| 4 | 기본 카테고리 자동 분류(답장 필요/회신 대기/FYI/마케팅) | EVT | F | Fyxer, Jace, Superhuman, Cora, Inbox Zero, Spark, Apple(4분류), GenMail(5분류), Perplexity | 강 | [Superhuman](https://blog.superhuman.com/introducing-email-assistant/), [Jace](https://jace.ai) |
| 5 | 평문 커스텀 라벨·AI 필터 | EVT | F | Shortwave AI filters, Jace, Superhuman, Inbox Zero AI Rules, Martin Email Triage, Cora, Notion Mail(종료) | 강 | [Shortwave](https://www.shortwave.com/pricing/), [Inbox Zero](https://raw.githubusercontent.com/elie222/inbox-zero/main/README.md) |
| 6 | 행동 학습 기반 분류·랭킹 | EVT | F | SaneBox, Fyxer, Yahoo Priority Inbox | 중 | [Digit](https://www.digit.in/features/general/yahoo-is-building-an-email-inbox-you-never-have-to-open.html/amp/), [Fyxer](https://www.fyxer.com/pricing) |
| 7 | VIP·관계 자동 추론 | PRO | R | Gmail AI Inbox, Poke | 강 | [Google](https://blog.google/products-and-platforms/products/gmail/gmail-is-entering-the-gemini-era/) |
| 8 | 우선순위 등급 + 중요한 이유 표시 | EVT | R | Outlook Prioritize my inbox | 중(검색요약) | [Microsoft](https://support.microsoft.com/en-US/Outlook/copilot-outlook/prioritize-my-inbox) |
| 9 | 콜드메일·피치 차단 | EVT | F | Inbox Zero, Superhuman(Pitch), Spark Gatekeeper | 중 | [Inbox Zero](https://raw.githubusercontent.com/elie222/inbox-zero/main/README.md), [Readdle](https://readdle.com/press/release/4647) |
| 10 | 첨부 문서 이해(PDF·Excel·이미지) | OD/EVT | R | Mail Manus, ChatGPT, Shortwave, MailMaestro, Martin. Claude 커넥터는 불가 | 중 | [Manus](https://manus.im/docs/features/mail-manus), [eesel](https://www.eesel.ai/blog/claude-for-gmail) |
| 11 | 발신자 리서치·회의 전 브리핑 | PRO/SCH | R | Lindy, Manus, Inbox Zero Meeting Briefs, Fyxer Flows | 강 | [Lindy](https://www.lindy.ai/blog/lindy-assistant-launch), [Manus](https://manus.im/blog/deep-dive-gmail-gcal-connector) |
| 12 | 뉴스레터 스토리 요약 | SCH | R | Cora Brief | 중 | [Every](https://every.to/on-every/introducing-cora-manage-your-inbox-with-ai) |
| 13 | 다중 계정·타사 메일 통합 | — | — | GenMail(20계정, Daum/Hanmail·NAVER IMAP), Martin, ChatGPT, Muse, Yahoo "Bring your own inbox", Pickle(네이버 IMAP) | 강 | [GenMail](https://www.genspark.ai/helpcenter/genmail), [Yahoo](https://www.yahooinc.com/press/yahoo-mail-launches-a-new-app-experience-with-mobile-first-ai-features) |
| 14 | 메일 기반 개인 메모리(선호·사실·근무표) | PRO | R | Pickle, Muse, ChatGPT 메모리, Shortwave AI memory, GenMail Email Brain, Lindy | 중 | [인사이트로그](https://maily.so/insightlog/posts/3jrkl2jnz51), [Shortwave](https://www.shortwave.com/pricing/) |
| 15 | 주제별 캐치업·부재 후 따라잡기 | OD/SCH | R | Gmail "Topics to catch up on", Outlook(Frontier), GenMail "Catch me up", Yahoo Catch Up(검색요약) | 강 | [Workspace Updates](https://workspaceupdates.googleblog.com/2026/10/gmails-ai-inbox-is-rolling-out-to-paid-Workspace-users.html), [Microsoft](https://techcommunity.microsoft.com/blog/Outlook/copilot-in-outlook-new-agentic-experiences-for-email-and-calendar/4514601) |
| 16 | 발신 전 메일 점검(첨부 누락 등 지적) | PRO | R | Instinct(사용자 보고) | 약 | [eesel](https://www.eesel.ai/ja/blog/instinct-ai-meiru-kanri) |
| 17 | 피싱·사칭 탐지와 설명 | EVT | R | Canary Mail(탐지). "설명" 기능은 제안 | 약 | [Zapier](https://zapier.com/blog/best-ai-email-assistant/) |
| 18 | 음성으로 메일 듣기·묻기 | OD | R | Martin(낭독), Gmail Live, Gemini Live daily brief(검색요약) | 중 | [eesel](https://www.eesel.ai/de/blog/martin-ai-test-ki-agent-posteingang-kalender), [Google Help](https://support.google.com/mail/answer/16831098) |

### 추출 (Extract)

| # | 기능 | 트리거 | 자율성 | 지원 제품 | 근거 | 대표 출처 |
|---|---|---|---|---|---|---|
| 19 | 할 일·산출물·마감 추출 | PRO/EVT | R | Gmail "Suggested to-dos", Yahoo Planner, 네이버웍스(B2B), Shortwave, Cora, Canary, Jace, GenMail, Perplexity, Manus(Top5), Instinct, Pickle | 강 | [Workspace Updates](https://workspaceupdates.googleblog.com/2026/10/gmails-ai-inbox-is-rolling-out-to-paid-Workspace-users.html), [Yahoo Planner](https://www.yahooinc.com/press/yahoo-mail-introduces-planner-an-ai-powered-personal-productivity-hub) |
| 20 | 내가 한 약속(commitment) 추적 | PRO | R | Serif | 중(2차 출처) | [Rework](https://resources.rework.com/tools/ai-tools/best-ai-email-tools-2026) |
| 21 | 회신 대기(waiting-for) 목록 | EVT | R | Jace "Waiting", Superhuman Auto Labels, Inbox Zero Reply Zero | 강 | [Jace](https://jace.ai), [Inbox Zero](https://raw.githubusercontent.com/elie222/inbox-zero/main/README.md) |
| 22 | 영수증·주문 모아보기 | EVT | R | Gmail Purchases, Yahoo Receipts, Apple Mail Transactions, Upstream | 강 | [Google](https://blog.google/products/gmail/one-stop-purchase-tracking-in-gmail/), [Business Wire](https://www.businesswire.com/news/home/20221003005343/en/Yahoo-Mail-Makes-Saving-Time-and-Money-Easier-Than-Ever-with-New-Commerce-Features) |
| 23 | 영수증 → 경비·회계 시스템 적재 | EVT | F(기록) | Mail Manus `expenses@`, WellyBox, Receiptor AI, OpenClaw | 강 | [Manus](https://manus.im/docs/features/mail-manus), [WellyBox](https://www.wellybox.com/) |
| 24 | 인보이스 필드 추출 + 결제 리마인더 | EVT | F/A(고액) | Mail Manus `invoices@`, OpenClaw+AgentMail | 강 | [Manus](https://manus.im/docs/features/mail-manus), [AgentMail](https://www.agentmail.to/blog/openclaw-email-automation-use-cases) |
| 25 | **월간 지출 요약·카테고리 분석(메일 기반)** | SCH/OD | R | 메일 기반 1급 기능은 미발견. 근접 사례: Yahoo Receipts의 "지출 패턴", Cora Brief의 payment summaries, Muse용 "Bill hunt" 프롬프트(제3자 라이브러리). Gemini의 지출 차트는 Wallet·Plaid 계좌 기반 | 공백 | [Every](https://every.to/on-every/introducing-cora-manage-your-inbox-with-ai), [techpresso](https://academy.techpresso.co/prompts/muse-ai-prompts-inbox), [Jay's Brief](https://buttondown.com/jaysbrief/archive/googles-gemini-can-now-read-your-spending-to-find/) |
| 26 | 카드 승인·결제 알림 메일 집계 | EVT | R | — | 제안 | — |
| 27 | 유료 구독 목록화 | PRO | R | Rocket Money(주 데이터는 은행 거래), Instinct subscription audit(2차 출처), 왓섭·토스(결제수단 기반) | 중 | [Rocket Money](https://rocketmoney.com/feature/manage-subscriptions), [Vellum](https://www.vellum.ai/md/blog/official-instinct-breakdown) |
| 28 | 무료체험 종료 사전 감지 | EVT | R | Yahoo Free Trial Tracker, Rowan(검색요약) | 중 | [Business Wire](https://www.businesswire.com/news/home/20221003005343/en/Yahoo-Mail-Makes-Saving-Time-and-Money-Easier-Than-Ever-with-New-Commerce-Features) |
| 29 | 기프트카드·할인코드·스토어 크레딧 발굴 | EVT | R | Yahoo Gift card 뷰, Shopping Saver(검색요약) | 중 | [TechCrunch](https://techcrunch.com/2023/08/28/yahoo-mail-introduces-new-ai-powered-capabilities-including-a-shopping-saver-tool) |
| 30 | 가격 인상·약관 변경·자동 갱신 예고 감지 | EVT | R | 메일 기반 전용 제품 미확보 | 제안 | — |
| 31 | 청구서 납부기한 추출 | EVT/PRO | R | Gmail Bill card·AI Inbox, Yahoo Planner·"view bills", Poke | 강 | [Google](https://blog.google/products-and-platforms/products/gmail/new-gmail-summary-cards/), [Yahoo Planner](https://www.yahooinc.com/press/yahoo-mail-introduces-planner-an-ai-powered-personal-productivity-hub) |
| 32 | 공과금·통신 요금 전월 대비 변동, 보험·도메인 갱신, 세금·정부 고지 감지 | EVT | R | — | 제안 | — |
| 33 | 배송 추적 카드 | EVT | R | Gmail, Yahoo, Apple(iOS 27 Wallet), Shop 앱 | 강 | [Google](https://blog.google/products/gmail/one-stop-purchase-tracking-in-gmail/), [9to5Mac](https://9to5mac.com/2026/11/24/heres-everything-new-for-apple-mail-in-ios-27/) |
| 34 | 여행 예약 → 통합 여정·체크인 정보 | EVT | R | Gmail Travel card·schema.org, TripIt, Gemini, Mail Manus `travel@`, Instinct 항공편 감시(사용자 보고) | 강 | [Gmail Markup](https://developers.google.com/gmail/markup/), [Google](https://blog.google/products-and-platforms/products/gemini/how-gemini-plans-trips/) |
| 35 | 이벤트·티켓·초대 인식 | EVT | R | Gmail Event card, Yahoo Quick action, Apple Suggestions, 네이버웍스, Superhuman Instant Event | 강 | [Google](https://blog.google/products-and-platforms/products/gmail/new-gmail-summary-cards/) |
| 36 | 학교·가족 공지 → 일정·준비물·동의서 | EVT | R | Ohai, Maple, Fambot, Babs, Doubtfire, Norton Family Assistant, Yahoo Planner | 강 | [Ohai](https://apps.apple.com/app/id6477802468), [Fast Company](https://fastcompany.com/91599193/ai-wants-to-become-your-familys-chief-of-staff-should-you-let-it) |
| 37 | 구직 지원 상태·면접 일정 추적 | EVT | R(제안만) | Simplify, ApplyTrack, Applendium | 강 | [Simplify](https://help.simplify.jobs/articles/0236686-email-integration) |
| 38 | 인증코드(OTP) 추출·복사 | EVT | R | Yahoo Quick action "verification codes", OpenClaw+AgentMail. Muse는 반대로 필터링 | 강 | [Yahoo](https://www.yahooinc.com/press/yahoo-mail-launches-a-new-app-experience-with-mobile-first-ai-features), [Muse 보안 블로그](https://muse.ai/blog/security-and-safety-for-ai-agents-our-approach-with-muse) |
| 39 | 가입 서비스 목록화(디지털 풋프린트) | OD | R | Mine | 강 | [Mine](https://saymine.com/digital-footprint-assistant) |
| 40 | 주제별 서류 수집("올해 세금 서류 전부") | OD | R | Gmail Q&A(검색요약), Muse "Receipts only" 프롬프트(제3자). 전용 제품은 제안 | 약 | [techpresso](https://academy.techpresso.co/prompts/muse-ai-prompts-inbox) |
| 41 | 첨부 자동 파일링(Drive·폴더) | EVT | F | Inbox Zero Smart Filing, Tasklet | 강 | [Inbox Zero](https://raw.githubusercontent.com/elie222/inbox-zero/main/README.md), [Shortwave](https://www.shortwave.com/blog/shortwave-tasklet-integration/) |
| 42 | CRM 기록 추출 | EVT | F | Superhuman, Fyxer "Post-call CRM note" | 중 | [Fyxer Flows](https://www.fyxer.com/flows) |
| 43 | 뉴스레터 발신자 목록·발송 빈도 | PRO | R | Gmail Manage subscriptions, Yahoo Subscriptions 뷰 | 강(검색요약 포함) | [Google](https://blog.google/products/gmail/new-manage-subscriptions-unsubscribe/) |
| 44 | 반품 기한·환불 처리·보증기간 추적 | EVT | R | Yahoo Receipts가 반품 편의를 언급한 정도. 전용 제품은 제안 | 제안 | [Business Wire](https://www.businesswire.com/news/home/20221003005343/en/Yahoo-Mail-Makes-Saving-Time-and-Money-Easier-Than-Ever-with-New-Commerce-Features) |
| 45 | 보상·합의금 자격 매칭(항공 지연, 집단소송) | OD | R | ClassAction.org Mobile(2차 출처), AirHelp(수동 검색 안내) | 약 | [Lawfold](https://lawfold.com/class-action-lawsuit-app/), [AirHelp](https://www.airhelp.com/en/blog/how-to-find-700-in-your-inbox/) |

### 알림 (Notify)

| # | 기능 | 트리거 | 자율성 | 지원 제품 | 근거 | 대표 출처 |
|---|---|---|---|---|---|---|
| 46 | 아침 브리핑(일 1~2회) | SCH | R | GenMail Morning brief, Cora(하루 2회 Brief), Fyxer, Martin digest, Manus 대시보드, OpenClaw, Pickle(06:30), ChatGPT Tasks, Muse 예약 작업(2차 출처, 일부 미검증) | 강 | [Cora](https://cora.computer), [GenMail](https://www.genspark.ai/helpcenter/genmail) |
| 47 | 주간 미리보기·리캡 | SCH | R | Martin, Poke(일요일 미리보기), Fyxer "Friday client wrap", Muse "Weekly inbox recap" 프롬프트(제3자) | 중 | [Unite.AI](https://www.unite.ai/poke-review/), [Fyxer Flows](https://www.fyxer.com/flows) |
| 48 | 중요 메일 즉시 푸시(메신저·SMS) | EVT/PRO | R | Poke, Martin(라벨 → SMS), OpenClaw VIP 알림, Yahoo 카테고리별 알림 | 강 | [TechCrunch](https://techcrunch.com/2026/04/08/poke-makes-ai-agents-as-easy-as-sending-a-text/), [Hostinger](https://www.hostinger.com/uk/tutorials/openclaw-email-workflow-automations/) |
| 49 | 마감·신청 기한 알림과 재리마인드 | PRO | R | Pickle(후기), Gmail AI Inbox, Poke | 중 | [인사이트로그](https://maily.so/insightlog/posts/3jrkl2jnz51) |
| 50 | 결제 예정 메일 → 해지 권유 | PRO | R | Pickle(후기) | 약 | [인사이트로그](https://maily.so/insightlog/posts/3jrkl2jnz51) |
| 51 | 무응답 팔로업 넛지 | SCH/PRO | R→D | Superhuman Auto Reminders, Jace(3일), Outlook(24시간, Frontier), Inbox Zero, Fyxer, SaneBox, Upstream, Pickle | 강 | [Superhuman](https://blog.superhuman.com/introducing-email-assistant/), [Microsoft](https://techcommunity.microsoft.com/blog/Outlook/copilot-in-outlook-new-agentic-experiences-for-email-and-calendar/4514601) |
| 52 | 시의성 상단 카드("Happening soon", 체험 만료) | EVT | R | Gmail, Yahoo | 강 | [Google](https://blog.google/products-and-platforms/products/gmail/new-gmail-summary-cards/) |
| 53 | 자동 보관분 일일 recap(오분류 안전망) | SCH | R | Superhuman, Cora "Next Brief", SaneBox digest | 강 | [Superhuman](https://blog.superhuman.com/introducing-email-assistant/) |
| 54 | 항공편 변경·체크인 시점 감시 | PRO | R | Instinct(사용자 보고), Gmail Travel card | 약 | [eesel](https://www.eesel.ai/ja/blog/instinct-ai-meiru-kanri) |
| 55 | 메모리·위치 결합 선제 메시지 | PRO | R | Pickle(근무표 기반 메시지), Instinct(위치 트리거) | 약 | [인사이트로그](https://maily.so/insightlog/posts/3jrkl2jnz51), [digitalmarketer](https://www.digitalmarketer.co.kr/insights/instinct-ai-personal-agent) |

### 초안 (Draft)

| # | 기능 | 트리거 | 자율성 | 지원 제품 | 근거 | 대표 출처 |
|---|---|---|---|---|---|---|
| 56 | 프롬프트 → 작성, 톤 변경, 번역, 교정 | OD | D | 전 제품 + Ellie, MailMaestro, Proton Scribe | 강 | [Google](https://blog.google/products-and-platforms/products/gmail/gmail-is-entering-the-gemini-era/) |
| 57 | 문체 학습 답장 초안 | OD | D | Gmail Suggested Replies, Apple(iOS 27), Lindy, Perplexity, GenMail, Cora, Shortwave, Superhuman, Spark, 네이버웍스 AI 추천 답장 | 강 | [Google](https://blog.google/products-and-platforms/products/gmail/gmail-is-entering-the-gemini-era/), [Every](https://every.to/on-every/introducing-cora-manage-your-inbox-with-ai) |
| 58 | 열기 전 사전 초안(기존 Drafts 폴더에 저장) | EVT | D | Fyxer, Superhuman Auto Drafts, Cora, Jace, Inbox Zero, Martin Proactive Drafts, OpenClaw, HeyHelp | 강 | [TechCrunch](https://techcrunch.com/2026/07/14/superhumans-new-auto-draft-feature-almost-makes-me-like-ai-replies/), [Fyxer](https://www.fyxer.com/pricing) |
| 59 | 대안 변형 제시 + 가용 시간·웹·지식베이스 접지 | EVT | D | Superhuman, Jace(MCP), Missive(MCP), Inbox Zero(KB) | 강 | [Superhuman](https://blog.superhuman.com/introducing-email-assistant/) |
| 60 | 팔로업 초안을 넛지에 동봉 | SCH | D | Superhuman, Jace, Outlook(Frontier) | 강 | [Jace](https://jace.ai/blog/jace-ai-the-email-assistant-that-actually-gets-your-inbox-right) |
| 61 | 회의 후 팔로업 메일 초안 | EVT | D | Fyxer, Lindy | 강 | [Fyxer](https://www.fyxer.com/pricing), [Lindy](https://www.lindy.ai/blog/lindy-assistant-launch) |
| 62 | 스레드 일괄 답장 초안, 프로젝트 업데이트 복합 초안 | OD | D | Outlook(Frontier), Muse "Reply pile" 프롬프트(제3자) | 중 | [Microsoft](https://techcommunity.microsoft.com/blog/Outlook/copilot-in-outlook-new-agentic-experiences-for-email-and-calendar/4514601) |
| 63 | 판매자 대상 요청문 초안(크레딧 적용 등) | PRO | D | Yahoo Shopping Saver(검색요약) | 중 | [TechCrunch](https://techcrunch.com/2023/08/28/yahoo-mail-introduces-new-ai-powered-capabilities-including-a-shopping-saver-tool) |
| 64 | 메일 → 덱·문서·대시보드·스프레드시트 | OD/SCH | D | Manus, Pickle(PDF/Word/Excel/PPT/HWP 생성, 2차 출처) | 강 | [Manus](https://manus.im/blog/deep-dive-gmail-gcal-connector) |
| 65 | RSVP·초대 응답 초안 | OD | D | Muse "Draft RSVP" 프롬프트(제3자), Yahoo RSVP Quick action | 약 | [techpresso](https://academy.techpresso.co/prompts/muse-ai-prompts-inbox) |
| 66 | 청구 오류 이의·배송 지연 보상·예약 변경 요청 초안 | OD | D | — | 제안 | — |

### 실행 (Act)

| # | 기능 | 트리거 | 자율성 | 지원 제품 | 근거 | 대표 출처 |
|---|---|---|---|---|---|---|
| 67 | 승인 후 발송·답장·전달 | OD/EVT | A | ChatGPT, Claude, dots, Muse(기본 ask), Pickle, GenMail, Perplexity, Shortwave Tasklet, Missive, QQ Agently Mail(검색요약) | 강 | [Engadget](https://engadget.com/2247891/claude-help-manage-emails-risks-involved), [Meta](https://about.fb.com/news/2026/09/introducing-muse-personal-ai-agent/) |
| 68 | 무승인 자율 발송 | EVT/SCH | F | ChatGPT "Allow all", Claude Auto mode, dots, GenMail auto-run, Jace opt-in auto-send, OpenClaw, Instinct(무승인 발송 사례) | 중 | [eesel](https://www.eesel.ai/blog/chatgpt-for-gmail), [Jace](https://jace.ai/blog/jace-ai-the-email-assistant-that-actually-gets-your-inbox-right) |
| 69 | FAQ·지원함 자동 답장(복잡 건 이관) | EVT | F | OpenClaw+AgentMail, Front Autopilot(2차 출처) | 중 | [AgentMail](https://www.agentmail.to/blog/openclaw-email-automation-use-cases) |
| 70 | 예약 발송, 실행 취소(Undo send) | OD | A | GenMail | 강 | [GenMail](https://www.genspark.ai/helpcenter/genmail) |
| 71 | 라벨·보관·읽음·휴지통 일괄 정리 | OD/EVT | A→F | Gemini in Gmail(1만 스레드 한도, 검색요약), ChatGPT, Claude, Muse, Pickle, Spark, Apple Siri, GenMail Skills, Superhuman Auto Archive, Zoho Cleanup Agent | 강 | [Google Help](https://support.google.com/mail/answer/14355636), [Superhuman](https://blog.superhuman.com/introducing-email-assistant/) |
| 72 | 뉴스레터 원클릭·일괄 수신거부 | OD | A | Gmail Manage subscriptions(사업자가 대리 전송), Yahoo, ChatGPT, Muse, Instinct, Inbox Zero, Canary, Extra, 에이전틱 브라우저 | 강 | [Google Help](https://support.google.com/mail/answer/15621070), [RFC 8058](https://www.rfc-editor.org/rfc/rfc8058.html) |
| 73 | 자연어 → 받은편지함 규칙·필터 생성 | OD | A | Outlook(Frontier), Claude(필터), Shortwave, Fyxer Flows | 강 | [Microsoft](https://techcommunity.microsoft.com/blog/Outlook/copilot-in-outlook-new-agentic-experiences-for-email-and-calendar/4514601) |
| 74 | 캘린더 이벤트·할 일 등록, 잠정 홀드 | EVT/OD | D~A(일부 자동) | Gmail(Tasks 리마인더, schema.org 자동 등록), Yahoo, Apple, Martin "Forward to Martin", Manus, GenMail AI booking, Pickle, Jace | 강 | [Google](https://blog.google/products-and-platforms/products/gmail/new-gmail-summary-cards/), [Manus](https://manus.im/docs/features/mail-manus) |
| 75 | cc·스레드 참여로 일정 조율 | EVT | A~F | Martin "Cc to Schedule", Lindy, Perplexity, Howie, Calendly Callie(2차 출처), Gmail Help me schedule(검색요약) | 강 | [eesel](https://www.eesel.ai/de/blog/martin-ai-email-verwaltung-einrichtung-regeln), [GeekWire](https://www.geekwire.com/2025/ai-scheduling-assistant-howie-raises-6m-launches-publicly-with-1000-paying-customers/) |
| 76 | 초대 응답·충돌 재조정 자율 수행 | PRO | F(선호 기반) | Outlook Copilot(Frontier) | 강 | [Microsoft](https://techcommunity.microsoft.com/blog/Outlook/copilot-in-outlook-new-agentic-experiences-for-email-and-calendar/4514601) |
| 77 | 에이전트 간 일정 조율 | OD | A | Instinct, Pickle, Blockit(2차 출처) | 중 | [digitalmarketer](https://www.digitalmarketer.co.kr/insights/instinct-ai-personal-agent), [Carly](https://www.usecarly.com/blog/pickle-ai/) |
| 78 | 유료 구독·정기결제 해지 실행 | PRO/OD | A | Rocket Money(사람 컨시어지), Rowan(문자 한 단어 승인), Pine(음성 AI), Muse(후기), Pickle, Instinct | 중 | [Rocket Money](https://help.rocketmoney.com/en/articles/4649463-cancellations-faqs), [PYMNTS](https://www.pymnts.com/subscriptions/2026/consumer-ai-agents-put-the-subscription-economy-on-notice/) |
| 79 | 제3자에게 해지·환불·문의 메일 대리 발송 | OD | A | Instinct(전용 주소로 기업·식당 문의), Pine, Pickle(반품 요청) | 중 | [TechCrunch](https://techcrunch.com/2026/09/09/viral-ai-assistant-instinct-now-has-its-own-email-address/) |
| 80 | 답장 스레드 추적·재반박(환불 협상) | EVT | A | Pine(자사 주장, 단일 사례) | 약 | [Pine](https://www.19pine.ai/blog/ai-gets-subscription-refunds-no-refund-policy) |
| 81 | 반품 처리(주문 확인 전달 → 라벨 회신) | EVT | A | Instinct | 중 | [TechCrunch](https://techcrunch.com/2026/09/09/viral-ai-assistant-instinct-now-has-its-own-email-address/) |
| 82 | 요금 인하 협상 | OD | A | Instinct(Comcast 사례), Muse(공식 예시), Pine, Rocket Money. 전화·채팅 위주이며 메일 스레드 협상 자동화 사례는 미확인 | 중 | [Vellum](https://www.vellum.ai/md/blog/official-instinct-breakdown), [Meta](https://about.fb.com/news/2026/09/introducing-muse-personal-ai-agent/) |
| 83 | 전화 대행(예약·문의·고객센터) | OD | A | Pickle, Instinct Concierge, Muse(유료), Genspark Call for Me(검색요약), Poke Human(사람), Google Duplex·Gemini | 중 | [tilnote](https://tilnote.io/pages/6aef8c9b5f81b6d13c613dbe), [TechCrunch](https://techcrunch.com/2025/07/16/google-rolls-out-ai-powered-business-calling-feature-brings-gemini-2-5-pro-to-ai-mode) |
| 84 | 클라우드 브라우저로 예약·구매·폼 제출 | OD | A(takeover) | Instinct, Pickle, Muse, dots, ChatGPT agent | 강 | [OpenAI](https://openai.com/index/introducing-operator/), [Meta](https://about.fb.com/news/2026/09/introducing-muse-personal-ai-agent/) |
| 85 | 웹메일 UI 직접 조작(대량 삭제·unsubscribe 클릭) | OD | A | Claude in Chrome, ChatGPT Atlas, Comet, Chrome+Gemini | 중(검색요약) | [Claude](https://claude.com/resources/use-cases/clean-up-promotional-emails) |
| 86 | 결제 실행 | OD | A | Instinct(Stripe), Muse(Stripe Link 일회용 카드), Pickle(Vault), Poke(Apple Pay) | 강 | [Meta](https://about.fb.com/news/2026/09/introducing-muse-personal-ai-agent/), [Layer3Labs](https://www.layer3labs.io/guides/poke-ai-explained) |
| 87 | 에이전트 주소 cc·forward 인터페이스 | EVT | — | Martin, Perplexity, Mail Manus(Approved Senders), TripIt, 학교 메일 앱군 | 강 | [Manus](https://manus.im/docs/features/mail-manus), [Engadget](https://www.engadget.com/perplexity-launches-an-ai-email-assistant-for-max-subscribers-195212382.html) |
| 88 | 에이전트 전용 메일함(자기 명의 가입·교신) | EVT | F/A | Instinct, AgentMail+OpenClaw, Muse @muse.ai(검색요약), dots(테스트 중, 검색요약), QQ Agently Mail(검색요약) | 중 | [TechCrunch](https://techcrunch.com/2026/09/09/viral-ai-assistant-instinct-now-has-its-own-email-address/), [AgentMail](https://techcrunch.com/2026/03/10/agentmail-raises-6m-to-build-an-email-service-for-ai-agents/) |
| 89 | 놓친 인보이스 발견 후 발송 | PRO | A | dots | 중 | [PYMNTS](https://www.pymnts.com/subscriptions/2026/consumer-ai-agents-put-the-subscription-economy-on-notice/) |
| 90 | 메일 트리거 크로스앱 워크플로(템플릿 포함) | EVT/SCH | F/A | Tasklet(3,000+ 앱), Fyxer Flows, Jace Flows, Poke recipes, Missive AI Rules, Inbox Zero(webhook) | 강 | [Shortwave](https://www.shortwave.com/blog/shortwave-tasklet-integration/), [Fyxer Flows](https://www.fyxer.com/flows) |
| 91 | 메신저 프런트엔드로 인박스 제어 | OD/PRO | — | Poke(iMessage·SMS·Telegram), Lindy, Martin, Manus(Telegram), dots(Slack·Teams), Inbox Zero(Slack·Telegram), Instinct, Muse(WhatsApp) | 강 | [AppleInsider](https://appleinsider.com/articles/26/06/04/first-ai-agent-for-messages-business-chat-approved-by-apple) |
| 92 | to-do 카드·스레드 단위 에이전트 위임 | OD | A | Gmail "Start with Gemini"(APK 분석, 미출시), Extra "Handle it" | 약 | [Android Authority](https://androidauthority.com/gemini-agentic-tasks-gmail-ai-inbox-apk-teardown-3720065) |
| 93 | 데이터 삭제 요청 메일 발송 | OD | A | Mine | 강 | [Mine](https://saymine.com/digital-footprint-assistant) |
| 94 | 조건부 대리 메일(지각 예상 시 일정 변경 메일) | EVT | F | Poke 사용자 자동화(검색요약) | 약 | [Product Hunt](https://www.producthunt.com/products/poke-by-interaction-co) |
| 95 | 제3자에게 문자 발송 | OD | A | Martin(자체 번호) | 중 | [eesel](https://www.eesel.ai/de/blog/martin-ai-test-ki-agent-posteingang-kalender) |
| 96 | 외부 에이전트용 MCP 서버 제공 | — | — | Superhuman, Fyxer, Missive, Jace, Shortwave, Upstream | 강 | [Superhuman Help](https://help.superhuman.com/hc/en-us/sections/46130591612173-Superhuman-AI) |
| 97 | 가격 인하 차액 환불 청구 | PRO | A | Paribus(2023-01 종료) | 종료 | [FinanceBuzz](https://financebuzz.com/earn-with-paribus) |
