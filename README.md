# Jakpera

Personal developer portfolio of **Akpera James (Jiimy)**, a software engineer in Nigeria building Go, Python and React applications with an AI-native workflow.

- **Repository:** https://github.com/terseer333/Jakpera
- **Live site:** https://jakpera.vercel.app
- **API:** https://jakpera-api.onrender.com

---

## 1. Architecture overview

```
                ┌────────────────────────────┐
                │        /content/*.json      │  ← single source of truth
                └──────────────┬─────────────┘
              imported at build│time      read + validated at startup
                ┌──────────────▼───┐         ┌────────────────────────┐
 Visitor ──────▶│  Frontend (SPA)  │──HTTPS─▶│  Backend API (FastAPI)  │
                │  React + Vite    │  /api/* │  Python 3.12            │
                │  hosted: Vercel  │         │  hosted: Render         │
                └──────────────────┘         └───────┬────────┬───────┘
                                                      │        │
                                             GitHub REST/GraphQL  Resend email API
```

- The **frontend** renders everything from the bundled `/content` JSON. The page is complete even while the backend is asleep (Render's free tier sleeps when idle).
- The **backend** adds three live features: the contact form, a projects API, and GitHub statistics.
- On first load the frontend sends a background `GET /api/health` to wake the backend before the visitor reaches the contact form.

## 2. Tech stack

| Layer | Technology |
|---|---|
| Frontend | JavaScript (ES2022), React 19, Vite, React Router v7, Tailwind CSS v4, `motion` (animations), `lucide-react` (icons), Fontsource fonts (Space Grotesk, Inter, JetBrains Mono) |
| Backend | Python 3.12, FastAPI, Uvicorn, Pydantic v2 + pydantic-settings, httpx, SlowAPI (rate limiting) |
| Email | Resend HTTP API |
| Testing | Vitest + Testing Library (frontend), pytest + respx (backend) |
| Quality | ESLint (react-hooks, jsx-a11y, no-console), Prettier, Ruff |
| Hosting | Vercel (frontend), Render (backend) |

## 3. Repository structure

```
Jakpera/
├── README.md               # this file: architecture, setup, deployment
├── LICENSE                 # MIT
├── render.yaml             # Render blueprint for the backend
├── content/                # all site text and data (edit these to update the site)
│   ├── site.json           # name, bio, tagline, socials, email, SEO
│   ├── journey.json        # experience tabs
│   ├── projects.json       # featured + other projects
│   ├── skills.json         # grouped skills
│   └── learning-log.json   # "what I'm learning" timeline
├── frontend/
│   ├── index.html
│   ├── vite.config.js      # @content alias → ../content, /api dev proxy
│   ├── vercel.json         # SPA rewrite → index.html
│   ├── public/             # favicon, og-image, resume.pdf, robots.txt, sitemap.xml, images/
│   └── src/
│       ├── main.jsx, App.jsx          # entry + routes + backend warm-up ping
│       ├── styles/index.css           # Tailwind import + design tokens (@theme)
│       ├── lib/api.js                 # fetch wrapper (base URL, timeouts)
│       ├── lib/content.js             # loads /content JSON, TODO detection
│       ├── hooks/                     # useProjects, useGithubStats, useActiveSection, usePrefersReducedMotion
│       ├── components/layout/         # Header, MobileMenu, SocialRail, EmailRail, Footer, SkipLink
│       ├── components/sections/       # Hero, About, Journey, FeaturedProjects, OtherProjects, GithubStats, LearningLog, Contact
│       ├── components/ui/             # SectionHeading, Reveal, Button, Tag, Loader, SkillIcon
│       ├── pages/                     # HomePage, ArchivePage, NotFoundPage
│       └── __tests__/                 # Header, Journey, Contact tests
└── backend/
    ├── requirements.txt / requirements-dev.txt
    ├── pyproject.toml      # ruff + pytest config
    ├── .env.example
    ├── app/
    │   ├── main.py         # app factory, CORS, routers, rate limiter
    │   ├── config.py       # Settings (environment variables)
    │   ├── routers/        # health, projects, github, contact
    │   ├── schemas/        # Pydantic models: project, github, contact
    │   └── services/       # content_loader, github_service, email_service
    └── tests/              # test_health, test_projects, test_github, test_contact
```

## 4. Frontend

**Routes**

| Path | Page |
|---|---|
| `/` | Home: Hero → 01 About → 02 Journey → 03 Featured Work → Other Projects → GitHub Activity → Learning Log → 04 Get In Touch |
| `/archive` | Table of all projects, sortable by year |
| `*` | 404 page |

**Data flow**
- `useProjects` renders the bundled `projects.json` immediately, then refreshes from `/api/projects` in the background.
- `useGithubStats` waits up to 20 s, showing a skeleton. The section hides if the API fails.
- The contact form waits up to 60 s. After 5 s it shows "Waking up the server…". It treats a send as successful only when the API returns `{"ok": true}`. If `VITE_API_URL` isn't set, it shows a direct email link instead of the form.

**Design system** (tokens in `src/styles/index.css`)

| Token | Value | Use |
|---|---|---|
| bg | `#0B0F14` | page background |
| surface / surface-2 | `#121821` / `#1A2230` | cards, panels |
| text / heading | `#A9B4C2` / `#E8EDF3` | body / headings |
| accent | `#FFB547` | links, numbers, buttons, active tab |

Fonts: Space Grotesk (headings), Inter (body), JetBrains Mono (labels). Animations respect `prefers-reduced-motion`.

## 5. Backend API

Base path `/api`, JSON only.

| Method & path | Purpose | Responses |
|---|---|---|
| `GET /api/health` | Health check / wake-up | `200 {"status":"ok"}` |
| `GET /api/projects` | All projects. Optional filters: `featured`, `category`, `tech` | `200 [Project]` |
| `GET /api/projects/{slug}` | One project | `200 Project` · `404` |
| `GET /api/github/stats` | Repos, stars, followers, top languages, contributions (contributions only if `GITHUB_TOKEN` is set) | `200` · `503` if GitHub is down and nothing is cached |
| `POST /api/contact` | `{name, email, message, website}`; `website` is a hidden honeypot | `200 {"ok":true}` · `422` invalid · `429` rate limited · `502` email provider failed |

**Behaviour**
- **Content:** `projects.json` is validated with Pydantic at startup. If it's invalid, the app refuses to start.
- **GitHub stats:** cached in memory for 1 hour. One fetch at a time (async lock). After a failure it waits 10 minutes before retrying and serves the stale cache meanwhile.
- **Contact:** 5 messages per hour per IP. The IP is the right-most `X-Forwarded-For` entry, which is added by Render's proxy and can't be faked by the client. HTML tags are stripped and the email is sent as plain text with `reply_to` set to the sender.
- **CORS:** only origins in `ALLOWED_ORIGINS`. `/docs` is disabled in production.

**Environment variables** (`backend/.env.example`)

| Variable | Description |
|---|---|
| `ENV` | `development` or `production` |
| `ALLOWED_ORIGINS` | Comma-separated frontend URLs |
| `GITHUB_USERNAME` | `terseer333` |
| `GITHUB_TOKEN` | Optional read-only token (raises the rate limit, enables contributions) |
| `RESEND_API_KEY` | Resend API key |
| `CONTACT_TO_EMAIL` | Where contact messages are delivered |
| `CONTACT_FROM_EMAIL` | Sender address (`onboarding@resend.dev` until a domain is verified) |
| `CONTENT_DIR` | Path to `/content` (`../content`) |

Frontend: `VITE_API_URL` is the public URL of the backend.

## 6. Updating content

Edit the JSON files in `/content` and push. Vercel rebuilds the frontend, and Render redeploys the backend; `render.yaml` watches both `backend/**` and `content/**`. Any value starting with `TODO` is treated as missing and hidden.

Images go in `frontend/public/images/` (projects: 16:10 `.webp`; portrait: square `portrait.webp`).

## 7. Local development

**Backend**
```bash
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt -r requirements-dev.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

**Frontend** (new terminal)
```bash
cd frontend
npm install
cp .env.example .env
npm run dev          # http://localhost:5173, proxies /api → localhost:8000
```

**Checks**
```bash
# backend
ruff check . && ruff format --check . && pytest
# frontend
npm run lint && npm test && npm run build
```

## 8. Deployment

Deploy the backend first, because the frontend needs its URL.

**1. Backend → Render**
1. Render → **New → Blueprint** → select the `Jakpera` repo. It reads `render.yaml`.
2. Set the secret variables: `ALLOWED_ORIGINS` (your Vercel URL, which you can add after step 2), `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, and optionally `GITHUB_TOKEN`.
3. Check `https://<service>.onrender.com/api/health` returns `{"status":"ok"}`.

**2. Frontend → Vercel**
1. Vercel → **Add New → Project** → import `Jakpera`.
2. Root Directory: `frontend`. Framework: Vite. Build: `npm run build`. Output: `dist`.
3. Keep **"Include files outside the root directory"** enabled, because the frontend needs `/content`.
4. Environment variable: `VITE_API_URL=https://<service>.onrender.com`.
5. Deploy, then put the Vercel URL into Render's `ALLOWED_ORIGINS`.

**3. After deploying**
- Set `seo.url` in `content/site.json`.
- Update `frontend/public/robots.txt` and `sitemap.xml` if the domain isn't `jakpera.vercel.app`.
- Add the live link to this README.

## 9. Credits & licence

- Fonts: Space Grotesk, Inter, JetBrains Mono (SIL OFL) via Fontsource. Icons: Lucide (ISC).
- Code licensed under MIT. See `LICENSE`.
