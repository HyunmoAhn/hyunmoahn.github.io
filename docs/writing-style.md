# 글쓰기 가이드

hmos.dev 글을 쓰거나 고칠 때 따르는 형식이다. 사람과 AI 에이전트가 같이 참고한다. 규칙은 기존 글에서 뽑았다. 여기 없는 것은 비슷한 기존 글을 보고 맞춘다.

Docusaurus docs 플러그인이 꺼져 있어서(`docs: false`) 이 폴더는 사이트에 게시되지 않는다.

## 말투와 문장

독자, 말투, 문장, 용어, AI가 쓴 티를 피하는 규칙은 [writing-voice.md](writing-voice.md)에 있다. 글을 쓰기 전에 같이 읽는다. 작성자가 문장을 고쳐 주면 그 문서의 "교정 기록"에 더한다.

## 글의 뼈대

개발 설명 글은 대체로 이 순서다. 모든 항목을 갖출 필요는 없다.

1. `## Introduction`: 겪은 상황이나 배경. 짧게.
2. `:::note[Question]`: 이 글이 답할 질문. 질문이 여럿이면 목록으로.
3. `<!--truncate-->`: 글 목록에는 여기까지만 보인다. 도입과 질문 뒤에 둔다.
4. 본문: 원인, 예제, 해결 방법.
5. `:::tip[Answer]` 또는 정리 절: 처음 질문에 답한다.
6. `## Reference`: 참고한 링크. 아래 "출처"의 `References`로 쓴다.

비개발자용 안내 글은 이 뼈대에 얽매이지 않는다. 독자가 따라 할 순서대로 쓰고, 단계마다 무엇을 보게 되는지 알려준다.

## 쓰기 전에 구조부터

새 글은 본문을 쓰기 전에 구조를 먼저 정하고 작성자와 맞춘다. 문장을 다듬고 나서 순서를 바꾸면 고친 문장을 다시 고치게 된다. 구조에는 다음을 담는다.

1. **섹션 순서:** 위에서 아래로 섹션 이름과, 섹션마다 할 일 한두 줄. `<!--truncate-->`가 어디 오는지, 그 위에 무엇이 보이는지도 적는다.
2. **그림과 예제:** `Figure`마다 무엇을 보여 주고, 그림 아래 본문이 무엇을 짚는지. 독자가 조작하는 예제는 누르는 순서와 마지막에 보이는 결과를 표로 적는다. 이미 있는 예제를 쓰면 파일 이름을 적는다.
3. **근거:** 본문의 주장마다 어떤 링크로 뒷받침하는지. 근거를 못 찾아서 쓰지 않을 주장도 적는다.
4. **정할 것:** 제목, `slug`, 태그, 영어판, 그 밖에 작성자가 골라야 하는 것. 권하는 쪽이 있으면 이유와 함께 적는다.

시리즈 글이면 시리즈 설계에서 정한 공통 뼈대를 따르고, 소개 글이나 앞 글과 어떻게 이어지는지도 적는다.

오타 수정이나 문단 하나를 고치는 일처럼 구조가 바뀌지 않는 수정은 이 단계를 건너뛴다.

## 출처

근거로 삼은 글은 일반 링크가 아니라 `Cite`로 단다. 같은 출처가 여러 번 나와도 글이 링크로 덮이지 않게 하려는 것이다.

```mdx
import { Cite, References } from '@site/src/components/common/Cite/index.tsx'

export const refs = {
  autoDefault: {
    title: 'Auto mode is now the default in Claude Code',
    url: 'https://claude.com/blog/auto-mode-default-in-claude-code',
    note: 'Claude 블로그',
  },
}

Claude Code는 새 세션을 자동 모드로 시작합니다<Cite to={refs.autoDefault} />.

## Reference

<References refs={refs} />
```

- 출처는 글 위쪽의 `refs`에 한 번만 적는다. `title`은 원문 제목 그대로, `note`는 어디에 실린 글인지다.
- 번호는 적지 않는다. 글에서 처음 나오는 순서대로 빌드할 때 매겨진다(`src/remark/citeNumbers.js`). 문단 순서를 바꾸거나 출처를 더하고 빼도 번호와 Reference 목록이 같이 바뀐다.
- 처음 나오는 자리에는 `(제목 [1])`이, 그 뒤에는 `[1]`만 나온다. 어느 쪽인지도 자동으로 정해진다. 괄호를 직접 쓰지 않는다.
- 영어판에서도 `(<Cite to={refs.x}>...</Cite>)`처럼 바깥 괄호를 직접 쓰지 않는다.
- 문장이 이미 출처를 부르고 있으면 그 말을 링크로 쓴다. `<Cite to={refs.nolima}>NoLiMa</Cite>라는 논문`은 `NoLiMa [4]라는 논문`으로 나온다.
- `Cite`는 문장 끝 마침표 앞에 붙여 쓴다. 한 문장의 근거가 둘이면 이어서 쓴다.
- `to`에는 `refs.키` 꼴만 쓴다. 다른 꼴이면 빌드가 실패한다.
- `refs`에 있지만 본문에서 쓰지 않은 출처는 Reference 목록 끝에 번호를 이어서 나온다. 더 읽을 글을 둘 때 쓴다.
- 근거가 아닌 링크(내려받기 주소, 다른 글로 가는 링크)는 일반 링크로 둔다.
- 영어판도 같은 키로 `refs`를 두고 `note`만 영어로 쓴다.
- 한 번 들어간 출처 링크는 색이 바뀐다.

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
- 시뮬레이터와 인터랙티브 예제의 AI 응답은 화면에서 실제로 바뀐 상태와 도구 실행 결과에 있는 사실만 담는다. 화면이 바뀌지 않았는데 바꿨다고 답하거나, 도구 결과에 없는 회사·수치를 응답에 넣지 않으며, 한국어 시나리오·데이터를 고치면 대응하는 `.en.ts` 파일도 함께 맞춘다.

## Frontmatter

```yaml
---
slug: avoid-nested-component
title: nested component를 피해야 하는 이유
description: React에서 nested component를 피해야 하는 이유를 설명한다.
keywords:
  - react
  - nested component
tags: [react, web, nested-component, re-render, trouble-shooting, issue]
---
```

- `slug`: 영어 kebab-case.
- 파일 이름: `YYYY-MM-DD-<slug>.md(x)`. React 컴포넌트를 쓰면 `.mdx`.
- `description`: 검색 결과와 링크 미리보기에 나오는 문장이다. 글이 답하는 내용을 한 문장으로 쓴다.
- `tags`: `blog`가 있으면 상단 Blog 메뉴(`/tags/blog`)에, `trouble-shooting`이 있으면 Trouble Shooting 메뉴에 나온다. 둘 다 없으면 메인 목록에만 나온다.
- `image`: 링크 미리보기 이미지. 필요할 때만 넣는다.
- 공개 전 글은 `draft: true`로 둔다. `draft`와 `unlisted`는 같이 쓸 수 없다.
