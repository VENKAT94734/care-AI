# CareVoice AI: Voice-First Elderly Care Companion (Production Working Model)

A full-stack, accessible healthcare companion for seniors and caregivers featuring:
- **Senior Dashboard:** Medicine Journal (checkoff, add/delete, audio readout), Appointments Timeline (add/delete, upcoming schedule), Text Zoom (`A-` / `A+`), and **SOS Help** alert trigger.
- **Voice Assistant:** Web Speech API microphone input (STT) + slow reassuring speech synthesis (TTS) + live patient context injection.
- **Caregiver Monitor:** Compliance score, active SOS banner & resolution, timestamped activity logs, JSON export/import backup, and reset-to-demo option.
- **Dual-Layer Backend + Optional Gemini API:**
  - `ai-backend/`: Python FastAPI + SQLAlchemy ORM + SQLite + optional Google Gemini API integration.
  - `gateway-backend/`: Node.js / Express gateway & caregiver alert hook.
  - `frontend/`: React + TypeScript + Vite SPA with automatic fallback to `localStorage` if backends are offline (so it works immediately as a real browser app or full-stack deployment).

## Project Structure
```text
carevoice-ai-pro/
├── .gitignore
├── README.md
├── docker-compose.yml
├── ai-backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── .env.example
│   └── app/
│       ├── __init__.py
│       ├── database.py
│       ├── models.py
│       ├── schemas.py
│       ├── gemini_service.py
│       ├── main.py
│       └── seed.py
├── gateway-backend/
│   ├── Dockerfile
│   ├── package.json
│   ├── .env.example
│   └── server.js
└── frontend/
    ├── Dockerfile
    ├── package.json
    ├── index.html
    ├── tsconfig.json
    ├── vite.config.ts
    └── src/
        ├── main.tsx
        ├── types.ts
        ├── api.ts
        ├── storage.ts
        ├── styles.css
        ├── hooks/useVoice.ts
        └── components/
            ├── SOSButton.tsx
            ├── MedicineJournal.tsx
            ├── AppointmentsTimeline.tsx
            ├── VoiceAssistant.tsx
            ├── CaregiverMonitor.tsx
            └── SettingsModal.tsx
```

## Quick Start (Local)

### 1. FastAPI Backend
```bash
cd ai-backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
python -m app.seed
uvicorn app.main:app --reload --port 8000
```

### 2. Express Gateway
```bash
cd gateway-backend
npm install
cp .env.example .env
npm start
```

### 3. Frontend (React + TypeScript + Vite)
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

## Push to GitHub
```bash
git init
git branch -M main
git add .
git commit -m "Initial CareVoice AI full-stack working model"
git remote add origin https://github.com/<your-username>/carevoice-ai.git
git push -u origin main
```

## Disclaimer
Educational and assistive demonstration software. Does not replace professional medical diagnosis, emergency dispatch, or clinical care.
