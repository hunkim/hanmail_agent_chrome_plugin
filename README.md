# 한메일 Agent 분류함 (크롬 확장 프로그램 프로토타입)

다음 메일(mail.daum.net) 왼쪽 메뉴에 **Agent 분류함**을 더합니다. 새 화면을 배우지 않아도 되도록, 받은메일함과 같은 모양의 메일함 다섯 개로 보여 줍니다.

**설치: [크롬 웹 스토어에서 받기](https://chromewebstore.google.com/detail/igcajeeihicemehkilcgnplkgkplagfe)**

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
- **구독관리**: 돈이 나가는 구독과 내 메일 주소에 연결된 서비스를 보여 줍니다. 구독·납부·결제 줄은 그렇게 본 근거 메일(결제·갱신·청구 메일)과 그 메일을 보낸 이름을 보여 주고, 같은 주소에서 온 다른 메일은 끼어들지 않습니다. 관리 페이지를 아는 곳은 "해지·관리" 단추가 붙습니다. "광고만 오는 곳"은 줄마다 "정리"를 누르면 [수신거부](그 광고의 수신거부 페이지 열기), [프로모션함으로 옮기기], [스팸메일함으로 옮기기]가 나오고, 그곳에서 온 메일을 한꺼번에 옮깁니다. 바로 되돌릴 수 있습니다. 앞으로 올 메일까지 막지는 않으므로, 계속 막으려면 다음 메일의 [스팸신고]나 [이동 › 메일함으로 계속 이동]을 쓰면 됩니다.
- **가계부**: 메일로 받은 영수증과 결제 알림으로 이번 달 지출을 정리합니다. 외화 결제는 오늘 환율로 환산해 "약 ○원"으로 보여 줍니다(AI를 켠 경우). 표(CSV)로 내보낼 수 있습니다.
- **광고 모음**: 발신자 이름만 바꿔 반복해서 오는 광고를 내용 기준으로 묶어 한 번에 휴지통으로 옮깁니다. 되돌릴 수 있습니다. 줄을 누르면 묶음에서 가장 최근에 온 광고를 보여 주고, 지울 묶음은 왼쪽 상자로 고릅니다. 묶음마다 "수신거부"를 누르면 그 광고의 수신거부 페이지를 새 탭으로 엽니다.
- **둥둥이(Agent에게 시키기)**: 오른쪽 아래 캐릭터(대식·샤희·놀구·깡태 중 선택)를 누르고 "어제 주문한 거 환불 요청 메일 써 줘"처럼 시키면, 관련 메일을 찾아 그 메일에 대한 답장으로 써 둡니다. 다음 메일의 [답장] 창에 넣기 때문에 원본 메일 인용이 그대로 남고, 찾은 메일이 영어면 한국어로 시켜도 영어로 씁니다. 다른 메일을 쓰고 있는 창이 열려 있으면 덮어쓰지 않고, 초안을 말풍선에 두었다가 [메일쓰기 창에 넣기]를 누르면 넣습니다. "확인 메일 쓰기"로 쓴 메일에도 내가 보냈던 원문을 아래에 붙입니다. **보내기는 누르지 않습니다.**
- **메일을 열면 돕기**: 다음 메일 읽기 화면에서든 Agent 화면에서든 메일을 열면 본문 위에 도움 줄이 붙습니다. 긴 메일(본문 700자 이상)이나 앞 메일이 두 통 이상 인용된 대화는 2~4줄로 요약하고(AI를 켠 경우, "(광고)" 메일 제외), 메일 내용에 맞는 다음 행동을 단추로 권합니다. 마감이 있으면 [일정 추가]·[챙겼어요], 광고면 [수신거부]·[스팸메일함으로 옮기기], 자주 오는 알림이면 [함으로 묶기], 같은 곳에서 온 메일을 내 메일함에 모아 뒀으면 [그 메일함으로 옮기기]입니다. 광고에는 [프로모션함으로 옮기기]도 권합니다. 옮긴 메일은 바로 되돌릴 수 있고, 도울 것이 없는 짧은 메일에는 아무것도 붙이지 않습니다.
- **미리보기에 요약**: 다음 메일 목록에서 줄에 마우스를 올리면 뜨는 미리보기(다음 메일의 기능)에도, 긴 메일이면 본문 앞부분 위에 요약을 붙입니다(AI를 켠 경우, "(광고)" 메일 제외). 한 번 요약한 메일은 다시 요약하지 않습니다.
- **답장 후보 단추**: 다음 메일에서 [답장]을 누르거나 빠른 답장 칸을 열면, 그 메일에 할 만한 답 세 가지(예: 참석할게요 / 다른 시간 제안 / 확인 후 답할게요)를 단추로 보여 줍니다. 누르면 답장 칸에 본문을 써 넣고, 다른 단추를 누르면 바꿔 끼웁니다. 직접 쓴 글은 지우지 않으며, **보내기는 누르지 않습니다.** 회신을 받지 않는 주소(no-reply)와 "(광고)" 메일에는 후보를 만들지 않습니다.
- **인증번호**: 방금 온 인증번호 메일은 번호를 화면 아래에 띄워 바로 복사할 수 있습니다.
- **모든 함이 같은 방식**: 어느 함에서든 줄을 누르면 그 메일을 바로 보여 줍니다. 줄은 왼쪽 아이콘(메일, 챙김 동그라미, 선택 상자), 보낸 곳, 제목과 요약, 금액, 날짜 순서로 같고, 따로 누르는 일(답장 쓰기, 확인 메일 쓰기, 해지·관리, 수신거부)은 금액 칸 자리의 단추 하나로만 둡니다. 동그라미가 있는 메일은 메일 보기에서도 "챙겼어요"로 내릴 수 있습니다.
- **알림이 쏟아지는 편지함**: GitHub·GitLab 저장소 알림은 "살펴볼 메일" 수에 세지 않고 분석에서도 뺍니다. 마감·결제·구독·답장에 쓰인 메일은 새 메일에 밀려 범위를 벗어나도 기억해 두고 계속 보여 줍니다. 메일이 많아 살펴볼 범위가 며칠 치밖에 안 되면, 그보다 오래된 두 달 치 메일은 제목과 보낸 곳만 보고 결제·청구·구독·예약 메일을 150통까지 더 읽어 가계부, 구독관리, 지난번 청구 금액 비교에 씁니다. 한 번 훑은 기간은 다시 훑지 않습니다. 자동 새로고침은 새로 온 메일만 받습니다. 다른 기관의 메일링 리스트로 온 신청 안내는 마감에 넣지 않고, 같은 회사 동료가 쓴 메일은 광고로 보내지 않습니다.
- **자주 오는 알림 묶기**: 같은 곳에서 최근 2주 동안 20통 넘게 온 메일(GitHub·Jira·모니터링 알림, 뉴스레터 등)을 찾으면 둥둥이가 "따로 묶어 둘까요?" 하고 묻습니다. AI를 켜면 Solar가 보낸 곳과 제목을 보고 묶을 만한 알림인지 판단해 함 이름을 짓습니다(사람이 직접 쓴 메일, 결제·보안 메일은 묻지 않습니다). [묶기]를 누르면 왼쪽 Agent 분류함에 함이 생기고, 제목 앞 꼬리표(저장소·프로젝트)별로 나눠 보여 줍니다. 메일은 옮기지 않으며, 묶은 메일은 "살펴볼 메일" 수에 세지 않고 분석에서도 뺍니다. [괜찮아요]나 [묶음 풀기]를 누른 곳은 다시 묻지 않습니다.
- **데모**: 메뉴의 [데모] 버튼을 누르면 기능을 카드 여섯 장으로 넘겨 봅니다.

조사한 기능 100개 가운데 무엇을 만들었고 무엇이 남았는지는 [구현한 기능과 남은 기능](#구현한-기능과-남은-기능)에 정리했습니다.

## 설치

[크롬 웹 스토어](https://chromewebstore.google.com/detail/igcajeeihicemehkilcgnplkgkplagfe)에서 "Chrome에 추가"를 누른 다음, 로그인한 상태로 https://mail.daum.net 을 엽니다.

저장소의 코드를 직접 불러오려면 다음 순서로 합니다.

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
- 나머지 메일은 발신자, 제목, 본문 앞부분 700자(초안을 쓸 때는 해당 메일 1,500자, 긴 메일을 열거나 목록에서 미리보기로 볼 때 요약하려고 그 메일 6,000자)를 Upstage API로 보냅니다. 자주 오는 알림을 묶을지 판단할 때는 그 묶음의 보낸 주소·이름과 최근 제목 8개만 보냅니다.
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

## 구현한 기능과 남은 기능

아래 [기능 카탈로그](#이메일-연결-ai-에이전트-기능-카탈로그)의 100개를 기준으로 나눴습니다. 구현 21개, 일부 구현 21개, 남은 것 58개입니다(v0.3.32 기준). 번호는 카탈로그 표의 번호이고, 화면 구성·데모처럼 카탈로그에 없는 것은 위 [기능](#기능)에 있습니다.

| 분류 | 구현 | 일부 구현 | 남음 |
|---|---|---|---|
| 읽기 | 4 | 3 | 12 |
| 추출 | 12 | 6 | 9 |
| 알림 | 2 | 4 | 5 |
| 초안 | 3 | 3 | 6 |
| 실행 | 0 | 5 | 26 |
| 합계 | 21 | 21 | 58 |

### 구현한 기능 (21개)

| # | 분류 | 기능 | 이 확장에서 |
|---|---|---|---|
| 2 | 읽기 | 긴 스레드 요약(상단 자동 카드 포함) | 긴 메일·앞 메일이 인용된 메일을 열면 상단에 요약(다음 메일 읽기 화면과 목록 미리보기에도) |
| 3 | 읽기 | 메일함 전체 자연어 Q&A·의미 검색 | Agent에게 시키기 |
| 4 | 읽기 | 기본 카테고리 자동 분류(답장 필요/회신 대기/FYI/마케팅) | 답장 필요·광고 분류 |
| 100 | 읽기 | 같은 곳에서 쏟아지는 알림 자동 묶음 | 자주 오는 알림 묶기 |
| 19 | 추출 | 할 일·산출물·마감 추출 | 마감·납부 |
| 21 | 추출 | 회신 대기(waiting-for) 목록 | 답을 기다리는 메일 |
| 22 | 추출 | 영수증·주문 모아보기 | 가계부 |
| 25 | 추출 | 월간 지출 요약·카테고리 분석(메일 기반) | 가계부 월 합계 |
| 26 | 추출 | 카드 승인·결제 알림 메일 집계 | 가계부(결제 알림 합치기) |
| 27 | 추출 | 유료 구독 목록화 | 구독관리 |
| 28 | 추출 | 무료체험 종료 사전 감지 | 마감·납부 |
| 30 | 추출 | 가격 인상·약관 변경·자동 갱신 예고 감지 | 마감·납부 |
| 31 | 추출 | 청구서 납부기한 추출 | 마감·납부 |
| 33 | 추출 | 배송 추적 카드 | 오는 중인 택배 |
| 38 | 추출 | 인증코드(OTP) 추출·복사 | 인증번호 복사 |
| 39 | 추출 | 가입 서비스 목록화(디지털 풋프린트) | 구독관리의 연결된 곳 |
| 52 | 알림 | 시의성 상단 카드("Happening soon", 체험 만료) | 오늘 챙길 것 |
| 99 | 알림 | 연 메일 상단에 다음 행동 제안(일정 추가, 수신거부, 스팸·메일함으로 옮기기) | 메일 위 도움 줄 |
| 60 | 초안 | 팔로업 초안을 넛지에 동봉 | 확인 메일 초안 |
| 66 | 초안 | 청구 오류 이의·배송 지연 보상·예약 변경 요청 초안 | 환불·문의 메일 초안 |
| 98 | 초안 | 한 번 누르는 답장 후보 단추 | 답장 칸의 후보 단추 3개 |

### 일부 구현한 기능 (21개)

| # | 분류 | 기능 | 지금 되는 것 | 남은 것 |
|---|---|---|---|---|
| 1 | 읽기 | 받은편지함·미읽음 요약 | "오늘 중요한 메일이 뭐야?"처럼 물으면 답하고, 오늘 챙길 것 화면으로 보여 줌 | 안 읽은 메일 전체를 한 번에 요약해 주기 |
| 5 | 읽기 | 평문 커스텀 라벨·AI 필터 | 자주 오는 알림을 찾아 함으로 묶기 | 사용자가 말로 쓴 규칙으로 분류함 만들기 |
| 9 | 읽기 | 콜드메일·피치 차단 | 영업 메일을 "답장 필요"에서 뺌 | 영업 메일을 따로 모으거나 막기 |
| 32 | 추출 | 공과금·통신 요금 전월 대비 변동, 보험·도메인 갱신, 세금·정부 고지 감지 | 청구 금액이 지난번보다 크게 오르면 표시. 도메인·보험 만료 안내는 마감·납부에 넣음 | 요금을 달마다 비교해 보여 주기, 세금·정부 고지를 따로 알아보기 |
| 34 | 추출 | 여행 예약 → 통합 여정·체크인 정보 | 예약 날짜를 마감·납부에 넣음 | 항공·숙소를 한 여정으로 묶기, 체크인 정보 |
| 35 | 추출 | 이벤트·티켓·초대 인식 | 예약 날짜를 마감·납부에, 캘린더 초대를 오늘 챙길 것에 넣음 | 티켓·행사를 카드로 보여 주기 |
| 36 | 추출 | 학교·가족 공지 → 일정·준비물·동의서 | 신청 마감만 뽑음 | 준비물·동의서·행사 일정 뽑기 |
| 43 | 추출 | 뉴스레터 발신자 목록·발송 빈도 | 광고만 오는 곳 목록과 받은 통수 | 얼마나 자주 오는지(발송 빈도) 보여 주기 |
| 44 | 추출 | 반품 기한·환불 처리·보증기간 추적 | 배송 완료 후 7일 반품 기한 | 환불이 처리됐는지 추적, 보증기간 |
| 46 | 알림 | 아침 브리핑(일 1~2회) | 화면을 열면 오늘 챙길 것을 보여 줌 | 정해진 시각에 브리핑을 보내 주기 |
| 49 | 알림 | 마감·신청 기한 알림과 재리마인드 | 마감을 화면에 날짜순으로 보여 줌 | 화면 밖 알림(푸시)과 다시 알림 |
| 50 | 알림 | 결제 예정 메일 → 해지 권유 | 구독 줄에 해지·관리 링크 | 결제일 전에 먼저 해지할지 묻기 |
| 51 | 알림 | 무응답 팔로업 넛지 | 이틀 넘게 답을 못 받은 메일을 모으고 확인 메일 초안을 씀 | 화면 밖 알림 |
| 56 | 초안 | 프롬프트 → 작성, 톤 변경, 번역, 교정 | 시키면 관련 메일을 찾아 그 메일에 대한 답장으로 씀 | 받은 메일 없이 새 메일 쓰기, 톤 변경·번역·교정 |
| 57 | 초안 | 문체 학습 답장 초안 | 답장 후보 세 가지, 원문과 같은 말(영어 메일엔 영어)로 씀 | 내가 보낸 메일에서 문체 배우기 |
| 59 | 초안 | 대안 변형 제시 + 가용 시간·웹·지식베이스 접지 | 후보 세 가지를 단추로 바꿔 끼움 | 내 일정·자료를 근거로 쓰기 |
| 67 | 실행 | 승인 후 발송·답장·전달 | 다음 메일 [답장] 칸에 원본 인용을 둔 채 초안을 채움 | 보내기(일부러 하지 않음) |
| 71 | 실행 | 라벨·보관·읽음·휴지통 일괄 정리 | 광고 묶음을 휴지통으로, 광고만 오는 곳의 메일을 프로모션함·스팸메일함으로, 연 메일을 권한 곳으로 옮김(되돌리기) | 읽음 처리·보관, 말로 시키는 정리 |
| 72 | 실행 | 뉴스레터 원클릭·일괄 수신거부 | 수신거부 페이지를 새 탭으로 엶 | 수신거부 요청을 대신 보내기, 여러 곳 한꺼번에 |
| 74 | 실행 | 캘린더 이벤트·할 일 등록, 잠정 홀드 | 캘린더 파일(.ics)로 내려받기 | 캘린더에 바로 등록, 할 일 등록 |
| 79 | 실행 | 제3자에게 해지·환불·문의 메일 대리 발송 | 환불·문의 메일을 초안까지 씀 | 보내기(일부러 하지 않음) |

### 남은 기능 (58개)

남은 기능을 만들 수 있는지에 따라 셋으로 나눴습니다. 조사 결과가 아니라 이 확장을 만들며 내린 판단입니다.

**지금 방식으로 이어서 만들 수 있는 것 (18개).** 메일을 읽고 화면에 보여 주거나 초안까지 쓰는 일이라, 다른 계정을 연결하지 않아도 됩니다. 먼저 만들 만한 순서로 적었습니다.

| 순서 | # | 분류 | 기능 |
|---|---|---|---|
| 1 | 17 | 읽기 | 피싱·사칭 탐지와 설명 |
| 2 | 8 | 읽기 | 우선순위 등급 + 중요한 이유 표시 |
| 3 | 15 | 읽기 | 주제별 캐치업·부재 후 따라잡기 |
| 4 | 65 | 초안 | RSVP·초대 응답 초안 |
| 5 | 20 | 추출 | 내가 한 약속(commitment) 추적 |
| 6 | 16 | 읽기 | 발신 전 메일 점검(첨부 누락 등 지적) |
| 7 | 62 | 초안 | 스레드 일괄 답장 초안, 프로젝트 업데이트 복합 초안 |
| 8 | 58 | 초안 | 열기 전 사전 초안(기존 Drafts 폴더에 저장) |
| 9 | 29 | 추출 | 기프트카드·할인코드·스토어 크레딧 발굴 |
| 10 | 12 | 읽기 | 뉴스레터 스토리 요약 |
| 11 | 47 | 알림 | 주간 미리보기·리캡 |
| 12 | 40 | 추출 | 주제별 서류 수집("올해 세금 서류 전부") |
| 13 | 37 | 추출 | 구직 지원 상태·면접 일정 추적 |
| 14 | 63 | 초안 | 판매자 대상 요청문 초안(크레딧 적용 등) |
| 15 | 7 | 읽기 | VIP·관계 자동 추론 |
| 16 | 6 | 읽기 | 행동 학습 기반 분류·랭킹 |
| 17 | 14 | 읽기 | 메일 기반 개인 메모리(선호·사실·근무표) |
| 18 | 73 | 실행 | 자연어 → 받은편지함 규칙·필터 생성 |

**확장만으로는 어려운 것 (24개).** 브라우저를 닫아도 돌아야 하거나, 첨부 파일·다른 계정·바깥 서비스가 있어야 합니다. 메일 서비스가 직접 만들어야 하는 쪽입니다.

| # | 분류 | 기능 | 있어야 하는 것 |
|---|---|---|---|
| 10 | 읽기 | 첨부 문서 이해(PDF·Excel·이미지) | 첨부 파일을 풀어 읽는 처리(PDF·엑셀 해석, 이미지 글자 읽기) |
| 11 | 읽기 | 발신자 리서치·회의 전 브리핑 | 웹 검색 |
| 13 | 읽기 | 다중 계정·타사 메일 통합 | 다른 메일 계정 연결 |
| 18 | 읽기 | 음성으로 메일 듣기·묻기 | 음성 입출력 |
| 23 | 추출 | 영수증 → 경비·회계 시스템 적재 | 경비·회계 서비스 연결 |
| 24 | 추출 | 인보이스 필드 추출 + 결제 리마인더 | 경비·회계 서비스 연결 |
| 41 | 추출 | 첨부 자동 파일링(Drive·폴더) | 클라우드 저장소 연결 |
| 42 | 추출 | CRM 기록 추출 | CRM 연결 |
| 45 | 추출 | 보상·합의금 자격 매칭(항공 지연, 집단소송) | 보상·소송 정보(바깥 자료) |
| 48 | 알림 | 중요 메일 즉시 푸시(메신저·SMS) | 브라우저를 닫아도 도는 서버, 메신저·문자 연결 |
| 53 | 알림 | 자동 보관분 일일 recap(오분류 안전망) | 자동 보관 기능(이 확장은 메일을 스스로 보관하지 않음) |
| 54 | 알림 | 항공편 변경·체크인 시점 감시 | 항공사 정보를 계속 살피는 서버 |
| 55 | 알림 | 메모리·위치 결합 선제 메시지 | 사용자 기억 저장, 위치 정보 |
| 61 | 초안 | 회의 후 팔로업 메일 초안 | 회의 기록 |
| 64 | 초안 | 메일 → 덱·문서·대시보드·스프레드시트 | 문서·표·발표 자료 파일을 만들어 내는 도구 |
| 70 | 실행 | 예약 발송, 실행 취소(Undo send) | 메일 서비스의 예약 발송 |
| 75 | 실행 | cc·스레드 참여로 일정 조율 | 캘린더 연결, 에이전트가 메일을 주고받기 |
| 77 | 실행 | 에이전트 간 일정 조율 | 상대방 에이전트와 주고받는 규약 |
| 87 | 실행 | 에이전트 주소 cc·forward 인터페이스 | 에이전트 전용 메일 주소 |
| 88 | 실행 | 에이전트 전용 메일함(자기 명의 가입·교신) | 에이전트 전용 메일 주소 |
| 90 | 실행 | 메일 트리거 크로스앱 워크플로(템플릿 포함) | 다른 앱 연결 |
| 91 | 실행 | 메신저 프런트엔드로 인박스 제어 | 메신저 연결 |
| 92 | 실행 | to-do 카드·스레드 단위 에이전트 위임 | 일을 맡아 끝까지 하는 에이전트(보내기·바깥 실행 포함) |
| 96 | 실행 | 외부 에이전트용 MCP 서버 제공 | 바깥 에이전트가 붙을 서버 |

**일부러 하지 않는 것 (16개).** 승인 없이 보내기, 결제, 해지, 전화, 바깥 사이트에서 대신 누르기처럼 되돌리기 어려운 실행입니다. 이 확장은 초안과 되돌릴 수 있는 정리까지만 합니다.

| # | 분류 | 기능 |
|---|---|---|
| 68 | 실행 | 무승인 자율 발송 |
| 69 | 실행 | FAQ·지원함 자동 답장(복잡 건 이관) |
| 76 | 실행 | 초대 응답·충돌 재조정 자율 수행 |
| 78 | 실행 | 유료 구독·정기결제 해지 실행 |
| 80 | 실행 | 답장 스레드 추적·재반박(환불 협상) |
| 81 | 실행 | 반품 처리(주문 확인 전달 → 라벨 회신) |
| 82 | 실행 | 요금 인하 협상 |
| 83 | 실행 | 전화 대행(예약·문의·고객센터) |
| 84 | 실행 | 클라우드 브라우저로 예약·구매·폼 제출 |
| 85 | 실행 | 웹메일 UI 직접 조작(대량 삭제·unsubscribe 클릭) |
| 86 | 실행 | 결제 실행 |
| 89 | 실행 | 놓친 인보이스 발견 후 발송 |
| 93 | 실행 | 데이터 삭제 요청 메일 발송 |
| 94 | 실행 | 조건부 대리 메일(지각 예상 시 일정 변경 메일) |
| 95 | 실행 | 제3자에게 문자 발송 |
| 97 | 실행 | 가격 인하 차액 환불 청구 |

## 이메일 연결 AI 에이전트 기능 카탈로그

이 확장을 만들기 전에, 이메일에 연결된 AI 에이전트(Instinct, Pickle, Muse, 범용 에이전트, AI 메일 클라이언트, 메일 사업자 자체 AI)가 하는 일을 조사해 97개 기능으로 정리했고, 확장을 만들면서 3개(98~100번)를 더해 100개가 됐습니다. 2026년 12월에 조사한 내용이며, 제품 기능은 빠르게 바뀌므로 표의 출처 링크로 다시 확인해 주세요.

| 분류 | 기능 수 | 뜻 |
|---|---|---|
| 읽기 | 19 | 요약, 검색, 분류 |
| 추출 | 27 | 메일에서 할 일·돈·일정 같은 정보를 뽑기 |
| 알림 | 11 | 먼저 알려 주기 |
| 초안 | 12 | 대신 써 두기 |
| 실행 | 31 | 대신 보내기·정리하기·바깥에서 처리하기 |

이 확장은 100개 가운데 21개를 구현했고 21개를 일부 구현했습니다(표의 "이 확장" 열: ○ 구현, △ 일부 구현, ✕ 없음). 보내기·결제·해지처럼 되돌리기 어려운 실행은 하지 않습니다.

### 먼저 만들 10개

메일 서비스가 에이전트를 직접 넣는다면 먼저 만들 만한 순서입니다. 메일만 읽으면 되고(바깥 계정 연결이 필요 없음), 읽기 전용이거나 되돌릴 수 있으며, 놓치면 돈이나 시간을 잃는 일을 막아 주는 기능을 앞에 뒀습니다. 조사 결과가 아니라 이 확장을 만들며 내린 판단입니다.

| 순서 | 기능 | 표의 번호 | 먼저인 이유 |
|---|---|---|---|
| 1 | 긴 메일·스레드 요약을 메일 위에 붙이기 | 2 | 메일을 열 때마다 쓰이고, 틀려도 잃는 것이 없음 |
| 2 | 한 번 누르는 답장 후보와 답장 초안 | 98, 57 | 답장 칸에 써 넣기만 하고 보내기는 사용자가 누름 |
| 3 | 납부기한·신청 마감 뽑기 | 19, 31 | 놓치면 연체료나 기회를 잃음 |
| 4 | 무료 체험 종료·자동 갱신·요금 인상 미리 알리기 | 28, 30 | 모르는 사이 나가는 돈을 막음 |
| 5 | 유료 구독 목록과 해지 안내 | 27, 50 | 결제 메일만으로 만들 수 있음 |
| 6 | 영수증·결제 알림으로 월 지출 정리 | 22, 25, 26 | 메일만으로 하는 제품이 아직 없음 |
| 7 | 배송 추적 | 33 | 다른 메일 서비스는 이미 기본으로 제공 |
| 8 | 인증번호 복사 | 38 | 만들기 쉽고 매일 쓰임 |
| 9 | 광고 묶어 정리하고 수신거부 | 71, 72 | 메일 사업자는 수신거부 요청을 대신 보낼 수 있어 확장보다 잘할 수 있음 |
| 10 | 답을 기다리는 메일과 확인 메일 초안 | 21, 51, 60 | 보낸메일함만 보면 되고 초안까지만 씀 |

- **트리거**: OD 사용자 요청, SCH 스케줄, EVT 새 메일 같은 이벤트, PRO 에이전트가 먼저 제안
- **자율성**: R 읽기 전용, D 초안까지, A 승인 후 실행, F 설정하면 승인 없이 실행
- **근거**: 강(제품사 공식 문서), 중(언론·리뷰), 약(사용자 일화·검색 요약), 제안(해당 제품을 찾지 못한 유스케이스)
- **대표 출처**: 그 기능을 확인한 문서 한두 개입니다. 지원 제품마다 출처를 모두 단 것은 아닙니다.
- 표에 없는 제품이 그 기능을 갖지 않는다는 뜻은 아닙니다.

<details>
<summary><b>읽기 (Read)</b></summary>

| # | 기능 | 트리거 | 자율성 | 지원 제품 | 근거 | 대표 출처 | 이 확장 |
|---|---|---|---|---|---|---|---|
| 1 | 받은편지함·미읽음 요약 | OD/SCH | R | Poke, Martin, Lindy, Manus, ChatGPT, Claude, GenMail, OpenClaw, Copilot, Instinct, Pickle, Muse | 강 | [GenMail](https://www.genspark.ai/helpcenter/genmail), [TechCrunch](https://techcrunch.com/2026/04/08/poke-makes-ai-agents-as-easy-as-sending-a-text/) | △ "오늘 중요한 메일" 질문 |
| 2 | 긴 스레드 요약(상단 자동 카드 포함) | OD/EVT | R | Gmail(무료, 한국어), Yahoo(한 줄 요약), Outlook, Apple Mail, Zoho, 네이버웍스, Superhuman, Shortwave | 강 | [Google](https://blog.google/products-and-platforms/products/gmail/gmail-is-entering-the-gemini-era/), [Yahoo](https://www.yahooinc.com/press/yahoo-mail-launches-a-new-app-experience-with-mobile-first-ai-features) | ○ 긴 메일·앞 메일이 인용된 메일을 열면 상단에 요약(다음 메일 읽기 화면과 목록 미리보기에도) |
| 3 | 메일함 전체 자연어 Q&A·의미 검색 | OD | R | Gmail AI Overviews, ChatGPT, Claude, Copilot, Shortwave, Superhuman Ask AI, GenMail, Extra, Zero | 강 | [Google](https://blog.google/products-and-platforms/products/gmail/gmail-is-entering-the-gemini-era/), [Shortwave](https://www.shortwave.com/pricing/) | ○ Agent에게 시키기 |
| 4 | 기본 카테고리 자동 분류(답장 필요/회신 대기/FYI/마케팅) | EVT | F | Fyxer, Jace, Superhuman, Cora, Inbox Zero, Spark, Apple(4분류), GenMail(5분류), Perplexity | 강 | [Superhuman](https://blog.superhuman.com/introducing-email-assistant/), [Jace](https://jace.ai) | ○ 답장 필요·광고 분류 |
| 5 | 평문 커스텀 라벨·AI 필터 | EVT | F | Shortwave AI filters, Jace, Superhuman, Inbox Zero AI Rules, Martin Email Triage, Cora, Notion Mail(종료) | 강 | [Shortwave](https://www.shortwave.com/pricing/), [Inbox Zero](https://raw.githubusercontent.com/elie222/inbox-zero/main/README.md) | △ 자주 오는 알림을 함으로 묶기(규칙을 직접 쓰지는 못함) |
| 6 | 행동 학습 기반 분류·랭킹 | EVT | F | SaneBox, Fyxer, Yahoo Priority Inbox | 중 | [Digit](https://www.digit.in/features/general/yahoo-is-building-an-email-inbox-you-never-have-to-open.html/amp/), [Fyxer](https://www.fyxer.com/pricing) | ✕ |
| 7 | VIP·관계 자동 추론 | PRO | R | Gmail AI Inbox, Poke | 강 | [Google](https://blog.google/products-and-platforms/products/gmail/gmail-is-entering-the-gemini-era/) | ✕ |
| 8 | 우선순위 등급 + 중요한 이유 표시 | EVT | R | Outlook Prioritize my inbox | 중(검색요약) | [Microsoft](https://support.microsoft.com/en-US/Outlook/copilot-outlook/prioritize-my-inbox) | ✕ |
| 9 | 콜드메일·피치 차단 | EVT | F | Inbox Zero, Superhuman(Pitch), Spark Gatekeeper | 중 | [Inbox Zero](https://raw.githubusercontent.com/elie222/inbox-zero/main/README.md), [Readdle](https://readdle.com/press/release/4647) | △ 영업 메일을 답장 필요에서 제외 |
| 10 | 첨부 문서 이해(PDF·Excel·이미지) | OD/EVT | R | Mail Manus, ChatGPT, Shortwave, MailMaestro, Martin. Claude 커넥터는 불가 | 중 | [Manus](https://manus.im/docs/features/mail-manus), [eesel](https://www.eesel.ai/blog/claude-for-gmail) | ✕ |
| 11 | 발신자 리서치·회의 전 브리핑 | PRO/SCH | R | Lindy, Manus, Inbox Zero Meeting Briefs, Fyxer Flows | 강 | [Lindy](https://www.lindy.ai/blog/lindy-assistant-launch), [Manus](https://manus.im/blog/deep-dive-gmail-gcal-connector) | ✕ |
| 12 | 뉴스레터 스토리 요약 | SCH | R | Cora Brief | 중 | [Every](https://every.to/on-every/introducing-cora-manage-your-inbox-with-ai) | ✕ |
| 13 | 다중 계정·타사 메일 통합 | — | — | GenMail(20계정, Daum/Hanmail·NAVER IMAP), Martin, ChatGPT, Muse, Yahoo "Bring your own inbox", Pickle(네이버 IMAP) | 강 | [GenMail](https://www.genspark.ai/helpcenter/genmail), [Yahoo](https://www.yahooinc.com/press/yahoo-mail-launches-a-new-app-experience-with-mobile-first-ai-features) | ✕ |
| 14 | 메일 기반 개인 메모리(선호·사실·근무표) | PRO | R | Pickle, Muse, ChatGPT 메모리, Shortwave AI memory, GenMail Email Brain, Lindy | 중 | [인사이트로그](https://maily.so/insightlog/posts/3jrkl2jnz51), [Shortwave](https://www.shortwave.com/pricing/) | ✕ |
| 15 | 주제별 캐치업·부재 후 따라잡기 | OD/SCH | R | Gmail "Topics to catch up on", Outlook(Frontier), GenMail "Catch me up", Yahoo Catch Up(검색요약) | 강 | [Workspace Updates](https://workspaceupdates.googleblog.com/2026/10/gmails-ai-inbox-is-rolling-out-to-paid-Workspace-users.html), [Microsoft](https://techcommunity.microsoft.com/blog/Outlook/copilot-in-outlook-new-agentic-experiences-for-email-and-calendar/4514601) | ✕ |
| 16 | 발신 전 메일 점검(첨부 누락 등 지적) | PRO | R | Instinct(사용자 보고) | 약 | [eesel](https://www.eesel.ai/ja/blog/instinct-ai-meiru-kanri) | ✕ |
| 17 | 피싱·사칭 탐지와 설명 | EVT | R | Canary Mail(탐지). "설명" 기능은 제안 | 약 | [Zapier](https://zapier.com/blog/best-ai-email-assistant/) | ✕ |
| 18 | 음성으로 메일 듣기·묻기 | OD | R | Martin(낭독), Gmail Live, Gemini Live daily brief(검색요약) | 중 | [eesel](https://www.eesel.ai/de/blog/martin-ai-test-ki-agent-posteingang-kalender), [Google Help](https://support.google.com/mail/answer/16831098) | ✕ |
| 100 | 같은 곳에서 쏟아지는 알림 자동 묶음 | PRO/EVT | R | Apple Mail Digest view(보낸 곳별 묶음, iOS 18.2) | 중 | [9to5Mac](https://9to5mac.com/2024/12/18/ios-182-upgrades-apple-mail-with-its-biggest-redesign-ever/) | ○ 자주 오는 알림 묶기 |

</details>

<details>
<summary><b>추출 (Extract)</b></summary>

| # | 기능 | 트리거 | 자율성 | 지원 제품 | 근거 | 대표 출처 | 이 확장 |
|---|---|---|---|---|---|---|---|
| 19 | 할 일·산출물·마감 추출 | PRO/EVT | R | Gmail "Suggested to-dos", Yahoo Planner, 네이버웍스(B2B), Shortwave, Cora, Canary, Jace, GenMail, Perplexity, Manus(Top5), Instinct, Pickle | 강 | [Workspace Updates](https://workspaceupdates.googleblog.com/2026/10/gmails-ai-inbox-is-rolling-out-to-paid-Workspace-users.html), [Yahoo Planner](https://www.yahooinc.com/press/yahoo-mail-introduces-planner-an-ai-powered-personal-productivity-hub) | ○ 마감·납부 |
| 20 | 내가 한 약속(commitment) 추적 | PRO | R | Serif | 중(2차 출처) | [Rework](https://resources.rework.com/tools/ai-tools/best-ai-email-tools-2026) | ✕ |
| 21 | 회신 대기(waiting-for) 목록 | EVT | R | Jace "Waiting", Superhuman Auto Labels, Inbox Zero Reply Zero | 강 | [Jace](https://jace.ai), [Inbox Zero](https://raw.githubusercontent.com/elie222/inbox-zero/main/README.md) | ○ 답을 기다리는 메일 |
| 22 | 영수증·주문 모아보기 | EVT | R | Gmail Purchases, Yahoo Receipts, Apple Mail Transactions, Upstream | 강 | [Google](https://blog.google/products/gmail/one-stop-purchase-tracking-in-gmail/), [Business Wire](https://www.businesswire.com/news/home/20221003005343/en/Yahoo-Mail-Makes-Saving-Time-and-Money-Easier-Than-Ever-with-New-Commerce-Features) | ○ 가계부 |
| 23 | 영수증 → 경비·회계 시스템 적재 | EVT | F(기록) | Mail Manus `expenses@`, WellyBox, Receiptor AI, OpenClaw | 강 | [Manus](https://manus.im/docs/features/mail-manus), [WellyBox](https://www.wellybox.com/) | ✕ |
| 24 | 인보이스 필드 추출 + 결제 리마인더 | EVT | F/A(고액) | Mail Manus `invoices@`, OpenClaw+AgentMail | 강 | [Manus](https://manus.im/docs/features/mail-manus), [AgentMail](https://www.agentmail.to/blog/openclaw-email-automation-use-cases) | ✕ |
| 25 | **월간 지출 요약·카테고리 분석(메일 기반)** | SCH/OD | R | 메일 기반 1급 기능은 미발견. 근접 사례: Yahoo Receipts의 "지출 패턴", Cora Brief의 payment summaries, Muse용 "Bill hunt" 프롬프트(제3자 라이브러리). Gemini의 지출 차트는 Wallet·Plaid 계좌 기반 | 공백 | [Every](https://every.to/on-every/introducing-cora-manage-your-inbox-with-ai), [techpresso](https://academy.techpresso.co/prompts/muse-ai-prompts-inbox), [Jay's Brief](https://buttondown.com/jaysbrief/archive/googles-gemini-can-now-read-your-spending-to-find/) | ○ 가계부 월 합계 |
| 26 | 카드 승인·결제 알림 메일 집계 | EVT | R | — | 제안 | — | ○ 가계부(결제 알림 합치기) |
| 27 | 유료 구독 목록화 | PRO | R | Rocket Money(주 데이터는 은행 거래), Instinct subscription audit(2차 출처), 왓섭·토스(결제수단 기반) | 중 | [Rocket Money](https://rocketmoney.com/feature/manage-subscriptions), [Vellum](https://www.vellum.ai/md/blog/official-instinct-breakdown) | ○ 구독관리 |
| 28 | 무료체험 종료 사전 감지 | EVT | R | Yahoo Free Trial Tracker, Rowan(검색요약) | 중 | [Business Wire](https://www.businesswire.com/news/home/20221003005343/en/Yahoo-Mail-Makes-Saving-Time-and-Money-Easier-Than-Ever-with-New-Commerce-Features) | ○ 마감·납부 |
| 29 | 기프트카드·할인코드·스토어 크레딧 발굴 | EVT | R | Yahoo Gift card 뷰, Shopping Saver(검색요약) | 중 | [TechCrunch](https://techcrunch.com/2023/08/28/yahoo-mail-introduces-new-ai-powered-capabilities-including-a-shopping-saver-tool) | ✕ |
| 30 | 가격 인상·약관 변경·자동 갱신 예고 감지 | EVT | R | 메일 기반 전용 제품 미확보 | 제안 | — | ○ 마감·납부 |
| 31 | 청구서 납부기한 추출 | EVT/PRO | R | Gmail Bill card·AI Inbox, Yahoo Planner·"view bills", Poke | 강 | [Google](https://blog.google/products-and-platforms/products/gmail/new-gmail-summary-cards/), [Yahoo Planner](https://www.yahooinc.com/press/yahoo-mail-introduces-planner-an-ai-powered-personal-productivity-hub) | ○ 마감·납부 |
| 32 | 공과금·통신 요금 전월 대비 변동, 보험·도메인 갱신, 세금·정부 고지 감지 | EVT | R | — | 제안 | — | △ 청구 금액이 오르면 표시 |
| 33 | 배송 추적 카드 | EVT | R | Gmail, Yahoo, Apple(iOS 27 Wallet), Shop 앱 | 강 | [Google](https://blog.google/products/gmail/one-stop-purchase-tracking-in-gmail/), [9to5Mac](https://9to5mac.com/2026/11/24/heres-everything-new-for-apple-mail-in-ios-27/) | ○ 오는 중인 택배 |
| 34 | 여행 예약 → 통합 여정·체크인 정보 | EVT | R | Gmail Travel card·schema.org, TripIt, Gemini, Mail Manus `travel@`, Instinct 항공편 감시(사용자 보고) | 강 | [Gmail Markup](https://developers.google.com/gmail/markup/), [Google](https://blog.google/products-and-platforms/products/gemini/how-gemini-plans-trips/) | △ 예약 날짜만 |
| 35 | 이벤트·티켓·초대 인식 | EVT | R | Gmail Event card, Yahoo Quick action, Apple Suggestions, 네이버웍스, Superhuman Instant Event | 강 | [Google](https://blog.google/products-and-platforms/products/gmail/new-gmail-summary-cards/) | △ 예약 날짜만 |
| 36 | 학교·가족 공지 → 일정·준비물·동의서 | EVT | R | Ohai, Maple, Fambot, Babs, Doubtfire, Norton Family Assistant, Yahoo Planner | 강 | [Ohai](https://apps.apple.com/app/id6477802468), [Fast Company](https://fastcompany.com/91599193/ai-wants-to-become-your-familys-chief-of-staff-should-you-let-it) | △ 신청 마감만 |
| 37 | 구직 지원 상태·면접 일정 추적 | EVT | R(제안만) | Simplify, ApplyTrack, Applendium | 강 | [Simplify](https://help.simplify.jobs/articles/0236686-email-integration) | ✕ |
| 38 | 인증코드(OTP) 추출·복사 | EVT | R | Yahoo Quick action "verification codes", OpenClaw+AgentMail. Muse는 반대로 필터링 | 강 | [Yahoo](https://www.yahooinc.com/press/yahoo-mail-launches-a-new-app-experience-with-mobile-first-ai-features), [Muse 보안 블로그](https://muse.ai/blog/security-and-safety-for-ai-agents-our-approach-with-muse) | ○ 인증번호 복사 |
| 39 | 가입 서비스 목록화(디지털 풋프린트) | OD | R | Mine | 강 | [Mine](https://saymine.com/digital-footprint-assistant) | ○ 구독관리의 연결된 곳 |
| 40 | 주제별 서류 수집("올해 세금 서류 전부") | OD | R | Gmail Q&A(검색요약), Muse "Receipts only" 프롬프트(제3자). 전용 제품은 제안 | 약 | [techpresso](https://academy.techpresso.co/prompts/muse-ai-prompts-inbox) | ✕ |
| 41 | 첨부 자동 파일링(Drive·폴더) | EVT | F | Inbox Zero Smart Filing, Tasklet | 강 | [Inbox Zero](https://raw.githubusercontent.com/elie222/inbox-zero/main/README.md), [Shortwave](https://www.shortwave.com/blog/shortwave-tasklet-integration/) | ✕ |
| 42 | CRM 기록 추출 | EVT | F | Superhuman, Fyxer "Post-call CRM note" | 중 | [Fyxer Flows](https://www.fyxer.com/flows) | ✕ |
| 43 | 뉴스레터 발신자 목록·발송 빈도 | PRO | R | Gmail Manage subscriptions, Yahoo Subscriptions 뷰 | 강(검색요약 포함) | [Google](https://blog.google/products/gmail/new-manage-subscriptions-unsubscribe/) | △ 광고만 오는 곳 |
| 44 | 반품 기한·환불 처리·보증기간 추적 | EVT | R | Yahoo Receipts가 반품 편의를 언급한 정도. 전용 제품은 제안 | 제안 | [Business Wire](https://www.businesswire.com/news/home/20221003005343/en/Yahoo-Mail-Makes-Saving-Time-and-Money-Easier-Than-Ever-with-New-Commerce-Features) | △ 배송 완료 후 7일 반품 기한 |
| 45 | 보상·합의금 자격 매칭(항공 지연, 집단소송) | OD | R | ClassAction.org Mobile(2차 출처), AirHelp(수동 검색 안내) | 약 | [Lawfold](https://lawfold.com/class-action-lawsuit-app/), [AirHelp](https://www.airhelp.com/en/blog/how-to-find-700-in-your-inbox/) | ✕ |

</details>

<details>
<summary><b>알림 (Notify)</b></summary>

| # | 기능 | 트리거 | 자율성 | 지원 제품 | 근거 | 대표 출처 | 이 확장 |
|---|---|---|---|---|---|---|---|
| 46 | 아침 브리핑(일 1~2회) | SCH | R | GenMail Morning brief, Cora(하루 2회 Brief), Fyxer, Martin digest, Manus 대시보드, OpenClaw, Pickle(06:30), ChatGPT Tasks, Muse 예약 작업(2차 출처, 일부 미검증) | 강 | [Cora](https://cora.computer), [GenMail](https://www.genspark.ai/helpcenter/genmail) | △ 오늘 챙길 것(화면) |
| 47 | 주간 미리보기·리캡 | SCH | R | Martin, Poke(일요일 미리보기), Fyxer "Friday client wrap", Muse "Weekly inbox recap" 프롬프트(제3자) | 중 | [Unite.AI](https://www.unite.ai/poke-review/), [Fyxer Flows](https://www.fyxer.com/flows) | ✕ |
| 48 | 중요 메일 즉시 푸시(메신저·SMS) | EVT/PRO | R | Poke, Martin(라벨 → SMS), OpenClaw VIP 알림, Yahoo 카테고리별 알림 | 강 | [TechCrunch](https://techcrunch.com/2026/04/08/poke-makes-ai-agents-as-easy-as-sending-a-text/), [Hostinger](https://www.hostinger.com/uk/tutorials/openclaw-email-workflow-automations/) | ✕ |
| 49 | 마감·신청 기한 알림과 재리마인드 | PRO | R | Pickle(후기), Gmail AI Inbox, Poke | 중 | [인사이트로그](https://maily.so/insightlog/posts/3jrkl2jnz51) | △ 화면 표시, 푸시 없음 |
| 50 | 결제 예정 메일 → 해지 권유 | PRO | R | Pickle(후기) | 약 | [인사이트로그](https://maily.so/insightlog/posts/3jrkl2jnz51) | △ 해지·관리 링크 |
| 51 | 무응답 팔로업 넛지 | SCH/PRO | R→D | Superhuman Auto Reminders, Jace(3일), Outlook(24시간, Frontier), Inbox Zero, Fyxer, SaneBox, Upstream, Pickle | 강 | [Superhuman](https://blog.superhuman.com/introducing-email-assistant/), [Microsoft](https://techcommunity.microsoft.com/blog/Outlook/copilot-in-outlook-new-agentic-experiences-for-email-and-calendar/4514601) | △ 확인 메일 초안(알림은 화면에만) |
| 52 | 시의성 상단 카드("Happening soon", 체험 만료) | EVT | R | Gmail, Yahoo | 강 | [Google](https://blog.google/products-and-platforms/products/gmail/new-gmail-summary-cards/) | ○ 오늘 챙길 것 |
| 53 | 자동 보관분 일일 recap(오분류 안전망) | SCH | R | Superhuman, Cora "Next Brief", SaneBox digest | 강 | [Superhuman](https://blog.superhuman.com/introducing-email-assistant/) | ✕ |
| 54 | 항공편 변경·체크인 시점 감시 | PRO | R | Instinct(사용자 보고), Gmail Travel card | 약 | [eesel](https://www.eesel.ai/ja/blog/instinct-ai-meiru-kanri) | ✕ |
| 55 | 메모리·위치 결합 선제 메시지 | PRO | R | Pickle(근무표 기반 메시지), Instinct(위치 트리거) | 약 | [인사이트로그](https://maily.so/insightlog/posts/3jrkl2jnz51), [digitalmarketer](https://www.digitalmarketer.co.kr/insights/instinct-ai-personal-agent) | ✕ |
| 99 | 연 메일 상단에 다음 행동 제안(일정 추가, 수신거부, 스팸·메일함으로 옮기기) | EVT/PRO | R→A | Yahoo Quick actions(일정 추가·RSVP·체크인). 스팸·메일함 이동 제안은 제안 | 중 | [Yahoo](https://www.yahooinc.com/press/yahoo-mail-launches-a-new-app-experience-with-mobile-first-ai-features) | ○ 메일 위 도움 줄 |

</details>

<details>
<summary><b>초안 (Draft)</b></summary>

| # | 기능 | 트리거 | 자율성 | 지원 제품 | 근거 | 대표 출처 | 이 확장 |
|---|---|---|---|---|---|---|---|
| 56 | 프롬프트 → 작성, 톤 변경, 번역, 교정 | OD | D | 전 제품 + Ellie, MailMaestro, Proton Scribe | 강 | [Google](https://blog.google/products-and-platforms/products/gmail/gmail-is-entering-the-gemini-era/) | △ 시키면 관련 메일을 찾아 답장으로 씀(받은 메일 없이 새로 쓰기, 톤 변경·번역·교정은 없음) |
| 57 | 문체 학습 답장 초안 | OD | D | Gmail Suggested Replies, Apple(iOS 27), Lindy, Perplexity, GenMail, Cora, Shortwave, Superhuman, Spark, 네이버웍스 AI 추천 답장 | 강 | [Google](https://blog.google/products-and-platforms/products/gmail/gmail-is-entering-the-gemini-era/), [Every](https://every.to/on-every/introducing-cora-manage-your-inbox-with-ai) | △ 답장 후보 3종, 원문과 같은 말로(문체 학습 없음) |
| 58 | 열기 전 사전 초안(기존 Drafts 폴더에 저장) | EVT | D | Fyxer, Superhuman Auto Drafts, Cora, Jace, Inbox Zero, Martin Proactive Drafts, OpenClaw, HeyHelp | 강 | [TechCrunch](https://techcrunch.com/2026/07/14/superhumans-new-auto-draft-feature-almost-makes-me-like-ai-replies/), [Fyxer](https://www.fyxer.com/pricing) | ✕ |
| 59 | 대안 변형 제시 + 가용 시간·웹·지식베이스 접지 | EVT | D | Superhuman, Jace(MCP), Missive(MCP), Inbox Zero(KB) | 강 | [Superhuman](https://blog.superhuman.com/introducing-email-assistant/) | △ 후보 3종을 단추로 바꿔 끼우기(일정·지식 접지 없음) |
| 60 | 팔로업 초안을 넛지에 동봉 | SCH | D | Superhuman, Jace, Outlook(Frontier) | 강 | [Jace](https://jace.ai/blog/jace-ai-the-email-assistant-that-actually-gets-your-inbox-right) | ○ 확인 메일 초안 |
| 61 | 회의 후 팔로업 메일 초안 | EVT | D | Fyxer, Lindy | 강 | [Fyxer](https://www.fyxer.com/pricing), [Lindy](https://www.lindy.ai/blog/lindy-assistant-launch) | ✕ |
| 62 | 스레드 일괄 답장 초안, 프로젝트 업데이트 복합 초안 | OD | D | Outlook(Frontier), Muse "Reply pile" 프롬프트(제3자) | 중 | [Microsoft](https://techcommunity.microsoft.com/blog/Outlook/copilot-in-outlook-new-agentic-experiences-for-email-and-calendar/4514601) | ✕ |
| 63 | 판매자 대상 요청문 초안(크레딧 적용 등) | PRO | D | Yahoo Shopping Saver(검색요약) | 중 | [TechCrunch](https://techcrunch.com/2023/08/28/yahoo-mail-introduces-new-ai-powered-capabilities-including-a-shopping-saver-tool) | ✕ |
| 64 | 메일 → 덱·문서·대시보드·스프레드시트 | OD/SCH | D | Manus, Pickle(PDF/Word/Excel/PPT/HWP 생성, 2차 출처) | 강 | [Manus](https://manus.im/blog/deep-dive-gmail-gcal-connector) | ✕ |
| 65 | RSVP·초대 응답 초안 | OD | D | Muse "Draft RSVP" 프롬프트(제3자), Yahoo RSVP Quick action | 약 | [techpresso](https://academy.techpresso.co/prompts/muse-ai-prompts-inbox) | ✕ |
| 66 | 청구 오류 이의·배송 지연 보상·예약 변경 요청 초안 | OD | D | — | 제안 | — | ○ 환불·문의 메일 초안 |
| 98 | 한 번 누르는 답장 후보 단추 | EVT | D | Gmail Smart Reply(후보 3개), 네이버웍스 AI 추천 답장 | 강 | [Google](https://blog.google/products/gmail/save-time-with-smart-reply-in-gmail/) | ○ 답장 칸의 후보 단추 3개 |

</details>

<details>
<summary><b>실행 (Act)</b></summary>

| # | 기능 | 트리거 | 자율성 | 지원 제품 | 근거 | 대표 출처 | 이 확장 |
|---|---|---|---|---|---|---|---|
| 67 | 승인 후 발송·답장·전달 | OD/EVT | A | ChatGPT, Claude, dots, Muse(기본 ask), Pickle, GenMail, Perplexity, Shortwave Tasklet, Missive, QQ Agently Mail(검색요약) | 강 | [Engadget](https://engadget.com/2247891/claude-help-manage-emails-risks-involved), [Meta](https://about.fb.com/news/2026/09/introducing-muse-personal-ai-agent/) | △ 다음 메일 [답장] 칸에 원본 인용을 둔 채 채움, 보내기는 사용자 |
| 68 | 무승인 자율 발송 | EVT/SCH | F | ChatGPT "Allow all", Claude Auto mode, dots, GenMail auto-run, Jace opt-in auto-send, OpenClaw, Instinct(무승인 발송 사례) | 중 | [eesel](https://www.eesel.ai/blog/chatgpt-for-gmail), [Jace](https://jace.ai/blog/jace-ai-the-email-assistant-that-actually-gets-your-inbox-right) | ✕ |
| 69 | FAQ·지원함 자동 답장(복잡 건 이관) | EVT | F | OpenClaw+AgentMail, Front Autopilot(2차 출처) | 중 | [AgentMail](https://www.agentmail.to/blog/openclaw-email-automation-use-cases) | ✕ |
| 70 | 예약 발송, 실행 취소(Undo send) | OD | A | GenMail | 강 | [GenMail](https://www.genspark.ai/helpcenter/genmail) | ✕ |
| 71 | 라벨·보관·읽음·휴지통 일괄 정리 | OD/EVT | A→F | Gemini in Gmail(1만 스레드 한도, 검색요약), ChatGPT, Claude, Muse, Pickle, Spark, Apple Siri, GenMail Skills, Superhuman Auto Archive, Zoho Cleanup Agent | 강 | [Google Help](https://support.google.com/mail/answer/14355636), [Superhuman](https://blog.superhuman.com/introducing-email-assistant/) | △ 광고 묶음 휴지통, 광고만 오는 곳의 메일을 프로모션함·스팸메일함으로 한꺼번에 옮기기, 연 메일 옮기기 제안(되돌리기) |
| 72 | 뉴스레터 원클릭·일괄 수신거부 | OD | A | Gmail Manage subscriptions(사업자가 대리 전송), Yahoo, ChatGPT, Muse, Instinct, Inbox Zero, Canary, Extra, 에이전틱 브라우저 | 강 | [Google Help](https://support.google.com/mail/answer/15621070), [RFC 8058](https://www.rfc-editor.org/rfc/rfc8058.html) | △ 수신거부 페이지 열기(누르는 것은 사용자), 연 광고 메일 상단에서도 |
| 73 | 자연어 → 받은편지함 규칙·필터 생성 | OD | A | Outlook(Frontier), Claude(필터), Shortwave, Fyxer Flows | 강 | [Microsoft](https://techcommunity.microsoft.com/blog/Outlook/copilot-in-outlook-new-agentic-experiences-for-email-and-calendar/4514601) | ✕ |
| 74 | 캘린더 이벤트·할 일 등록, 잠정 홀드 | EVT/OD | D~A(일부 자동) | Gmail(Tasks 리마인더, schema.org 자동 등록), Yahoo, Apple, Martin "Forward to Martin", Manus, GenMail AI booking, Pickle, Jace | 강 | [Google](https://blog.google/products-and-platforms/products/gmail/new-gmail-summary-cards/), [Manus](https://manus.im/docs/features/mail-manus) | △ 캘린더 파일(.ics)로 내보내기 |
| 75 | cc·스레드 참여로 일정 조율 | EVT | A~F | Martin "Cc to Schedule", Lindy, Perplexity, Howie, Calendly Callie(2차 출처), Gmail Help me schedule(검색요약) | 강 | [eesel](https://www.eesel.ai/de/blog/martin-ai-email-verwaltung-einrichtung-regeln), [GeekWire](https://www.geekwire.com/2025/ai-scheduling-assistant-howie-raises-6m-launches-publicly-with-1000-paying-customers/) | ✕ |
| 76 | 초대 응답·충돌 재조정 자율 수행 | PRO | F(선호 기반) | Outlook Copilot(Frontier) | 강 | [Microsoft](https://techcommunity.microsoft.com/blog/Outlook/copilot-in-outlook-new-agentic-experiences-for-email-and-calendar/4514601) | ✕ |
| 77 | 에이전트 간 일정 조율 | OD | A | Instinct, Pickle, Blockit(2차 출처) | 중 | [digitalmarketer](https://www.digitalmarketer.co.kr/insights/instinct-ai-personal-agent), [Carly](https://www.usecarly.com/blog/pickle-ai/) | ✕ |
| 78 | 유료 구독·정기결제 해지 실행 | PRO/OD | A | Rocket Money(사람 컨시어지), Rowan(문자 한 단어 승인), Pine(음성 AI), Muse(후기), Pickle, Instinct | 중 | [Rocket Money](https://help.rocketmoney.com/en/articles/4649463-cancellations-faqs), [PYMNTS](https://www.pymnts.com/subscriptions/2026/consumer-ai-agents-put-the-subscription-economy-on-notice/) | ✕ |
| 79 | 제3자에게 해지·환불·문의 메일 대리 발송 | OD | A | Instinct(전용 주소로 기업·식당 문의), Pine, Pickle(반품 요청) | 중 | [TechCrunch](https://techcrunch.com/2026/09/09/viral-ai-assistant-instinct-now-has-its-own-email-address/) | △ 초안까지 |
| 80 | 답장 스레드 추적·재반박(환불 협상) | EVT | A | Pine(자사 주장, 단일 사례) | 약 | [Pine](https://www.19pine.ai/blog/ai-gets-subscription-refunds-no-refund-policy) | ✕ |
| 81 | 반품 처리(주문 확인 전달 → 라벨 회신) | EVT | A | Instinct | 중 | [TechCrunch](https://techcrunch.com/2026/09/09/viral-ai-assistant-instinct-now-has-its-own-email-address/) | ✕ |
| 82 | 요금 인하 협상 | OD | A | Instinct(Comcast 사례), Muse(공식 예시), Pine, Rocket Money. 전화·채팅 위주이며 메일 스레드 협상 자동화 사례는 미확인 | 중 | [Vellum](https://www.vellum.ai/md/blog/official-instinct-breakdown), [Meta](https://about.fb.com/news/2026/09/introducing-muse-personal-ai-agent/) | ✕ |
| 83 | 전화 대행(예약·문의·고객센터) | OD | A | Pickle, Instinct Concierge, Muse(유료), Genspark Call for Me(검색요약), Poke Human(사람), Google Duplex·Gemini | 중 | [tilnote](https://tilnote.io/pages/6aef8c9b5f81b6d13c613dbe), [TechCrunch](https://techcrunch.com/2025/07/16/google-rolls-out-ai-powered-business-calling-feature-brings-gemini-2-5-pro-to-ai-mode) | ✕ |
| 84 | 클라우드 브라우저로 예약·구매·폼 제출 | OD | A(takeover) | Instinct, Pickle, Muse, dots, ChatGPT agent | 강 | [OpenAI](https://openai.com/index/introducing-operator/), [Meta](https://about.fb.com/news/2026/09/introducing-muse-personal-ai-agent/) | ✕ |
| 85 | 웹메일 UI 직접 조작(대량 삭제·unsubscribe 클릭) | OD | A | Claude in Chrome, ChatGPT Atlas, Comet, Chrome+Gemini | 중(검색요약) | [Claude](https://claude.com/resources/use-cases/clean-up-promotional-emails) | ✕ |
| 86 | 결제 실행 | OD | A | Instinct(Stripe), Muse(Stripe Link 일회용 카드), Pickle(Vault), Poke(Apple Pay) | 강 | [Meta](https://about.fb.com/news/2026/09/introducing-muse-personal-ai-agent/), [Layer3Labs](https://www.layer3labs.io/guides/poke-ai-explained) | ✕ |
| 87 | 에이전트 주소 cc·forward 인터페이스 | EVT | — | Martin, Perplexity, Mail Manus(Approved Senders), TripIt, 학교 메일 앱군 | 강 | [Manus](https://manus.im/docs/features/mail-manus), [Engadget](https://www.engadget.com/perplexity-launches-an-ai-email-assistant-for-max-subscribers-195212382.html) | ✕ |
| 88 | 에이전트 전용 메일함(자기 명의 가입·교신) | EVT | F/A | Instinct, AgentMail+OpenClaw, Muse @muse.ai(검색요약), dots(테스트 중, 검색요약), QQ Agently Mail(검색요약) | 중 | [TechCrunch](https://techcrunch.com/2026/09/09/viral-ai-assistant-instinct-now-has-its-own-email-address/), [AgentMail](https://techcrunch.com/2026/03/10/agentmail-raises-6m-to-build-an-email-service-for-ai-agents/) | ✕ |
| 89 | 놓친 인보이스 발견 후 발송 | PRO | A | dots | 중 | [PYMNTS](https://www.pymnts.com/subscriptions/2026/consumer-ai-agents-put-the-subscription-economy-on-notice/) | ✕ |
| 90 | 메일 트리거 크로스앱 워크플로(템플릿 포함) | EVT/SCH | F/A | Tasklet(3,000+ 앱), Fyxer Flows, Jace Flows, Poke recipes, Missive AI Rules, Inbox Zero(webhook) | 강 | [Shortwave](https://www.shortwave.com/blog/shortwave-tasklet-integration/), [Fyxer Flows](https://www.fyxer.com/flows) | ✕ |
| 91 | 메신저 프런트엔드로 인박스 제어 | OD/PRO | — | Poke(iMessage·SMS·Telegram), Lindy, Martin, Manus(Telegram), dots(Slack·Teams), Inbox Zero(Slack·Telegram), Instinct, Muse(WhatsApp) | 강 | [AppleInsider](https://appleinsider.com/articles/26/06/04/first-ai-agent-for-messages-business-chat-approved-by-apple) | ✕ |
| 92 | to-do 카드·스레드 단위 에이전트 위임 | OD | A | Gmail "Start with Gemini"(APK 분석, 미출시), Extra "Handle it" | 약 | [Android Authority](https://androidauthority.com/gemini-agentic-tasks-gmail-ai-inbox-apk-teardown-3720065) | ✕ |
| 93 | 데이터 삭제 요청 메일 발송 | OD | A | Mine | 강 | [Mine](https://saymine.com/digital-footprint-assistant) | ✕ |
| 94 | 조건부 대리 메일(지각 예상 시 일정 변경 메일) | EVT | F | Poke 사용자 자동화(검색요약) | 약 | [Product Hunt](https://www.producthunt.com/products/poke-by-interaction-co) | ✕ |
| 95 | 제3자에게 문자 발송 | OD | A | Martin(자체 번호) | 중 | [eesel](https://www.eesel.ai/de/blog/martin-ai-test-ki-agent-posteingang-kalender) | ✕ |
| 96 | 외부 에이전트용 MCP 서버 제공 | — | — | Superhuman, Fyxer, Missive, Jace, Shortwave, Upstream | 강 | [Superhuman Help](https://help.superhuman.com/hc/en-us/sections/46130591612173-Superhuman-AI) | ✕ |
| 97 | 가격 인하 차액 환불 청구 | PRO | A | Paribus(2023-01 종료) | 종료 | [FinanceBuzz](https://financebuzz.com/earn-with-paribus) | ✕ |

</details>

## 알려진 한계

- 프로토타입입니다. 다음 메일의 비공개 내부 API와 화면 구조에 의존하므로 다음 메일이 바뀌면 동작하지 않을 수 있습니다.
- 편지함을 바꾸는 호출(광고를 휴지통으로 옮기기, 메일을 스팸메일함·프로모션함·내 메일함으로 옮기기)은 실제 편지함에서 시험하지 않았습니다. 샘플 화면에서만 확인했습니다.
- 메일을 열었을 때 붙는 도움 줄과 답장 후보 단추는 다음 메일 읽기 화면의 구조에 맞춰 끼워 넣습니다. 실제 화면에서 자리는 확인했지만, 다음 메일이 화면을 바꾸면 붙지 않을 수 있습니다.
- 보안메일(암호가 걸린 첨부 명세서)은 내용을 읽지 못합니다.
