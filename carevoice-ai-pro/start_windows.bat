@echo off
echo Starting CareVoice AI (FastAPI + Express Gateway + React Frontend)...

start "CareVoice AI - FastAPI (8000)" cmd /k "cd ai-backend && (if not exist .venv python -m venv .venv) && call .venv\Scripts\activate && pip install -r requirements.txt && python -m app.seed && uvicorn app.main:app --reload --port 8000"
start "CareVoice AI - Express Gateway (4000)" cmd /k "cd gateway-backend && npm install && npm start"
start "CareVoice AI - React Frontend (5173)" cmd /k "cd frontend && npm install && npm run dev"

echo All three services launched in separate terminals.
echo Frontend: http://localhost:5173
echo Gateway:  http://localhost:4000
echo FastAPI:  http://localhost:8000/docs
