#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"

(
  cd "$ROOT/ai-backend"
  python3 -m venv .venv
  source .venv/bin/activate
  pip install -r requirements.txt
  python -m app.seed
  uvicorn app.main:app --reload --port 8000
) &
API_PID=$!

(
  cd "$ROOT/frontend"
  npm install
  npm run dev
) &
FRONTEND_PID=$!

cleanup() {
  kill "$API_PID" "$FRONTEND_PID" 2>/dev/null || true
}
trap cleanup EXIT INT TERM
wait
