# 9편 계획: subagent

"AI에게 일 잘 시키기" 시리즈 9편의 계획이다. 2026-12-13에 구조안을 정리했다. 2026-12-14에 작성자가 구조안대로 초안을 쓰라고 해서, 권하는 쪽으로 컴포넌트, 시나리오(`scenarios/subagents.ts`), 한국어 초안(`blog/2026-12-14-subagents.mdx`, `draft: true`)을 만들었다. 2026-12-17에 영어판(`i18n/en/docusaurus-plugin-content-blog/2026-12-14-subagents.mdx`)과 영어 시나리오(`scenarios/subagents.en.ts`)를 만들고 `draft`를 풀어 공개했다. 영어 시나리오의 가격은 달러로 바꿨다.

초안에서 계획과 달라진 것: subagent 세 개는 step 하나(`SubagentStep.tasks`)로 두어 한 번에 나온다. 읽은 것은 `<details>`로 접어 두어서 펼치는 조작은 재생 단계가 아니다. Figure 1의 횟수 막대("AI가 읽은 웹 페이지")는 넣지 않았다. Figure 4는 `WaitTimeline`을 고치지 않고 줄 다섯 개로 그렸다.

2026-12-17에 작성자 요청으로 Figure 2를 바꿨다. 메인 채팅의 AI가 subagent에게 차례로 일을 맡기고(카드가 하나씩 뜬다), subagent마다 읽는 것이 하나씩 늘다가 서로 다른 시간에 결과를 돌려준다(`SubagentTask.seconds`, `subagentSchedule`). 다음 응답은 마지막 결과가 돌아온 뒤에 나온다. 두 번째 메시지도 Figure 1과 같은 "다솜룸은 연간 결제 가격이 맞아?"로 바꿨고, AI는 웹 페이지를 다시 읽지 않고 돌아온 결과로 답한다. 보고를 쓰는 대목은 뺐다. 아래 "구조"와 "그림과 예제"의 Figure 2 설명은 바뀌기 전 내용이다.

작성자가 정한 흐름은 바꾸지 않는다.

- (A) subagent 없이 긴 일을 시키면 컨텍스트가 쌓여서 AI가 정답을 잘 내지 못한다. 이 장면을 먼저 보여 준다.
- (B) 검색이나 데이터 수집에서는 많은 양의 내용이 들어오는데, 일에 필요한 것은 그 결과다. 이런 일을 예로 골라 subagent가 왜 필요한지 설명한다.
- (C) subagent의 다른 쓸모도 다룬다. 다만 subagent마다 모델을 다르게 고르는 이야기와, 같은 일을 여럿에게 시켜 비교하는 이야기는 넣지 않는다.

## 한눈에

| 항목 | 내용 |
|---|---|
| 흔히 듣는 말 (안) | "조사는 subagent한테 시켜" |
| 이 글이 답할 질문 (안) | subagent라는 게 뭘까? 그리고 AI가 직접 하면 되는 일을 왜 subagent에게 맡길까? |
| 답 (안) | AI가 조사하면서 읽은 것은 모두 컨텍스트에 쌓이고, 컨텍스트가 길어지면 AI가 앞에서 정한 조건을 놓칠 수 있다. subagent는 자기 컨텍스트에서 따로 조사하고 결과만 돌려주기 때문에, 메인 채팅에는 일에 필요한 결과만 남는다. 서로 관계없는 조사는 subagent 여럿이 동시에 해서 시간도 줄어든다. 대신 전체로 읽는 양은 줄지 않고, subagent는 내 채팅을 모르고 시작하기 때문에 조건을 다 적어서 맡겨야 한다 |
| 독자가 겪는 불편 | 자료 조사를 시켰더니 AI가 웹 페이지를 열 개 넘게 읽는다. 조사가 끝나고 표를 만들 때쯤에는 처음에 말한 조건을 놓치고, 다시 확인시키면 같은 페이지를 또 읽는다 |
| 시뮬레이터 | 조작형 2개(직접 조사, subagent에게 맡기기), 정지 그림 2개(조사한 내용이 쌓이는 곳, 걸린 시간), 표 1개(맡길 일과 직접 할 일) |

## subagent라는 말

도입에서 한 번만 정하고 그 뒤로는 이 이름만 쓴다(writing-voice "한 가지를 여러 이름으로 부를 때").

- **subagent.** 영어 그대로 쓴다. 풀이(안): "subagent는 AI가 일의 한 부분을 맡기려고 따로 여는 채팅이라고 생각하면 됩니다. 그 채팅에서 다른 AI가 일하고, 끝나면 결과만 돌려줍니다." "서브에이전트", "하위 에이전트", "멀티 에이전트"는 쓰지 않는다. 앱에 따라 부르는 이름이 다르면 도입에서 한 번만 짚는다.
- **메인 채팅.** 내가 메시지를 보내는 채팅이다. subagent와 맞세울 때만 "메인"을 붙이고, 그 밖에는 앞 글처럼 "채팅"이라고 쓴다.
- **맡긴다.** 메인 채팅의 AI가 subagent에게 일을 넘기는 것이다. "위임", "spawn", "호출"은 쓰지 않는다. 8편에서 스킬에 "호출한다"를 썼기 때문에 겹치지 않게 한다.
- **결과.** subagent가 돌려주는 것이다. writing-voice는 AI가 만든 것을 "결과물"이라고 쓰지만, 여기서는 조사한 내용을 줄여 돌려준 것이라 "결과"가 맞다. 비교표와 보고는 "결과물"이다.
- **컨텍스트.** 6편에서 풀이한 말이다. 이 글에서는 처음 나올 때 한 구절로만 다시 풀고("AI가 읽는 정보들") 6편으로 가는 링크를 둔다.
- **조건.** 요청에 적은 기준(12명, 연간 결제, 녹화)을 부르는 말이다. 7편의 "규칙", 8편의 "순서"와 겹치지 않는다.

## 시리즈 안에서의 자리

- 6편은 컨텍스트가 차면 compact로 줄이라고 했다. compact는 이미 쌓인 것을 요약한다. 이 글은 처음부터 쌓이지 않게 하는 방법이다. 도입에서 한 문장으로만 잇고 6편의 장면에 기대지 않는다.
- 8편은 큰 파일을 AI가 읽지 않고 코드가 읽게 해서 "AI는 결과만 받는다"고 했다. 이 글은 코드로 할 수 없는 일(읽고 판단해야 하는 조사)에서 같은 일을 한다. 3절 끝에서 한 문장으로 잇는다.
- 3편은 채팅 여러 개를 내가 열어 일을 동시에 시켰다. 이 글에서는 AI가 스스로 나눠 맡긴다. 5절에서 한 구절로 잇는다.
- 4편의 도구 카드와 "웹 검색" 도구를 그대로 쓴다. 3편부터처럼 시뮬레이터는 자동 모드다.
- 7편과 8편의 `~/문서/영업팀` 폴더를 이어 쓴다. 다만 이번 일은 웹 조사라서 고객사(A사, B사)와 매출 숫자는 나오지 않는다.

## 구조

### 1. Introduction

도입은 문제, 독자의 생각, 원인, 권하는 습관, 용어 순서로 쓴다.

- 문제(안): "AI에게 자료 조사를 시키면 AI는 웹 페이지를 여러 개 읽어 가며 조사합니다. 그런데 조사가 끝나고 정리한 결과물을 보면, 처음에 말해 둔 조건이 빠져 있을 때가 있습니다."
- 독자의 생각(안): "분명 조사는 열심히 했는데 왜 조건을 놓쳤을까? 생각하면서 다시 확인해 달라고 하면 AI는 읽었던 페이지를 또 읽습니다."
- 원인(안): "이런 일이 일어나는 이유는 AI가 조사하면서 읽은 내용이 모두 컨텍스트에 쌓이기 때문인 경우가 많습니다. 일에 필요한 것은 조사한 결과인데, 결과를 얻으려고 읽은 페이지가 통째로 남습니다."
- 권하는 습관과 용어(안): "따라서, 읽을 것이 많은 조사는 subagent에게 맡기면 좋습니다. subagent는 AI가 일의 한 부분을 맡기려고 따로 여는 채팅이라고 생각하면 됩니다."
- `:::note[Question]` subagent라는 게 뭘까? 그리고 AI가 직접 하면 되는 일을 왜 subagent에게 맡길까?
- `<!--truncate-->` 바로 아래에 JSX 주석과 `<SeriesList boxed />`. 글 목록에는 도입과 Question까지 보인다.

### 2. 메인 채팅에서 직접 조사하면 (Figure 1)

- 시킬 일을 소개한다. 팀이 쓸 화상회의 서비스 세 곳의 요금제를 조사해 비교표를 만든다. 조건은 세 가지다(12명, 연간 결제 가격, 회의 녹화가 되는 요금제). `TaskBrief`로 보여 준다.
- 그림 앞 한 문장(안): "먼저 subagent 없이 한 채팅에서 조사를 시켜봅시다."
- Figure 1 (시뮬레이터): AI가 서비스마다 웹 검색 한 번과 페이지 세 개를 읽는다. 세 곳을 다 읽어도 컨텍스트는 한도의 절반쯤이다. 한도가 모자란 장면이 아니다. 비교표에서 마지막에 조사한 서비스만 월간 결제 가격으로 나온다. 다시 확인해 달라고 하면 AI가 요금 페이지를 또 읽고 고친다.
- 그림 아래에서 짚을 것(두세 문장, 규칙 17).
  1. AI는 조사하려고 페이지 12개를 읽었고 그 내용이 모두 컨텍스트에 쌓였다. 비교표에 쓰인 것은 그중 몇 줄이다.
  2. 조건은 맨 처음 메시지에 있었는데 마지막 서비스에서 지켜지지 않았다. 컨텍스트 한도는 아직 남아 있었다. 컨텍스트는 한도에 닿기 전에도 길어질수록 정확도가 떨어진다고 하고(근거 C1, C2, C3), 이 장면도 길이가 원인이라 볼 수 있다. 단정하지 않는다.
  3. 다음 절로 넘어가는 이유로 끝낸다. "그래서 읽을 것이 많은 조사는 메인 채팅 밖에서 하는 게 좋습니다."
- 6편과는 한 문장으로만 잇는다. 6편은 컨텍스트가 차서 요약되는 이야기였고, 이 글은 한도가 남았어도 일과 관계없는 내용이 계속 같이 읽히는 이야기다. "컨텍스트가 모자라서"를 이유로 쓰지 않는다(쓰지 않을 주장 1번).

### 3. subagent에게 조사를 맡기면 (Figure 2)

- 그림 앞 한 문장(안): "이번에는 같은 조사를 subagent에게 맡겨봅시다."
- Figure 2 (시뮬레이터): 같은 요청 끝에 "서비스마다 subagent에게 조사를 맡겨 줘."를 붙인다. subagent 카드 세 장이 동시에 나와서 일하고, 장마다 맡긴 일, 따로 읽은 양, 돌려준 결과가 보인다. 카드를 누르면 subagent가 읽은 것이 펼쳐진다. 비교표는 조건대로 나오고, 이어서 보고를 쓰게 해도 컨텍스트가 거의 늘지 않는다.
- 그림 아래에서 짚을 것. 무슨 일이 있었는지만 쓰고 다음 절로 넘긴다.
  1. subagent 셋이 서비스 하나씩을 맡아 조사했고, 메인 채팅에는 결과 몇 줄씩만 돌아왔다.
  2. 메인 채팅의 AI는 웹 페이지를 하나도 읽지 않았는데 비교표는 조건대로 나왔다.
  3. 넘기는 질문(안): "읽은 양은 같은데 왜 결과가 달라졌을까요?"

### 4. 왜 달라질까 (Figure 3)

- Figure 3 (정지 그림): 비교표를 쓰기 직전에 조사한 내용이 어디에 쌓여 있는지를 막대로 보여 준다. 왼쪽은 메인 채팅 하나에 49,700 토큰, 오른쪽은 메인 채팅 2,320 토큰과 subagent 세 개에 16,500 토큰씩이다.
- 짚을 것.
  1. 핵심: subagent는 메인 채팅과 별개의 자기 컨텍스트에서 일하고, 메인 채팅에는 결과만 돌아온다(근거 A1, A2). subagent가 읽은 웹 페이지는 메인 채팅의 컨텍스트에 들어오지 않는다(근거 B1, B2).
  2. 그래서 메인 채팅의 AI는 비교표를 쓸 때 내 요청과 결과 세 개만 다시 읽는다. Claude Code 문서도 긴 내용을 메인 채팅 밖에 두지 않으면 그 내용이 채팅이 끝날 때까지 같이 읽힌다고 한다(근거 B3).
  3. 답이 달라진 것은 subagent가 더 똑똑해서가 아니다. 같은 AI가 같은 페이지를 읽었고, 달라진 것은 메인 채팅이 다시 읽는 양이다(근거 G5, 쓰지 않을 주장 2번).
  4. subagent도 자기 컨텍스트는 짧다. 서비스 하나만 조사하기 때문이다.
  5. 8편과 잇는다(안): "8편에서 코드가 큰 파일을 읽고 결과만 돌려준 것과 같은 원리입니다. 읽고 판단해야 해서 코드로 할 수 없는 일은 subagent가 그 일을 합니다."
  6. 전체로 읽은 양은 줄지 않았다는 것을 여기서 먼저 말한다. 줄어든 것은 메인 채팅이 다시 읽는 양이다(6절에서 다시 다룬다).

### 5. subagent가 해 주는 다른 일 (Figure 4)

절마다 굵은 문장 하나와 본문 두세 문장이다. Figure는 첫 번째에만 둔다.

**5-1. 서로 관계없는 일은 동시에 합니다 (Figure 4)**

- Figure 4 (정지 그림): Figure 1과 Figure 2를 시간으로 펼친 것이다. 직접 조사하면 서비스 세 곳을 차례로 조사하고, 맡기면 subagent 셋이 같은 시간에 조사한다.
- 짚을 것.
  1. 세 조사는 서로의 결과가 필요 없어서 동시에 할 수 있었다(근거 D1, D2).
  2. 3편에서는 내가 채팅을 여러 개 열어 일을 나눴는데, 여기서는 AI가 스스로 나눠 맡겼다.
  3. 앞의 결과가 있어야 다음을 할 수 있는 일은 동시에 할 수 없다. "~ㄹ 수 있습니다"로 쓴다.

**5-2. 결과물을 처음 보는 눈으로 검토합니다**

- 보고를 다 쓴 뒤 "보내기 전에 subagent에게 검토를 맡겨 줘"라고 하는 예를 글로만 든다.
- 짚을 것.
  1. subagent는 메인 채팅에서 무슨 이야기가 오갔는지 모르고 결과물과 조건만 받는다. 그래서 결과물을 쓴 AI가 당연하게 넘어간 곳을 다시 본다(근거 E1, E2). 원문은 "결과물이 만들어진 과정을 보지 않았다"까지만 말한다. "편향이 없다", "더 잘 찾는다"로 쓰지 않는다.
  2. 검토를 맡길 때는 내 결론을 같이 넘기지 않고 결과물과 조건만 넘긴다.

**5-3. 맡긴 일만 하도록 할 수 있는 일을 줄입니다**

- 한 문단으로만 쓴다. subagent마다 쓸 수 있는 도구를 정할 수 있어서, 조사를 맡은 subagent는 읽기만 하고 파일을 고치지 못하게 둘 수 있다(근거 F1, F2). 모든 앱이 되는 것은 아니라서 "앱에 따라"를 붙인다(근거 F3). 앱이 미리 만들어 둔 subagent 가운데 이런 것이 있다는 것까지만 쓴다. 설정 파일을 만드는 방법은 쓰지 않는다.

### 6. 언제 맡기고 언제 직접 할까

Figure 없이 짧게 쓴다. 굵은 문장 하나와 이유 한두 문장씩이다.

1. **읽을 것은 많고 필요한 것은 결과뿐인 일을 맡깁니다.** 웹 조사, 폴더의 문서 여러 개에서 자료 찾기, 긴 기록 살펴보기다(근거 B1, B3).
2. **조건은 내 요청에 다 적습니다.** subagent는 내 채팅을 모르고 시작하고, 메인 채팅의 AI가 적어 준 말만 받는다(근거 G1, G2). Figure 2의 카드에서 "맡긴 일"에 조건 세 가지가 들어 있는 것을 가리킨다. 앞에서 대화로 정한 것이 있으면 맡길 때 같이 적어 달라고 한다.
3. **결과에 무엇을 담을지 정합니다.** subagent는 읽은 것을 줄여서 돌려주기 때문에 줄이면서 빠지는 것이 있을 수 있다(근거 G6). 직접 그렇게 쓴 공식 문서는 없어서 "~ㄹ 수 있습니다"로만 쓴다. 가격과 출처 링크처럼 꼭 받아야 하는 것을 적는다. 이상한 숫자는 링크로 내가 확인한다.
4. **간단한 일은 직접 하게 둡니다.** subagent는 처음부터 다시 읽고 시작하기 때문에 전체로 쓰는 토큰은 더 많다(근거 G3, G4). 페이지 한두 개를 읽으면 끝나는 일은 맡기지 않는 편이 빠르고 싸다.

표를 하나 둔다.

| subagent에게 맡깁니다 | 메인 채팅에서 직접 합니다 |
|---|---|
| 읽을 것이 많고 결과만 필요한 조사 | 파일 한두 개를 읽으면 끝나는 일 |
| 서로 관계없이 나눌 수 있는 일 | 앞의 결과를 보고 다음을 정해야 하는 일 |
| 다 만든 결과물의 검토 | 나와 이야기하면서 방향을 잡는 일 |

닫는 문단: 내가 맡기라고 하지 않아도 AI가 스스로 subagent에게 맡길 때가 있다(근거 A3). 8편에서 AI가 스킬을 스스로 고른 것과 같다. 맡기는 방법과 화면에 보이는 모양은 앱마다 다르다는 것은 한 구절로만 쓴다(규칙 19).

### 7. 정리

- 불릿 3개와 닫는 한 문장, `:::tip[Answer]`.
- AI가 조사하면서 읽은 것은 모두 컨텍스트에 쌓이고, 컨텍스트가 길어지면 AI가 앞에서 정한 조건을 놓칠 수 있다.
- subagent는 자기 컨텍스트에서 조사하고 결과만 돌려주기 때문에, 메인 채팅에는 일에 필요한 것만 남는다.
- 서로 관계없는 일은 subagent 여럿이 동시에 하지만, 전체로 읽는 양은 줄지 않고 조건을 다 적어서 맡겨야 한다.
- 닫는 문장(안): "AI에게 읽을 것이 많은 조사를 시킬 때는, 조사는 subagent에게 맡기고 결과만 받아 달라고 해 보세요."

### 8. 시리즈 글, Reference

`<SeriesList />`와 `<References refs={refs} />`.

## 그림과 예제

### 시나리오의 재료

데스크톱 앱에서 `~/문서/영업팀` 폴더를 열어 둔 상태다. 자동 모드라 승인은 묻지 않는다.

| 재료 | 내용 |
|---|---|
| 나 | 영업팀에서 팀이 쓸 화상회의 서비스를 고르는 일을 맡은 사람 |
| 시킬 일 | 서비스 세 곳의 요금제를 조사해 비교표를 만들고, 추천안을 보고로 쓴다 |
| 조건 | 12명이 쓴다, 연간 결제 가격으로 본다, 회의 녹화가 되는 요금제만 본다. 첫 메시지에 한 번만 적는다 |
| 서비스 | 가온미트, 나루콜, 다솜룸. 지어낸 이름이다. 실제 서비스와 가격을 쓰면 글이 금방 낡고, 틀린 가격을 보여 주는 장면에 실제 회사를 넣게 된다 |
| 서비스마다 읽는 것 | 웹 검색 1,500 토큰, 요금 페이지 6,000, 녹화 도움말 5,000, 사용 후기 4,000. 합쳐서 16,500 토큰 |
| 가격 (1인 월, 연간 결제) | 가온미트 8,000원(12명 1년 115만 2천 원), 나루콜 6,500원(93만 6천 원, 녹화 월 10시간), 다솜룸 7,500원(108만 원). 다솜룸의 월간 결제 가격은 9,000원(129만 6천 원) |
| 컨텍스트 | `contextLimit: 100000`, `gaugeLabel: 'context'`, `replyMeta: 'reread'`. 자동 compact 선은 그리지 않는다. Figure 1이 끝나도 57%라서 한도가 모자란 장면으로 읽히지 않는다 |

- Figure 1에서 틀어지는 것은 "마지막에 조사한 서비스만 월간 결제 가격"이다. 요금 페이지에는 두 가격이 같이 있어서, 조건을 놓치면 나올 수 있는 답이다. 틀린 가격으로는 다솜룸이 가장 비싸 보이고 맞는 가격으로는 중간이라서, 결과물이 달라진다는 것이 표에서 바로 보인다.
- 토큰과 가격은 설명하려고 정한 값이다. 한도는 6편(30,000)보다 크게 잡았다. 6편은 한도에 닿는 장면이었고 이 글은 닿지 않는 장면이다.

`TaskBrief` (`subagentsBrief`): `chats: [{ label: '채팅 1', task: ['화상회의 서비스 세 곳의 요금제 조사하기', '조건에 맞춰 비교표 만들기'] }]`

와이어프레임은 2026-12-13 채팅에 HTML로 그렸다. 아래 표와 ASCII 그림이 같은 내용이다.

### Figure 1: 메인 채팅에서 직접 조사하기 (`subagentsDirect`)

| 순서 | 누르는 것 | 보이는 것 | 컨텍스트 |
|---|---|---|---|
| 1 | 보내기 ("우리 팀이 쓸 화상회의 서비스를 고르려고 해. 가온미트, 나루콜, 다솜룸 요금제를 조사해서 비교표를 만들어 줘." + 조건 세 가지) | 도구 카드 12장이 차례로 나온다(서비스마다 웹 검색, 요금 페이지, 녹화 도움말, 사용 후기). 비교표가 나온다. 다솜룸 행이 9,000원, 129만 6천 원(`drift` 표시, 빨간 표시 "다솜룸만 월간 결제 가격") | 50,500 |
| 2 | 보내기 ("다솜룸은 연간 결제 가격이 맞아?") | 도구 카드 "다솜룸 요금 페이지 다시 읽기". "연간 결제는 7,500원이고 12명 1년에 108만 원입니다. 표를 고쳤습니다." | 56,960 |

마지막에 보이는 것: 컨텍스트 56,960 / 100,000 토큰, AI가 읽은 웹 페이지 13개.

조건은 메시지 말풍선에서 요청과 구분해 보여 준다. 7편의 `UserStep.rules`를 그대로 쓴다.

```
 컨텍스트 ██████████████████████░░░░░░░░░░░░░░░░  56,960 / 100,000 토큰
 ──────────────────────────────────────────────────────────────────
              우리 팀이 쓸 화상회의 서비스를 고르려고 해. … 비교표를 만들어 줘.  [나]
              ┃ 12명이 쓰고, 연간 결제 가격으로, 회의 녹화가 되는 요금제만 봐 줘.
 [ 웹 검색 · '가온미트 요금제' ]
 [ 웹 · 가온미트 요금 페이지 읽기 ]
 [ 웹 · 가온미트 녹화 도움말 읽기 ]
 [ 웹 · 가온미트 사용 후기 읽기 ]
 [ … 나루콜 4장 ]
 [ … 다솜룸 4장 ]
 세 서비스를 비교했습니다.                                              [AI]
 ┌──────────┬────────────┬───────────────┬──────────┐
 │ 가온미트 │ 8,000원    │ 115만 2천 원  │ 무제한   │
 │ 나루콜   │ 6,500원    │ 93만 6천 원   │ 월 10시간│
 │ 다솜룸   │ ▓9,000원▓  │ ▓129만 6천 원▓│ 무제한   │
 └──────────┴────────────┴───────────────┴──────────┘
 [✕ 다솜룸만 월간 결제 가격]   49,700 토큰을 다시 읽음
                                        다솜룸은 연간 결제 가격이 맞아?  [나]
 [ 웹 · 다솜룸 요금 페이지 다시 읽기 ]
 연간 결제는 7,500원이고 12명 1년에 108만 원입니다. 표를 고쳤습니다.    [AI]
```

### Figure 2: subagent에게 조사를 맡기기 (`subagentsDelegated`)

| 순서 | 누르는 것 | 보이는 것 | 메인 채팅의 컨텍스트 | subagent가 따로 읽은 양 |
|---|---|---|---|---|
| 1 | 보내기 (Figure 1과 같은 요청과 조건 + "서비스마다 subagent에게 조사를 맡겨 줘.") | subagent 카드 세 장이 같이 나와서 동시에 일한다. 장마다 "맡긴 일"(서비스 이름과 조건 세 가지), "따로 읽은 것 4개 · 16,500 토큰", "돌려준 결과 4줄 · 600 토큰". 셋이 끝나면 비교표가 나온다(초록 표시 "연간 결제 가격", "녹화가 되는 요금제") | 3,120 | 49,500 |
| 2 | subagent 카드 하나 (다솜룸) | 카드가 펼쳐져 subagent가 읽은 것 네 가지가 보인다. Figure 1의 도구 카드와 같은 것들이다 | 3,120 | 49,500 |
| 3 | 보내기 ("추천안을 팀장님께 보낼 보고로 써 줘.") | 도구 카드 "'화상회의 서비스 비교.md' 만들기". 보고가 나온다 | 3,780 | 49,500 |

마지막에 보이는 것: 메인 채팅의 컨텍스트 3,780 / 100,000 토큰, subagent가 따로 읽은 양 49,500 토큰.

메인 채팅에 쌓이는 양은 subagent 하나에 700 토큰으로 잡는다(맡기면서 적은 말 100, 돌아온 결과 600).

```
 메인 채팅의 컨텍스트 █░░░░░░░░░░░░░░░░░░░  3,780 / 100,000 토큰     subagent가 따로 읽은 양 49,500 토큰
 ──────────────────────────────────────────────────────────────────────────────────
              … 비교표를 만들어 줘. 서비스마다 subagent에게 조사를 맡겨 줘.        [나]
              ┃ 12명이 쓰고, 연간 결제 가격으로, 회의 녹화가 되는 요금제만 봐 줘.
 ┌ subagent · 가온미트 조사 [끝남]┐ ┌ subagent · 나루콜 조사 [끝남] ┐ ┌ subagent · 다솜룸 조사 [끝남] ┐
 │ 맡긴 일: 요금제 조사.          │ │ 맡긴 일: 요금제 조사.         │ │ 맡긴 일: 요금제 조사.         │
 │  12명, 연간 결제, 녹화         │ │  12명, 연간 결제, 녹화        │ │  12명, 연간 결제, 녹화        │
 │ ┄ 따로 읽은 것 4개 · 16,500 ┄  │ │ ┄ 따로 읽은 것 4개 · 16,500 ┄ │ │ ▾ 따로 읽은 것 4개 · 16,500   │
 │ ▌돌려준 결과 4줄 · 600 토큰    │ │ ▌돌려준 결과 4줄 · 600 토큰   │ │   웹 검색 / 요금 페이지 /     │
 │ ▌8,000원 · 녹화 무제한 · 출처  │ │ ▌6,500원 · 녹화 월 10시간     │ │   녹화 도움말 / 사용 후기     │
 └────────────────────────────────┘ └───────────────────────────────┘ │ ▌돌려준 결과 4줄 · 600 토큰   │
                                                                      │ ▌7,500원 · 녹화 무제한        │
                                                                      └───────────────────────────────┘
 세 서비스를 비교했습니다. (표)                                                    [AI]
 [✓ 연간 결제 가격] [✓ 녹화가 되는 요금제]   2,320 토큰을 다시 읽음
                                    추천안을 팀장님께 보낼 보고로 써 줘.            [나]
 [ 파일 · '화상회의 서비스 비교.md' 만들기 ]
```

좁은 화면에서는 subagent 카드 세 장을 세로로 쌓는다.

### Figure 3: 조사한 내용이 쌓이는 곳 (`subagentsContexts`)

```
   메인 채팅에서 직접 조사할 때  [✕ 조건과 다르게 답함]      subagent에게 맡길 때  [✓ 조건대로 답함]
   ─ ─ ─ ─ 컨텍스트 한도 ─ ─ ─ ─                            ─ ─ ─ ─ ─ ─ 컨텍스트 한도 ─ ─ ─ ─ ─ ─
   ┌───────────────┐
   │ 다솜룸 16,500 │
   ├───────────────┤
   │ 나루콜 16,500 │                                                 ┌──────┐  ┌──────┐  ┌──────┐
   ├───────────────┤                                                 │16,500│  │16,500│  │16,500│
   │ 가온미트      │                                      ┌──────┐   │      │  │      │  │      │
   │ 16,500        │                                      │결과 3│ ← └──────┘  └──────┘  └──────┘
   └─ 요청 ────────┘                                      └─요청─┘    결과 600  결과 600  결과 600
   메인 채팅 · 49,700 토큰                                메인 채팅    subagent  subagent  subagent
                                                          2,320 토큰      1         2         3

   ■ 내 요청   ■ 조사하며 읽은 웹 페이지   ■ subagent가 돌려준 결과
   note: subagent가 읽은 양까지 더하면 전체로 읽은 양은 줄지 않습니다. 달라지는 것은 메인 채팅이 다시 읽는 양입니다.
```

조작이 없는 정지 그림이다. 막대의 높이는 비교표를 쓰기 직전의 컨텍스트이고, 값은 Figure 1과 Figure 2의 시나리오 step에서 계산한다(6편 `contextColumns`와 같은 관례).

### Figure 4: 조사에 걸린 시간 (`subagentsTimeline`)

```
   메인 채팅에서 직접 조사할 때
   메인 채팅   │[ 가온미트 ][ 나루콜  ][ 다솜룸  ][표]

   subagent에게 맡길 때
   메인 채팅   │[맡김]           [표]  끝남 · · · · · · · · · ·
   subagent 1  │      [ 가온미트 ]
   subagent 2  │      [ 나루콜   ]
   subagent 3  │      [ 다솜룸   ]

   ■ 조사   ■ 메인 채팅이 한 일
```

3편의 `WaitTimeline`을 그대로 쓴다. 두 묶음을 같은 눈금으로 그린다. 길이는 설명하려고 정한 값이고, 본문에는 몇 배 빨라졌는지를 숫자로 쓰지 않는다.

## 근거

2026-12-13에 원문을 열어 인용을 확인했다. Claude Code 문서의 Best practices는 직접 내려받아 한 번 더 대조했다.

**먼저 알아 둘 것.** Claude Code 문서는 "컨텍스트를 아끼려고 subagent를 쓴다"를 이제 필요 없는 옛 조언으로 분류한다(G5의 표). 이유는 컨텍스트가 모자라는 일이 드물어졌다는 것이다. 같은 문서가 "긴 출력을 메인 채팅 밖에 둔다"는 지금도 subagent의 쓸모로 꼽는다(B3). 그래서 이 글은 "한도가 모자라서"가 아니라 "일과 관계없는 긴 내용이 계속 같이 읽혀서"를 이유로 세운다. 작성자가 정한 흐름 (A)의 "컨텍스트가 쌓여서 정답을 잘 내지 못한다"는 C1~C3이 받친다.

| 번호 | 출처 | 받치는 주장 | 확인 |
|---|---|---|---|
| A1 | [Create custom subagents](https://code.claude.com/docs/en/sub-agents) (Claude Code 문서) | subagent는 자기 컨텍스트에서 일하고 요약만 돌려준다. "the subagent does that work in its own context and returns only the summary." / "Each subagent runs in its own context window with a custom system prompt, specific tool access, and your permission rules." | 원문 |
| A2 | [Subagents in the SDK](https://code.claude.com/docs/en/agent-sdk/subagents) (Claude Code 문서) | 중간에 읽은 것은 subagent 안에 남는다. "intermediate tool calls and results stay inside the subagent; only its final message returns to the parent." | 원문 |
| A3 | [Get started with Claude Cowork](https://support.claude.com/en/articles/13345190-get-started-with-claude-cowork) (Claude 도움말) | 비개발자용 앱에서도 AI가 스스로 일을 나눠 subagent에게 맡긴다. "Claude breaks complex work into smaller tasks and coordinates parallel workstreams to complete them." / "For complex tasks, Claude may coordinate multiple sub-agents working simultaneously." | 원문 |
| B1 | A1 문서 | 검색 결과나 파일 내용처럼 다시 보지 않을 것이 메인 채팅에 쏟아질 때 쓴다. "Use one when a side task would flood your main conversation with search results, logs, or file contents you won't reference again" | 원문 |
| B2 | [Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents) (Anthropic) | subagent는 많이 읽고 짧게 돌려준다. "Each subagent might explore extensively, using tens of thousands of tokens or more, but returns only a condensed, distilled summary of its work (often 1,000-2,000 tokens)." 시나리오의 16,500 → 600은 이 범위보다 작게 잡은 설명용 값이다. 6편이 이미 인용한 글이다 | 원문 |
| B3 | [Best practices for Claude Code](https://code.claude.com/docs/en/best-practices) (Claude Code 문서) | 긴 출력을 메인 채팅 밖에 둔다. "Keeping long output, like a full test run or a wide search, out of your main conversation, where it would otherwise ride along for the rest of the session" 6편이 이미 인용한 문서다 | 원문 |
| B4 | [Explore the context window](https://code.claude.com/docs/en/context-window) (Claude Code 문서) | "a subagent handles the research in its own separate context window, so the large file reads stay out of yours. Only the summary and a small metadata trailer come back." 이 문서의 예시도 subagent 9,890 토큰에 돌아온 요약 420 토큰이다 | 원문 |
| C1 | B2 문서 | 컨텍스트가 길어지면 정확도가 떨어진다. "as the number of tokens in the context window increases, the model's ability to accurately recall information from that context decreases." / "this characteristic emerges across all models." 6편과 같은 인용이다 | 원문 |
| C2 | [Context Rot: How Increasing Input Tokens Impacts LLM Performance](https://www.trychroma.com/research/context-rot) (Chroma 기술 보고서) | 한도에 닿기 전에도 길이에 따라 떨어진다. "Across all experiments, model performance consistently degrades with increasing input length." 모델 18개를 쟀다. 2025년 7월의 모델이다 | 원문 |
| C3 | [Subagents](https://learn.chatgpt.com/docs/agent-configuration/subagents) (ChatGPT 문서) | 다른 회사 문서도 같은 이유를 든다. "If you flood the main chat with noisy intermediate output … the session can become less reliable over time." / "Return summaries from subagents instead of raw intermediate output." | 원문 |
| C4 | B3 문서 | 한도가 남아도 컨텍스트는 일에 맞게 좁은 편이 낫다. "a focused context gets you better answers and costs less." | 원문 |
| D1 | B3 문서, A2 문서 | 서로 관계없는 일은 동시에 한다. "Running independent pieces of work at the same time, so the whole task finishes sooner" / "independent subtasks finish in the time of the slowest one rather than the sum of all of them." | 원문 |
| D2 | [How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system) (Anthropic) | 조사는 나눠서 동시에 하기 좋은 일이다. "Subagents facilitate compression by operating in parallel with their own context windows, exploring different aspects of the question simultaneously before condensing the most important tokens for the lead research agent." | 원문 |
| E1 | B3 문서 | 검토하는 subagent는 결과물이 만들어진 과정을 보지 않았다. "Getting a reviewer that hasn't seen how the code was written" / "A fresh reviewer does help, because it hasn't seen your reasoning, which is a different thing from delegating." | 원문 |
| E2 | [Agents Window subagents](https://docs.grok.com/build/agents-window/subagents) (`cursor.com/docs/subagents`에서 이동한 문서) | 쓸 때의 하나로 "You want an independent verification of work"를 든다. 본문에서 제품 이름을 어떻게 부를지는 정할 것 11번 | 원문 |
| F1 | A1 문서, A2 문서 | subagent마다 쓸 도구를 줄일 수 있다. "Enforce constraints by limiting which tools a subagent can use" / "A `doc-reviewer` subagent might only have access to Read and Grep tools, ensuring it can analyze but never accidentally modify your documentation files." | 원문 |
| F2 | [Subagents](https://geminicli.com/docs/core/subagents/) (Gemini CLI 문서) | "Subagents can have a restricted or specialized set of tools." | 원문 |
| F3 | C3 문서 | 모든 앱이 읽기 전용으로 막아 주지는 않는다. "Custom agent instructions can ask an agent to avoid edits, but they don't create a separate read-only sandbox." | 원문 |
| G1 | A1 문서 | subagent는 내 채팅을 모르고 시작한다. "Each subagent starts with a fresh, isolated context window. It doesn't see your conversation history, the skills you've already invoked, or the files Claude has already read." | 원문 |
| G2 | A2 문서, D2 문서 | 그래서 맡기는 말에 다 적어야 한다. "include any file paths, error messages, or decisions the subagent needs directly in that prompt." / "Without detailed task descriptions, agents duplicate work, leave gaps, or fail to find necessary information." | 원문 |
| G3 | B3 문서, [Manage costs effectively](https://code.claude.com/docs/en/costs) (Claude Code 문서) | 토큰은 더 쓰고, 더 느릴 때도 있다. "What they cost you is mostly tokens, since every subagent sends its own requests and they count against the same usage as your main conversation. Sometimes it's time as well: a fresh subagent first has to gather context your conversation already had" / "The subagent's own requests still draw on your usage." | 원문 |
| G4 | A1 문서, E2 문서 | 간단한 일은 직접 하는 편이 낫다. "Use the main conversation when: … You're making a quick, targeted change" / "For quick, simple tasks, the main agent is often faster." | 원문 |
| G5 | B3 문서의 "What you can stop doing" 표 | 맡긴다고 답이 좋아지지는 않는다. "You get parallelism or a fresh pair of eyes out of it, but not a smarter answer." / "Use subagents to protect your context window: Running out of context is rarely the problem anymore. Subagents are still great for parallel work, keeping noisy output out of your way, and independent review, but each of those costs extra tokens." | 원문 (직접 대조) |
| G6 | D2 문서, [Don't Build Multi-Agents](https://cognition.com/blog/dont-build-multi-agents) (Cognition) | 넘겨받는 과정에서 빠지거나 잘못 전해질 수 있다. "information loss during multi-stage processing" / "The subtask agent lacks context from the main agent that would otherwise be needed to do anything beyond answering a well-defined question." Cognition 글의 Claude Code 이야기는 2025년 6월 기준이라 지금 상태로 쓰지 않는다 | 원문 |

D2 문서의 숫자(조사 시간 최대 90% 감소, 내부 평가에서 90.2% 향상, 멀티 에이전트는 채팅의 약 15배 토큰)는 Anthropic의 Research 기능과 내부 평가에서 나온 값이다. 본문에 쓸지는 정할 것 12번.

### 쓰지 않을 주장

1. **"subagent를 쓰면 컨텍스트가 모자라지 않는다."** Claude Code 문서가 옛 조언으로 분류했다(G5). 요즘은 한도가 크고 앱이 알아서 compact를 한다. 이 글은 "긴 내용이 계속 같이 읽힌다"(B3)와 "길어질수록 정확도가 떨어진다"(C1~C3)로만 쓴다.
2. **"subagent에게 맡기면 답이 더 좋아진다."** 같은 문서가 아니라고 한다(G5). Figure 2에서 답이 맞게 나온 것은 메인 채팅이 읽는 양이 줄어서라고 쓰고, 그것도 "~라 볼 수 있습니다"로 쓴다.
3. **"긴 컨텍스트에서는 AI가 조건을 놓친다."** 늘 그런 것이 아니다. 측정은 "정확도가 떨어진다"까지이고, Figure 1은 그럴 수 있는 장면 하나다.
4. **"subagent는 편향 없이 검토한다", "같은 채팅에서 검토하면 못 찾는다."** 원문은 과정을 보지 않았다는 것까지만 말하고(E1), 효과를 잰 자료는 찾지 못했다.
5. **"subagent를 쓰면 몇 배 빨라진다."** 90%는 Research 기능에서 잰 값이다(D2). Figure 4는 숫자 없이 그린다.
6. **"subagent를 쓰면 토큰을 아낀다."** 전체로는 더 쓴다(G3). 줄어드는 것은 메인 채팅이 다시 읽는 양이다.
7. **"subagent가 돌려준 결과는 믿을 수 있다."** 줄이면서 빠지거나 잘못 전해질 수 있다(G6). 그래서 6절 3번에 출처 링크를 받으라는 말을 둔다.
8. **"조사하는 subagent는 파일을 고치지 못한다"를 모든 앱의 일처럼 쓰는 것.** 앱마다 다르다(F3).
9. **비개발자용 앱의 화면에서 subagent가 어떻게 보이는지.** 설명한 공식 문서를 찾지 못했다(A3은 동작만 말한다). 시뮬레이터의 카드는 설명하려고 그린 모양이라고 본문에 한 구절로 밝힌다.
10. **subagent마다 모델을 다르게 고르는 것, 같은 일을 여럿에게 시켜 비교하는 것.** 작성자가 빼기로 했다.

## 만들 것

| 무엇 | 어디 | 비고 |
|---|---|---|
| 시나리오 | `scenarios/subagents.ts`, `.en.ts` | `subagentsBrief`, `subagentsDirect`, `subagentsDelegated`, `subagentsContexts`(Figure 3), `subagentsTimeline`(Figure 4). 서비스마다 읽는 네 가지는 상수 하나로 두고 두 시나리오가 같이 쓴다. `index.tsx`에서 내보낸다 |
| subagent 카드 | `types.ts`, `messages/cards/SubagentCard.tsx`, `messages/Message.tsx`, `playback/steps.ts` | 새 step `subagent`. `SubagentStep { name; brief: string; reads: { tool; action; tokens }[]; result: string[]; group?: string }`. `tokens`는 메인 채팅에 쌓이는 양(700)이고, subagent가 따로 읽은 양은 `reads`를 더해 구한다. `Card`, `CardBody`, `CardList`, `CardStatus`와 `Chip`으로 그린다. 읽은 것은 접혀 있다가 누르면 펼쳐진다 |
| 동시에 재생하기 | `playback/usePlayback.ts`, `playback/steps.ts`, `messages/MessageList.tsx` | 같은 `group`의 subagent step은 한 번에 나와서 같이 "일하는 중"이었다가 같이 끝난다. 카드는 가로로 나란히 놓고 좁은 화면에서는 쌓는다. 첫 화면에는 재생이 없으므로 Argos 스크린샷은 그대로다 |
| 카드 펼치기 | `types.ts`, `playback/readerAction.ts` | 독자가 카드를 누르는 조작이다. 기존 `LookStep`으로 표현할 수 있는지 먼저 보고, 안 되면 `look`에 `target`을 더한다. 정할 것 6번 |
| 횟수 막대 | `types.ts`, `header/ChatHeader.tsx` | 컨텍스트 막대 옆에 `Counter` 하나를 더 둘 수 있게 한다. Figure 1은 "AI가 읽은 웹 페이지", Figure 2는 "subagent가 따로 읽은 양". 막대 이름을 "메인 채팅의 컨텍스트"로 바꿀 수 있게 `gaugeLabel`을 넓힌다 |
| 답 안의 표 | `types.ts`, `messages/AssistantMessage.tsx` | 비교표를 응답 안에 그린다. 칸마다 `Segment`의 `mark`(`drift`)를 쓸 수 있어야 한다. `AssistantStep.table?: { head: string[]; rows: Segment[][] }` |
| 쌓이는 곳 그림 | `flow/ContextSplit.tsx`, `types.ts` | Figure 3. 쪽마다 막대의 목록을 받는 정지 그림이다. `FigurePanel`, `Chip`, `Legend`, `Bracket`을 쓴다. 6편의 `ContextChart`는 한 채팅의 시간에 따른 변화라서 모양이 다르다. 막대 조각의 색은 `ContextChart`와 같은 `--chat-*` 변수를 쓴다 |
| 걸린 시간 그림 | `flow/WaitTimeline.tsx` | Figure 4. 지금은 줄의 목록 하나만 받는다. 묶음 두 개를 제목과 함께 그릴 수 있게 넓히거나 그림을 두 번 놓는다. 3편 그림은 미리보기로 확인한다 |
| 번역 | `i18n/en/code.json` | `aiChatSimulator.subagent.*`(맡긴 일, 따로 읽은 것, 돌려준 결과, 일하는 중, 끝남), 횟수 막대의 이름 |
| 시리즈 목차 | `series/series.ts` | `slug: 'subagents'`, 제목, `keywords: ['subagent', 'context window']`, `draft: true` |

## 정할 것

1. **제목.** 권하는 쪽: "자료 조사를 왜 subagent에게 맡길까". 시리즈의 "왜 ~할까" 꼴이고, 글이 다루는 예가 제목에 들어간다. 다른 안: "AI는 왜 일을 subagent에게 나눠 맡길까"(쓸모 전체를 담지만 무엇을 겪는 글인지가 덜 보인다), "일이 길어지면 왜 subagent에게 맡길까".
2. **slug.** 권하는 쪽: `subagents`. 8편의 `skills`와 같은 꼴이다.
3. **예로 쓸 일.** 권하는 쪽: 화상회의 서비스 세 곳의 요금제 조사. 누구나 아는 일이고, 조건을 놓친 것이 숫자로 바로 보이고, 세 조사가 서로 관계없어서 동시에 하는 것까지 한 예로 보여 준다. 다른 안: 다음 주에 만날 고객사 세 곳의 최근 소식 조사(7편, 8편의 고객사를 이어 쓰지만 틀린 것이 한눈에 안 보인다), 지난 분기 고객 문의 메일 300통 분류(웹이 아니라 내 자료를 모으는 예. 8편의 큰 파일과 겹친다).
4. **Figure 1에서 틀어지는 것.** 권하는 쪽: 마지막 서비스만 월간 결제 가격. 맨 처음 조건이 긴 내용 뒤에서 놓쳤다는 것이 보인다. 다른 안: 다른 서비스의 가격이 섞인다(1편의 `mixed`와 같은 종류라 덜 새롭다), 조사 중에 자동 compact가 일어나 세부가 빠진다(6편의 Figure 2와 거의 같은 장면이 된다).
5. **5절에 검토와 도구 제한을 넣을지.** 권하는 쪽: 넣되 Figure 없이 짧게. 글의 중심은 컨텍스트이고, 두 가지는 "이런 쓸모도 있다"로만 둔다. 다른 안: 둘 다 빼고 동시에 하는 것만 남긴다(글이 짧아진다), 검토에도 Figure를 둔다(같은 채팅에서 검토하면 못 찾는다는 장면이 필요한데 근거가 약하다).
6. **Figure 2에서 카드를 펼쳐 보는 조작.** 권하는 쪽: 넣는다. subagent가 Figure 1과 같은 것을 읽었다는 것을 독자가 직접 확인한다. 다른 안: 처음부터 펼쳐 둔다(조작이 하나 줄지만 카드가 길어져 결과가 덜 보인다).
7. **Figure 2에서 보고까지 쓸지.** 권하는 쪽: 쓴다. 조사 뒤에도 컨텍스트가 남아 일을 이어 갈 수 있다는 것이 보인다. 다른 안: 비교표에서 끝낸다.
8. **"subagent에게 맡겨 줘"를 요청에 적을지.** 권하는 쪽: 적는다. 독자가 따라 할 말이 화면에 있어야 한다. AI가 스스로 맡기기도 한다는 것은 6절 끝에서 말한다. 다른 안: 적지 않고 AI가 스스로 맡기는 것으로 그린다(따라 할 것이 없어지고, 늘 그렇게 되는 것처럼 읽힌다).
9. **토큰 숫자를 화면에 보일지.** 권하는 쪽: 보인다. 6편에서 컨텍스트와 토큰을 풀었고, "따로 읽은 양"과 "돌려준 결과"의 차이가 이 글의 핵심이다. 본문에는 숫자를 옮기지 않는다(규칙 17).
10. **이유를 무엇으로 세울지.** 권하는 쪽: "한도는 남았는데도 긴 내용이 계속 같이 읽혀서 조건을 놓칠 수 있다". Claude Code 문서가 "컨텍스트를 아끼려고 subagent를 쓴다"를 옛 조언으로 분류했기 때문이다(쓰지 않을 주장 1번). 작성자가 정한 흐름 (A)와는 맞는다. 다른 안: 6편처럼 한도에 닿는 장면으로 그린다(화면에서는 더 잘 보이지만 지금 문서와 어긋난다).
11. **다른 앱을 본문에서 어떻게 부를지.** Cursor의 subagent 문서가 `docs.grok.com`으로 옮겨졌고 본문이 제품을 Grok Build라고 부른다. 권하는 쪽: 본문에는 제품 이름을 늘어놓지 않고 "여러 AI 앱이 같은 기능을 둡니다"로만 쓰고 출처로 단다.
12. **Anthropic의 숫자를 본문에 쓸지.** 권하는 쪽: "토큰은 더 쓴다"만 쓰고 15배, 90%는 쓰지 않는다. Research 기능에서 잰 값이라 독자가 쓰는 앱과 다르다. 다른 안: "수만 토큰을 읽고 1,000~2,000 토큰으로 돌려준다"(B2)만 4절에 한 문장으로 넣는다.
13. **영어판.** 한국어 글을 확인한 뒤에 쓴다(5편부터와 같다). 영어 시나리오에서는 서비스 이름과 원 단위 가격을 바꾼다.
