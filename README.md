# CareVoice AI — Elderly Care Companion

A responsive, voice-first **educational prototype** for helping older adults and caregivers keep track of medication check-offs, appointments, voice queries and demonstration SOS events.

## What is included

- **Senior dashboard:** patient demo profile, medication list, mark-taken controls, add/remove medicines, appointment tracking and text-size controls.
- **Voice assistant:** browser speech recognition (where supported) and speech synthesis. The assistant can answer simple questions from the current demo data.
- **Optional Gemini integration:** configure `GEMINI_API_KEY` on the server. The key is not collected or stored in browser local storage.
- **Caregiver monitor:** check-off summary, activity history, active demo SOS state and JSON export.
- **Backend:** FastAPI, SQLAlchemy and SQLite.
- **Frontend:** React, TypeScript and Vite.
- **Deployment:** one Docker image serves the React build and FastAPI API from the same origin. Docker Compose and a Render Blueprint are included.

## Important safety and privacy notice

This is a portfolio/demo project, **not a medical device or emergency response service**.

- The included patient, caregiver, medicines and appointments are synthetic demo records.
- The SOS button only records an in-app alert. It does **not** send SMS, call a caregiver, contact emergency services or dispatch help.
- Do not enter real patient information, real medication instructions or sensitive health records into a public demo.
- The medication check-off percentage is a simple demo calculation, not a clinically validated adherence measure.
- The application has no user authentication or role-based access control. Do not expose real patient data or use it for production care.
- Browser speech recognition depends on browser support and may send audio to the browser vendor's speech service.

## Run locally (Windows / macOS / Linux)

Requirements: Python 3.11+, Node.js 20+.

### 1. Start the API

```bash
cd ai-backend
python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
# macOS/Linux:
source .venv/bin/activate

pip install -r requirements.txt
# Optional: copy .env.example to .env and add GEMINI_API_KEY.
python -m app.seed
uvicorn app.main:app --reload --port 8000
```

The API is available at `http://localhost:8000`; interactive API docs are at `http://localhost:8000/docs`.

### 2. Start the frontend in another terminal

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL printed in the terminal (normally `http://localhost:5173`). Vite proxies API requests to FastAPI on port 8000.

If the backend is unavailable, the UI falls back to browser `localStorage` and displays **Local Mode**. Local-mode changes are stored only in that browser.

## Run with Docker

From the repository root:

```bash
docker compose up --build
```

Open `http://localhost:8000`.

The Docker Compose setup stores SQLite data in a named volume. To enable Gemini responses, create a `.env` file in the repository root:

```env
GEMINI_API_KEY=your_server_side_key
GEMINI_MODEL=gemini-2.5-flash
```

Then restart the service. Never commit `.env` or API keys.

## Deploy from GitHub with Render

This repository includes `render.yaml` and a multi-stage `Dockerfile`.

1. Push the complete repository to GitHub.
2. Sign in to Render and choose **New → Blueprint**.
3. Connect the GitHub repository and allow Render to read `render.yaml`.
4. Review the service configuration and deploy.
5. In the Render service environment settings, add `GEMINI_API_KEY` if you want Gemini. Keep it secret.
6. After deployment, open the generated `https://...onrender.com` URL and check `/health` and `/docs`.

The included Blueprint uses Render's free web-service plan and SQLite inside the container. Free instances may sleep and their local filesystem is ephemeral, so demo changes can be lost when the service restarts or redeploys. If you need persistent data, attach a paid persistent disk or configure managed PostgreSQL after reviewing the provider's current pricing. For a production-grade multi-user service, add authentication, authorization, audit controls, backups and a privacy/security review.

## Project structure

```text
carevoice-ai-pro/
├── .github/workflows/ci.yml
├── ai-backend/
│   ├── app/
│   │   ├── database.py
│   │   ├── gemini_service.py
│   │   ├── main.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   └── seed.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── api.ts
│   │   ├── App.tsx
│   │   ├── storage.ts
│   │   └── styles.css
│   ├── package.json
│   └── vite.config.ts
├── Dockerfile
├── docker-compose.yml
├── render.yaml
└── README.md
```

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Health check |
| GET | `/patients/{id}/dashboard` | Dashboard data |
| POST | `/patients/{id}/medicines` | Add medicine record |
| POST | `/medicines/{id}/toggle` | Toggle taken status |
| DELETE | `/medicines/{id}` | Remove medicine |
| POST | `/patients/{id}/appointments` | Add appointment |
| DELETE | `/appointments/{id}` | Remove appointment |
| POST | `/voice/ask` | Ask the voice assistant |
| POST | `/sos/trigger` | Record a demo SOS alert |
| POST | `/sos/{id}/resolve` | Resolve a demo SOS alert |

## CI

GitHub Actions checks the TypeScript frontend build and Python backend compilation on pushes and pull requests to `main`.

## License

Add a license before accepting external contributions or redistributing this project.
