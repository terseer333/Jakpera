# Jakpera

Personal developer portfolio for **James** ([github.com/terseer333](https://github.com/terseer333)), a software engineer based in Nigeria building full-stack web applications, Go and Python backends, and AI-native engineering workflows.

## Architecture

- **`/content`** — Single source of truth JSON files (`site.json`, `journey.json`, `projects.json`, `skills.json`, `learning-log.json`). Imported at build time by the frontend and validated at startup by the backend.
- **`/frontend`** — React 19 + Vite SPA styled with Tailwind CSS v4, React Router v7 (`BrowserRouter`), `motion/react` scroll reveals, and self-hosted Fontsource variable fonts (`Space Grotesk`, `Inter`, `JetBrains Mono`).
- **`/backend`** — Python 3.12 + FastAPI service providing `/api/health`, `/api/projects`, `/api/github/stats` (1-hour in-memory TTL cache + stale fallback), and `/api/contact` (Pydantic validation, honeypot, SlowAPI rate limiting with `X-Forwarded-For`, Resend HTTP API delivery).

## Local Setup & Commands

### Backend (`/backend`)

```bash
cd backend
python -m venv .venv && source .venv/bin/activate # Windows: .venv\Scripts\activate
pip install -r requirements.txt -r requirements-dev.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
pytest
```

Lint and format checks:

```bash
ruff check .
ruff format --check .
```

### Frontend (`/frontend`)

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

In development, the Vite dev server proxies `/api` → `http://localhost:8000`.

Other frontend scripts:

```bash
npm run build
npm run preview
npm run lint
npm run format
npm run test
```

## Deployment

- **Frontend (Vercel)**:
  - Root Directory: `frontend`
  - Build Command: `npm run build`
  - Output Directory: `dist`
  - Environment Variable: `VITE_API_URL=https://<render-service>.onrender.com`
  - Enable **"Include files outside root directory"** so Vite can resolve `@content` (`../content`).
  - `frontend/vercel.json` rewrites all routes to `/index.html`.
- **Backend (Render)**:
  - Blueprint in `render.yaml` (`rootDir: backend`, Python 3.12, `uvicorn app.main:app --host 0.0.0.0 --port $PORT`, health check `/api/health`).
  - Configure secret environment variables (`ALLOWED_ORIGINS`, `GITHUB_TOKEN` optional, `RESEND_API_KEY`, `CONTACT_TO_EMAIL`) in the Render dashboard.

## Credits

- **Design inspiration**: Inspired by [Brittany Chiang](https://brittanychiang.com/) v4 layout patterns and interactions.
- **Typography** (SIL Open Font License 1.1 via Fontsource): `Space Grotesk Variable`, `Inter Variable`, and `JetBrains Mono Variable`.
- **Icons**: [Lucide](https://lucide.dev/) (ISC) and custom inline brand SVGs.
