# 글쓰기 가이드

hmos.dev 글을 쓰거나 고칠 때 따르는 문체와 형식이다. 사람과 AI 에이전트가 같이 참고한다. 규칙은 기존 글에서 뽑았다. 여기 없는 것은 비슷한 기존 글을 보고 맞춘다.

Docusaurus docs 플러그인이 꺼져 있어서(`docs: false`) 이 폴더는 사이트에 게시되지 않는다.

## 말투

새로 쓰는 글은 `~습니다`체로 쓴다. 독자가 개발자여도 같다.

- 예: "2025년 후반부터 AI를 이용해서 개발을 하고 있습니다."
- 독자에게 권하는 문장은 `~해 보세요`로 쓴다. 예: "빛나는 버튼을 따라 눌러 보세요."
- 한 글 안에서 `~한다`체와 섞지 않는다. 안내 박스, 글 안의 컴포넌트(캡션, 버튼 설명 등), frontmatter `description`도 `~습니다`체로 쓴다.
- 시뮬레이터 안 AI의 답처럼 등장인물이 하는 말은 이 규칙을 따르지 않는다.
- 2026년 12월 전에 쓴 글은 대부분 `~한다`체다. 기존 글을 고칠 때는 그 글의 말투를 따른다.

## 글의 뼈대

개발 설명 글은 대체로 이 순서다. 모든 항목을 갖출 필요는 없다.

1. `## Introduction`: 겪은 상황이나 배경. 짧게.
2. `:::note[Question]`: 이 글이 답할 질문. 질문이 여럿이면 목록으로.
3. `<!--truncate-->`: 글 목록에는 여기까지만 보인다. 도입과 질문 뒤에 둔다.
4. 본문: 원인, 예제, 해결 방법.
5. `:::tip[Answer]` 또는 정리 절: 처음 질문에 답한다.
6. `## Reference`: 참고한 링크.

비개발자용 안내 글은 이 뼈대에 얽매이지 않는다. 독자가 따라 할 순서대로 쓰고, 단계마다 무엇을 보게 되는지 알려준다.

## 문장

- 한 문장에 한 가지만 말한다. 쉼표 세 개짜리 문장은 나눈다.
- 추상 명사보다 동작으로 쓴다. "컨텍스트의 증가가 성능 저하를 유발한다"가 아니라 "대화가 길어지면 AI가 앞에서 정한 것을 놓친다".
- 확인한 사실과 추측을 구분한다. 근거가 있으면 링크를 단다.
- 겁을 주지 않는다. "이렇게 쓰면 큰일 난다"가 아니라 "이렇게 하면 결과가 덜 흔들린다".
- 번역투를 피한다. "~에 대해서 설명한다", "~를 통해", "~하는 것이 가능하다"는 더 짧게 바꿀 수 있는지 본다.

## 용어

- 개발 용어는 영어 그대로 쓴다. `re-render`, `component`, `Server Action`처럼 원문 표기를 유지하고, 억지로 한국어로 바꾸지 않는다.
- 코드, 명령어, 파일 경로, 식별자, 에러 메시지는 번역하지 않고 백틱으로 감싼다.
- 비개발자용 글에서는 처음 나오는 용어를 한 번 풀어 쓴다. 예: "토큰(AI가 읽고 쓰는 글의 양을 세는 단위)".
- 제품 이름은 예로만 쓴다. 특정 제품의 사용법 글이 아니라면 "Claude Desktop이나 ChatGPT 같은 앱"처럼 묶어서 말한다.

## 그림과 예제

- 코드 예제, 스크린샷, 인터랙티브 컴포넌트는 `Figure`로 감싸고 번호를 매긴다.

  ```mdx
  import { Figure } from '@site/src/components/common/Figure/index.tsx'

  <Figure index={1} title="React Component Code">
    ...
  </Figure>
  ```

- 글에 쓰는 이미지는 `static/assets/<slug>/`에 두고 `/assets/<slug>/파일명`으로 쓴다.
- 인터랙티브 예제는 `src/code-snippet/<주제>/`에 두고 글에서 `@site/src/code-snippet/...`로 불러온다.
- 그림이 이미 보여준 것을 본문에서 다시 길게 설명하지 않는다. 본문은 왜 그런지를 맡는다.

## Frontmatter

```yaml
---
slug: avoid-nested-component
title: nested component를 피해야 하는 이유
description: React에서 nested component를 피해야 하는 이유를 설명한다.
keywords:
  - react
  - nested component
authors: HyunmoAhn
tags: [react, web, nested-component, re-render, trouble-shooting, issue]
---
```

- `slug`: 영어 kebab-case.
- 파일 이름: `YYYY-MM-DD-<slug>.md(x)`. React 컴포넌트를 쓰면 `.mdx`.
- `description`: 검색 결과와 링크 미리보기에 나오는 문장이다. 글이 답하는 내용을 한 문장으로 쓴다.
- `tags`: `blog`가 있으면 상단 Blog 메뉴(`/tags/blog`)에, `trouble-shooting`이 있으면 Trouble Shooting 메뉴에 나온다. 둘 다 없으면 메인 목록에만 나온다.
- `authors: HyunmoAhn`: `blog/` 글에 쓴다. `game/` 글은 작성자를 표시하지 않아서 넣지 않는다.
- `image`: 링크 미리보기 이미지. 필요할 때만 넣는다.
- 공개 전 글은 `draft: true`로 둔다. `draft`와 `unlisted`는 같이 쓸 수 없다.
