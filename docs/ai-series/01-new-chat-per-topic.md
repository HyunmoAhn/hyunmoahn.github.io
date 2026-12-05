# 1편 설계: 주제가 바뀌면 왜 새 채팅을 열까

"AI에게 일 잘 시키기" 시리즈 1편의 구조, 시뮬레이터 장면, 근거를 정리한 작업 문서다. 본문을 쓰기 전에 여기서 구조를 고친다. 시리즈 전체 설계는 블로그 저장소 밖의 `blog-notes/ai-chat-series/series-outline.md`, 근거 목록은 같은 폴더의 `sources.md`에 있다.

## 한눈에

| 항목 | 내용 |
|---|---|
| 흔히 듣는 말 | 주제가 바뀌면 새 채팅을 열어라 |
| 이 글이 답할 질문 | AI에게 일을 시킬 때 왜 채팅을 나눠야 할까? |
| 답 | AI는 답할 때마다 그 채팅의 대화를 처음부터 다시 읽는다. 다른 주제가 섞이면 읽을 것이 늘고, 섞인 내용이 답에 끼어든다 |
| 시뮬레이터 | `splitByTopicBad`, `splitByTopicGood` (`src/code-snippet/aiChatSimulator/scenarios/splitByTopic.ts`, 영어는 `.en.ts`) |

## Frontmatter (안)

```yaml
slug: new-chat-per-topic
title: "AI에게 일 잘 시키기: 주제가 바뀌면 왜 새 채팅을 열까"
description: (본문을 쓴 뒤 한 문장으로)
keywords: [ai, ai agent, context]
authors: HyunmoAhn
tags: [ai, blog]
draft: true
```

- 파일: `blog/YYYY-MM-DD-new-chat-per-topic.mdx`. 날짜는 공개할 때 정한다.
- `series.ts`에 넣을 목록 제목: "주제마다 채팅 나누기" (en: 안 정함). 공개할 때 넣는다. 넣으면 소개 글의 시리즈 목록도 그때부터 보인다.

## 구조

### 1. Introduction

- "주제가 바뀌면 새 채팅을 열어라"로 시작한다.
- 소개 글 데모에서도 일마다 채팅을 따로 열었고, 그 이유를 이 글에서 다룬다고 잇는다.
- `:::note[Question]` AI에게 일을 시킬 때 왜 채팅을 나눠야 할까?
- `<!--truncate-->` 바로 아래에 `<SeriesList current="new-chat-per-topic" boxed />`.

### 2. 한 채팅에 다 시켜 보기 (Figure 1, `splitByTopicBad`)

- 그림 위 한 문장: 한 채팅에서 회의 안건, 매출 요약, 제주 여행을 차례로 시킨다.
- 화면 요소(게이지, 배지 등)는 따로 설명하지 않는다.
- Figure 2 (`ChatSnapshot`, `splitByTopicBadSnapshot`): 같은 채팅의 처음 답과 마지막 답을 고정 화면으로 나란히 보여 준다. 클릭 없이 보인다.
- 그림 아래: 30분이 60분이 됐고, 사내 교육 일정이 빠졌고, 매출과 제주도가 섞였다. 답이 2.1초에서 9.6초로 느려진 것도 따로 한 문단으로 짚는다. 느려지는 이유는 3절에서 O2로 붙인다.

### 3. 왜 그럴까

한 문단으로 원리를 쓴다. 문장마다 근거를 하나씩 붙인다 (아래 "근거" 절의 번호).

1. AI는 답할 때마다 그 채팅의 대화를 처음부터 다시 읽는다. [C1] [O1]
2. 읽을 것이 길어지면 앞에서 정한 조건을 놓치기 쉽다. [C2] [R1]
3. 관계없는 내용이 섞여 있으면 그것에 끌려간다. [R2] [C2]

- 1번 문장 뒤 Figure 3 (`RereadDiagram`, `splitByTopicReread`): Figure 1의 채팅에서 회의 안건에 답할 때마다 다시 읽은 대화를 줄로 쌓아 보여 주는 고정 그림. 블록 폭은 토큰에 비례하지 않고, 토큰 수는 줄마다 숫자로 적는다.
- 2번 문장 뒤 Figure 4 NoLiMa 표(Table 3): 점수를 어떻게 쟀는지 먼저 설명하고, 모델 네 개(GPT-4o, Llama 3.3 70B, Gemini 2.0 Flash, Claude 3.5 Sonnet)의 짧은 글·긴 글 점수만 보인다. 캡션에 논문 이름, 저자, 학회와 연도를 넣는다.
- 3번 문장 뒤 Figure 5, 6 (Shi et al.): 원래 문제와 관계없는 문장을 넣은 문제 예시 표, code-davinci-002가 세 가지 방법으로 푼 정답률 표(Table 2, Table 3의 CoT·LtM·Program micro). 같은 주제이고 인물이 이어지는 문장일수록 더 흔들렸다는 것도 쓴다.
- 이유는 "한도가 차서"가 아니라 "집중도"로 쓴다.
- "비용이 길이의 제곱으로 는다"는 근거를 못 찾았으니 쓰지 않는다. "매번 전체를 다시 읽는다"까지만 쓴다.

### 4. 주제마다 나눠 보기 (Figure 7, `splitByTopicGood`)

- 같은 요청을 채팅 세 개(회의 안건, 매출 보고서, 제주 여행)로 나눠 시킨다.
- 그림 아래 두세 문장: 제주 여행 채팅만 길어지고 회의 채팅은 작게 남는다. 회의 채팅으로 돌아가 같은 수정을 부탁하면 2.3초 만에 30분과 교육 일정을 지킨 답이 온다.

### 5. 언제 새 채팅을 열까 (뺐다)

넣지 않는다. 남은 내용이 R3(대화가 꼬이면 정리해서 새로 시작)뿐이었는데, 이것은 "주제를 섞지 말자"는 이 글과 다른 이야기다. R3는 2편(compact) 근거로 옮겼다.

### 6. 정리

- 원리 세 가지(매번 처음부터 다시 읽는다, 길어지면 놓치고 느려진다, 섞이면 끼어든다)를 목록으로 다시 짚고, 주제마다 나누면 무엇이 달라지는지 두 문장으로 쓴다.
`:::tip[Answer]` AI는 답할 때마다 대화를 처음부터 다시 읽습니다. 다른 주제가 섞이면 읽을 것이 늘고, 섞인 내용이 답에 끼어듭니다. 그래서 주제마다 채팅을 나눕니다.

### 7. 시리즈 글, Reference

- `<SeriesList current="new-chat-per-topic" />`
- `## Reference`: 본문에 쓴 근거 링크.

## 독자가 누르는 것

| 그림 | 누르는 순서 | 마지막 답 |
|---|---|---|
| Figure 1 (나쁜 예) | 보내기 ×3 → 대화 30번 접힘(자동) → 보내기 | 9.6초, 60분, 빨간 표시 2곳, ✕ 3개 |
| Figure 2 (좋은 예) | 보내기 → 새 채팅 → 보내기 → 새 채팅 → 보내기 → 대화 15번 접힘(자동) → 채팅 전환 → 보내기 | 2.3초, 30분 유지, ✓ 3개 |

두 그림 모두 같은 요청("신규 채용 계획 추가")으로 끝나서 결과를 나란히 비교할 수 있다.

## 근거

확인일: 2026-12-05. "확인" 열은 원문에서 해당 문장을 직접 찾았는지다.

### 공식 문서

| 번호 | 출처 | 뒷받침하는 내용 | 확인 |
|---|---|---|---|
| C1 | [Context windows](https://platform.claude.com/docs/en/build-with-claude/context-windows) (Claude 문서) | 매 턴 입력에 이전 대화 전체가 들어간다 | `sources.md`에서 재확인 |
| C2 | [Best practices for Claude Code](https://code.claude.com/docs/en/best-practices) "Keep cost and context down" | 관계없는 작업 사이에는 새로 시작하라고 권한다 | `sources.md`에서 재확인 |
| O2 | [Latency optimization](https://developers.openai.com/api/docs/guides/latency-optimization) (OpenAI API 문서) | 입력이 길면 첫 토큰이 늦어질 수 있다("A long prompt can delay the first token, especially when much of the input is new."). 얼마나 늦어지는지 숫자는 없다 | 원문 대조 (2026-12-05) |
| O1 | [Conversation state](https://developers.openai.com/api/docs/guides/conversation-state) (OpenAI API 문서) | 요청 하나하나는 독립적이고 상태가 없다("each text generation request is independent and stateless"). 대화를 이으려면 앞의 메시지를 다음 요청에 다시 넣는다. 서버에 대화를 저장하는 방식을 써도 앞의 입력 토큰은 매번 입력으로 과금된다 | 원문 대조 |

- O1은 API 문서다. ChatGPT 앱이 안에서 똑같이 한다고 단정하지 않고, "AI 모델은 원래 이렇게 동작한다"는 설명으로 쓴다.

### 연구

| 번호 | 출처 | 뒷받침하는 내용 | 확인 |
|---|---|---|---|
| R1 | [Context Rot](https://www.trychroma.com/research/context-rot) (Chroma, 2025-07) | 모델 18종 모두 입력이 길어질수록 결과가 흔들렸다. 관련 없는 문장 하나만 섞여도 정확도가 떨어졌다 | `sources.md`에서 재확인 |
| R1' | [NoLiMa](https://arxiv.org/abs/2502.05167) (Modarressi et al., ICML 2025) | 질문과 답의 낱말이 겹치지 않으면, 입력이 길수록 성능이 크게 떨어진다. 32K 토큰에서 13개 중 11개 모델이 짧은 입력 때 점수의 절반 아래로 내려갔다. GPT-4o도 99.3%에서 69.7%로 떨어졌다 | 초록 원문 대조 (v3) |
| R2 | [Large Language Models Can Be Easily Distracted by Irrelevant Context](https://arxiv.org/abs/2302.00093) (Shi et al., ICML 2023) | 문제에 관계없는 정보를 넣으면 성능이 크게 떨어진다 | 초록 원문 대조 |
| R3 (2편으로 옮김) | [LLMs Get Lost In Multi-Turn Conversation](https://arxiv.org/abs/2505.06120) (Laban et al., Microsoft Research·Salesforce Research, 2025-05) | 같은 일을 여러 번에 나눠 말하면 한 번에 말할 때보다 성능이 평균 39% 떨어졌다(15개 모델, 6개 작업). AI가 초반에 짐작하고 성급하게 답을 내고, 한번 길을 잃으면 돌아오지 못한다. 7.4절은 사용자에게 두 가지를 권한다. 대화가 기대대로 안 풀리면 같은 정보로 새 대화를 시작한다. 다시 하기 전에 지금까지 말한 것을 하나로 정리해 새 대화로 가져간다 | 초록과 7.4절 원문 대조 (HTML v1) |

**쓸 때 주의할 것**

- R3의 실험은 "한 가지 일을 여러 번에 나눠 말하기"다. "다른 주제가 섞였다"는 실험이 아니다. 그래서 3절의 "섞이면 끌려간다"가 아니라 5절에서 "대화가 꼬였을 때 정리해서 새로 시작한다"를 말할 때 근거로 쓴다.
- R3의 39%는 초록의 숫자다. 그림 1 설명에는 -35%로 나온다. 인용할 때 초록 숫자를 쓴다.
- R3가 ICLR 2026에 실렸다는 말이 있지만 원문에서 확인하지 못했다. 학회 이름은 쓰지 않는다.
- R2는 2023년 모델, 수학 문제 실험이다. "지금 모델도 똑같다"가 아니라 "관계없는 내용에 끌려간다는 것이 연구로도 확인됐다" 정도로 쓴다.
- R1과 R1'은 둘 다 길이에 대한 근거다. 본문에는 하나만 써도 된다. 숫자가 분명한 R1'이 비개발자에게 더 와닿는다.

## 정할 것

- 제목과 slug: 위 (안)으로 갈지.
- 시뮬레이터 안내 박스: 넣지 않는다.
- 영어판: 한국어판을 먼저 마무리하고 나중에 만든다. 영어 시나리오(`splitByTopic.en.ts`)는 이미 있다.
- 근거를 본문에 몇 개 걸지: 원리 문단에 C1, R1'(또는 R1), R2, 정도면 충분하다. R3는 2편으로 옮겼다.
