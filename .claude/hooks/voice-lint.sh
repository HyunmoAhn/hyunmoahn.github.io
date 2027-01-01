#!/usr/bin/env bash
# PostToolUse(Edit|Write): 한국어·영어 글과 시나리오·UI 문구를 고치면
# docs/writing-voice.rules.txt 또는 docs/writing-voice.en.rules.txt로 검사한다.
# 걸린 줄이 있으면 exit 2로 Claude에게 돌려준다. 검사 도구가 없으면 조용히 지나간다.
set -uo pipefail

ROOT="${CLAUDE_PROJECT_DIR:-$(pwd)}"
LINT="$HOME/.agents/skills/habit/skills/humanize/scripts/lint-ko.sh"

FILE=$(jq -r '.tool_input.file_path // empty' 2>/dev/null) || exit 0
case "$FILE" in
  "$ROOT"/i18n/en/docusaurus-plugin-content-blog/*.md|\
  "$ROOT"/i18n/en/docusaurus-plugin-content-blog/*.mdx|\
  "$ROOT"/src/code-snippet/*.en.ts|\
  "$ROOT"/i18n/en/code.json)
    RULES="$ROOT/docs/writing-voice.en.rules.txt"
    ;;
  "$ROOT"/blog/*.md|\
  "$ROOT"/blog/*.mdx|\
  "$ROOT"/game/*.md|\
  "$ROOT"/game/*.mdx|\
  "$ROOT"/src/code-snippet/aiChatSimulator/scenarios/*.ts|\
  "$ROOT"/src/code-snippet/promptCache/data.ts|\
  "$ROOT"/src/pages/ai-guide/index.tsx)
    RULES="$ROOT/docs/writing-voice.rules.txt"
    ;;
  *) exit 0 ;;
esac
[[ -x "$LINT" && -r "$RULES" && -r "$FILE" ]] || exit 0

OUT=$("$LINT" --rules "$RULES" --no-block "$FILE" 2>&1)
[[ $? -eq 1 ]] || exit 0

{
  echo "docs/writing-voice.md의 문체 규칙에 걸린 줄이 있습니다. E는 고치고, W는 문장을 읽고 판단하세요."
  echo "작성자가 직접 쓴 문장이면 고치지 말고 그대로 둡니다."
  echo "$OUT"
} >&2
exit 2
