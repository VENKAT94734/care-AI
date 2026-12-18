@echo off
echo Starting CareVoice AI...
start "CareVoice API" cmd /k "cd ai-backend && if not exist .venv python -m venv .venv && call .venv\Scripts\activate && pip install -r requirements.txt && python -m app.seed && uvicorn app.main:app --reload --port 8000"
start "CareVoice Frontend" cmd /k "cd frontend && npm install && npm run dev"
echo Frontend: http://localhost:5173
echo API docs: http://localhost:8000/docs
