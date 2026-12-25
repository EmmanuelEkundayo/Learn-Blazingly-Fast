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
| **Vendor manual chunks** | `vendor-core`, `vendor-d3`, `vendor-framer`, `vendor-monaco`, `vendor-export` — cache-friendly long-lived bundles. |

---

## 2. Frontend

### 2.1 Routing (`src/App.jsx`)

React Router v7 (library mode). All routes are lazy-loaded and wrapped in `Layout` (navbar, footer, search palette, onboarding):

| Route | Page | Notes |
| :--- | :--- | :--- |
| `/` | `Home` | Hero, daily challenge, domain entry points |
| `/browse` | `Browse` | Faceted search/filter over all concepts |
| `/concept/:slug`, `/concepts/:slug` | `Concept` | Card → Visualization → Exercise loop |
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
- **Catalog loading** — dynamic `import()` of `data/concepts/index.js` + `data/projects/index.js` into their stores, wrapped in try/catch.

### 2.2 State (Zustand)

| Store | File | Responsibility | Persistence |
| :--- | :--- | :--- | :--- |
| `useConceptStore` | `store/conceptStore.js` | In-memory concept catalog; `getBySlug` (id-or-slug, strips `-NN` suffix), domain/category filters, search | No (rebuilt each load) |
| `useProjectStore` | `store/projectStore.js` | Same pattern for projects | No |
| `useProgressStore` | `store/progressStore.js` | Viewed/completed concepts, streaks, roadmap progress, leaderboard opt-in, support-modal state | **localStorage** (`persist` middleware) |
| `useNotesStore` | `store/notesStore.js` | Per-concept user notes | **localStorage** |

> ⚠️ **Slugs are the source of truth.** URLs, progress keys, roadmap `concepts` arrays, project `concepts_used`, and `related` links all use **slugs** (not ids). `validate_concepts.js` enforces this.

### 2.3 Content layer (`src/data/`)

```text
data/
├── concepts/          # 556 JSON files + index.js (eager glob → single chunk)
├── projects/          # 77 JSON files + index.js
├── cheatsheets/       # 51 JS modules (const sheet = {...}) + index.js
├── roadmaps/index.js  # 8 roadmap objects with phases[]
└── mathTricks/index.js
```

`index.js` files use `import.meta.glob('./*.json', { eager: true })` so Vite bundles the whole catalog into **one lazy chunk** loaded after first paint.

### 2.4 Visualization engines (`src/components/visualizations/`)

14 self-contained engines + shared playback UI. Each receives `config` from the concept's `visualization` field:

| Engine | Concept `type` | Used for (count) |
| :--- | :--- | :--- |
| `TimelineStep` | `timeline-step` | Step sequences — rollouts, transactions, backprop (224) |
| `ArchDiagram` | `architecture-diagram` | Multi-tier system topologies (79) |
| `ArrayBars` | `array-bars` | Array algorithm animations (35) |
| `StateDiagram` | `state-diagram` | State machines, lifecycles (32) |
| `MatrixGrid` | `matrix-grid` | 2D DP tables (31) |
| `TreeCanvas` | `tree-canvas` | BST/AVL/Trie traversals (30) |
| `HeatmapGrid` | `heatmap-grid` | Attention/correlation heatmaps (28) |
| `GraphCanvas` | `graph-traversal` | BFS/DFS/Dijkstra (24) |
| `LossLandscape` | `loss-landscape` | Gradient descent (22) |
| `DecisionBoundary` | `decision-boundary` | Classifiers (21) |
| `ArrayPointers` | `array-pointers` | Two-pointer/sliding-window (10) |
| `NeuralNetDiagram` | `neural-net-diagram` | Layer topology (7) |
| `ClusterPlot` | `cluster-plot` | k-means etc. (7) |
| `VectorSpace` | `vector-space` | Embeddings (6) |

**Playback contract:** engines hook into `StepControls.jsx` (play/pause, prev/next, 0.5×–3× speed, scrub, annotation panel). The `useVisualization(totalSteps)` hook provides step state. Play/Reset must call `setInternalStep` (a past bug called an undefined `setStep` and crashed ~91 ML concepts — don't regress this).

### 2.5 Exercise engines (`src/components/exercises/`)

Five registered types (exported from `exercises/index.js`, rendered by `pages/Concept.jsx`):

| Type | Component | What it does |
| :--- | :--- | :--- |
| `fill-in-the-blank` | `FillInBlank` | Monaco + Pyodide; validates via `test_code` asserts |
| `code-completion` | (via FillInBlank path) | Complete the snippet |
| — | `SpotTheBug` | Click the buggy line, pick the diagnosis |
| — | `OrderSteps` | Drag-order pseudocode steps |
| — | `TraceOutput` | Predict return value/output with state trace |
| — | `ComplexityQuiz` | Pick Big-O time/space |

**Python runs in the browser** via Pyodide (WASM) — no server round-trip. **JavaScript runs sandboxed**: `utils/sandbox.js` posts code into an `<iframe sandbox="allow-scripts">` and tears the frame down after each run (no DOM/cookie/localStorage access). The Playground also runs **TypeScript** (compiled by Monaco, then sandboxed as JavaScript) and **SQL, C, C++, Ruby and Lua** in WebAssembly (`workers/languages.worker.js`); `utils/runCode.js` is the single entry point.

**AI hints** (`POST /api/hint`): browser sends only exercise fields; the Anthropic prompt/model are built server-side in `api/_lib/hint.js` so the API key is never exposed and the endpoint can't be used as a general proxy. See [API.md](API.md).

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
| Entry | `server/index.js` (Express, port **3001**) | `api/v1/*.js` + `api/hint.js` + `api/og.js` (Vercel serverless) |
| Proxy | Vite dev proxy (`vite.config.js`) forwards `/api/v1/reviews`, `/api/v1/leaderboard`, `/api/hint` → `:3001` | `vercel.json` rewrites |
| Storage | JSON files under `./data` & `./server/data` | Upstash Redis (`KV_REST_API_URL`/`TOKEN`); **503 if unconfigured** |
| Shared logic | — | `api/_lib/` (`store.js`, `hint.js`, `admin.js`) |

**Security posture (both sides):**
- `helmet` security headers; rate limits (general API limiter + stricter write limiter + hint limiter)
- Body size caps (`10kb` general, `32kb` hint)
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
4. Render <GraphCanvas config={visualization.config} />  // lazy chunk if cold
5. User hits Play → StepControls / useVisualization steps through config
6. User attempts exercise → FillInBlank runs test_code in Pyodide
   ├── pass → progressStore.recordAttempt(slug, true), confetti, streak++
   └── fail → try again; optional POST /api/hint for an AI nudge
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
| Add a visualization type | New component in `src/components/visualizations/`, export from `index.js`, map type in `pages/Concept.jsx` |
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
