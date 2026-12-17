#!/usr/bin/env bash
set -euo pipefail

STACK_DIR="/home/mint/opencode/opencode-mcp-stack"
STATE_FILE="$STACK_DIR/scripts/state/twitter-saved-opencode.json"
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

# Idempotency: skip if already completed successfully today (local date).
already_done_today() {
  python3 - "$STATE_FILE" <<'PY'
import json, sys, datetime
try:
    from zoneinfo import ZoneInfo
    tz = ZoneInfo("America/Sao_Paulo")
except Exception:
    tz = None
state_path = sys.argv[1]
try:
    state = json.load(open(state_path))
except Exception:
    sys.exit(1)
last = state.get("last_success_at")
if not last:
    sys.exit(1)
try:
    dt = datetime.datetime.fromisoformat(last.replace("Z", "+00:00"))
except Exception:
    sys.exit(1)
now = datetime.datetime.now(tz) if tz else datetime.datetime.now().astimezone()
if tz:
    dt = dt.astimezone(tz)
else:
    dt = dt.astimezone()
sys.exit(0 if dt.date() == now.date() else 1)
PY
}

FORCE="${1:-}"
if [ "$FORCE" != "--force" ] && already_done_today; then
  echo "$(date -Is) skip: already completed today" >> "$LOG_FILE"
  exit 0
fi

cd "$STACK_DIR"
{
  echo "=== $(date -Is) start x-saved-opencode-daily ==="
  /home/mint/.npm-global/bin/opencode run --auto --agent general --title "x-saved-opencode-daily" "$(cat "$PROMPT_FILE")"
  echo "=== $(date -Is) end x-saved-opencode-daily ==="
} >> "$LOG_FILE" 2>&1
