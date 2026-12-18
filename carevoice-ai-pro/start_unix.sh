#!/usr/bin/env bash
set -e

echo "Starting CareVoice AI..."

(
  cd ai-backend
  if [ ! -d ".venv" ]; then python3 -m venv .venv; fi
  source .venv/bin/activate
  pip install -r requirements.txt
  python -m app.seed
  uvicorn app.main:app --reload --port 8000
) &
FASTAPI_PID=$!

(
  cd gateway-backend
  npm install
  npm start
) &
GATEWAY_PID=$!

(
  cd frontend
  npm install
  npm run dev
) &
FRONTEND_PID=$!

trap "kill $FASTAPI_PID $GATEWAY_PID $FRONTEND_PID 2>/dev/null" EXIT
wait
