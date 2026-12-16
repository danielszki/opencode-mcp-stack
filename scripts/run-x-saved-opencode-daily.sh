#!/usr/bin/env bash
set -euo pipefail

STACK_DIR="/home/mint/opencode/opencode-mcp-stack"
PROMPT_FILE="$STACK_DIR/scripts/prompts/x-saved-opencode-daily.md"
LOG_DIR="/tmp"
LOG_FILE="$LOG_DIR/opencode-x-saved-daily.log"
LOCK_DIR="/tmp/opencode-x-saved-daily.lock"

mkdir -p "$LOG_DIR"
if ! mkdir "$LOCK_DIR" 2>/dev/null; then
  echo "$(date -Is) skip: already running" >> "$LOG_FILE"
  exit 0
fi
cleanup() { rmdir "$LOCK_DIR" 2>/dev/null || true; }
trap cleanup EXIT

export PATH="/home/mint/.npm-global/bin:/home/mint/.local/bin:/usr/local/bin:/usr/bin:/bin:$PATH"
export TZ="America/Sao_Paulo"

cd "$STACK_DIR"
{
  echo "=== $(date -Is) start x-saved-opencode-daily ==="
  /home/mint/.npm-global/bin/opencode run --auto --agent general --title "x-saved-opencode-daily" "$(cat "$PROMPT_FILE")"
  echo "=== $(date -Is) end x-saved-opencode-daily ==="
} >> "$LOG_FILE" 2>&1
