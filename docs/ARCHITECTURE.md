# 🏗️ Architecture

How **Learn Blazingly Fast** is put together — from the browser to the serverless functions.

> **Audience:** contributors who want to change behavior (not just content).
> For content authoring (JSON schemas), see [CONCEPT_SCHEMA.md](CONCEPT_SCHEMA.md).
> For a visual mindmap, see [../MINDMAP.md](../MINDMAP.md).

---

## 1. Big picture

```text
┌─────────────────────────────────────────────────────────────────────┐
│                          BROWSER (React 18)                        │
│                                                                     │
│  App.jsx ── lazy routes ──► pages/* (Home, Browse, Concept, …)      │
│     │                                                               │
│     ├── Zustand stores (concept, project, progress, notes)          │
│     │      ▲                                                        │
│     │      └── catalogs loaded once from src/data/*/index.js        │
│     │                                                               │
│     ├── Visualization engines (14) + StepControls playback         │
│     ├── Exercise engines (5) + Monaco + Pyodide (WASM Python)       │
│     └── utils/sandbox.js  (JS runs in sandboxed <iframe>)           │
│                                                                     │
│  fetch() ── /api/* ──► Vite dev proxy ──► Express :3001 (dev)       │
│                   └──► Vercel serverless functions (prod)           │
└─────────────────────────────────────────────────────────────────────┘
```

**Key design choices**

| Choice | Why |
| :--- | :--- |
| **JSON-as-JS content modules** | 556 concept files are bundled at build time into one lazy catalog chunk (`import.meta.glob`) — one network request instead of ~556. |
| **Dual backend (Express + Vercel functions)** | Express for local dev (`server/index.js`); serverless functions in `api/` for production. Shared logic lives in `api/_lib/`. |
| **localStorage-only progress** | No accounts/auth. Progress, streaks, notes, and certificates persist client-side (by design — auth was removed 2026-09-09). |
| **Lazy route code-splitting** | Monaco, D3, framer-motion etc. only load on routes that need them; `Layout` holds the Suspense boundary so nav stays instant. |
| **Vendor manual chunks** | `vendor-core`, `vendor-framer`, `vendor-monaco`, `vendor-export` — cache-friendly long-lived bundles. |

---

## 2. Frontend

### 2.1 Routing (`src/App.jsx`)

React Router v7 (library mode). All routes are lazy-loaded and wrapped in `Layout` (navbar, footer, search palette, onboarding):

| Route | Page | Notes |
| :--- | :--- | :--- |
| `/` | `Home` | Hero, daily challenge, domain entry points |
| `/browse` | `Browse` | Faceted search/filter over all concepts |
| `/concept/:slug`, `/concepts/:slug` | `Concept` | Card → Visualization → Exercise loop |
| `/problems`, `/problem/:slug`, `/problem/:slug/zine` | `Problems`, `Problem`, `ProblemZine` | LeetCode solutions that run step by step, and system designs |
| `/projects`, `/project/:slug` | `Projects`, `Project` | Guided build projects |
| `/playground` | `Playground` | Free-form editor for Python, JS, TS, SQL, C, C++, Ruby and Lua (Java is copy-only) |
| `/roadmaps`, `/roadmaps/:slug` | `Roadmaps`, `Roadmap` | Career paths with progress + certificates |
| `/cheatsheets`, `/cheatsheets/:id` | `CheatSheets`, `CheatSheet` | Syntax refs, PDF and Markdown export |
| `/zines`, `/zine/:slug` | `Zines`, `Zine` | 8-page zine for every concept, built from its lesson; PDF as a booklet or a one-sheet fold |
| `/math`, `/math/:slug` | `MathTricks`, `MathTrick` | Animated math (Pyodide/matplotlib) |
| `/leaderboard` | `Leaderboard` | Opt-in public rankings |
| `/notes`, `/certificates`, `/testimonials`, `/review` | supporting pages | |
| `/stats` | `Stats` | Public open-analytics dashboard |
| `*` | redirect → `/` | |

`App.jsx` also boots:
- **Analytics** (`initAnalytics()` → PostHog + GoatCounter, see [ANALYTICS_GUIDE](ANALYTICS_GUIDE.md))
- **Catalog loading** — dynamic `import()` of `data/concepts/index.js`, `data/projects/index.js` and `data/problems/index.js` into their stores, wrapped in try/catch.

### 2.2 State (Zustand)

| Store | File | Responsibility | Persistence |
| :--- | :--- | :--- | :--- |
| `useConceptStore` | `store/conceptStore.js` | In-memory concept catalog; `getBySlug` (id-or-slug, strips `-NN` suffix), domain/category filters, search | No (rebuilt each load) |
| `useProjectStore` | `store/projectStore.js` | Same pattern for projects | No |
| `useProblemStore` | `store/problemStore.js` | The problem catalog: titles and summaries; a page loads the rest of its problem itself | No |
| `useProgressStore` | `store/progressStore.js` | Viewed/completed concepts, streaks, roadmap progress, leaderboard opt-in, support-modal state | **localStorage** (`persist` middleware) |
| `useNotesStore` | `store/notesStore.js` | Per-concept user notes | **localStorage** |

> ⚠️ **Slugs are the source of truth.** URLs, progress keys, roadmap `concepts` arrays, project `concepts_used`, and `related` links all use **slugs** (not ids). `validate_concepts.js` enforces this.
>
> A problem may share its slug with a concept (`lru-cache`), so progress and notes store it as `problem/<slug>`. Use `lessonKey` and `lessonPath` from `utils/lesson.js`.

### 2.3 Content layer (`src/data/`)

```text
data/
├── concepts/          # 556 JSON files + index.js (eager glob → single chunk)
├── problems/          # generated by `npm run problems`: catalog.json + one JSON file per problem
├── projects/          # 77 JSON files + index.js
├── cheatsheets/       # 51 JS modules (const sheet = {...}) + index.js
├── roadmaps/index.js  # 8 roadmap objects with phases[]
└── mathTricks/index.js
```

`index.js` files use `import.meta.glob('./*.json', { eager: true })` so Vite bundles the whole catalog into **one lazy chunk** loaded after first paint. Problems are the exception: only `catalog.json` loads up front, and each problem is its own chunk.

**Problems are built from Python.** Each one is a commented solution in `content/problems/` or `content/designs/` ([format](PROBLEM_FORMAT.md)). `scripts/build_problems.py` runs its tests and then traces it with `src/utils/tracer/tracer.py`, which turns the variables into frames for `utils/scenes/frames.js`. The problem page runs the same `tracer.py` in Pyodide when a learner tries their own input (`utils/tracer/index.js`), so both always draw the same pictures.

### 2.4 Visualizations (`src/utils/scenes/`, `src/utils/frames/`)

Every picture is drawn by plain functions that return a list of shapes, so the lesson page, slides, video and zines all show the same thing.

| Piece | Job |
| :--- | :--- |
| `utils/frames/*` | Run an algorithm and return one frame per step (195 concepts, `config.frames`) |
| `utils/scenes/frames.js` | Draws frames: arrays, tables, bars, graphs, plots |
| `utils/scenes/{flows,data,shapes}.js` | The other scene kinds: request flows, code, timelines, … (361 concepts, `config.scene`) |
| `utils/scenes/index.js` | `getScene`, `drawScene`, `sceneSize`, and `sceneAt` (the 0..1 clock for clips) |
| `components/visualizations/SceneViz.jsx` | The player on the page; `SceneSvg.jsx` paints the shapes, `StepControls.jsx` is the playback bar |
| `utils/visualizerPlayback.js` | Paints the same scene on a canvas for slides and video |

Each scene has a wide and a narrow layout; the player picks one from the space it has. The field reference is in [CONCEPT_SCHEMA.md](CONCEPT_SCHEMA.md#visualization).

### 2.5 Exercise engines (`src/components/exercises/`)

Five registered types (exported from `exercises/index.js`, rendered by `pages/Concept.jsx` and, on problem pages, by `components/lesson/`):

| Type | Component | What it does |
| :--- | :--- | :--- |
| `fill-in-the-blank` | `FillInBlank` | Monaco + Pyodide; validates via `test_code` asserts |
| `code-completion` | (via FillInBlank path) | Complete the snippet |
| — | `SpotTheBug` | Click the buggy line, pick the diagnosis |
| — | `OrderSteps` | Drag-order pseudocode steps |
| — | `TraceOutput` | Predict return value/output with state trace |
| — | `ComplexityQuiz` | Pick Big-O time/space |

**Python runs in the browser** via Pyodide (WASM) — no server round-trip. **JavaScript runs sandboxed**: `utils/sandbox.js` posts code into an `<iframe sandbox="allow-scripts">` and tears the frame down after each run (no DOM/cookie/localStorage access). The Playground also runs **TypeScript** (compiled by Monaco, then sandboxed as JavaScript) and **SQL, C, C++, Ruby and Lua** in WebAssembly (`workers/languages.worker.js`); `utils/runCode.js` is the single entry point.

**Hints** are written by hand in each concept's `exercise.hints` (at least two, gentlest first) and shown one at a time. No server call.

### 2.6 Cross-cutting UI (`src/components/ui/`)

- `Layout.jsx` — route shell + Suspense + navbar/footer
- `ErrorBoundary.jsx` — catches render crashes (wraps the whole route tree)
- `SearchPalette.jsx` — fuzzy search (Fuse.js), keyboard nav, type facets
- `SEO.jsx` — `react-helmet-async` OG/Twitter meta per page
- `OnboardingTour.jsx` / `OnboardingTrigger.jsx` — 5-step first-run tour
- `SupportModal`, `NameModal`, `AdminReviewModal`, `TikTokCarouselModal`, …

---

## 3. Backend

Two interchangeable implementations of the **same API surface** (see [API.md](API.md)):

| | Local dev | Production |
| :--- | :--- | :--- |
| Entry | `server/index.js` (Express, port **3001**) | `api/v1/*.js` + `api/og.js` (Vercel serverless) |
| Proxy | Vite dev proxy (`vite.config.js`) forwards `/api/v1/reviews`, `/api/v1/leaderboard` → `:3001` | `vercel.json` rewrites |
| Storage | JSON files under `./data` & `./server/data` | Upstash Redis (`KV_REST_API_URL`/`TOKEN`); **503 if unconfigured** |
| Shared logic | — | `api/_lib/` (`store.js`, `admin.js`) |

**Security posture (both sides):**
- `helmet` security headers; rate limits (general API limiter + stricter write limiter)
- Body size caps (`10kb`)
- Input sanitization (`sanitizeString`/`sanitizeInt`/email regex); no PII stored in reviews beyond what's needed
- CORS allowlist via `ALLOWED_ORIGINS`
- Admin routes (`/reviews/admin`, `PATCH`, `DELETE`) require `REVIEWS_ADMIN_TOKEN` (constant-time compare; disabled until set)
- Vercel adds HSTS, X-Frame-Options DENY, etc. via `vercel.json` headers

---

## 4. Data flow: opening a concept page

```text
1. URL /concept/dijkstra
2. Concept.jsx → useConceptStore.getBySlug('dijkstra')   // catalog already loaded
3. Render card (intuition, analogy, complexity, gotchas)
4. Render <SceneViz {...visualization} />
5. User hits Play → StepControls steps through the scene
6. User attempts exercise → FillInBlank runs test_code in Pyodide
   ├── pass → progressStore.recordAttempt(slug, true), confetti, streak++
   └── fail → try again; optional hints from exercise.hints
7. progressStore persists to localStorage (no network)
```

---

## 5. Build & quality pipeline

```text
npm run lint        → ESLint flat config (JS + TS sections), 0 errors target
npm run typecheck   → tsc --noEmit (TS migration in progress; plain JS still works)
npm test            → Vitest (jsdom) — unit tests colocated as *.test.js
npm run test:e2e    → Playwright (chromium) — e2e/, auto-starts dev server
node scripts/validate_concepts.js        → schema + cross-ref validation (556)
node scripts/validate_prerequisites.js   → prerequisite graph validation
npm run problems    → runs, checks and builds the problems (Python 3.12+)
npm run build       → Vite/Rolldown build, manual vendor chunks
```

**Vite config highlights** (`vite.config.js`):
- `@` → `./src` alias
- Vitest config inline (`jsdom`, globals, `src/test/setup.js` polyfills)
- Dev proxy for API routes
- `build.rolldownOptions.output.manualChunks` for vendor splitting

**CI:** `.github/workflows/social-autopost.yml` (opt-in social posting). Tests are expected to pass locally before PR (see [TESTING.md](TESTING.md)).

---

## 6. Social autopost pipeline (optional subsystem)

```text
scripts/social/
├── autopost.js     # CLI: run | plan | status (cron/launchd/GitHub Actions entry)
├── config.js       # intervals, enabled platforms (from .env)
├── queue.js        # picks due concepts from a ledger
├── render.js       # drives the real TikTokCarouselModal via headless Playwright
├── tokens.js       # OAuth token storage/rotation (gitignored .social/)
├── cloud.js        # GitHub Actions helpers (secrets setup, due-check)
└── platforms/      # tiktok.js, youtube.js, pinterest.js publishers
```

Captions live in `src/utils/socialCaptions.js` (DOM-free). State lives in gitignored `.social/`. Full guide: [social-autopost.md](social-autopost.md).

---

## 7. Where to make common changes

| I want to… | Start here |
| :--- | :--- |
| Add a concept | `src/data/concepts/<slug>-01.json` → validate with `scripts/validate_concepts.js` ([schema](CONCEPT_SCHEMA.md)) |
| Add a LeetCode problem or system design | `content/problems/` or `content/designs/`, then `npm run problems` ([format](PROBLEM_FORMAT.md)) |
| Add a visualization type | New kind in `src/utils/scenes/` (or a run in `src/utils/frames/`), then add it to [the schema](CONCEPT_SCHEMA.md#visualization) |
| Change a route | `src/App.jsx` (+ page in `src/pages/`) |
| Change progress/streak logic | `src/store/progressStore.js` |
| Add an API endpoint | Mirror in **both** `server/index.js` **and** `api/v1/` (keep shapes identical) |
| Change search behavior | `src/utils/search.js` + `SearchPalette.jsx` |
| Add a cheatsheet | `src/data/cheatsheets/<topic>.js` → export via `index.js` |
| Fix a broken related/roadmap link | Run `node scripts/validate_concepts.js` — it fails on unknown slugs |
| Tune bundle size | `vite.config.js` → `manualChunks`, and check lazy `import()`s in `App.jsx` |

---

## 8. Further reading

- [DEVELOPMENT.md](DEVELOPMENT.md) — running it locally, env vars, scripts
- [API.md](API.md) — endpoint reference
- [TESTING.md](TESTING.md) — test suites & pre-PR checklist
- [../MINDMAP.md](../MINDMAP.md) — Mermaid architecture mindmap
- [../CONTEXT.md](../CONTEXT.md) — current status & in-flight work
