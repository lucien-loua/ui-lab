#!/usr/bin/env bash
# PostToolUse: format the one file Claude just wrote with Vite+. Formatter only: the linter
# would strip an import whose usage lands in the next edit.
file=$(jq -r '.tool_input.file_path // empty')
case "$file" in
  *.ts | *.tsx | *.js | *.jsx | *.mjs | *.cjs | *.json | *.jsonc | *.css | *.md) ;;
  *) exit 0 ;;
esac
[ -f "$file" ] || exit 0
cd "${CLAUDE_PROJECT_DIR:-.}" && vp fmt --no-error-on-unmatched-pattern "$file" >/dev/null 2>&1
exit 0
