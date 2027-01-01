---
name: blog-voice
description: hmos.dev 글(본문, frontmatter, Figure, 시나리오, UI 문구, 영어판)의 문맥·문체 지침을 적용하고, 작성자가 문장을 고칠 때마다 그 교정을 지침에 쌓는다. blog/·game/·i18n/en/ 글이나 시나리오·UI 문구를 쓰거나 고칠 때, 작성자가 "어색해", "AI 답변 같아", "이 표현 고쳐줘"처럼 문장을 고쳐 달라고 할 때, "/blog-voice", "문체 지침에 추가해줘", "내가 고친 것 반영해줘"에 사용한다.
---

# blog-voice

지침은 `docs/writing-voice.md`(문맥, 말투, 문장, 용어, AI가 쓴 티, 그림·시나리오·화면 문구, 영어판, 교정 기록)에 있다.
정규식으로 잡는 규칙은 `docs/writing-voice.rules.txt`(한국어)와 `docs/writing-voice.en.rules.txt`(영어)에 있다.
이 스킬은 지침을 쓰는 순서와 지침을 키우는 순서만 정한다. 규칙 내용을 여기에 복사하지 않는다.

## 글을 쓰거나 고칠 때

1. `docs/writing-voice.md`를 읽는다. "AI가 쓴 티", "그림, 시나리오, 화면 문구", "영어판", "교정 기록"은 끝까지 읽는다.
2. 글을 쓴다. 본문뿐 아니라 frontmatter `description`, `Figure` 제목·`note`, 시나리오·데이터 파일, 공통 UI 문구까지 같은 기준으로 점검한다. 작성자가 직접 쓴 문단은 맞춤법과 문법만 고친다.
3. 검사한다. 글을 Edit·Write로 고치면 hook(`.claude/hooks/voice-lint.sh`)이 알아서 돌린다.
   직접 돌릴 때는 아래 명령을 쓴다.

   ```bash
   ~/.agents/skills/habit/skills/humanize/scripts/lint-ko.sh --rules docs/writing-voice.rules.txt --no-block <한국어 파일>
   ```

4. 영어판이 있는 글은 한국어 변경을 영어판(`i18n/en/...`, `*.en.ts`, `i18n/en/code.json`)에도 동기화하고, `docs/writing-voice.md`의 "영어판" 기준과 아래 명령으로 검사한다.

   ```bash
   ~/.agents/skills/habit/skills/humanize/scripts/lint-ko.sh --rules docs/writing-voice.en.rules.txt --no-block <영어 파일>
   ```

5. 정규식이 못 잡는 규칙(짧은 대비, 추상적인 이유 한 줄, 은유, 반복, 화면과 대사의 사실 일치)은 "AI가 쓴 티"와 해당 절을 옆에 두고 문단마다 다시 읽어서 찾는다.
6. 일반적인 번역투·한자어 검사는 `habit:humanize`가 맡는다. 두 기준이 부딪히면 이 저장소의
   `docs/writing-voice.md`를 따른다.

## 교정을 기록할 때

작성자가 문장을 고쳐 주거나, 어색하다고 짚거나, 바꿀 문장을 직접 적어 주면 그 턴 안에 한다.

1. 글을 먼저 고친다.
2. 왜 고쳤는지 한 줄로 일반화한다. 그 문장에만 맞는 말이 아니라 다음 글에서도 쓸 수 있는
   말이어야 한다. 이유를 짐작할 수 없으면 "배운 것" 칸에 `이유 미확인`이라고 적고,
   답하면서 작성자에게 한 번 묻는다. 지어내지 않는다.
3. `docs/writing-voice.md`의 "교정 기록" 표 끝에 한 줄을 더한다. 날짜, 원래 문장, 고친 문장,
   배운 것. 문장은 줄이지 않고 그대로 옮긴다.
4. 이미 있는 규칙이면 "배운 것"에 그 규칙 번호만 적는다. 새로운 종류이고 이번이 두 번째면
   "AI가 쓴 티"에 번호를 이어 규칙으로 올리고 ❌/✅ 예를 붙인다. 처음이면 표에만 둔다.
5. 걸린 말이 글자 그대로 되풀이될 만한 것이면 `docs/writing-voice.rules.txt`에 한 줄을 더한다.
   더한 뒤 공개된 글 전체에 돌려 보고, 멀쩡한 문장이 여럿 걸리면 정규식을 좁히거나 뺀다.

   ```bash
   ~/.agents/skills/habit/skills/humanize/scripts/lint-ko.sh --rules docs/writing-voice.rules.txt --no-block blog/*.mdx
   ```

6. 같은 문제가 지금 글의 다른 문장에도 있는지 찾아서 알려 준다. 작성자가 짚지 않은 문장은
   묻지 않고 고치지 않는다.
7. 답 끝에 지침에 더한 한 줄을 그대로 보여 준다.

문체가 아닌 교정(사실 관계, 그림, 구조)은 기록하지 않는다.

## 작성자가 파일을 직접 고쳤을 때

작성자가 "내가 고친 것 반영해줘"라고 하면 `git diff -- blog game`으로 바뀐 문장을 읽는다.
에이전트가 쓴 문장을 작성자가 바꾼 것만 고른다. 어느 쪽이 쓴 문장인지 모르면 묻는다.
고른 문장마다 위 "교정을 기록할 때"의 2~5를 따른다.

## 지침을 정리할 때

"교정 기록"이 길어지면 작성자에게 정리를 권한다. 규칙으로 올라간 줄은 대표 예 하나만 남기고,
서로 겹치는 규칙은 합친다. 규칙을 지우거나 합칠 때는 먼저 작성자에게 보여 준다.
