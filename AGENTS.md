# hmos.dev

Docusaurus 3로 만든 개인 블로그다. 한국어가 기본이고 영어판이 있다. `main`에 push하면 GitHub Pages로 배포된다.

## 명령어

Node 버전은 `.nvmrc`, 패키지 매니저는 pnpm이다.

| 명령 | 용도 |
|---|---|
| `pnpm start` | 한국어 개발 서버 (`--locale ko`) |
| `pnpm start:en` | 영어 개발 서버 |
| `pnpm build` | 전체 빌드. 깨진 링크가 있으면 실패한다 (`onBrokenLinks: 'throw'`) |
| `pnpm typecheck` | `tsc` |
| `pnpm lint` | `src`의 ESLint |
| `pnpm fix` | `src`를 Prettier로 정리 |
| `pnpm stylelint "src/**/*.scss"` | SCSS 검사 |

코드를 고쳤으면 커밋 전에 `pnpm lint`와 `pnpm typecheck`를 돌린다.

## 구조

| 경로 | 내용 |
|---|---|
| `blog/` | 메인 블로그 글. `/`에 나온다 |
| `game/` | 게임 섹션 글. `/game`에 나오고, 한국어판에서만 빌드된다 |
| `i18n/en/docusaurus-plugin-content-blog/` | `blog/` 글의 영어판. 파일 이름이 같다 |
| `src/code-snippet/<주제>/` | 글에 넣는 인터랙티브 예제 |
| `src/components/common/` | 글에서 쓰는 공통 컴포넌트 (`Figure`, `Cite`, `Giscus`) |
| `src/remark/` | 글을 빌드할 때 도는 remark 플러그인. `citeNumbers.js`가 출처 번호를 매긴다 |
| `src/theme/` | swizzle한 Docusaurus 테마 컴포넌트 |
| `src/pages/` | `/about`, `/privacy` |
| `static/assets/<slug>/` | 글에 쓰는 이미지 |
| `argos/` | Argos 스크린샷 테스트 |
| `docs/` | 작업용 문서. docs 플러그인이 꺼져 있어 게시되지 않는다 |

## 글 쓰기

글을 쓰거나 고칠 때는 [docs/writing-style.md](docs/writing-style.md)와 [docs/writing-voice.md](docs/writing-voice.md)를 먼저 읽는다. 앞의 문서에는 글의 뼈대, 출처, frontmatter, 태그 규칙이, 뒤의 문서에는 독자, 말투, 문장, AI가 쓴 티를 피하는 규칙이 있다.

- 새 글은 본문부터 쓰지 않는다. writing-style.md의 "쓰기 전에 구조부터"에 따라 구조를 먼저 보여 주고, 사용자가 동의한 뒤에 본문을 쓴다. 구조가 바뀌지 않는 작은 수정은 예외다.
- 근거로 삼은 글은 일반 링크 대신 `Cite`로 달고 `## Reference`는 `<References refs={refs} />`로 쓴다. 번호는 직접 적지 않는다. 자세한 규칙은 writing-style.md의 "출처"에 있다.
- 작성자가 문장을 고쳐 주거나 어색하다고 짚으면, 글을 고친 뒤 그 교정을 `docs/writing-voice.md`의 "교정 기록"에 더한다. 절차는 `.claude/skills/blog-voice/SKILL.md`에 있다. 문체가 아닌 교정(사실, 그림, 구조)은 기록하지 않는다.
- 문체 지침(`docs/writing-voice.md`)은 본문뿐 아니라 frontmatter `description`, `Figure` 제목·`note`·라벨, 시나리오 대사(`scenarios/*.ts`), 공통 UI 문구(`translate()`), `/ai-guide` 설명에도 함께 적용한다.
- `blog/`에 새 글을 쓰면 영어판이 필요한지 사용자에게 확인한다. 지금 공개된 `blog/` 글은 모두 영어판이 있다.
- 영어판이 있는 글을 고치거나 작성자가 한국어 본문을 다시 쓰면, 대응하는 영어 글(`i18n/en/docusaurus-plugin-content-blog/`), 영어 시나리오·데이터(`*.en.ts`), `i18n/en/code.json`의 내용·구조·문체도 함께 맞춘다.

## 지켜야 할 것

- **첫 화면은 항상 같아야 한다.** Argos CI가 `MODE=TEST`로 빌드한 뒤 sitemap의 모든 페이지를 hydration 직후 찍어서 비교한다. 첫 렌더에 시간, 난수, 자동 재생 결과가 들어가면 스크린샷이 매번 달라진다. 애니메이션은 사용자가 조작한 뒤에 시작하게 한다.
- `MODE=TEST`에서는 AdSense와 Google Analytics가 빠진다. 외부 스크립트를 더하면 같은 조건으로 막는다.
- 광고는 읽기를 방해하지 않는 선에서만 둔다. 광고 형식이나 위치를 바꾸자고 제안할 때는 읽기에 주는 부담을 같이 말한다.
- `game/`은 한국어 전용이다. 영어판을 만들지 않는다.
- 스타일은 SCSS module로 쓴다. 라이트·다크 테마에서 모두 읽히는지 확인한다.

## AI에게 일 시키기 시리즈

`src/code-snippet/aiChatSimulator/`의 `ChatSimulator`는 시리즈 전체가 같이 쓰는 채팅 화면이다. 글마다 `scenarios/`에 시나리오 파일만 더한다. 컴포넌트는 시나리오 데이터(`types.ts`)를 그대로 재생한다. 독자가 보내기, 새 채팅, 승인 같은 버튼을 눌러야 다음 장면으로 넘어간다.

시리즈 목차는 `series/series.ts` 한 곳에서 관리한다. 글에는 `<SeriesList boxed />`(`<!--truncate-->` 바로 아래)와 `<SeriesList />`(끝의 시리즈 글 섹션)만 두고, 지금 글은 frontmatter의 `slug`로 알아서 표시된다. 새 글을 공개할 때 `series.ts`에 한 줄 더하면 모든 글의 위아래 목차가 같이 바뀐다.

새 장면이 필요하면 먼저 기존 step 종류로 표현할 수 있는지 본다. 안 되면 `types.ts`에 step 종류를 더하고 재생 로직(`playback/`)과 화면을 같이 고친다.

화면 문구는 `translate()`로 감싸고(id는 `aiChatSimulator.`로 시작) 영어를 `i18n/en/code.json`에 넣는다. 시나리오는 대사가 곧 내용이라 번역 키를 쓰지 않고 언어별 파일로 둔다. 예: `splitByTopic.ts`와 `splitByTopic.en.ts`. 영어 글은 `.en` 시나리오를 불러온다.

### Figure 컴포넌트 만들기

글에 넣는 그림(Figure)이나 채팅 부품을 새로 만들거나 고칠 때는 먼저 `ui/`의 UI 컴포넌트를 찾는다. 같은 생김새나 동작을 글마다 따로 만들면 한쪽만 고쳐지고, 시리즈 안에서 그림끼리 모양이 갈라진다. `ui/index.ts`에서 한 번에 불러온다: `import { Chip, Surface } from '../ui';`

| 필요한 것 | UI 컴포넌트 |
|---|---|
| 그림 틀과 그 아래 설명 한 줄 | `FigurePanel` |
| 그림 안의 상자: 표의 행, 흐름의 한 단계, 강조한 설명 | `Surface` (`tone`: muted·plain·good·bad·warn·tool·primary, `border`: none·solid·dashed) |
| 상태·결과 표시: 확인됨, 문제, 답장 요청, 승인 대기 | `Chip` (`tone`: good·bad·warn·tool·neutral, `variant`: soft·solid·text, `size`: md·sm) |
| 채팅 안의 카드: 도구 호출, 연결, 요약, 지침 파일 | `Card`, `CardBody`, `CardList`, `CardStatus` |
| 앱 창 테두리 | `Window` (제목줄은 `titlebar/TitleBar`, 채팅 옆 다른 앱은 `titlebar/SideWindow`) |
| 아이콘 + 짧은 이름: 칸 이름, 창 제목 | `IconLabel` |
| 순서 번호 원 | `StepNumber` (`tone`만 고른다) |
| 막대·구간 아래 묶음 괄호와 이름 | `Bracket` |
| 색 견본 범례 | `Legend` |
| "라벨 + 숫자" 카운터 | `Counter`, `Counters` |
| 장면 속 버튼(다음에 누를 것만 빛나고 눌림) | `CueButton` |
| 스크린리더만 읽는 글 | `a11y.visuallyHidden` |

채팅 단위의 부품은 `ui/` 밖에 있다. 승인·허용 요청은 `messages/cards/ApprovalRow`, 재생하지 않는 채팅 장면은 `messages/StaticChat`, 장면 재생과 타이밍은 `playback/`을 쓴다.

- 맞는 컴포넌트가 있으면 그것을 쓴다. 모자라면 tone·variant 같은 prop을 더해 넓히고, 비슷한 것을 새로 복사하지 않는다.
- 다른 그림 안에만 있는 비슷한 UI를 찾으면 `ui/`로 옮겨 두 곳이 같이 쓰게 하고, `ui/index.ts`와 위 표에 더한다.
- UI 컴포넌트에는 글 하나의 내용을 넣지 않는다. 문구와 데이터는 props나 시나리오(`types.ts`)로 받고, 컴포넌트는 생김새와 동작만 맡는다.
- 색은 `--chat-*` 변수와 컴포넌트의 tone으로 고른다. 배경과 글자색의 대비는 UI 컴포넌트가 라이트·다크 테마에 맞춰 두었으니 그림에서 따로 정하지 않는다.
- UI 컴포넌트에 그림의 class를 덧붙일 때는 크기·여백·배치만 바꾼다. 색·테두리처럼 컴포넌트가 정한 속성을 덮으면 CSS 순서에 따라 결과가 달라진다.
- UI 컴포넌트를 고쳤으면 그 컴포넌트를 쓰는 모든 글의 그림을 미리보기로 확인한다.

## 커밋

[Conventional Commits](https://www.conventionalcommits.org/)를 따르고 메시지는 영어로 쓴다. 기존 예:

- `feat: add chat simulator for the AI usage blog series`
- `docs(game): rewrite patch guide for non-developer readers`
- `chore: add robots.txt pointing to sitemaps`
- `ci: trigger workflows on main instead of master`
