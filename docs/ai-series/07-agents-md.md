# 7편 계획: 지침 파일 (AGENTS.md, CLAUDE.md)

"AI에게 일 잘 시키기" 시리즈 7편의 계획이다. 2026-12-12에 구조안을 정리했고, 같은 날 컴포넌트, 시나리오(`scenarios/instructions.ts`), 한국어 초안(`blog/2026-12-12-agents-md.mdx`)을 만들었다. 정할 것 1~6은 권하는 쪽으로 썼고 7번(이 블로그의 AGENTS.md 예)은 넣지 않았다. 같은 날 작성자가 한국어 글을 고친 뒤 영어판(`i18n/en/docusaurus-plugin-content-blog/2026-12-12-agents-md.mdx`)과 영어 시나리오(`scenarios/instructions.en.ts`)를 썼다. 존댓말과 억 단위는 영어로 옮길 수 없어서 영어판의 규칙은 formal tone, amounts in millions, Client A·Client B로 바꿨다. 작성자가 두 글을 확인하고 같은 날 `draft`를 풀어 공개했다.

작성자가 정한 흐름은 바꾸지 않는다.

- (A) 지침 파일 없이 여러 일을 시키면, 되풀이되는 규칙을 일마다 다시 설명해야 한다.
- (B) AGENTS.md를 적어 두면 AI 앱이 일을 시작할 때마다 그 파일을 읽어서, 지침을 따로 주지 않아도 규칙대로 일을 시작한다. (A)와 (B)를 독자가 직접 눌러 보며 비교한다.
- (C) 지침이 있을 때와 없을 때 AI에게 무엇이 넘어가는지를 그림으로 보여 준다.

## 한눈에

| 항목 | 내용 |
|---|---|
| 흔히 듣는 말 (안) | "매번 하는 말은 AGENTS.md에 적어 둬" |
| 이 글이 답할 질문 (안) | 새 채팅을 열 때마다 같은 말을 왜 다시 해야 할까? 그리고 AGENTS.md에 적어 두면 무엇이 달라질까? |
| 답 (안) | AI는 새 채팅에서 앞 채팅의 내용을 읽지 못해서, 규칙을 내가 다시 적지 않으면 모른다. 지침 파일에 적어 두면 앱이 채팅을 시작할 때 그 파일을 읽어 내 메시지와 함께 AI에게 보낸다. 내가 매번 적던 것을 앱이 대신 붙이는 것이라, 요청만 짧게 보내도 같은 규칙으로 일한다 |
| 독자가 겪는 불편 | 새 채팅마다 같은 규칙을 다시 적는다. 하나를 빼먹은 날은 결과가 달라져서 고쳐 달라고 다시 말한다 |
| 시뮬레이터 | 조작형 2개(지침 없이, AGENTS.md에 적어 두고), 조작형 그림 1개(AI에게 넘어가는 것 비교), 표 1개(적을 것과 적지 않을 것) |

## 지침 파일이라는 말

도입에서 한 번만 정하고 그 뒤로는 이 이름만 쓴다(writing-voice "한 가지를 여러 이름으로 부를 때").

- **지침 파일.** 앱에 따라 AGENTS.md, CLAUDE.md, 프로젝트 지침, 맞춤 지침 등으로 부르지만 이 글에서는 "지침 파일"로 지칭한다. 풀이(안): "어려운 이야기가 아니라, 내가 매번 하는 말을 적어 두는 파일이라고 생각하면 됩니다."
- **AGENTS.md.** 시뮬레이터와 그림에서는 이 파일 이름을 예로 쓴다. 여러 앱이 같이 읽는 이름이기 때문이다(근거 A1). CLAUDE.md는 "Claude Code에서는 CLAUDE.md"라고 한 번만 짚는다.
- **규칙.** 지침 파일에 적는 한 줄 한 줄을 부르는 말이다. "지침"은 파일을, "규칙"은 그 안의 내용을 가리키게 나눠 쓴다.
- **새 채팅.** 1편의 말을 그대로 쓴다. "세션"은 쓰지 않는다.

## 시리즈 안에서의 자리

- 1편은 주제가 바뀌면 새 채팅을 열라고 했다. 그 해결책이 이 글의 불편을 만든다. 새 채팅을 열수록 같은 규칙을 다시 적어야 한다. 도입에서 한 문장으로만 잇고(규칙 9), 1편의 장면에 기대지 않는다.
- 5편은 "매번 쓰기 번거로우면 지침 파일에 적어 둔다"를 방법 절에서 한 줄로만 말했다. 이 글이 그 말을 푼다.
- 6편은 지침 파일을 다루지 않기로 하고 이 글로 넘겼다(06-compact.md 정할 것 7번). compact 뒤에도 지침 파일은 다시 읽힌다는 한 문장을 방법 절에 둘지는 정할 것 5번.
- 2편, 4편, 5편의 `AgentLoop`(나, 앱, AI 모델) 그림과 같은 생각을 쓴다. 지침을 읽는 것은 AI 모델이 아니라 앱이고, 앱이 읽은 것을 AI 모델에게 보낸다.
- 3편, 5편, 6편처럼 시뮬레이터를 자동 모드로 둔다. 승인 클릭 없이 규칙을 적는 일만 보게 하려는 것이다.

## 구조

### 1. Introduction

도입은 문제, 독자의 생각, 원인, 권하는 습관, 용어 순서로 쓴다(writing-voice "도입은 문제, 독자의 생각, 원인 순").

- 문제(안): "AI에게 일을 시킬 때마다 새 채팅을 열다 보면, 금액은 억 단위로 써 달라, 고객사 이름은 적지 말아 달라 같은 말을 매번 다시 적게 됩니다. 한 번 빼먹으면 결과가 달라져서 고쳐 달라고 다시 말해야 합니다."
- 독자의 생각(안): "저번에 분명 말했는데 왜 또 말해야 하지? 생각하면서도, 그렇다고 한 채팅에서 모든 일을 이어 가기에는 대화가 너무 길어집니다."
- 원인(안): "왜 이런 일이 일어나는가 하면, AI는 새 채팅에서 앞 채팅의 내용을 읽지 못하기 때문입니다."
- 권하는 습관과 용어(안): "따라서, 매번 하는 말은 지침 파일에 적어 두면 좋습니다. AGENTS.md나 CLAUDE.md라는 이름을 들어 봤다면 그게 지침 파일입니다."
- `:::note[Question]` 새 채팅을 열 때마다 같은 말을 왜 다시 해야 할까? 그리고 AGENTS.md에 적어 두면 무엇이 달라질까?
- `<!--truncate-->` 바로 아래에 JSX 주석과 `<SeriesList boxed />`. 글 목록에는 도입과 Question까지 보인다.

### 2. 지침 없이 여러 일을 시키면 (TaskBrief, Figure 1)

- 시킬 일 세 가지와 우리 팀의 규칙 세 줄을 먼저 소개한다. `TaskBrief`로 채팅 세 개에 일을 하나씩 보여 준다.
- Figure 1 (시뮬레이터): 채팅 세 개를 차례로 열고, 채팅마다 요청과 규칙을 같이 적어 보낸다. 세 번째 채팅에서는 규칙 하나를 빼먹어서 결과가 달라지고, 고쳐 달라고 한 번 더 보낸다.
- 그림 아래에서 짚을 것(두세 문장, 규칙 17).
  1. 일은 세 가지인데 규칙은 매번 같았고, 그 같은 말을 내가 매번 적었다.
  2. 규칙을 빼먹은 채팅에서만 결과가 달라졌다. AI가 틀린 게 아니라 그 채팅에서는 규칙을 받은 적이 없다.
  3. 다음 절로 넘어가는 이유로 끝낸다. "그래서 매번 하는 말을 한 곳에 적어 두는 방법이 필요합니다."

### 3. AGENTS.md에 적어 두면 (Figure 2)

- Figure 2 (시뮬레이터): 먼저 AI에게 규칙을 AGENTS.md에 적어 달라고 한다. 그 뒤 같은 일 세 가지를 새 채팅에서 요청만 짧게 보낸다. 새 채팅을 열 때마다 "AGENTS.md를 읽었습니다" 카드가 먼저 나온다.
- 그림 아래에서 짚을 것.
  1. 규칙은 한 번만 적었고, 그 뒤로는 요청만 보냈는데 세 결과가 모두 규칙을 지켰다.
  2. 새 채팅을 열 때마다 앱이 AGENTS.md를 먼저 읽었다. 내가 읽으라고 시킨 적은 없다.
  3. 지침 파일은 직접 쓰지 않아도 된다. AI에게 적어 달라고 하면 된다.
- 앱이 지침 파일을 언제 읽는지를 근거와 함께 한 문장으로 쓴다(근거 C1, X1).

### 4. 왜 달라질까 (Figure 3)

- Figure 3 (새 그림, `PromptCompare`): 같은 채팅 하나를 놓고 왼쪽은 지침 없이, 오른쪽은 AGENTS.md가 있을 때를 나란히 둔다. 쪽마다 위에는 "내가 적은 것", 아래에는 "AI가 받는 것"을 쌓아 보여 준다. 위의 채팅 1, 2, 3 버튼으로 채팅을 바꿔 본다.
- Figure 3 아래에서 짚을 것.
  1. 핵심: 지침 파일이 없으면 내가 메시지에 적지 않은 규칙은 AI에게 전달되지 않는다. 지침 파일이 있으면 앱이 그 내용을 내 메시지 앞에 붙인다.
  2. AI가 규칙을 기억하게 된 게 아니다. 새 채팅은 빈 상태로 시작하고(근거 C2), 앱이 채팅을 시작할 때 지침 파일을 읽어 내 메시지 앞에 같이 보낸다(근거 C3, X2).
  3. 내가 적으면 빼먹을 수 있지만 앱은 빼먹지 않는다. 채팅 3에서 왼쪽만 규칙 한 줄이 빈다.
  4. 지침 파일도 AI가 읽는 글이라 반드시 지켜지는 설정은 아니다. "~ㄹ 수 있습니다"로 쓴다(근거 C4).

### 5. 지침 파일에 무엇을 적을까

Figure 없이 짧게 쓴다. 굵은 문장 하나와 이유 한두 문장씩이다.

1. **두 번 넘게 다시 말한 것을 적는다.** 다시 설명하게 될 것을 적어 두는 곳이다(근거 C5, C6).
2. **짧게 쓴다.** 지침 파일은 모든 채팅에서 AI가 읽는 양에 더해지고, 길수록 규칙을 덜 지킬 수 있다(근거 C7). 6편의 컨텍스트와 같은 이야기이지만 6편을 다시 설명하지 않는다.
3. **이번 일에만 필요한 말은 메시지에 적는다.** 지침 파일은 모든 채팅에 붙기 때문이다.
4. **AI에게 적어 달라고 한다.** Figure 2에서 한 방법이다. 고쳐 달라고 한 말을 그 자리에서 지침 파일에도 적게 하면, 같은 말을 다음 채팅에서 다시 하지 않는다.

표를 하나 둔다.

| 지침 파일에 적습니다 | 메시지에 적습니다 |
|---|---|
| 모든 일에 똑같이 지킬 규칙 (말투, 금액 쓰는 법, 저장할 곳) | 이번 일에만 필요한 조건 (이번 보고서는 3줄로) |
| AI가 파일을 읽어도 알 수 없는 것 (고객사 이름은 적지 않는다) | AI가 파일을 읽으면 아는 것 (이번 주 매출 숫자) |
| 고쳐 달라고 두 번 넘게 말한 것 | 한 번 말하고 끝난 것 |

닫는 문단: 앱에 따라 지침을 폴더의 파일로 두기도 하고 설정 화면에 적기도 한다. 어디에 적든 원리는 같다(근거 P1~P4, 정할 것 4번).

### 6. 정리

- 불릿 3개와 닫는 한 문장, `:::tip[Answer]`.
- AI는 새 채팅에서 앞 채팅의 내용을 읽지 못해서, 규칙을 다시 적지 않으면 모른다.
- 지침 파일에 적어 두면 앱이 채팅을 시작할 때 읽어서 내 메시지와 함께 AI에게 보내고, 나는 요청만 보내면 된다.
- 지침 파일은 모든 채팅에서 읽히니, 매번 하는 말만 짧게 적는다.
- 닫는 문장(안): "새 채팅에서 같은 말을 두 번 적었다면, 그 말을 지침 파일에 적어 달라고 해 보세요."

### 7. 시리즈 글, Reference

`<SeriesList />`와 `<References refs={refs} />`.

## 그림과 예제

### 시나리오의 재료

데스크톱 앱에서 `~/문서/영업팀` 폴더를 열어 둔 상태다. 자동 모드라 승인은 묻지 않는다.

우리 팀의 규칙 세 줄. 결과에서 눈으로 바로 확인되는 것만 골랐다.

| 규칙 | 지켰을 때 | 어겼을 때 |
|---|---|---|
| 존댓말로 쓴다 | "~했습니다" | "~했다" |
| 금액은 억 단위로 쓴다 | "3.1억 원" | "310,000,000원" |
| 고객사 이름은 A사, B사로 바꿔 쓴다 | "A사" | "한빛상사" |

시킬 일 세 가지(`TaskBrief`).

| 채팅 | 일 |
|---|---|
| 채팅 1 | 12월 1주 주간 보고 쓰기 |
| 채팅 2 | 11월 영업 회의록 요약하기 |
| 채팅 3 | 11월 실적 공지 쓰기 |

### Figure 1: 지침 없이 여러 일을 시키면

채팅 위 막대는 컨텍스트 대신 "규칙을 적은 횟수"와 "고쳐 달라고 한 횟수"를 센다.

| 순서 | 누르는 것 | 보이는 것 | 규칙을 적음 | 고쳐 달라고 함 |
|---|---|---|---|---|
| 1 | 보내기 ("12월 1주 주간 보고 써 줘." + 규칙 세 줄) | AI가 매출 파일을 읽고 보고를 쓴다. 규칙 셋을 모두 지킨다(초록 표시 3개) | 1 | 0 |
| 2 | 새 채팅 | 빈 채팅이 열린다 | 1 | 0 |
| 3 | 보내기 ("11월 영업 회의록 요약해 줘." + 규칙 세 줄) | 요약이 나온다. 규칙 셋을 모두 지킨다 | 2 | 0 |
| 4 | 새 채팅 | 빈 채팅이 열린다 | 2 | 0 |
| 5 | 보내기 ("11월 실적 공지 써 줘." + 규칙 두 줄. 고객사 규칙이 빠졌다) | 공지에 "한빛상사"가 그대로 나온다(`drift` 표시, 빨간 표시 "고객사 이름이 그대로") | 3 | 0 |
| 6 | 보내기 ("고객사 이름은 A사처럼 바꿔 줘.") | "A사"로 고친 공지가 나온다 | 3 | 1 |

마지막에 보이는 것: 채팅 세 개, 규칙을 적은 횟수 3, 고쳐 달라고 한 횟수 1.

메시지 말풍선에서 규칙 부분은 요청과 구분해 보여 준다. 세 채팅에서 같은 덩어리가 되풀이되는 것이 눈에 보여야 한다.

### Figure 2: AGENTS.md에 적어 두면

2026-12-12에 작성자 요청으로 지침 카드가 나오는 때를 바꿨다. 새 채팅을 열 때가 아니라 그 채팅의 첫 메시지를 보낼 때 나온다.

| 순서 | 누르는 것 | 보이는 것 | 규칙을 적음 | 고쳐 달라고 함 |
|---|---|---|---|---|
| 1 | 보내기 ("앞으로 문서를 쓸 때 지킬 규칙이야. AGENTS.md에 적어 줘." + 규칙 세 줄) | 도구 카드 "AGENTS.md 만들기 · 3줄", AI가 "적어 두었습니다"라고 답한다 | 1 | 0 |
| 2 | 새 채팅 | 빈 채팅이 열린다 | 1 | 0 |
| 3 | 보내기 ("12월 1주 주간 보고 써 줘.") | 내 메시지 바로 아래에 "AGENTS.md를 읽었습니다" 카드가 규칙 세 줄과 함께 나오고, 이어서 보고가 나온다. 규칙 셋을 모두 지킨다(초록 표시 3개) | 1 | 0 |
| 4 | 새 채팅 | 빈 채팅이 열린다 | 1 | 0 |
| 5 | 보내기 ("11월 영업 회의록 요약해 줘.") | 지침 카드가 먼저 나오고 요약이 나온다. 규칙 셋을 모두 지킨다 | 1 | 0 |
| 6 | 새 채팅 | 빈 채팅이 열린다 | 1 | 0 |
| 7 | 보내기 ("11월 실적 공지 써 줘.") | 지침 카드가 먼저 나오고, 공지에 "A사"로 나온다. Figure 1에서 빠졌던 규칙도 지킨다 | 1 | 0 |

마지막에 보이는 것: 채팅 네 개(규칙 적어 두기 1 + 일 3), 규칙을 적은 횟수 1, 고쳐 달라고 한 횟수 0.

### Figure 3: 지침이 있을 때와 없을 때 AI에게 넘어가는 것

2026-12-12에 작성자 요청으로 왼쪽을 바꿨다. 지침 파일이 없을 때는 내가 규칙을 적어 보내는 모양이 아니라, 규칙 없이 요청만 전달되는 모양이다. 채팅마다 달리 보여 줄 것이 없어져서 그림 아래 설명과 "빠짐" 표시도 뺐다.

```
              [ 채팅 1 ] [ 채팅 2 ] [ 채팅 3 ]          ← 누르면 양쪽의 요청이 같이 바뀐다

   지침 파일이 없을 때 [규칙이 전달되지 않음]   AGENTS.md가 있을 때 [규칙을 앱이 붙임]
   ───────────────────────                ───────────────────────
   내가 적은 것                           내가 적은 것
   ┌─────────────────────┐                ┌─────────────────────┐
   │ 요청                 │                │ 요청                 │
   └─────────────────────┘                └─────────────────────┘
        ↓ 앱이 그대로 보냅니다                 ↓ 앱이 AGENTS.md 내용을 앞에 붙입니다

   AI가 받는 것                           AI가 받는 것
   ┌─────────────────────┐                ┌─────────────────────┐
   │ 앱의 기본 안내와 도구 │                │ 앱의 기본 안내와 도구 │
   ├ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┤                ├─────────────────────┤
   │ 전달되는 규칙 없음    │                │ AGENTS.md  [앱이 붙임]│
   ├ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┤                │   규칙 3줄           │
   │ 내 메시지: 요청       │                ├─────────────────────┤
   └─────────────────────┘                │ 내 메시지: 요청       │
                                          └─────────────────────┘

   ■ 내가 적은 것   ■ 앱이 붙인 것   ■ 앱이 늘 넣는 것
```

| 순서 | 누르는 것 | 보이는 것 |
|---|---|---|
| 처음 | (없음) | 채팅 1. 왼쪽은 "AI가 받는 것"에 규칙 자리가 점선으로 비어 있고, 오른쪽은 AGENTS.md의 규칙 세 줄이 있다 |
| 1 | 채팅 2 | 양쪽의 요청만 바뀐다 |
| 2 | 채팅 3 | 양쪽의 요청만 바뀐다 |

첫 화면은 항상 채팅 1이다. 버튼을 눌러야 바뀌므로 Argos 스크린샷이 흔들리지 않는다.

## 근거

원문을 2026-12-12에 열어 인용을 확인했다. "요약"은 원문 문장을 그대로 찾지 못하고 요약으로만 확인한 것이다.

| 번호 | 출처 | 받치는 주장 | 확인 |
|---|---|---|---|
| C1 | [How Claude remembers your project](https://code.claude.com/docs/en/memory) (Claude Code 문서) | 앱은 채팅을 시작할 때마다 지침 파일을 읽는다. "Claude reads them at the start of every session." | 원문 |
| C2 | 같은 문서 | 새 채팅은 빈 상태로 시작한다. "Each Claude Code session begins with a fresh context window. CLAUDE.md files and auto memory carry knowledge across sessions" | 원문 |
| C3 | 같은 문서 | 지침은 내 메시지처럼 전달된다. "CLAUDE.md content is delivered as a user message after the system prompt, not as part of the system prompt itself." | 원문 |
| C4 | 같은 문서 | 지침은 설정이 아니라 AI가 읽는 글이다. "Claude treats CLAUDE.md files as context, not enforced configuration" / "there's no guarantee of strict compliance" | 원문 |
| C5 | 같은 문서 | 다시 설명하게 될 것을 적는다. "Treat CLAUDE.md as the place you write down what you'd otherwise re-explain." / "You type the same correction or clarification into chat that you typed last session" | 원문 |
| C6 | [Best practices for Claude Code](https://code.claude.com/docs/en/best-practices) (Claude Code 문서) | 두 번 고쳐 준 것을 적는다. "Anything you've had to correct twice already." | 원문 |
| C7 | C1 문서 | 짧게 쓴다. "target under 200 lines per CLAUDE.md file. Longer files consume more context and reduce adherence." 본문에는 줄 수를 적지 않는다(규칙 20) | 원문 |
| C8 | C1 문서 | compact 뒤에도 지침 파일은 다시 읽힌다. "Project-root CLAUDE.md survives compaction: after `/compact`, Claude re-reads it from disk and re-injects it into the session." | 원문 |
| C9 | C1 문서 | Claude Code는 CLAUDE.md가 없으면 AGENTS.md를 읽는다. "Claude Code can read `AGENTS.md` as your project instructions." | 원문 |
| X1 | [Custom instructions with AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md) (ChatGPT 문서) | Codex는 일하기 전에 AGENTS.md를 읽는다. "Codex reads AGENTS.md files before doing any work." / "Codex builds an instruction chain when it starts (once per run…)" | 원문 |
| X2 | [Unrolling the Codex agent loop](https://openai.com/index/unrolling-the-codex-agent-loop/) (OpenAI) | Codex는 AGENTS.md 내용을 사용자 메시지로 넣고, 그 뒤에 내 메시지를 붙인다. "A message with `role=user` whose contents are the 'user instructions'" / "it appends the user message to start the conversation" | 원문 |
| X3 | X1 문서 | 지침에 크기 한도가 있다(기본 32 KiB). 본문에는 숫자를 적지 않고 "짧게 쓴다"의 보조 근거로만 둔다 | 원문 |
| A1 | [AGENTS.md](https://agents.md/) | AGENTS.md는 여러 앱이 같이 읽는 형식이다. "Think of AGENTS.md as a README for agents" / "anything you'd tell a new teammate belongs here too." | 원문 |
| P1 | [Get started with Claude Cowork](https://support.claude.com/en/articles/13345190-get-started-with-cowork) (Claude 도움말) | 데스크톱 앱에도 모든 채팅에 적용되는 지침과 폴더별 지침이 있다. "You can give Claude standing instructions that apply to every Cowork session." / "Claude can also update these on its own during a session." | 원문 |
| P2 | [How can I create and manage projects?](https://support.claude.com/en/articles/9519177-how-can-i-create-and-manage-projects) (Claude 도움말) | 프로젝트 지침은 프로젝트의 모든 채팅에 쓰인다. "Claude will use these instructions for all the chats within the project." | 원문 |
| P3 | [ChatGPT Custom Instructions](https://help.openai.com/en/articles/8096356-chatgpt-custom-instructions) (OpenAI 도움말) | 맞춤 지침은 모든 채팅에 적용된다. "Your custom instructions are applied immediately to all chats." | 원문 |
| P4 | [Projects in ChatGPT](https://help.openai.com/en/articles/10169521-projects-in-chatgpt) (OpenAI 도움말) | 프로젝트 지침은 그 프로젝트 안에서만 적용된다 | 원문 |

요청마다 앞부분을 다시 보낸다는 말이 필요하면 캐시 글의 `claudeCodeCaching`, `codexLoop`을 같은 키로 쓴다.

### 쓰지 않을 주장

- **"지침 파일에 적으면 반드시 지킨다."** C4가 반대로 말한다.
- **"Cowork는 폴더의 CLAUDE.md나 AGENTS.md를 읽는다."** P1에 파일 이름이 나오지 않는다. Cowork의 폴더 지침이 어떤 파일인지 확인하지 못했다. 그래서 "앱에 따라 파일로 두기도 하고 설정 화면에 적기도 한다"까지만 쓴다.
- **"맞춤 지침을 바꾸면 이미 열린 채팅에도 적용된다."** P3 문서 안에서 두 문장이 서로 다르다.
- **"채팅 앱도 요청마다 지침을 다시 보낸다."** Claude Code와 Codex 문서만 구조를 밝혔다. Figure 3의 설명은 "Claude Code와 Codex 문서에 따르면"으로 범위를 둔다.
- **"AI는 지침을 맨 앞에 둘수록 잘 지킨다" 같은 위치 효과.** 근거를 찾지 않았다.

## 만들 것

| 무엇 | 어디 | 비고 |
|---|---|---|
| 시나리오 | `scenarios/instructions.ts`, `.en.ts` | `instructionsBrief`, `instructionsBefore`, `instructionsAfter`, `instructionsPrompt`. `index.tsx`에서 내보낸다 |
| 횟수 막대 | `types.ts`, `header/ChatHeader.tsx`, `ChatSimulator.tsx` | `Scenario.header`에 `'rules'`를 더한다. `PasteHeader`처럼 `Counter` 둘("규칙을 적은 횟수", "고쳐 달라고 한 횟수")을 쓴다 |
| 메시지 안의 규칙 | `types.ts`, `messages/Message.tsx`, `messages/Bubble.module.scss`, `playback/steps.ts` | `UserStep.rules?: string`(요청 뒤에 붙는 규칙 문장)와 `UserStep.corrects?: boolean`(고쳐 달라는 말). 규칙은 말풍선 안에서 점선 상자로 구분해 그리고, 입력창에는 요청과 이어서 보인다(`commandText`) |
| 새 채팅의 지침 카드 | `scenarios/instructions.ts`, `messages/cards/InstructionsCard.tsx` | 기존 `InstructionsStep`과 `InstructionsCard`를 그대로 쓴다. 새 채팅을 누르면 카드가 먼저 재생되는 것을 미리보기에서 확인했다. 카드 제목의 조사만 "AGENTS.md를"로 고쳤다 |
| AGENTS.md 만들기 | `scenarios/instructions.ts` | 기존 `ToolStep`으로 쓴다. 파일 창(`files`)은 채팅 목록과 같이 쓸 수 없어서 쓰지 않는다 |
| `PromptCompare` | `flow/PromptCompare.tsx`, `.module.scss`, `types.ts`, `index.tsx` | Figure 3. `FigurePanel`, `Surface`(tone: muted·primary·warn), `Chip`, `IconLabel`, `Legend`, `CueButton`으로 만든다. `PromptCompareData { fileName; rules; chats: { label; request }[]; base; sides: { none; file }; legend }`. 채팅 버튼은 그림 안의 버튼으로 만들었다 |
| 번역 | `i18n/en/code.json` | `aiChatSimulator.header.rules.*`, `aiChatSimulator.promptCompare.*` |
| 시리즈 목차 | `series/series.ts` | `slug`, 제목, `keywords: ['agents.md', 'claude.md', 'instructions']` |

## 정할 것

1. **제목.** 권하는 쪽: "매번 하는 말을 왜 AGENTS.md에 적어 둘까". 6편이 "compact"를 제목에 쓴 것처럼 독자가 듣는 이름을 그대로 쓴다. 다른 안: "같은 말을 왜 지침 파일에 적어 둘까".
2. **slug.** 권하는 쪽: `agents-md`. 다른 안: `instruction-file`.
3. **Figure 3을 조작형으로 할지.** 권하는 쪽: 채팅 1, 2, 3 버튼이 있는 조작형. 채팅 3에서 왼쪽만 규칙이 비는 것을 독자가 직접 본다. 다른 안: 채팅 3 하나만 그린 고정 그림(만들기는 쉽지만 "매번"이 덜 보인다).
4. **앱별로 어디에 적는지 표를 둘지.** 권하는 쪽: 표 없이 한 문단. 앱 설정 화면은 자주 바뀌고, 제품별로 나눠 적지 않는다는 규칙 19와도 맞다. 다른 안: "폴더에 파일로 두는 앱 / 설정 화면에 적는 앱" 두 줄짜리 표.
5. **compact 뒤에도 다시 읽힌다는 문장.** 권하는 쪽: 5절 2번 뒤에 한 문장만 둔다(근거 C8). 6편을 읽은 독자에게 "대화 중에 정한 것은 요약에서 빠질 수 있지만 지침 파일은 남는다"가 이어진다.
6. **`AgentLoop` 그림을 더할지.** 권하는 쪽: 더하지 않는다. Figure 3이 "앱이 붙인다"를 이미 보여 주고, 그림이 넷이 되면 글이 길어진다.
7. **이 블로그의 AGENTS.md를 예로 들지.** 작성자가 직접 겪은 예라서 5절에 한두 문장으로 넣을 수 있다. 넣을지는 작성자가 고른다.
8. **영어판.** 한국어 글을 확인한 뒤에 쓴다(5편, 6편과 같다).
