#!/usr/bin/env bash
# UserPromptSubmit: 작성자가 글의 문장을 고쳐 달라고 한 것 같으면
# 고친 뒤 지침에 기록하라고 알려 준다. stdout은 Claude의 컨텍스트에 더해진다.
set -uo pipefail

PROMPT=$(jq -r '.prompt // empty' 2>/dev/null) || exit 0
[[ -n "$PROMPT" ]] || exit 0

if printf '%s' "$PROMPT" | grep -qE '어색|AI ?(답변|가 쓴|같|스럽|티)|문체|말투|표현을? ?(고쳐|바꿔)|같은 내용 반복|^>'; then
  echo "[blog-voice] 글의 문장을 고치는 요청이면, 고친 뒤 .claude/skills/blog-voice/SKILL.md의 '교정을 기록할 때' 절차로 docs/writing-voice.md에 기록합니다. 문체와 상관없는 요청이면 이 안내는 무시합니다."
fi
exit 0
