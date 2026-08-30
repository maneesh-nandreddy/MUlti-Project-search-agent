# Job Agent Network

AI multi-agent job search and resume tailoring platform. A FastAPI backend orchestrates a crew of AI agents (via [CrewAI](https://github.com/joaomdmoura/crewAI)) in background Celery workers to search for jobs, evaluate fit against a candidate's profile, and generate a tailored LaTeX resume; a React/Vite frontend drives and visualizes the pipeline in real time.

[![CI](https://github.com/maneesh-nandreddy/MUlti-Project-search-agent/actions/workflows/ci.yml/badge.svg)](https://github.com/maneesh-nandreddy/MUlti-Project-search-agent/actions/workflows/ci.yml)

## Architecture

```
┌─────────────┐      HTTP       ┌──────────────┐      task queue      ┌─────────────┐
│  React/Vite │ ───────────────▶│   FastAPI    │─────────────────────▶│    Redis    │
│  frontend   │◀─────────────── │   backend    │◀───────────────────  │  (broker +  │
└─────────────┘   JSON / poll   └──────┬───────┘     poll result      │   result    │
                                        │                             │   backend)  │
                                        │ SQLAlchemy                  └──────┬──────┘
                                        ▼                                    │
                                 ┌─────────────┐                             │
                                 │  SQLite /   │                     ┌───────▼───────┐
                                 │  Postgres   │◀────────────────────│ Celery worker  │
                                 └─────────────┘      writes result  │ (CrewAI agents)│
                                                                     └────────────────┘
```

The FastAPI API dispatches a Celery task per job-search request. The worker runs a sequential CrewAI crew (scraper → evaluator → resume writer, plus an optional legacy-resume analyst) and persists the resulting job listing and tailored resume to the database. The frontend polls the task status endpoint and renders live progress.

**Without an `OPENAI_API_KEY`**, the crew still constructs its agents but the pipeline returns deterministic mock data (see `backend/agents/crew_orchestrator.py`) instead of making real LLM calls — useful for exercising the full UI/API/worker flow without incurring API costs. Set `OPENAI_API_KEY` and wire up `crew.kickoff()` there to switch to real agent execution.

## Tech stack

| Layer     | Technology |
|-----------|------------|
| Frontend  | React 19, TypeScript, Vite, Tailwind CSS, React Router |
| Backend   | FastAPI, SQLAlchemy, Pydantic |
| Async     | Celery, Redis |
| AI agents | CrewAI, LangChain |
| Database  | SQLite (default, local) or PostgreSQL |
| PDF/LaTeX | `pdflatex` if available, falling back to a ReportLab-based generator |

## Project structure

```
backend/
  main.py               FastAPI app entrypoint, CORS, DB init
  models.py             SQLAlchemy models (JobListing, TailoredResume)
  database.py           Engine/session setup (DATABASE_URL driven)
  api/routes.py         REST endpoints
  agents/               CrewAI crew definition
  worker/               Celery app, tasks, LaTeX-to-PDF compilation
  tests/                pytest suite
frontend/
  src/pages/            Route-level views (Dashboard, JobsLibrary, ResumeEditor, ResumeGallery)
  src/components/        Shared UI components
  src/lib/               API client and utilities
docker-compose.yml       Full local stack: redis, api, worker, frontend (+ optional postgres)
.github/workflows/ci.yml CI: lint, typecheck, test, build, docker build
```

## Getting started

### Option A: Docker Compose (fastest)

Requires Docker.

```bash
docker compose up --build
```

This starts Redis, the FastAPI API (`:8000`), a Celery worker, and the frontend (`:3000`). Backend source is bind-mounted with `--reload`, so API changes apply live; the frontend serves a production build, so re-run `docker compose up --build frontend` after frontend changes (or run the frontend natively per Option B for hot-reload).

To use Postgres instead of the default SQLite file:

```bash
docker compose --profile postgres up --build
# then set DATABASE_URL for api/worker, e.g. in a .env file at the repo root:
# DATABASE_URL=postgresql://job_agent:job_agent@postgres:5432/job_agent
```

### Option B: Run natively

**Prerequisites:** Python 3.12, Node 22+, Redis running locally.

```bash
# Backend
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt   # or requirements.txt for a production-only install
cp .env.example .env                  # adjust as needed
uvicorn main:app --reload

# In a second terminal: Celery worker
cd backend && source .venv/bin/activate
celery -A worker.celery_app worker --loglevel=info

# Frontend
cd frontend
cp .env.example .env
npm install
npm run dev   # http://localhost:3000
```

Redis must be reachable at `CELERY_BROKER_URL` (default `redis://localhost:6379/0`), e.g. `redis-server` or `docker run -p 6379:6379 redis:7-alpine`.

### Seeding sample data

```bash
cd backend && python seed_db.py
```

## Configuration

### `backend/.env` (see `backend/.env.example`)

| Variable | Default | Purpose |
|----------|---------|---------|
| `DATABASE_URL` | `sqlite:///./job_agent.db` | SQLAlchemy connection string. Use a `postgresql://...` URL for production. |
| `CELERY_BROKER_URL` | `redis://localhost:6379/0` | Redis instance used as the Celery broker and result backend. |
| `CORS_ORIGINS` | `http://localhost:3000` | Comma-separated list of origins allowed to call the API. |
| `OPENAI_API_KEY` | _(unset)_ | Required only to run real CrewAI/LangChain agent calls; the pipeline otherwise runs in mock mode. |

### `frontend/.env` (see `frontend/.env.example`)

| Variable | Default | Purpose |
|----------|---------|---------|
| `VITE_API_BASE` | `http://localhost:8000` | Base URL the frontend uses to call the backend API. |

## Testing & linting

```bash
# Backend
cd backend
pytest -v
ruff check .

# Frontend
cd frontend
npm run test
npm run lint
npm run typecheck
npm run build
```

All of the above run in CI on every push/PR — see `.github/workflows/ci.yml`.

## API overview

| Method & path | Description |
|---|---|
| `POST /api/jobs/search` | Dispatch a job-search Celery task; returns a `task_id`. |
| `GET /api/jobs/status/{task_id}` | Poll task status/progress/result. |
| `GET /api/jobs` | List persisted job listings. |
| `GET /api/resumes` | List tailored resumes. |
| `GET /api/resumes/{id}` / `PUT /api/resumes/{id}` | Fetch or update a tailored resume. |
| `POST /api/profile/upload` | Upload a PDF resume for text extraction. |
| `GET /api/resumes/{id}/compile` | Compile a resume's LaTeX/Markdown content to PDF. |
| `GET /api/stats` | Dashboard telemetry. |

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
## API Documentation
Detailed API docs will go here.
