# Architectural & Implementation Decisions

Any deviation from the Jakpera Portfolio Build Specification (v1) is recorded here with its rationale.

## 1. Project Image Format (`.webp` instead of `.png`)
- **Spec reference**: §4 (`projects.json` example shows `/images/projects/weddinghub.png`) vs §9 ("Project images are WebP/AVIF, lazy-loaded below the fold, with explicit width/height").
- **Decision**: Use `.webp` images (`/images/projects/*.webp` and `/images/portrait.webp`) in `content/projects.json`, `frontend/src/components/sections/About.jsx`, and `frontend/public/images/`.
- **Rationale**: Satisfies the §9 Performance requirement for WebP/AVIF images with explicit dimensions (`800x500` for project previews, `400x400` for portrait) while keeping image payloads small.

## 2. Additional Public Static Assets (`robots.txt`, `sitemap.xml`, `images/portrait.webp`)
- **Spec reference**: §3 directory tree vs §6.3 ("portrait slot") and §9 ("`robots.txt`, `sitemap.xml`").
- **Decision**: Added `frontend/public/robots.txt`, `frontend/public/sitemap.xml`, and `frontend/public/images/portrait.webp`.
- **Rationale**: Required by the §6.3 About section portrait slot and §9 SEO checklist.

## 3. Non-featured Placeholder Entries in `content/projects.json`
- **Spec reference**: §0 ("Wherever content is missing, put `TODO: ...`") and §6.3 ("Other Noteworthy Projects: grid of non-featured projects... Filter chips by category").
- **Decision**: Added two clearly marked placeholder entries (`todo-other-project-1` and `todo-other-project-2`, `featured: false`) in `content/projects.json`.
- **Rationale**: Allows the "Other Noteworthy Projects" card grid and category filter chips to render out of the box without inventing personal facts. The owner can replace or remove them before launch.

## 4. Python Package `__init__.py` Files
- **Spec reference**: §3 backend tree lists `app/__init__.py`.
- **Decision**: Added empty `__init__.py` markers in `backend/app/routers/`, `backend/app/schemas/`, `backend/app/services/`, and `backend/tests/`.
- **Rationale**: Standard Python package structure for clean imports and Ruff/pytest discovery.

## 5. Static-Preview API Guard (`hasConfiguredApi`) and SEO/Mailto Fallbacks
- **Spec reference**: §6.4, §8, and §9 (Best Practices / Accessibility / SEO).
- **Decision**:
  - `frontend/src/lib/api.js` exports `hasConfiguredApi = Boolean(BASE_URL) || Boolean(import.meta.env.DEV)`. Background `useProjects` and `useGithubStats` fetches skip calling `/api/...` in production builds when `VITE_API_URL` is empty.
  - `HomePage.jsx` / `ArchivePage.jsx` fall back to `https://jakpera.vercel.app` for canonical/OG URLs and a generated description when `site.json` fields start with `TODO`, and `Contact.jsx` falls back to `mailto:?subject=Portfolio%20Inquiry` when `site.email` is `TODO`.
  - `SocialRail.jsx` and `FeaturedProjects.jsx` render `TODO` links as non-anchor muted elements with `sr-only` labels rather than broken `href="TODO..."` anchors.
- **Rationale**: Prevents 404/500 console errors on static-only previews and ensures 100/100 Lighthouse Accessibility, Best Practices, and SEO while keeping `TODO:` placeholders strictly in `/content/*.json`.

## 6. Animation & Rendering Optimization for Mobile Lighthouse Performance
- **Spec reference**: §2 (`motion`), §5.4 (reveal animations + Hero stagger), §9 (Mobile Lighthouse Performance >= 90, initial JS < 200 KB gzipped).
- **Decision**:
  - `Hero.jsx` implements the 100ms-staggered entrance and `$ whoami` typing effect via CSS `@keyframes` (`hero-enter`, `typing-whoami`) with `prefers-reduced-motion: reduce` support.
  - `Reveal.jsx` uses a shared `IntersectionObserver` (`threshold: 0.15`) and dynamically imports `animate` from `motion/react` when a section enters the viewport.
  - `Journey.jsx` animates the active tab indicator via CSS transitions instead of mounting `motion` synchronously.
  - Below-the-fold `<main > section:not(#top)>` elements use `content-visibility: auto; contain-intrinsic-size: auto 600px;` in `frontend/src/styles/index.css`.
  - `ArchivePage` and `NotFoundPage` are code-split with `React.lazy`.
- **Rationale**: Keeps the initial JS entry chunk under 100 KB gzipped and eliminates initial-load main-thread blocking from off-screen layout and synchronous animation setup.

## 7. Architect Review Fixes (2026-12-01)
- **A1 / A2 — Render free-tier cold-start timeouts & early wake-up** (overrides §6.4 universal 4s timeout):
  - `apiFetch` retains the 4s default timeout, while `Contact.jsx` passes `timeoutMs: 60000` (showing `"Waking up the server — this can take up to a minute on first use…"` after 5s), `useGithubStats.js` passes `timeoutMs: 20000`, and `App.jsx` fires a non-blocking `GET /api/health` (`timeoutMs: 60000`) on mount.
  - **Rationale**: Prevents false timeout errors / duplicate form submissions and premature GitHub section hiding while a Render free instance wakes up.
- **A3 — Strict contact response check & static preview fallback**:
  - `Contact.jsx` treats a submission as successful only when `response?.ok === true` (preventing false success on non-JSON 200 responses returning `null`) and hides the form fields in favor of a direct-email link when `hasConfiguredApi` is false.
- **A4 — Render `buildFilter` in `render.yaml`**:
  - Added `buildFilter.paths` (`backend/**` and `content/**`) so edits to `/content/projects.json` also redeploy the backend service.
- **A5 — `site.json` keys `intro` and `contactBlurb`**:
  - Moved the Hero intro line and Contact blurb out of JSX components into `content/site.json` (`intro`, `contactBlurb`) to keep `/content` as the single source of truth.
- **B1 — Right-most `X-Forwarded-For` IP in `get_client_ip`**:
  - Changed `backend/app/routers/contact.py` to read the right-most `X-Forwarded-For` address appended by Render's proxy so clients cannot spoof the left-most header entry to bypass the 5/hour rate limit.
- **B2 — GitHub refresh `asyncio.Lock` and 10-minute failure cooldown**:
  - Added `asyncio.Lock` and a 600s failure cooldown (`FAILURE_COOLDOWN_SECONDS`) in `GithubService` so failed refreshes do not hammer GitHub's 60 req/hr unauthenticated quota on every visitor request.
- **B3 — Nav-aligned section numbering**:
  - Numbered only the 4 nav sections (`01. About`, `02. Journey`, `03. Featured Work`, `04. Get In Touch`), making `number` optional on `SectionHeading.jsx` and leaving `GitHub Activity` and `Learning Log` un-numbered.
- **B4 — Hero tagline sizing & content**:
  - Updated the Hero secondary heading to display `site.tagline` only (without `site.role`), capped at `clamp(24px, 4vw, 44px)` and `max-w-3xl`.
- **C1 / C2 / C3 / C4 — Polish & correctness nits**:
  - Expanded `@keyframes typing-whoami` target width to `calc(8ch + 2px)` with `pr-0.5` so the caret does not clip the final `"i"` of `$ whoami`.
  - Added `CATEGORY_LABELS` / `formatCategory` in `frontend/src/lib/content.js` (`ai -> "AI"`, `fullstack -> "Full-stack"`, etc.) for `ArchivePage.jsx` and `OtherProjects.jsx`.
  - Updated `email_service.sanitize_plain_text` to strip HTML tags only without entity-escaping plain text (preserving `&` instead of `&amp;`), while still stripping CR/LF newlines from subjects.
  - Replaced `GitFork` with `Activity` from `lucide-react` on the GitHub contributions card.
