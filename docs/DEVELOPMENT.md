# 🛠️ Development Guide

Everything you need to run **Learn Blazingly Fast** on your machine and ship changes confidently.

> **Related:** [ARCHITECTURE.md](ARCHITECTURE.md) · [TESTING.md](TESTING.md) · [../CONTRIBUTING.md](../CONTRIBUTING.md)

---

## 1. Prerequisites

| Tool | Version | Notes |
| :--- | :--- | :--- |
| **Node.js** | v18+ (v20+ recommended) | Check with `node -v` |
| **npm** | v9+ | Ships with Node |
| **Git** | any recent | |
| **Playwright browser** | only for E2E | `npx playwright install chromium` |

Optional (social autopost only): `rclone`, platform developer credentials — see [social-autopost.md](social-autopost.md).

---

## 2. Quick start (60 seconds)

```bash
git clone https://github.com/EmmanuelEkundayo/Learn-Blazingly-Fast.git
cd Learn-Blazingly-Fast
npm install
npm run dev
```

Open **http://localhost:5173** — Vite hot-reloads as you edit.

> The frontend proxies `/api/*` to the Express server, but **you don't need the API running** for most UI work. Start it when you touch reviews/leaderboard/hints (step 3).

---

## 3. Running the full stack

Two processes:

| Terminal 1 | Terminal 2 |
| :--- | :--- |
| `npm run dev` — frontend on **:5173** | `npm run server` — API on **:3001** |

```bash
# Terminal 1
npm run dev

# Terminal 2
npm run server
```

Vite (`vite.config.js`) proxies these to `http://localhost:3001`:

- `/api/hint`
- `/api/v1/reviews`
- `/api/v1/leaderboard`

Without the server, those calls fail gracefully (UI shows error states/toasts) — fine for most development.

---

## 4. Environment variables

Copy the template and fill in what you need:

```bash
cp .env.example .env
```

**Almost everything is optional locally.** The app boots with zero config.

| Variable | Required for | Description |
| :--- | :--- | :--- |
| `ANTHROPIC_API_KEY` | AI exercise hints | Server-side only — used by `/api/hint`. Get a key at [console.anthropic.com](https://console.anthropic.com). Without it, hints return 503 (graceful). |
| `REVIEWS_ADMIN_TOKEN` | Review admin panel | Set to a long random value (`openssl rand -hex 24`). Admin (`Ctrl+Option+O`) is **disabled** until set; the `change-me` placeholder is rejected. |
| `ALLOWED_ORIGINS` | CORS (multi-origin) | Comma-separated. Defaults to `http://localhost:5173,http://localhost:3001`. |
| `KV_REST_API_URL` / `KV_REST_API_TOKEN` | Redis persistence | Only needed on Vercel (read-only FS). Locally, JSON files under `./data` are used instead. Upstash integration sets these automatically. |
| `VITE_POSTHOG_KEY` | Product analytics | PostHog project API key (`phc_...`). Public by design (frontend). See [ANALYTICS_GUIDE.md](ANALYTICS_GUIDE.md). |
| `VITE_POSTHOG_HOST` | Analytics region | `https://us.i.posthog.com` or `https://eu.i.posthog.com`. |
| `VITE_GOATCOUNTER_URL` | Open analytics | Public GoatCounter dashboard URL (optional). |
| `PORT` | API port | Express port (default `3001`). |
| `TikTok/YouTube/Pinterest_*` | Social autopost | See [.env.example](../.env.example) and [social-autopost.md](social-autopost.md). |

> **Security notes**
> - Never commit `.env` (it's gitignored).
> - `VITE_*` values are baked into the client bundle — never put secrets there.
> - `ANTHROPIC_API_KEY` and `REVIEWS_ADMIN_TOKEN` are server-only; set them in Vercel env vars for production too.

---

## 5. npm scripts

| Script | What it does |
| :--- | :--- |
| `npm run dev` | Vite dev server (:5173) with hot reload + API proxy |
| `npm run server` | Express API server (:3001) |
| `npm run build` | Regenerates `public/sitemap.xml`, then production build (Vite/Rolldown, vendor chunks) |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | ESLint over the repo (flat config) |
| `npm run typecheck` | `tsc --noEmit` (TS migration in progress — plain JS still works) |
| `npm test` | Vitest run (unit/integration, jsdom) |
| `npm run test:watch` | Vitest watch mode |
| `npm run test:ui` | Vitest UI |
| `npm run test:e2e` | Playwright E2E (builds, then tests the production build on :4174) |
| `npm run test:e2e:ui` | Playwright UI mode |
| `node scripts/validate_concepts.js` | Validate all 556 concept JSONs + cross-references |
| `node scripts/validate_prerequisites.js` | Validate prerequisite graph |
| `npm run social:plan` / `social:run` / `social:status` | Social autopost pipeline |

---

## 6. Project structure

```text
Learn-Blazingly-Fast/
├── index.html              # Vite entry
├── vite.config.js          # plugins, alias @, Vitest config, dev proxy, vendor chunks
├── vitest via vite         # tests configured inline under `test:`
├── playwright.config.js    # e2e/ tests, chromium, webServer auto-start
├── eslint.config.js        # flat config (JS + TS)
├── tsconfig.json           # strict, noEmit, @/* alias
├── vercel.json             # rewrites + security headers (production)
│
├── src/
│   ├── App.jsx             # router + catalog boot + analytics init
│   ├── main.jsx            # React root
│   ├── pages/              # one component per route (18 pages)
│   ├── components/
│   │   ├── visualizations/ # 14 engines + StepControls + index.js
│   │   ├── exercises/      # 5 exercise types + index.js
│   │   └── ui/             # Layout, SearchPalette, SEO, modals, ErrorBoundary
│   ├── data/
│   │   ├── concepts/       # 556 JSON + index.js (single lazy chunk)
│   │   ├── projects/       # 27 JSON + index.js
│   │   ├── cheatsheets/    # 51 JS modules + index.js
│   │   ├── roadmaps/       # index.js (4 roadmaps)
│   │   └── mathTricks/     # index.js
│   ├── store/              # Zustand: concept, project, progress, notes
│   ├── hooks/              # useVisualization, useInterval
│   ├── services/           # analytics.js (PostHog + GoatCounter)
│   ├── utils/              # pyodide, sandbox, seo, shareCard, playback, …
│   └── test/setup.js       # localStorage/sessionStorage polyfills
│
├── server/index.js         # local Express API (dev)
├── api/                    # Vercel serverless functions (prod)
│   ├── v1/                 # reviews, leaderboard, support-status
│   ├── hint.js  og.js      # AI hints, dynamic OG images
│   └── _lib/               # shared: store, hint, admin
│
├── scripts/
│   ├── validate_concepts.js
│   ├── validate_prerequisites.js
│   └── social/             # autopost pipeline
│
├── e2e/                    # Playwright specs (navigation, concept, search, playground)
├── data/                   # local JSON persistence (gitignored runtime data)
└── docs/                   # ← documentation
```

---

## 7. Typical workflows

### Add or edit a concept
```bash
# 1. Create/edit src/data/concepts/<slug>-01.json  (see CONCEPT_SCHEMA.md)
# 2. Validate
node scripts/validate_concepts.js
# 3. Check it renders
npm run dev   # → /browse → search your slug → /concept/<slug>
# 4. Tests + lint before PR
npm test && npm run lint
```

### Change UI behavior
```bash
npm run dev
# edit files under src/ — HMR updates instantly
npm run lint
npm test
```

### Touch the API
```bash
npm run server   # terminal 1 — API :3001
npm run dev      # terminal 2 — frontend :5173
# Remember: production uses api/ (Vercel), not server/index.js.
# Keep endpoint shapes identical in both. See API.md.
```

### Debug the production bundle
```bash
npm run build
npm run preview   # serves dist/ — check network tab, chunk sizes
```

---

## 8. Code conventions

- **ES modules everywhere** (`"type": "module"`); import paths include extensions (`.js`, `.jsx`).
- **Path alias:** `@/` → `src/` (also configure in your editor for go-to-definition).
- **Colocated tests:** `foo.js` → `foo.test.js` next to it.
- **No comments unless asked** is the house rule for generated code — but *existing* code has explanatory comments; match the surrounding style.
- **Dark theme only** — light mode was removed intentionally; don't reintroduce `dark:` toggles.
- **Slugs over ids** in all cross-references (related, roadmaps, projects, URLs).
- **Both backends:** any API change must be mirrored in `server/index.js` **and** `api/`.
- **TS migration:** new code may be `.ts`/`.tsx`; don't block on converting neighbors. `npm run typecheck` must stay green.

---

## 9. Troubleshooting

| Symptom | Fix |
| :--- | :--- |
| `npm run dev` works but reviews/leaderboard fail | Start `npm run server` in a second terminal (port 3001). |
| Hints return 503 | `ANTHROPIC_API_KEY` not set — expected; set it in `.env` if you need hints. |
| Admin review shortcut does nothing | Set `REVIEWS_ADMIN_TOKEN` in `.env` and restart the server. |
| Concept page shows "Concept not found" | Slug mismatch — run `node scripts/validate_concepts.js`. Use slugs, not ids, in `related`/roadmaps/projects. |
| `/browse` says "No concepts match" on direct load | Catalog still loading or `data/concepts/index.js` import failed — check console; ensure `App.jsx` `loadData()` succeeded. |
| Playwright fails to launch | `npx playwright install chromium` |
| Windows path issues in scripts | Use PowerShell-compatible commands; repo scripts are cross-platform Node. |
| Huge number of network requests on home | Should be fixed (catalog is one chunk). If you see ~500 requests, someone reintroduced per-file dynamic imports — check `data/*/index.js`. |
| `npm audit` vulnerabilities | Mostly dev-only / need breaking upgrades — see `CONTEXT.md` for current count. |

---

## 10. Where to go next

- **Understand the system** → [ARCHITECTURE.md](ARCHITECTURE.md)
- **Author content** → [CONCEPT_SCHEMA.md](CONCEPT_SCHEMA.md)
- **Ship safely** → [TESTING.md](TESTING.md)
- **Call the API** → [API.md](API.md)
- **Deploy** → [DEPLOYMENT.md](DEPLOYMENT.md)
