# 📌 Working Context — Learn Blazingly Fast

> Living continuity doc. Read this first when resuming work. It captures **what's in
> flight, what's verified, and how to pick up** — so an interrupted session doesn't
> start from a blank slate. Update it at the end of any meaningful work chunk.

**Last updated:** 2027-01-02
**Repo:** `/Users/emmanuelekundayo/Documents/Learning-Platform` (macOS) · branch `main`
**See also:** [`MINDMAP.md`](./MINDMAP.md) for architecture.

---

## Current Status: ✅ Green, Verified & Secure

| Check | Result |
|---|---|
| `npm test` (`vitest run`) | **3553 tests / 28 files passing** |
| `node scripts/validate_concepts.js` | **556 / 556 concepts valid; all related/roadmap/project references resolve** |
| `node scripts/validate_prerequisites.js` | **18 / 18 concepts with prerequisites validated** |
| `npm run problems -- --check` | **295 problems and 27 system designs; 0 files stale** |
| `npm run build` (`vite build`) | **passes**; concept catalog is one lazy chunk, every problem its own; 1919 pages with their own metadata |
| `npm run lint` | **0 errors, 30 warnings** |
| `npm audit` | **8 vulnerabilities** (down from 15; remaining are dev-only or require breaking upgrades) |
| `npm run server` | Express API on port 3001 with auth, Helmet, rate limiting, CORS, input validation |
| `npm run dev` | Frontend on port 5173; `/api/*` proxied to `npm run server` (3001) |
| `npx playwright test` | **30 / 30 passing** outside the playground (port 4174, fresh production build). The 21 playground tests need cdn.jsdelivr.net and were not run to the end on 2027-01-02, because the sandbox blocks it |

---

## What was built & polished (Full Platform Completion)

1. **Concept Pages & Visualization Engine**:
   - Slug/ID resolution in `conceptStore.js` and `projectStore.js` (fixed 404s on related concept links).
   - All 15 visualization types active with `StepControls`, playback controls, annotations, and responsive layout.

2. **Micro-Exercise Engine (All 5 Types)**:
   - `FillInBlank.jsx` — Monaco Editor + Pyodide runtime with term validator fallback.
   - `ComplexityQuiz.jsx` — Interactive Time & Space Big-O selector.
   - `SpotTheBug.jsx` — Line-click bug detection and diagnosis selector.
   - `OrderSteps.jsx` — Interactive pseudocode and algorithm step ordering with visual validation.
   - `TraceOutput.jsx` — Prediction of return values and output with variable state trace.
   - All 5 types registered in `Concept.jsx` and exported from `src/components/exercises/index.js`.

3. **Code Playground (`/playground`)**:
   - Runs Python (Pyodide), JavaScript (sandboxed `<iframe sandbox="allow-scripts">`), TypeScript (Monaco's compiler, then the JS sandbox), SQL (SQLite), C/C++ (Clang), Ruby and Lua. Java is copy-only.
   - Languages are listed in `src/data/playgroundLanguages.js`; `src/utils/runCode.js` picks the runner. SQL, C/C++, Ruby and Lua run in `src/workers/languages.worker.js`, with runtimes from jsDelivr at pinned versions.
   - C++ has no exceptions (`throw`/`try` don't compile), and programs can't read keyboard input.
   - Challenge test harness and dual-editor comparison mode.

4. **Roadmaps, Math Tricks & Cheatsheets**:
   - 4 career roadmaps with progress tracking and certificate generator.
   - 51 cheatsheets with syntax highlighting, search/filter, one-click copy, and export to PDF (print or dark) or Markdown.
   - A zine for every concept (`/zines`, `/zine/:slug`), built from the lesson JSON by `src/utils/zine.js`, so new concepts get one automatically.
   - Interactive Math Tricks catalog with animated matplotlib plots via Pyodide.

5. **Leaderboard & Reviews**:
   - Express API with Helmet, rate limiting, CORS, input validation, body size limits.
   - Vercel serverless functions (`api/reviews.js`, `api/support-status.js`) hardened with same validation.
   - Vite proxy rules in `vite.config.js` for `/api/reviews` and `/api/leaderboard`.

6. **Production Build & Code-Splitting**:
   - `manualChunks` in `vite.config.js` (`vendor-core`, `vendor-framer`, `vendor-export`, `vendor-monaco`).

---

## Security Hardening (2026-09-03)

1. **Express Server** (`server/index.js`):
   - `helmet()` for security headers (CSP, X-Frame-Options, HSTS).
   - `express-rate-limit` — 100 req/15min general, 20 req/15min on writes.
   - `express.json({ limit: '10kb' })` body size cap.
   - CORS with configurable `ALLOWED_ORIGINS` env var.
   - Input sanitization: `sanitizeString()`, `sanitizeInt()`, email regex validation.
   - Reviews no longer store phone/email PII.

2. **Playground Sandbox** (`src/utils/sandbox.js`):
   - User JS runs in `<iframe sandbox="allow-scripts">` — no DOM/cookie/localStorage access.
   - Communication via `postMessage` only. Frame destroyed after each run.

3. **Vercel Security Headers** (`vercel.json`):
   - `Strict-Transport-Security`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`.
   - `Cache-Control: immutable` on `assets/` for static files.

4. **Dependency Audit**:
   - `npm audit fix` patched 7 vulnerabilities (15 → 8). Remaining require breaking upgrades (Vite 8, React Router 7).

---

## Reliability Improvements (2026-09-03)

1. **Error Boundary** (`src/components/ui/ErrorBoundary.jsx`):
   - Class component wrapping entire `<Routes>` tree in `App.jsx`.
   - Catches render crashes with fallback UI (Try Again / Go Home).
   - Dev-only stack trace display.

2. **Unhandled Promises Fixed**:
   - `App.jsx`: `loadData()` wrapped in try/catch.
   - `Leaderboard.jsx`: `handleOptOut` fetch wrapped in try/catch.

---

## Code Quality (2026-09-03)

- **Stale files removed**: `tmp/`, `build_log.txt`, `build_output.txt`, 4 migration scripts in `scripts/`.
- **Shared Monaco config** extracted to `src/utils/monacoConfig.js` (was duplicated in Playground + FillInBlank).
- **12 files cleaned** of unused imports (`useNavigate`, `useCallback`, `useMemo`, `useState`, `useAuthStore`, `initPyodide`).
- **ESLint config improved**: false positive fix for `motion` JSX usage, `argsIgnorePattern`.
- **Lint**: 101 warnings → 45 warnings, 0 errors.

---

## New Features (2026-09-03)

1. **Auth removed entirely (2026-09-09)**:
   - No sign-in/sign-up anywhere. Deleted `server/auth.js`, `server/middleware.js`, `server/store.js` (were JWT + bcrypt + httpOnly cookies).
   - Deleted `src/store/authStore.js` + `src/components/ui/AuthModal.jsx`; removed user menu, Sign In button, and `Ctrl`-driven auth from `Layout.jsx`.
   - Reviews POST is now public (no auth); the SupportModal form collects name/email/phone/occupation directly.
   - Progress lives purely in localStorage (`syncToServer`/`syncFromServer` removed from `progressStore.js`).
   - Leaderboard opt-in collects first name + email + occupation locally; toast "Join" routes to `/leaderboard`.
   - Certificates/roadmaps ask for the certificate name once (persisted via `src/utils/learnerName.js`).
   - Server CORS now allows `x-admin-token` header. `REVIEWS_ADMIN_TOKEN` env var added to `.env.example`.

2. **Mobile Responsive Polish**:
   - Visualization components (ArrayBars, GraphCanvas) scale down on mobile.
   - SVG/Canvas containers use `overflow-x-auto` for horizontal scroll.
   - Exercise sections use responsive padding (`px-3 sm:px-5`).
   - Most components already used `viewBox` + `width="100%"` for responsiveness.

3. **Search UX**:
   - Filter pills: All / Concepts / Projects / Cheat Sheets (type-based faceting).
   - Matched text highlighting with `<mark>` tags in result titles.
   - Improved empty state with search tips.
   - Keyboard navigation (↑↓ Enter Escape) already functional.

4. **Onboarding Tour**:
   - 5-step guided tour (Welcome, Browse, Playground, Progress, Start).
   - Trigger button (bottom-right `?`) for first-time users.
   - Tour completion persisted in localStorage (`lbf_onboarding_complete`).
   - Keyboard navigation (Enter/Space/Escape/Arrow keys).

5. **Concept Prerequisites**:
   - 18 concepts now have prerequisite links (e.g., Dijkstra → BFS, A* → BFS + Dijkstra).
   - Concept pages show prerequisite cards with completion status.
   - Validation script: `node scripts/validate_prerequisites.js` (18/18 passing).

6. **Cheatsheet PDF Export**:
   - "Export" menu on cheatsheet detail pages (print PDF, dark PDF, Markdown).
   - Uses `html2canvas` + `jsPDF` for paginated A4 landscape PDFs.

7. **Open Graph / SEO**:
   - `<SEO>` component renders OG + Twitter meta tags via `react-helmet-async`.
   - Per-page meta: Home, Concept, Browse, CheatSheet, Projects, Roadmaps, Playground, Leaderboard, Math.
   - Dynamic meta for concept/project/cheatsheet/roadmap detail pages.

8. **Dark Theme Only (2026-09-09)**:
   - Light theme removed entirely; navbar never white.
   - Theme colors moved from `.dark` class to `:root` (dark surfaces + `color-scheme: dark`).
   - Deleted `src/store/themeStore.ts` + `src/components/ui/ThemeToggle.tsx`; removed dark mode flash script from `index.html`.
   - Strip-light script transformed 44 files; `dark:` classes remain only inside `src/data/cheatsheets/*` (educational code examples).
   - Deliberate design accents kept: `bg-white/10` overlays in OnboardingTour, `bg-white text-black` CTAs in Roadmaps/Home.

9. **AI as a Separate Section (2026-09-09)**:
   - AI (cyan) added to Browse filter pills, domain color maps (Concept/Home/Notes/Project/SearchPalette), Tailwind palette, and CSS var `--domain-ai`.
   - Project category `AI-ML` renamed to `AI`; concepts `AI/ML` → `AI` normalized. 498 concepts validate.

10. **Dynamic OG Images**:
    - `api/og.js` Vercel serverless function generates SVG-based OG images.
    - Domain-colored accents, grid pattern, title, domain badge, category, branding.
    - URLs: `/api/og?title=...&domain=...&category=...`
    - Cache-Control headers for CDN caching.

11. **API Versioning**:
    - All REST endpoints moved under `/api/v1/` prefix.
    - Server routes, Vercel serverless functions, frontend fetch calls, and Vite proxy all updated.
    - `api/og` kept at `/api/og` (image generator, not REST).

12. **Vite 8 Upgrade**:
    - Vite 5.4 → 8.2 (Rolldown-powered bundler).
    - `@vitejs/plugin-react` 4.7 → 6.1.
    - Config: `build.rollupOptions` → `build.rolldownOptions`.
    - Build time improved (~7s vs ~21s).

13. **E2E Tests (Playwright)**:
    - 16 tests across 4 files: navigation, concept, search, playground.
    - `npm run test:e2e` / `npm run test:e2e:ui` scripts added.
    - Config: `playwright.config.js` with Chromium, headless, webServer auto-start.

14. **React Router v7 Upgrade**:
    - `react-router-dom@6` → `react-router@7.18.3` (library mode, backwards-compatible).
    - All 19 source files updated imports from `react-router-dom` → `react-router`.
    - Cheatsheet code examples left as-is (educational content).
    - Build passes, 66 tests passing.

15. **Leaderboard Serverless Function (2026-09-09)**:
    - `api/v1/leaderboard.js` added so the public leaderboard works on Vercel (GET top-50, POST submit, POST opt-out).
    - `vercel.json` rewrite routes `/api/v1/leaderboard*` to the function; same `data/leaderboard.json` cwd pattern as `api/v1/reviews.js`.
    - Express `server/index.js` keeps identical endpoints for dev (ports 3001/5173).
    - Caveat: serverless function storage is ephemeral per-instance (same limitation as reviews on Vercel); durable persistence would need a managed store (KV/Postgres).

---

## Functional Audit & Fixes (2026-11-06)

Audit of code originally written by another agent that invented references. Found and fixed:

- **Viz crash:** 7 visualizations (ClusterPlot, DecisionBoundary, HeatmapGrid, LossLandscape, NeuralNetDiagram, TimelineStep backprop, VectorSpace) called an undefined `setStep` → Play/Reset/Prev/Next threw on ~91 ML concepts. Now `setInternalStep`.
- **Hallucinated data:** 88 `related` links pointed at nonexistent concepts (incl. placeholder `bl-related-1..5`). Remapped 13 to real concepts, dropped the rest, backfilled by shared tags. `developing-an-ai-agent` project referenced 2 missing concepts. All references now resolve.
- **Security:** reviews admin accepted hardcoded public tokens (`12345`, `1-5`, `lbf-admin-dev-token`) in production. Now only `REVIEWS_ADMIN_TOKEN` (constant-time compare; disabled when unset or `change-me`); no URL-query tokens. Shared in `api/_lib/admin.js`.
- **Production APIs:** `/api/v1/reviews/:id` (admin modal) and `/api/v1/leaderboard/submit|opt-out` had no Vercel route (served index.html) → rewrites in `vercel.json`. Reviews/leaderboard wrote to Vercel's read-only filesystem and reported success → `api/_lib/store.js` uses Upstash Redis (`KV_REST_API_URL`/`TOKEN`) and returns 503 on Vercel when unconfigured.
- **AI hints:** `/api/hint` only existed as a Vite dev proxy that forwarded browser-built Anthropic requests (open proxy, retired model). Now `api/hint.js` + Express route share `api/_lib/hint.js` (server-built prompt, `claude-opus-5-5`, low effort, rate-limited).
- **Load time:** concepts loaded as 556 separate chunks (live homepage: 575 requests, ~11s to content). Catalogs are now one lazy chunk each (`src/data/*/index.js`).
- **Concept references → slugs:** roadmaps, `related`, and project `concepts_used` used ids (`two-pointers-01`) while URLs/progress use slugs, and `Concept.jsx` matched slugs exactly → every roadmap step, related chip and project link showed "Concept not found", and roadmap progress never counted. All data now uses slugs; `Concept.jsx` resolves id-or-slug via `getBySlug` and redirects to the slug URL; `validate_concepts.js` now fails on any unknown related/roadmap/project reference.
- **Empty lists on direct load:** Browse/Projects memoised results without depending on the catalog, so `/browse` opened directly said "No concepts match". Project pages flashed "Project not found" before data arrived (now a skeleton). Fuse index cache compared a non-existent `.list` and rebuilt every keystroke.
- **UI:** cheatsheet header overflowed 66px on phones and its buttons were mismatched sizes; footer was 16px off the header's left edge, at a larger text size, with invisible dividers; roadmap "Continue" bar was off-centre (framer-motion overwrote the translate) and blended into the page; Playground height assumed a 64px header (it's 56px) and had no h1; search palette had no dialog/option roles and Escape only worked with the input focused; Business Logic domain missing from colour maps / Home "Start Here"; Pinterest Pin Card used invented selectors and rendered with black margins; stray `$` in encoding label; ESLint now knows test files run in Node.

**Needs the owner:** set `REVIEWS_ADMIN_TOKEN` in Vercel env vars; add the Upstash for Redis integration in Vercel so reviews/leaderboard persist.

---

## Care Pass (2026-12-24)

- **Theme-strip damage:** `Layout.jsx` had lost border widths and small text sizes (invisible page spinner, no header/drawer edge). Restored; daily card shows its domain colour again.
- **First load:** cheat sheets (`loadCheatsheets()` in `utils/search.js`), PostHog and jsPDF now load on demand. Entry chunk 894 kB → ~91 kB. PostHog calls are queued until it loads; `initAnalytics()` runs in `main.jsx` before render, so landing page views are now counted (they were dropped before).
- **SEO:** every page declared the homepage as canonical. `<SEO>` now sets a per-page canonical/og:url; `index.html` keeps only `data-rh` defaults. `scripts/generate_sitemap.js` runs in `npm run build` (509 → 652 URLs; 134 concepts had been missing).
- **Outages:** Leaderboard and Testimonials crashed when the API returned an error; both now show a message.
- **Correctness:** KNN lesson highlighted the wrong points and predicted the wrong class (now computed from the data); Stats "Completed" was always 0; the leaderboard's inverted "top N%" is now a plain rank.
- **UX/a11y:** new pages open at the top, ⌘K label on Apple devices, skip link, input labels, reduced-motion support.

**Testimonials:** removed the hard-coded five stars (the review form never asks for a rating). Subtitle no longer claims reviews are "Unfiltered, anonymous" (they are moderated and show first names).

---

## Social Autopost Pipeline (2026-11-05)

- `scripts/social/autopost.js` posts concepts unattended: TikTok video every 2h, YouTube Short every 4h, Pinterest card every 3h (all configurable in `.env`).
- Media is rendered by driving the real `TikTokCarouselModal` export with headless Playwright (`scripts/social/render.js`), then published via official APIs (`scripts/social/platforms/`).
- Caption builders moved to DOM-free `src/utils/socialCaptions.js` (re-exported from `tiktokExport.js`).
- State (OAuth tokens, ledger, renders, log) lives in gitignored `.social/`. Scheduled via a LaunchAgent (`autopost.js launchd`).
- Cloud option: `.github/workflows/social-autopost.yml` (every 30 min, opt-in via repo variable `AUTOPOST_ENABLED`) + `scripts/social/cloud.js` (setup, due check, token masking/rotation write-back, ledger on the `autopost-state` branch). Tokens only ever in GitHub Secrets; repo is public.
- **TikTok via Buffer (2026-11-15):** TikTok's API keeps unaudited-app posts private and its audit rejects personal upload tools, so TikTok now posts through Buffer's GraphQL API (`platforms/buffer.js`, `TIKTOK_VIA=buffer`, `BUFFER_API_KEY`, `BUFFER_TIKTOK_CHANNEL_ID`). Renders are hosted on the single-commit `autopost-media` branch via jsDelivr (`media-host.js`) or `SOCIAL_MEDIA_URL_PREFIX`. Tested against a mocked Buffer API and a local git remote only; no real post yet (needs the owner's Buffer account + key).
- **Status:** dry run verified (renders all formats); publishing tested against mocked APIs only. Needs developer-app credentials per platform; see `docs/social-autopost.md`. The workflow has not run on GitHub yet.

---

## Concept audit (2026-12-25)

All 556 concepts were checked for content, exercise and visual.

- **Business Logic (58):** were placeholders with unpassable exercises; rewritten with real, distinct content. Slugs and ids unchanged, titles are new.
- **Exercises:** ~230 were broken or accepted any answer. 376 run Python against a real test. 180 (vocabulary, JS, CSS, SQL, HTML) use `exercise.check: "blanks"` with `answers: [[accepted, ...], ...]`, one list per blank, graded by `src/utils/blanks.js` without loading Python.
- **Visuals:** ~150 showed another concept's animation or a generic pipeline. 114 now set `visualization.config.frames: "<slug>"`; `src/utils/frames/*` runs the algorithm and emits frames. Others got concrete `config.steps`. Superseded by the redesign below.
- **Guard:** `src/data/concepts/concepts.test.js` fails on placeholders, unsolvable blanks, unknown types, duplicate titles, and visuals that are static, contain NaN, or are identical to another concept's. It does not execute the Python tests.
- `dependency-injection` accepts any class names on purpose.

---

## Visual redesign (2026-12-25)

All 556 concepts now go through one drawing engine: 195 play a real run of their algorithm (`config.frames`), 355 have a scene of their own (`config.scene`), 6 draw their own state machine.

- **How it works:** `docs/ARCHITECTURE.md` 2.4; notation in `docs/CONCEPT_SCHEMA.md`.
- **Slides, video, covers, zines** use the same scenes. `visualizerPlayback.js` only lays out the card around them; runs longer than 8 steps are thinned out in clips.
- **Guard:** `src/utils/scenes/scenes.test.js` draws every step of every concept, wide and narrow.
- **Removed:** the 15 previous components (`ArrayBars`, `GraphCanvas`, …) and `d3`.

---

## Problems (2027-01-02)

295 LeetCode solutions and 27 system designs at `/problems`, each with what a concept has: picture, simple explanation, zine, exercise, notes, video, search and its own metadata.

- **Source:** one commented Python file per problem in `content/problems` and `content/designs`. `npm run problems` tests them and writes `src/data/problems/**`; never edit that folder's JSON by hand. Notation: `docs/PROBLEM_FORMAT.md`.
- **Own input:** `src/utils/tracer/tracer.py` runs at build time and, through Pyodide, in the learner's browser. Checked for all 295: the browser's Python draws the same pictures, and every exercise passes when solved and fails when untouched.
- **Lists:** Blind 75, LeetCode 75, NeetCode 150 and Top Interview 150 are complete (`src/data/problems/lists.js`; a test checks it). `/problems?list=blind-75` links to one.
- **Not all of LeetCode:** it has thousands of problems. Statements are in our own words because LeetCode's texts are copyrighted.
- **System designs:** the build works out every estimate again and fails if a number in the text is off.

---

## How to run / verify

```bash
npm test                             # vitest run
node scripts/validate_concepts.js    # all concepts
node scripts/validate_prerequisites.js  # prerequisites
npm run problems -- --check          # problems: tests, pictures, generated files
npm run lint                         # must have 0 errors
npm run typecheck                    # tsc --noEmit (0 errors)
npm run build                        # optimized production build
npm run server                       # backend API server (port 3001)
npm run dev                          # frontend dev server (port 5173)
npm run test:e2e                     # Playwright E2E tests
```

---

## TypeScript Migration (STARTED 2026-09-03)

> Infrastructure set up; only 3 example files converted. Plain JS still works alongside TS.

1. **TypeScript deps installed**: `typescript` v6.0.3, `@types/react`, `@types/react-dom`, `@types/node`, `@typescript-eslint/parser`, `@typescript-eslint/eslint-plugin`.
2. **`tsconfig.json` created**: strict, ES2022, bundler resolution, `@/*` path alias, `noEmit`, `noUncheckedIndexedAccess`.
3. **`vite.config.js`**: added `resolve.alias` `@` → `./src`.
4. **`eslint.config.js`**: added TypeScript section for `src/**/*.{ts,tsx}` using `@typescript-eslint` recommended rules.
5. **`package.json`**: added `"typecheck": "tsc --noEmit"`.
6. **Converted files** (3 examples, since deleted in the dark-mode sweep):
   - `src/store/themeStore.js` → `.ts` — Zustand typed `Theme`/`ThemeState` (deleted 2026-09-09, dark-only).
   - `src/utils/seo.js` → `.ts` — `Concept`/`Project`/`Cheatsheet`/`Roadmap`/`PageMeta`/`ArticleMeta` interfaces.
   - `src/components/ui/ThemeToggle.jsx` → `.tsx` (deleted 2026-09-09, dark-only).
7. Imports in `Layout.jsx` and all `src/pages/*` updated (extensionless resolution).

**Next steps**: incrementally convert more `src/utils/*`, `src/store/*`, and `src/components/ui/*` to `.ts`/`.tsx`, then broader migration. Full list in Known Gaps below.

---

## Known Gaps / Next Steps

> Almost feature-complete. Remaining work is incremental polish.

### High Priority (Product Completeness)
- [x] **Concept progress persistence** — progress is localStorage-only by design (account sync removed 2026-09-09).
- [ ] **TypeScript migration** — infra set up, only 3 example files converted. Continue converting `src/utils/*`, `src/store/*`, `src/components/ui/*` next.

### Medium Priority (UX)
- [x] **Hints are predefined** (2026-12-25) — AI hints were removed (`/api/hint`, `@anthropic-ai/sdk`, `ANTHROPIC_API_KEY`). Every exercise has at least 2 written hints in `exercise.hints`; `concepts.test.js` enforces it.
- [x] **Social sharing** — `scripts/prerender_meta.js` (last step of `npm run build`) writes `dist/<route>/index.html` with each page's own title, description, canonical and share image, because preview bots don't run JS. Images are one PNG per topic in `public/og/` (`npm run og:render` after editing `SHARE_CARDS` in `src/utils/seo.ts`). `api/og.js` returns SVG, which social sites don't show; nothing uses it any more.
