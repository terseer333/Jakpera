# Jakpera — Build Handoff Report (v1)

## 1. §9 Quality Requirements Checklist

### Functional
- [x] **All sections in §6.3 render from `/content` JSON with no hard-coded personal text in components** — `Hero`, `About`, `Journey`, `FeaturedProjects`, `OtherProjects`, `LearningLog`, `Contact`, `SocialRail`, `EmailRail`, `Footer`, and `ArchivePage` all read from `@content/*.json`.
- [x] **Site is fully usable with the backend offline** — Bundled `projects.json` renders immediately; `GithubStats` hides cleanly without throwing errors when `/api/github/stats` is unavailable or `VITE_API_URL` is unset.
- [~] **Contact form end-to-end locally** — Backend `/api/contact` validation, HTML sanitization, honeypot blocking, provider 502 handling, and 5/hr rate limiting (`X-Forwarded-For`) are verified in `backend/tests/test_contact.py` with `respx` mocking Resend; frontend validation, submit-disabled state, and success/error `aria-live` announcements are verified in `frontend/src/__tests__/Contact.test.jsx`. Live delivery against `api.resend.com` was not executed because no real `RESEND_API_KEY` is configured in this repo.
- [x] **`/archive` and 404 page work on direct load** — Verified directly in headless Chrome against `vite preview` and configured via `frontend/vercel.json` SPA rewrite (`/(.*) -> /index.html`).

### Responsive
- [x] **No horizontal scroll at `360px`, `390px`, `768px`, `1024px`, `1440px`** — Verified in headless Chrome across `/`, `/archive`, and `/this-route-does-not-exist` (`scrollWidth <= innerWidth` at all 5 widths).
- [x] **Featured projects, Journey tabs, and nav adapt as described in §6.3** — Mobile dimmed-background featured project cards, horizontal scrollable tabs on mobile / vertical tabs on desktop, right-side focus-trapped mobile nav drawer below `768px`, and desktop fixed social/email rails at `md+`.

### Accessibility
- [x] **Skip-to-content link; one `<h1>`; logical heading order; landmarks (`header`, `nav`, `main`, `footer`)** — Verified across `/`, `/archive`, and 404 routes.
- [x] **Every interactive element is keyboard reachable with a visible focus ring (accent outline)** — Global `:focus-visible` accent outline in `frontend/src/styles/index.css` plus arrow/Home/End keyboard navigation on Journey tabs and focus trap + Esc close on MobileMenu.
- [x] **All images have meaningful alt text; decorative icons are `aria-hidden`** — Verified (`Lighthouse Accessibility: 100`).
- [x] **Reduced motion is respected (§5.4)** — `usePrefersReducedMotion` + CSS `@media (prefers-reduced-motion: reduce)` disable Loader, typing effect, Hero stagger, and Reveal animations.

### Performance / SEO
- [x] **Lighthouse (mobile) >= 90 in Performance, Accessibility, Best Practices, and SEO on production build** — Achieved **94 / 100 / 100 / 100** (details below).
- [x] **Project images are WebP/AVIF, lazy-loaded below the fold, with explicit `width`/`height`** — All project screenshots are `800x500` `.webp` (`loading="lazy"`) and portrait placeholder is `400x400` `.webp`.
- [x] **`<title>`, meta description, Open Graph + Twitter card tags, canonical URL, `robots.txt`, `sitemap.xml`** — Present in `HomePage.jsx`, `ArchivePage.jsx`, and `frontend/public/`.
- [x] **Initial JS bundle < 200 KB gzipped** — Entry JS bundle is **98.01 kB gzipped** (`310.24 kB` raw).

### Code Quality
- [x] **`npm run lint` and `npm run test` pass with zero errors in `/frontend`** — ESLint (`no-console`, `react-hooks`, `jsx-a11y`) passes with 0 errors/warnings; 8/8 Vitest tests pass across `Header.test.jsx`, `Journey.test.jsx`, `Contact.test.jsx`.
- [x] **`ruff check .`, `ruff format --check .`, and `pytest` pass in `/backend`** — Ruff check & format check pass; 14/14 pytest tests pass (`test_health.py`, `test_projects.py`, `test_github.py`, `test_contact.py`).
- [x] **No `console.log` left in frontend; no unused dependencies** — Enforced by ESLint `no-console: error`.

---

## 2. Mobile Lighthouse Scores & Bundle Size

Measured on production build (`npm run build` + `vite preview --host 127.0.0.1 --port 4182`) with mobile Lighthouse:

- **Performance**: **94** (`FCP: 0.8 s`, `LCP: 0.8 s`, `TBT: 280 ms`, `CLS: 0.003`, `Speed Index: 1.1 s`)
- **Accessibility**: **100**
- **Best Practices**: **100**
- **SEO**: **100**

Production bundle sizes (`frontend/dist/assets/`):
- Entry JS (`index-*.js`): **310.24 kB** raw / **98.01 kB** gzipped
- Lazy `motion/react` chunk (`react-*.js`): **66.41 kB** raw / **23.55 kB** gzipped
- Lazy `ArchivePage-*.js`: **3.83 kB** raw / **1.44 kB** gzipped
- Lazy `NotFoundPage-*.js`: **0.74 kB** raw / **0.43 kB** gzipped
- CSS (`index-*.css`): **44.48 kB** raw / **10.54 kB** gzipped

---

## 3. `TODO:` Items for the Owner to Fill In

### `/content/site.json`
- `fullName`: `"TODO: full name"`
- `bio[0]` and `bio[1]`: `"TODO: paragraph 1..."`, `"TODO: paragraph 2..."`
- `email`: `"TODO: email"`
- `socials`: LinkedIn, X, YouTube URLs (`"TODO: ..."` — GitHub `https://github.com/terseer333` is already set)
- `seo.description`: `"TODO: concise SEO description..."`
- `seo.url`: `"TODO: production site URL"` (also update `frontend/public/robots.txt` and `frontend/public/sitemap.xml` once deployed)

### `/content/journey.json`
- `learn2earn`: `url`, `start` (`YYYY-MM`), and 3 `points` bullets (`"TODO: ..."`)
- `paypal-ai-hackathon-2026`: `url` and 2 `points` bullets (`"TODO: ..."`)

### `/content/projects.json`
- `weddinghub`: `summary`, second highlight, `links.github`, `links.live`
- `ascii-art-web`: `summary`, `highlights[0]`, `links.github`, `links.live`
- `dispute-autopilot`: `summary` details, second highlight, `tech`, `links.github`, `links.live`
- `jimmy`: `summary`, `highlights[0]`, `links.github`, `links.live`
- `todo-other-project-1` & `todo-other-project-2`: replace with real non-featured projects (or remove if not needed yet)

### `/content/skills.json`
- `"AI-native workflow"`: `["TODO: AI-native tools & workflows"]`

### `/content/learning-log.json`
- Both starter entries have `topic` and `note` marked `"TODO: ..."`

### `/frontend/public/`
- `frontend/public/resume.pdf`: Replace placeholder PDF with your real résumé.
- `frontend/public/og-image.png`: Replace `1200x630` placeholder social card if desired.
- `frontend/public/images/portrait.webp`: Replace `400x400` placeholder with your portrait photo.
- `frontend/public/images/projects/*.webp`: Replace `800x500` placeholder screenshots (`weddinghub.webp`, `ascii-art-web.webp`, `dispute-autopilot.webp`, `jimmy.webp`, `placeholder.webp`).

---

## 4. Deviations from Spec

All deviations and their rationales are documented in [`DECISIONS.md`](./DECISIONS.md):
1. `.webp` project images (aligning §4 with §9 performance rules).
2. Added `robots.txt`, `sitemap.xml`, and `images/portrait.webp` in `frontend/public/`.
3. Two `TODO:` non-featured project slots in `content/projects.json`.
4. Standard Python `__init__.py` package files in backend subdirectories.
5. `hasConfiguredApi` guard + SEO/mailto fallbacks when `TODO` placeholders are present.
6. Dynamic `motion/react` import on scroll in `Reveal.jsx`, CSS Hero stagger, and `content-visibility: auto` for mobile Lighthouse >= 90.

---

## 5. Exact Commands to Run Locally

Terminal 1 — Backend:
```bash
cd /home/jimmy/Jakpera/backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt -r requirements-dev.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

Terminal 2 — Frontend:
```bash
cd /home/jimmy/Jakpera/frontend
npm install
cp .env.example .env
npm run dev
```

Verification commands:
```bash
# Backend
cd /home/jimmy/Jakpera/backend && .venv/bin/ruff check . && .venv/bin/ruff format --check . && .venv/bin/pytest -v

# Frontend
cd /home/jimmy/Jakpera/frontend && npm run lint && npm run test && npm run build
```

---

## 6. Known Issues & Suggested v2 Items

- **Live email delivery**: Needs `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, and a verified sender domain in `CONTACT_FROM_EMAIL` configured in Render before production use.
- **Unauthenticated GitHub rate limits**: `contributions_last_year` returns `null` (card hidden cleanly) unless a read-only `GITHUB_TOKEN` is set on Render; unauthenticated GitHub REST calls are limited to 60 req/hr per IP (mitigated by the 1-hour in-memory cache).
- **Suggested v2 items**:
  - Dedicated project case-study detail pages (`/projects/:slug` backed by `GET /api/projects/{slug}`)
  - Light/dark theme toggle
  - Optional AI portfolio Q&A assistant (explicitly excluded from v1)
  - Real project screenshots and custom domain setup for `sitemap.xml` / `robots.txt` / Resend DNS
