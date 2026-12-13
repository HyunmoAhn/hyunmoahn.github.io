# 8편 계획: 스킬 (Agent Skills, SKILL.md)

"AI에게 일 잘 시키기" 시리즈 8편의 계획이다. 2026-12-12에 구조안을 정리했다. 2026-12-13에 작성자가 제목과 slug(정할 것 1, 2번)를 정했고, Question을 "스킬이라는 게 뭘까? 그리고 언제 써야 할까?"로 바꿨고, 작성자가 쓰는 스킬은 예로 넣지 않기로 했다(정할 것 10번). 같은 날 나머지는 권하는 쪽으로 컴포넌트, 시나리오(`scenarios/skills.ts`), 한국어 초안(`blog/2026-12-13-skills.mdx`, `draft: true`)을 만들었다. 영어판과 영어 시나리오는 아직 없다.

작성자가 정한 흐름은 바꾸지 않는다.

- (A) 7편의 지침 파일은 모든 요청에 들어간다. 이 글은 특정 요청에만 들어가는 것을 다룬다.
- (B) 스킬 없이 같은 일을 되풀이하는 예를 먼저 보여 준다.
- (C) 스킬로 같은 일을 한 번에 시킨다. 이 화면 하나에서 세 가지를 보여 준다.
  1. 정해 둔 되풀이 동작을 한 번에 수행한다. 동작은 늘 같지 않고 요청에 따라 달라질 수 있다.
  2. 스킬 안의 코드를 실행해서 많은 양의 정보를 AI 없이 처리한다.
  3. 스킬은 직접 호출할 때도 있고, 호출하지 않아도 AI가 요청만 보고 쓸 때도 있다.
- (D) 세 가지를 설명하는 절마다 (C)의 화면에서 그 대목만 잘라 그림으로 쓴다.
- (E) 스킬의 쓸모를 설득한 뒤에, 스킬을 만드는 방법과 지킬 것을 짧게 정리한다.

## 한눈에

| 항목 | 내용 |
|---|---|
| 흔히 듣는 말 (안) | "자주 하는 일은 스킬로 만들어 둬" |
| 이 글이 답할 질문 | 스킬이라는 게 뭘까? 그리고 언제 써야 할까? (2026-12-13에 작성자가 정했다) |
| 답 (안) | 지침 파일은 모든 채팅에 들어가서 가끔 하는 일의 순서까지 적으면 길어진다. 스킬은 이름과 설명 한 줄만 늘 들어가고, 순서는 그 일을 할 때만 AI가 읽는다. 스킬에는 코드도 넣을 수 있어서, 매번 같아야 하는 계산은 AI 대신 코드가 하고 AI는 결과만 받는다. 스킬은 내가 직접 호출할 수도 있고, AI가 스킬 목록을 보고 스스로 고르기도 한다 |
| 독자가 겪는 불편 | 매주 하는 일인데 새 채팅마다 순서를 다시 설명한다. 순서를 하나 빠뜨린 주에는 결과물이 지난주와 다른 기준으로 나온다. AI는 매번 큰 파일을 통째로 읽고 직접 더한다 |
| 시뮬레이터 | 조작형 2개(스킬 없이, 스킬로), 정지 장면 3개(Figure 2에서 잘라 낸 것), 정지 그림 1개(AI가 받는 것 비교), 표 1개(지침 파일·스킬·메시지에 적을 것) |

## 스킬이라는 말

도입에서 한 번만 정하고 그 뒤로는 이 이름만 쓴다(writing-voice "한 가지를 여러 이름으로 부를 때").

- **스킬.** 풀이(안): "어려운 이야기가 아니라, 내가 매번 시키는 일의 순서를 적어 둔 폴더라고 생각하면 됩니다." "Agent Skills", "SKILL.md"는 도입에서 "들어 봤다면 그게 스킬입니다"로 한 번만 짚는다.
- **순서.** 스킬에 적는 단계를 부르는 말이다. 7편에서 지침 파일의 한 줄을 "규칙"이라고 부른 것과 짝이다. "절차", "워크플로"는 쓰지 않는다.
- **스크립트.** 스킬에 같이 넣는 코드다. 처음에는 "코드"로만 쓰기로 했는데, 작성자가 본문에서 "스크립트"를 썼고 2026-12-13에 그림도 "스크립트"로 맞췄다(스크립트 실행, 스크립트가 더함, 스크립트가 돌려준 것). 본문에는 "코드"도 같이 남아 있다.
- **스킬 리스트.** AI가 늘 받는 스킬의 이름과 설명이다. 원문의 metadata, description을 독자에게는 "이름과 설명"으로 쓴다. 처음에는 "스킬 목록"이라고 했는데, 작성자가 본문에서 "스킬 리스트"를 썼고 2026-12-13에 그림도 맞췄다.
- **직접 호출한다, 고른다.** 내가 스킬 이름을 적어 쓰게 하는 것은 "직접 호출한다", AI가 요청을 보고 쓰는 것은 "AI가 고른다"로 나눠 쓴다. "명시적", "암묵적"은 쓰지 않는다. 처음에는 "이름으로 부른다"로 썼는데 2026-12-13에 작성자가 어색하다고 해서 바꿨다.
- **새 채팅.** 1편의 말을 그대로 쓴다. "세션"은 쓰지 않는다.

## 시리즈 안에서의 자리

- 7편은 매번 하는 말을 지침 파일에 적으라고 했고, 지침 파일은 짧게 쓰고 이번 일에만 필요한 말은 메시지에 적으라고 했다. 이 글은 그 사이에 있는 것을 다룬다. 모든 일에 필요하지는 않지만 되풀이하는 일의 순서다. 도입에서 한 문장으로만 잇고(규칙 9), 7편의 장면에 기대지 않는다.
- 제목도 7편과 짝을 맞춘다. 7편은 "매번 하는 말", 8편은 "매번 하는 일"이다.
- 6편의 컨텍스트와 이어진다. AI가 큰 파일을 통째로 읽으면 대화 분량이 늘어난다. 6편을 다시 설명하지 않고 "AI가 읽은 주문 내역"이라는 횟수로만 보여 준다.
- 4편의 도구 카드를 그대로 쓴다. 코드 실행도 파일 읽기와 같은 모양의 카드로 나온다.
- 5편이 Claude 블로그의 "Building verification loops in Claude Code with skills"를 이미 인용했다. 5편은 스킬을 설명하지 않았으니 이 글이 처음 설명한다.
- 3편, 5편, 6편, 7편처럼 시뮬레이터를 자동 모드로 둔다.
- 7편의 `~/문서/영업팀` 폴더와 고객사(A사, B사), 억 단위 금액을 그대로 쓴다. 7편을 읽지 않은 독자에게 설명이 필요한 것(AGENTS.md 카드)은 시뮬레이터에 넣지 않는다(정할 것 9번).

## 구조

### 1. Introduction

도입은 문제, 독자의 생각, 원인, 권하는 습관, 용어 순서로 쓴다.

- 문제(안): "AI에게 주간 보고처럼 매주 하는 일을 시키다 보면, 어느 파일을 읽고 무엇을 더해서 어떤 양식으로 쓰는지 같은 순서를 매번 다시 설명하게 됩니다. 순서를 하나라도 빠뜨리면 결과물이 지난주와 다르게 나옵니다."
- 독자의 생각(안): "지침 파일에 적어 두면 되지 않을까? 생각하지만, 지침 파일은 모든 채팅에 들어가기 때문에 가끔 하는 일의 순서까지 적다 보면 금방 길어집니다."
- 권하는 습관과 용어(안): "따라서, 되풀이하는 일은 스킬로 만들어 두면 좋습니다. 스킬은 그 일을 할 때만 AI가 읽는 지침이고, 지침뿐 아니라 코드나 양식도 같이 담을 수 있습니다."
- `:::note[Question]` 스킬이라는 게 뭘까? 그리고 언제 써야 할까?
- `<!--truncate-->` 바로 아래에 JSX 주석과 `<SeriesList boxed />`. 글 목록에는 도입과 Question까지 보인다.

### 2. 스킬 없이 같은 일을 되풀이하면 (Figure 1)

- 매주 쓰는 주간 보고를 소개한다. 순서 네 가지를 목록으로 먼저 보여 준다.
  - `주문내역.csv`에서 그 주 주문을 고객사별로 더한다 (취소된 주문은 뺀다)
  - 지난주 보고와 비교한다
  - `보고 양식.md`에 맞춰 쓴다
  - `보고` 폴더에 저장한다
- 그림 앞 한 문장(안): "먼저 스킬 없이 두 주 치 보고를 시켜봅시다."
- Figure 1 (시뮬레이터): 채팅 두 개에서 주간 보고를 한 번씩 시킨다. 채팅마다 순서를 적어 보내고, AI는 주문 내역을 통째로 읽는다. 두 번째 채팅에서는 순서 하나(취소된 주문은 뺀다)를 빠뜨려서 합계가 다른 기준으로 나오고, 고쳐 달라고 한 번 더 보낸다.
- 그림 아래에서 짚을 것(두세 문장, 규칙 17).
  1. 시킨 일은 같았는데 순서를 매번 다시 적었고, 한 가지를 빠뜨리자 합계가 지난주와 다른 기준으로 나왔다.
  2. AI는 매번 주문 내역 전체를 읽고 직접 더했다.
  3. 다음 절로 넘어가는 이유로 끝낸다. "그래서 되풀이하는 일은 순서를 한 곳에 만들어 두는 게 좋습니다."

### 3. 스킬로 만들어 두면 (Figure 2)

- 그림 앞 한 문장(안): "이번에는 방금 한 일을 스킬로 만들어 두고 같은 일을 시켜봅시다."
- Figure 2 (시뮬레이터): 보고를 한 번 쓴 채팅에서 "방금 한 순서를 스킬로 만들어 줘. 합계는 코드로 계산하게 해 줘."라고 한다. 그 뒤 새 채팅 세 개에서 스킬을 쓴다. 직접 호출하기, 직접 호출하되 기간을 바꾸기, 이름 없이 요청만 보내기.
- 그림 아래에서 짚을 것. 여기서는 세 가지를 풀지 않는다. 무슨 일이 있었는지만 쓰고 다음 절로 넘긴다.
  1. 순서는 한 번도 다시 적지 않았고, 세 결과물이 모두 같은 순서로 나왔다.
  2. 스킬을 만들자 폴더가 하나 생겼고 그 안에 순서를 적은 파일, 합계를 내는 코드, 보고 양식이 들어 있다. 스킬은 지침, 코드, 참고 자료를 담은 폴더라고 한다(근거 C1).
  3. 넘기는 문장(안): "이 화면에서 스킬이 해 준 일을 세 가지로 나눠서 살펴봅시다."

### 4. 스킬이 해 준 일 세 가지 (Figure 3, 4, 5)

절마다 Figure 2에서 잘라 낸 정지 장면 하나와 본문 두세 문장을 둔다. 장면은 Figure 2의 시나리오와 같은 데이터에서 잘라 만든다. 그래야 한쪽만 고쳐지지 않는다.

**4-1. 정해 둔 순서를 한 번에 수행합니다 (Figure 3)**

- Figure 3: 채팅 2(`/weekly-report 12월 2주`)와 채팅 3(`/weekly-report 11월 한 달 치로 써 줘`)을 나란히 둔다. 스킬 카드의 순서 네 단계는 같고, 코드에 넘긴 기간과 비교할 보고만 다르다.
- 짚을 것.
  1. 내가 적은 것은 스킬 이름과 기간뿐인데 AI가 네 단계를 모두 수행했다.
  2. 한 달 치로 써 달라고 하자 AI가 기간과 비교할 보고를 스스로 바꿨다. 스킬은 버튼을 누르면 똑같이 도는 기능이 아니라 AI가 읽고 따르는 글이기 때문이다. 그래서 요청에 맞춰 달라질 수 있다(근거 C2).
  3. 같은 이유로 결과물이 늘 똑같지는 않다. "~ㄹ 수 있습니다"로 쓴다. 매번 같아야 하는 것은 다음 절의 코드에 맡긴다고 잇는다.

**4-2. 계산은 AI가 아니라 코드가 합니다 (Figure 4)**

- Figure 4: Figure 1의 채팅 2와 Figure 2의 채팅 2에서 합계를 내는 대목만 잘라 나란히 둔다. 왼쪽은 AI가 2,412행을 읽고 직접 더했고, 오른쪽은 코드가 더하고 AI는 결과 5줄만 받았다.
- 짚을 것.
  1. 핵심: 스킬에는 지침만이 아니라 코드도 넣을 수 있다. 주문 내역을 더하는 일은 AI가 아니라 코드가 했다.
  2. 코드는 같은 파일을 넣으면 같은 합계를 낸다. 취소된 주문을 빼는 기준이 코드에 들어 있어서 주마다 흔들리지 않는다. Anthropic도 정렬 같은 일은 AI에게 시키는 것보다 코드를 실행하는 편이 싸고, 코드라야 매번 같은 결과가 나온다고 한다(근거 C3).
  3. AI는 코드의 내용도 주문 내역 전체도 읽지 않고 실행 결과만 받는다(근거 C4). 그래서 파일이 커져도 AI가 읽는 양은 늘지 않는다.

**4-3. 부르지 않아도 AI가 스킬을 고릅니다 (Figure 5)**

- Figure 5: 채팅 2와 채팅 4에서 첫 메시지와 스킬 카드만 잘라 나란히 둔다. 왼쪽은 `/weekly-report 12월 2주`와 "내가 직접 호출했습니다", 오른쪽은 "12월 3주 매출 정리해 줘."와 "AI가 골랐습니다".
- 짚을 것.
  1. 스킬 이름을 적지 않았는데도 AI가 같은 스킬을 읽고 같은 순서로 일했다.
  2. 스킬은 내가 직접 호출할 수도 있고 AI가 요청을 보고 스스로 쓰기도 한다(근거 C5, X3). 직접 호출하는 방법은 앱마다 다르다는 것은 한 구절로만 쓴다(규칙 19).
  3. 넘기는 질문(안): "그러면 AI는 내가 말하지 않은 스킬을 어떻게 알고 골랐을까요?"

### 5. 지침 파일과 무엇이 다를까 (Figure 6)

- Figure 6 (정지 그림): 스킬과 관계없는 요청("송년회 공지 써 줘.")과 스킬에 맞는 요청("12월 3주 매출 정리해 줘.")에서 AI가 받는 것을 나란히 쌓아 보여 준다. 7편의 Figure 3과 같은 모양이다.
- 짚을 것.
  1. 핵심: 지침 파일은 모든 채팅에 통째로 들어가지만, 스킬은 이름과 설명 한 줄만 늘 들어간다. 순서는 AI가 그 스킬을 쓰기로 했을 때만 읽는다(근거 C6, C7, X2).
  2. AI는 늘 받는 스킬 목록의 설명을 내 요청과 견줘서 스킬을 고른다(근거 C8). 4-3의 질문에 여기서 답한다.
  3. 그래서 스킬은 여러 개를 만들어 두어도 관계없는 채팅에서는 AI가 읽는 양이 거의 늘지 않는다(근거 C6). 지침 파일을 짧게 쓰라는 말과 이어진다.
  4. 코드와 주문 내역은 어느 쪽에서도 AI에게 들어가지 않고 실행 결과만 들어간다. 4-2에서 한 말이라 본문에서 되풀이하지 않는다(규칙 8). 그림 아래에 두었던 "AI에게 들어가지 않는 것: 합계.py의 코드, 주문내역.csv 2,412행" 한 줄도 2026-12-13에 작성자 요청으로 지웠다.
  5. Claude Code 문서도 늘 알아야 하는 것은 지침 파일에, 가끔 하는 일의 순서는 스킬에 두라고 한다(근거 C9).

### 6. 스킬은 어떻게 만들까

Figure 없이 짧게 쓴다. 굵은 문장 하나와 이유 한두 문장씩이다.

1. **한 번 해 본 일을 스킬로 만듭니다.** Figure 2에서 한 방법이다. 처음부터 스킬을 쓰려고 하지 않고, AI와 일을 한 번 끝낸 뒤에 "방금 한 순서를 스킬로 만들어 줘"라고 한다(근거 C10, C11). 같은 순서를 두세 번 설명했다면 스킬로 만들 때다(근거 C12). 만든 스킬은 한 번 읽어 보고, 새 채팅에서 써 본 뒤에 모자란 곳을 고친다(근거 X9).
2. **언제 쓰는 스킬인지를 설명에 적습니다.** AI는 설명만 보고 스킬을 고르기 때문에, 무엇을 하는 스킬인지와 언제 쓰는지를 내가 평소 쓰는 말로 적는다(근거 C13, X5). 스킬이 있어도 AI가 늘 고르지는 않는다(근거 X7). 그럴 때는 설명을 고치거나 직접 호출한다(근거 C14).
3. **매번 같아야 하는 일은 코드로 만들어 달라고 합니다.** 합계, 파일 변환, 양식 검사처럼 답이 정해진 일이다(근거 C15, X4). 모든 스킬에 코드가 필요한 것은 아니고, 순서만 적어도 되는 일은 순서만 적는다. 코드를 직접 쓸 필요는 없고 AI에게 만들어 달라고 하면 된다.
4. **남이 만든 스킬은 믿을 수 있는 것만 씁니다.** 스킬은 코드를 실행할 수 있어서 프로그램을 설치하는 것과 같다. 동료가 준 스킬도 켜기 전에 열어 본다(근거 C16, X6).

표를 하나 둔다. 7편의 표에 가운데 칸을 더한 모양이다.

| 지침 파일에 적습니다 | 스킬로 만듭니다 | 메시지에 적습니다 |
|---|---|---|
| 모든 일에 똑같이 지킬 규칙 (말투, 금액 쓰는 법) | 가끔 하지만 순서가 정해진 일 (주간 보고, 회의록 정리) | 이번 일에만 필요한 조건 (이번 보고는 A사만) |
| 한두 줄로 끝나는 말 | 여러 단계이거나 코드, 양식이 필요한 일 | 한 번 말하고 더 이상 쓰지 않는 것 |

닫는 문단: 스킬은 여러 AI 앱이 같은 형식으로 쓴다(근거 X1). 그래서 한 앱에서 만든 스킬을 다른 앱으로 옮겨 쓸 수 있다.

### 7. 정리

- 불릿 3개와 닫는 한 문장, `:::tip[Answer]`.
- 지침 파일은 모든 채팅에 들어가지만, 스킬은 이름과 설명만 늘 들어가고 순서는 그 일을 할 때만 AI가 읽는다.
- 스킬에는 코드와 양식도 넣을 수 있어서, 매번 같아야 하는 계산은 코드가 하고 AI는 결과만 받는다.
- 스킬은 직접 호출할 수도 있고, 요청만 보내도 AI가 설명을 보고 고른다.
- 닫는 문장(안): "AI에게 같은 순서를 두 번 설명했다면, 방금 한 일을 스킬로 만들어 달라고 해 보세요."

### 8. 시리즈 글, Reference

`<SeriesList />`와 `<References refs={refs} />`.

## 그림과 예제

### 시나리오의 재료

데스크톱 앱에서 `~/문서/영업팀` 폴더를 열어 둔 상태다. 자동 모드라 승인은 묻지 않는다.

| 재료 | 내용 |
|---|---|
| 되풀이하는 일 | 주간 매출 보고 쓰기 |
| 큰 파일 | `주문내역.csv`, 2,412행. AI가 통째로 읽으면 "AI가 읽은 주문 내역"이 2,412행씩 는다 |
| 순서 | 주문을 고객사별로 더한다(취소된 주문은 뺀다) → 지난 보고와 비교한다 → 보고 양식에 맞춰 쓴다 → 보고 폴더에 저장한다 |
| 스킬 | `weekly-report` 폴더. `SKILL.md`(언제 쓰는지와 순서 4단계), `합계.py`(주문 내역을 고객사별로 더하는 코드), `보고 양식.md`(보고서 양식) |
| 숫자 | 11월 4주 6.4억, 12월 1주 7.1억(취소 주문을 넣으면 7.4억), 12월 2주 6.8억, 12월 3주 7.0억, 11월 27.2억 |

Figure 1에서 틀어지는 것을 계산 실수가 아니라 기준(취소된 주문을 뺐는지)으로 잡았다. "AI는 덧셈을 틀린다"는 주장을 근거 없이 하지 않기 위해서다(쓰지 않을 주장).

채팅 위 막대는 `Counter` 둘이다. "순서를 적은 횟수"와 "AI가 읽은 주문 내역".

와이어프레임은 2026-12-12 채팅에 HTML로 그렸다. 아래 표와 ASCII 그림이 같은 내용이다.

### Figure 1: 스킬 없이 주간 보고를 되풀이하기

| 순서 | 누르는 것 | 보이는 것 | 순서를 적음 | AI가 읽은 주문 내역 |
|---|---|---|---|---|
| 1 | 보내기 ("11월 4주 주간 보고 써 줘." + 순서 네 가지) | 도구 카드 "'주문내역.csv' 읽기 → 2,412행을 모두 읽음", 지난주 보고 읽기, 보고 만들기. 보고가 나온다(초록 표시 "순서 4단계", "취소 주문 제외") | 1 | 2,412행 |
| 2 | 새 채팅 | 빈 채팅이 열린다 | 1 | 2,412행 |
| 3 | 보내기 ("12월 1주 주간 보고 써 줘." + 순서. 취소된 주문을 빼라는 말이 빠졌다) | 주문 내역을 다시 통째로 읽는다. 보고에 "7.4억 원"이 나온다(`drift` 표시, 빨간 표시 "취소된 주문까지 더함") | 2 | 4,824행 |
| 4 | 보내기 ("취소된 주문은 빼고 다시 더해 줘.") | "7.1억 원"으로 고친 보고가 나온다 | 2 | 4,824행 |

마지막에 보이는 것: 채팅 두 개, 순서를 적은 횟수 2, AI가 읽은 주문 내역 4,824행.

메시지 말풍선에서 순서 부분은 요청과 구분해 보여 준다. 7편의 `UserStep.rules`를 그대로 쓴다.

### Figure 2: 스킬로 만들어 두고 시키기

| 순서 | 누르는 것 | 보이는 것 | 보여 주는 것 |
|---|---|---|---|
| 처음 | (없음) | 채팅 "12월 1주 보고". 보고를 쓴 대화가 접혀 있다(`skip`) | |
| 1 | 보내기 ("방금 한 순서를 weekly-report 스킬로 만들어 줘. 합계는 매번 같게 나오도록 코드로 계산하게 해 줘.") | 카드 세 장이 하나씩 나온다. 장마다 스킬에 담는 파일 하나와 그 안의 내용이다. ① `weekly-report/합계.py`(코드): 기간에 맞는 주문을 고른다, 취소된 주문은 뺀다, 고객사별로 더한다. ② `weekly-report/보고 양식.md`(양식): 제목과 기간, 매출과 지난 보고와의 차이, 매출이 많은 고객사 순서. ③ `weekly-report/SKILL.md`(지침): 언제 쓰는지와 순서 4단계. 이어서 AI가 "새 채팅에서 /weekly-report로 부르거나 매출 보고를 요청하면 이 순서대로 일합니다"라고 답한다. 2026-12-13에 작성자 요청으로 카드 한 장(파일 이름 세 줄)에서 이렇게 바꿨다 | 스킬은 지침, 코드, 양식이 든 폴더다 |
| 2 | 새 채팅 | 빈 채팅이 열린다 | |
| 3 | 보내기 ("/weekly-report 12월 2주") | 스킬 카드 "weekly-report 스킬을 사용합니다 · 내가 직접 호출했습니다"와 순서 네 단계. 코드 실행 카드 "합계.py 12월 2주 → 2,412행 중 196건 · 고객사 5곳 합계 · AI는 결과 5줄만 읽음". 지난주 보고 읽기, 보고 만들기. 보고가 나온다(초록 표시 "순서 4단계", "취소 주문 제외") | ① 한 번에, ② 코드 |
| 4 | 새 채팅 | 빈 채팅이 열린다 | |
| 5 | 보내기 ("/weekly-report 11월 한 달 치로 써 줘") | 스킬 카드(내가 직접 호출했습니다). 코드 실행 "합계.py 11월 → 2,412행 중 803건". 지난주 보고 대신 `보고/10월.md`를 읽고 `보고/11월.md`를 만든다. 초록 표시 "순서 4단계", "기간만 한 달로" | ① 요청에 따라 달라진다 |
| 6 | 새 채팅 | 빈 채팅이 열린다 | |
| 7 | 보내기 ("12월 3주 매출 정리해 줘.") | 스킬 카드 "weekly-report 스킬을 사용합니다 · AI가 골랐습니다". 뒤는 3번과 같다 | ③ 부르지 않아도 |

마지막에 보이는 것: 채팅 네 개, 순서를 적은 횟수 0, AI가 읽은 주문 내역 0행.

```
 채팅 목록          순서를 적은 횟수 0     AI가 읽은 주문 내역 0행
 ───────────       ─────────────────────────────────────────────
 12월 1주 보고                              /weekly-report 12월 2주  [나]
 12월 2주 보고 ◀   ┌ weekly-report 스킬을 사용합니다 ─ [내가 직접 호출했습니다] ┐
 11월 월간 보고    │ 1. 합계.py로 주문을 더한다                        │
 12월 3주 보고     │ 2. 지난 보고와 비교한다                           │
                   │ 3. 보고 양식.md에 맞춰 쓴다                       │
                   │ 4. 보고 폴더에 저장한다                           │
                   └──────────────────────────────────────────────────┘
                   ┌ 코드 실행 · 합계.py 12월 2주 ──────────────────────┐
                   │ → 2,412행 중 196건 · 고객사 5곳 합계               │
                   │ [AI는 결과 5줄만 읽음]                             │
                   └──────────────────────────────────────────────────┘
                   [ 파일 · '보고/12월 1주.md' 읽기 ]
                   [ 파일 · '보고/12월 2주.md' 만들기 ]
                   12월 2주 매출은 6.8억 원입니다. 지난주보다 0.3억 원 …  [AI]
                   [순서 4단계] [취소 주문 제외]
                   ─────────────────────────────────────────────
                   [ 메시지 입력 ]                    자동 모드 · 기본 모델
```

### Figure 3: 정해 둔 순서를 한 번에 수행합니다

```
   12월 2주 보고                          11월 월간 보고
   ┌──────────────────────────┐          ┌──────────────────────────┐
   │  /weekly-report 12월 2주 │          │  /weekly-report 11월 한  │
   │                          │          │  달 치로 써 줘            │
   │ ┌ 스킬을 사용합니다 ───┐ │          │ ┌ 스킬을 사용합니다 ───┐ │
   │ │ 순서 1~4             │ │          │ │ 순서 1~4             │ │
   │ └──────────────────────┘ │          │ └──────────────────────┘ │
   │ [코드 실행 · 12월 2주]   │          │ [코드 실행 · 11월]       │
   │ ['보고/12월 1주.md' 읽기]│          │ ['보고/10월.md' 읽기]    │
   │ ['보고/12월 2주.md' 만들기]│        │ ['보고/11월.md' 만들기]  │
   └──────────────────────────┘          └──────────────────────────┘
   순서 네 단계는 같고, 기간과 비교할 보고는 요청에 맞춰 AI가 바꿉니다.
```

### Figure 4: 계산은 AI가 아니라 코드가 합니다

```
   스킬 없이  [AI가 직접 더함]            스킬로  [코드가 더함]
   ┌──────────────────────────┐          ┌──────────────────────────┐
   │ 파일 · '주문내역.csv' 읽기│          │ 코드 실행 · 합계.py       │
   │ → 2,412행을 모두 읽음     │          │ → 2,412행 중 196건        │
   │                          │          │ → 고객사 5곳 합계 5줄     │
   │ [취소된 주문까지 더함]    │          │ [취소 주문 제외]          │
   ├──────────────────────────┤          ├──────────────────────────┤
   │ AI가 읽은 주문 내역 2,412행│         │ AI가 읽은 주문 내역 0행   │
   └──────────────────────────┘          └──────────────────────────┘
   코드는 같은 파일을 넣으면 같은 합계를 내고, AI는 그 결과만 받아 보고를 씁니다.
```

### Figure 5: 부르지 않아도 AI가 스킬을 고릅니다

```
   직접 호출할 때                         요청만 보낼 때
   ┌──────────────────────────┐          ┌──────────────────────────┐
   │  /weekly-report 12월 2주 │          │  12월 3주 매출 정리해 줘. │
   │ ┌ 스킬을 사용합니다 ───┐ │          │ ┌ 스킬을 사용합니다 ───┐ │
   │ │ [내가 직접 호출했습니다]    │ │          │ │ [AI가 골랐습니다]    │ │
   │ └──────────────────────┘ │          │ └──────────────────────┘ │
   └──────────────────────────┘          └──────────────────────────┘
   두 채팅 모두 같은 스킬을 사용해서 같은 순서로 일합니다.
```

### Figure 6: 스킬과 관계없는 요청과 맞는 요청에서 AI가 받는 것

```
   스킬과 관계없는 요청 [스킬을 사용하지 않음]    스킬에 맞는 요청 [AI가 스킬을 사용함]
   ───────────────────────                  ───────────────────────
   AI가 받는 것                             AI가 받는 것
   ┌─────────────────────────┐              ┌─────────────────────────┐
   │ 앱의 기본 안내와 도구    │              │ 앱의 기본 안내와 도구    │
   ├─────────────────────────┤              ├─────────────────────────┤
   │ AGENTS.md · 규칙 3줄     │              │ AGENTS.md · 규칙 3줄     │
   ├─────────────────────────┤              ├─────────────────────────┤
   │ 스킬 목록 · 이름과 설명  │              │ 스킬 목록 · 이름과 설명  │
   │   한 줄                  │              │   한 줄                  │
   ├─────────────────────────┤              ├─────────────────────────┤
   │ 내 메시지: 송년회 공지   │              │ 내 메시지: 12월 3주 매출 │
   ├ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┤              ├─────────────────────────┤
   │ 스킬의 순서는 들어가지   │              │ SKILL.md · 순서 4단계    │
   │ 않음                     │              ├─────────────────────────┤
   └─────────────────────────┘              │ 합계.py를 실행한 결과 5줄│
                                            └─────────────────────────┘

   ■ 앱이 늘 넣는 것   ■ 내가 적은 것   ■ 스킬에서 온 것   ■ 코드가 돌려준 것
```

조작이 없는 정지 그림이다. 양쪽의 차이는 아래 두 칸뿐이다.

## 근거

Anthropic 쪽 원문은 2026-12-12에 열어 인용을 확인했다.

| 번호 | 출처 | 받치는 주장 | 확인 |
|---|---|---|---|
| C1 | [What are skills?](https://support.claude.com/en/articles/12512176-what-are-skills) (Claude 도움말) | 스킬은 지침, 코드, 자료를 담은 폴더다. "Skills are folders of instructions, scripts, and resources that Claude loads dynamically to improve performance on specialized tasks." | 원문 |
| C2 | [Extend Claude Code](https://code.claude.com/docs/en/features-overview) (Claude Code 문서) | 스킬의 지침은 AI가 읽고 따르는 글이라 결과가 달라질 수 있다. "Claude interprets the instructions; outcome can vary" | 원문 |
| C3 | [Equipping agents for the real world with Agent Skills](https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills) (Anthropic) | 코드는 싸고 결과가 같다. "sorting a list via token generation is far more expensive than simply running a sorting algorithm. Beyond efficiency concerns, many applications require the deterministic reliability that only code can provide." / "because code is deterministic, this workflow is consistent and repeatable." | 원문 |
| C4 | [Agent Skills](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview) (Claude 개발자 문서) | AI는 코드가 아니라 실행 결과만 받는다. "Claude runs them through bash and receives only the output (the script code itself never enters context)." | 원문 |
| C5 | [Extend Claude with skills](https://code.claude.com/docs/en/skills) (Claude Code 문서) | 내가 부를 수도, AI가 스스로 쓸 수도 있다. "You can type `/skill-name` to invoke it directly, and Claude can load it automatically when relevant to your conversation." | 원문 |
| C6 | C4 문서 | 처음에는 이름과 설명만 들어간다. "until a Skill is triggered, only its name and description occupy context." 단계별 표: 이름과 설명은 "Always (at startup)", 본문은 "When Skill is triggered", 파일은 "As needed". 본문에는 토큰 수를 적지 않는다(규칙 20) | 원문 |
| C7 | C5 문서 | 지침 파일과 달리 스킬 본문은 쓸 때만 들어간다. "Unlike CLAUDE.md content, a skill's body loads only when it's used" | 원문 |
| C8 | C2 문서 | AI는 설명을 요청과 견줘 스킬을 고른다. "Claude matches your task against skill descriptions to decide which are relevant. If descriptions are vague or overlap, Claude may load the wrong skill or miss one that would help." | 원문 |
| C9 | C2 문서, [How Claude remembers your project](https://code.claude.com/docs/en/memory) | 늘 알아야 하는 것은 지침 파일에, 가끔 하는 일의 순서는 스킬에. "Put it in CLAUDE.md if Claude should always know it" / "If an entry is a multi-step procedure … move it to a skill" | 원문 |
| C10 | [Skill authoring best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices) (Claude 개발자 문서) | 한 일을 스킬로 만들어 달라고 한다. "Ask Claude A to create a Skill: 'Create a Skill that captures this BigQuery analysis pattern we just used.'" | 원문 |
| C11 | [How to create a skill with Claude through conversation](https://academy.claude.com/tutorials/how-to-create-a-skill-with-claude-through-conversation) (Claude Academy) | 대화로 스킬을 만들 수 있고 개발 지식이 필요 없다. "This approach makes Skills accessible to anyone, regardless of technical background." | 원문 |
| C12 | C5 문서, [Teach Claude your way of working using skills](https://academy.claude.com/tutorials/teach-claude-your-way-of-working-using-skills) (Claude Academy) | 같은 순서를 되풀이해 적을 때 스킬로 만든다. "Create a skill when you keep pasting the same instructions, checklist, or multi-step procedure into chat" / "When you catch yourself naming the same three things for the same task twice, that's your cue to package them into a skill." | 원문 |
| C13 | C10 문서 | 설명에는 무엇을 하고 언제 쓰는지 적는다. "should include both what the Skill does and when to use it." | 원문 |
| C14 | C5 문서 | AI가 스킬을 쓰지 않을 때. "Check the description includes keywords users would naturally say" / "Invoke it directly with `/skill-name`" | 원문 |
| C15 | C10 문서 | 코드로 두면 믿을 만하고 매번 같다. "Are more reliable than generated code" / "Ensure consistency across uses" | 원문 |
| C16 | [Use skills in Claude](https://support.claude.com/en/articles/12512180-use-skills-in-claude) (Claude 도움말), C4 문서 | 믿을 수 있는 스킬만 쓴다. "When installing a skill from a less-trusted source—including one shared by a colleague—review it before enabling." / "Treat like installing software" | 원문 |
| C17 | C5 문서 | compact 뒤에도 쓴 스킬은 다시 붙는다(Claude Code). "Claude Code re-attaches the most recent invocation of each skill after the summary" 본문에는 쓰지 않는다(정할 것 11번) | 원문 |

Anthropic 밖의 출처도 같은 날 원문을 열어 확인했다. Codex의 스킬 문서는 `developers.openai.com/codex/skills`에서 `learn.chatgpt.com/docs/build-skills`로 옮겨졌고, 7편이 인용한 AGENTS.md 문서와 같은 사이트다.

| 번호 | 출처 | 받치는 주장 | 확인 |
|---|---|---|---|
| X1 | [Agent Skills Overview](https://agentskills.io/home) (Agent Skills 공식 사이트) | 스킬은 여러 앱이 같이 쓰는 공개 형식이다. "The Agent Skills format was originally developed by Anthropic, released as an open standard, and has been adopted by a growing number of agent products." 채택한 제품 수는 적지 않는다(수시로 바뀐다) | 원문 |
| X2 | X1 문서 | 이름과 설명만 먼저 읽고, 요청과 맞으면 본문을 읽는다. "At startup, agents load only the name and description of each available skill" / "When a task matches a skill's description, the agent reads the full `SKILL.md` instructions into context." | 원문 |
| X3 | [Build skills](https://learn.chatgpt.com/docs/build-skills) (ChatGPT 문서) | ChatGPT와 Codex에서도 직접 호출하거나 AI가 고른다. "Explicit invocation: Include the skill directly in your prompt." / "Implicit invocation: ChatGPT or Codex can choose a skill when your task matches the skill `description`." | 원문 |
| X4 | X3 문서 | 코드는 매번 같아야 하는 일에만 넣는다. "Prefer instructions over scripts unless you need deterministic behavior or external tooling." | 원문 |
| X5 | [Optimizing skill descriptions](https://agentskills.io/skill-creation/optimizing-descriptions) (Agent Skills 공식 사이트) | 설명이 흐리면 스킬이 쓰이지 않는다. "An under-specified description means the skill won't trigger when it should; an over-broad description means it triggers when it shouldn't." | 원문 |
| X6 | [Skills in ChatGPT](https://help.openai.com/en/articles/20001066-skills-in-chatgpt) (OpenAI 도움말) | 남이 만든 스킬은 살펴보고 쓴다. "Before uploading a skill, especially one downloaded from an external source or shared by another organization, review it and make sure you trust its source." | 원문 |
| X7 | [Use Agent Skills in VS Code](https://code.visualstudio.com/docs/copilot/customization/agent-skills) (VS Code 문서) | 스킬이 있다고 AI가 늘 고르지는 않는다. "Discovery and installation make a skill available; they don't guarantee that the agent selects it for every relevant request." | 원문 |
| X8 | [Code execution with MCP: Building more efficient agents](https://www.anthropic.com/engineering/code-execution-with-mcp) (Anthropic) | 코드로 걸러 내면 AI는 결과만 본다. "The agent sees five rows instead of 10,000." Figure 4의 "결과 5줄"과 같은 이야기다. 이 글의 98.7%는 다른 것(도구 설명을 줄인 양)을 잰 수치라 쓰지 않는다 | 원문 |
| X9 | [SkillsBench](https://arxiv.org/abs/2602.12670) (arXiv 2602.12670 v4) | 사람이 다듬은 스킬은 통과율을 올렸고(33.9% → 50.5%), AI가 혼자 만든 스킬은 스킬이 없을 때보다 낮았다. "Self-generated Skills land below the no-Skills baseline on all three configurations" 6절 1번에 "만든 스킬은 읽어 보고 써 본 뒤 고친다"를 붙이는 근거다 | 초록과 본문 일부 |
| X10 | [Can LLMs give us AGI if they are bad at arithmetic?](https://wesmckinney.com/blog/llms-arithmetic/) (Wes McKinney) | 도구 없이 표를 직접 더하게 하면 행이 늘수록 틀렸다. 2025년 12월의 모델로 잰 것이고 같은 글에서 맞힌 모델도 있다. 본문에 쓸지는 정할 것 13번 | 원문 |

### 쓰지 않을 주장

- **"스킬을 쓰면 매번 같은 결과가 나온다."** C2가 반대로 말한다. 매번 같은 것은 스킬 안의 코드가 한 일뿐이다. 본문은 "같은 순서로 일한다"까지만 쓴다.
- **"AI는 큰 표를 더하면 틀린다."** 틀렸다는 측정은 있지만(X10) 한 해 전 모델로 잰 것이고 같은 글에서 맞힌 모델도 있다. 시나리오는 계산 실수가 아니라 기준이 흔들리는 것으로 그렸다. 본문도 "코드라야 매번 같은 결과가 나온다"(C3)까지만 쓴다.
- **"AI에게 만들어 달라고 하면 좋은 스킬이 나온다."** AI가 혼자 만든 스킬은 없을 때보다 결과가 나빴다는 측정이 있다(X9). 그래서 만든 뒤에 읽어 보고 써 보라는 말을 같이 적는다.
- **"스킬에는 코드를 넣어야 한다."** ChatGPT 문서는 지침만 쓰는 것을 기본으로 권한다(X4). 코드는 매번 같아야 하는 일에만 넣는다고 쓴다.
- **"한 평가에서 스킬이 56%는 쓰이지 않았다"(Vercel) 같은 숫자.** 스킬 하나를 잰 결과라 일반화할 수 없다. "늘 고르지는 않는다"(X7)까지만 쓴다.
- **공개된 스킬 가운데 위험한 것의 비율.** 조사마다 무엇을 셌는지가 다르다. 숫자 없이 "믿을 수 있는 것만 쓴다"로 쓴다.
- **"코드는 AI에게 절대 들어가지 않는다."** 실행만 할 때 그렇다. AI가 코드를 참고하려고 읽으면 들어간다. 본문은 "실행 결과만 받는다"로 쓴다.
- **"스킬을 만들면 AI가 알아서 늘 쓴다."** 설명이 흐리면 고르지 못할 수 있다(C8, C14). 그래서 6절 2번에 직접 호출하는 방법을 같이 적는다.
- **스킬 하나의 설명이 차지하는 토큰 수, 설명 글자 수 한도.** 문서마다 수치가 다르다(약 100토큰, 200자, 1,024자, 1,536자). 숫자는 쓰지 않는다.
- **"`/스킬이름`으로 부른다"를 모든 앱의 방법처럼 쓰는 것.** Claude Code의 방법이다. Claude 앱 채팅은 이름을 말로 적으라고 한다. 시뮬레이터에서는 `/weekly-report`를 쓰되 본문은 "직접 호출하는 방법은 앱에 따라 다릅니다"로 쓴다.
- **앱의 메뉴 경로(어디서 스킬을 켜고 올리는지).** 도움말 안에서도 새 화면과 옛 화면이 섞여 있다.
- **"한 앱에서 만든 스킬이 다른 앱에 자동으로 따라온다."** 형식이 같다는 것과 자동으로 옮겨진다는 것은 다르고, 문서끼리도 어긋난다. "옮겨 쓸 수 있다"까지만 쓴다.

## 만들 것

| 무엇 | 어디 | 비고 |
|---|---|---|
| 시나리오 | `scenarios/skills.ts`, `.en.ts` | `skillsBefore`, `skillsAfter`, `skillsSteps`(Figure 3), `skillsCode`(Figure 4), `skillsInvoke`(Figure 5), `skillsPrompt`(Figure 6). 정지 장면은 `skillsBefore`·`skillsAfter`를 만든 것과 같은 상수에서 잘라 만든다. `index.tsx`에서 내보낸다 |
| 스킬 카드 | `types.ts`, `messages/cards/SkillCard.tsx`, `messages/Message.tsx`, `playback/steps.ts` | 새 step `skill`. `SkillStep { name; how: 'wrote' \| 'called' \| 'picked'; file?; when?; lines: string[] }`. `InstructionsCard`처럼 `Card`(wide), `CardList`로 그리고, `how`는 `CardStatus` 안의 `Chip`으로 보여 준다("내가 직접 호출했습니다", "AI가 골랐습니다"). `wrote`는 스킬 폴더에 파일 하나를 만든 것이고 `lines`는 그 파일의 내용이다. 스킬을 만들 때 `wrote` 세 개가 차례로 나온다 |
| 코드 실행 카드 | `types.ts`, `messages/cards/ToolCard.tsx` | 기존 `ToolStep`에 `tool: '코드 실행'`, `highlight`를 쓴다. `ToolStep.load?: { rows: number; by: 'ai' \| 'code' }`를 더해 카드에 `Chip`("AI가 2,412행을 모두 읽음", "AI는 결과만 읽음")을 붙이고 횟수 막대가 센다 |
| 횟수 막대 | `types.ts`, `header/ChatHeader.tsx`, `ChatSimulator.tsx` | `Scenario.header`에 `'procedure'`를 더한다. `RulesHeader`처럼 `Counter` 둘이다. "순서를 적은 횟수"는 `UserStep.rules`가 있는 메시지를, "AI가 읽은 주문 내역"은 `load.by === 'ai'`인 행 수를 센다 |
| 정지 장면 두 개 나란히 | `flow/ChatPair.tsx`, `flow/ToolPair.tsx`, `types.ts`, `index.tsx` | Figure 3, 4, 5. `ToolPair`가 그리던 나란한 채팅 두 개를 `ChatPair`로 떼어 냈다. 칸마다 `Step[]`, 제목, `Chip`, 아래 `Counter`를 받는다. `ToolPair`는 그 위에서 지금 데이터 모양을 그대로 쓴다. 4편 그림은 미리보기로 확인했다 |
| AI가 받는 것 | `flow/PromptLayers.tsx`, `flow/PromptStack.tsx`, `flow/PromptCompare.tsx`, `types.ts` | Figure 6. `PromptCompare` 안에 있던 쌓는 상자를 `PromptStack`(`PromptStack`, `PromptPart`, `PromptLines`)으로 떼어 내고, 7편의 `PromptCompare`와 새 그림 `PromptLayers`가 같이 쓴다. `PromptLayers`는 쪽마다 층의 목록을 받는 정지 그림이다. 7편 그림은 미리보기로 확인했다 |
| 번역 | `i18n/en/code.json` | `aiChatSimulator.skill.*`, `aiChatSimulator.header.procedure.typed`. 도구 카드의 표시와 횟수 막대의 두 번째 이름은 시나리오가 준다(`ToolStep.load.note`, `Scenario.load`) |
| 시리즈 목차 | `series/series.ts` | `slug: 'skills'`, 제목, `keywords: ['skills', 'skill.md']`, `draft: true` |

## 정할 것

1. **제목.** (정함) 권하는 쪽: "매번 하는 일을 왜 스킬로 만들어 둘까". 7편 "매번 하는 말을 왜 AGENTS.md에 적어 둘까"와 짝이 된다. 다른 안: "되풀이하는 일을 왜 스킬로 만들어 둘까".
2. **slug.** (정함) 권하는 쪽: `skills`. 다른 안: `agent-skills`.
3. **예로 쓸 일.** 권하는 쪽: 주간 매출 보고. 7편의 영업팀 폴더를 이어 쓰고, 큰 파일을 더하는 일이 있어서 코드가 왜 필요한지 보여 주기 좋다. 다른 안: 회의록 정리, 견적서 만들기.
4. **스킬 이름.** 권하는 쪽: `weekly-report`. 문서에 나오는 스킬 이름은 모두 영어 소문자와 하이픈으로 되어 있다. 다른 안: `주간-보고`(읽기는 쉽지만 한글 이름을 쓸 수 있는지는 확인하지 않았다).
5. **Figure 1에서 틀어지는 것.** 권하는 쪽: 취소된 주문을 뺐는지가 주마다 달라진다. 계산 실수보다 근거가 분명하고, 코드에 기준을 넣는다는 말로 이어진다. 다른 안: 지난주와 비교를 빠뜨린다(7편의 "빼먹음"과 같은 종류라 덜 새롭다).
6. **채팅 위 막대.** 권하는 쪽: 횟수 둘("순서를 적은 횟수", "AI가 읽은 주문 내역"). 7편과 같은 모양이고 토큰을 몰라도 읽힌다. 다른 안: 6편의 컨텍스트 막대(코드가 읽는 양을 줄인다는 것은 더 잘 보이지만, 채팅마다 따로 차서 "매번 다시 적는다"가 안 보인다).
7. **Figure 2의 길이.** 권하는 쪽: 채팅 네 개, 7번 누르기. 7편의 Figure 2와 같은 길이다. 다른 안: 한 달 치 채팅을 빼고 5번(짧지만 "요청에 따라 달라진다"를 Figure 3에서만 보게 된다).
8. **스킬과 관계없는 요청을 시뮬레이터에도 넣을지.** 권하는 쪽: Figure 6에만 둔다. 넣으면 9번 누르게 된다.
9. **시뮬레이터에 AGENTS.md 카드를 보일지.** 권하는 쪽: 보이지 않는다. 카드가 채팅마다 하나씩 더 나오면 스킬 카드가 덜 보인다. Figure 6에는 한 칸으로 넣는다.
10. **작성자가 쓰는 스킬을 예로 들지.** (정함) 넣지 않는다. 작성자가 넣어도 의미가 없다고 했다.
11. **compact 뒤에도 스킬이 남는다는 문장.** 권하는 쪽: 넣지 않는다. Claude Code 문서에만 근거가 있고(C17), 6절이 길어진다.
12. **영어판.** 한국어 글을 확인한 뒤에 쓴다(5편, 6편, 7편과 같다). 영어 시나리오에서는 억 단위를 millions로 바꾼다.
13. **"AI가 표를 직접 더하면 틀릴 수 있다"를 본문에 쓸지.** 권하는 쪽: 쓰지 않는다. 측정(X10)이 한 해 전 모델 기준이라 지금 독자가 겪는 일과 다를 수 있고, "코드라야 매번 같은 결과가 나온다"(C3)만으로 4-2절이 선다. 다른 안: "행이 늘면 틀리기 시작했다는 측정도 있습니다"를 한 문장으로 넣는다.
