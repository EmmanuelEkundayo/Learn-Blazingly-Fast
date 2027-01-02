# 🧪 Testing Guide

How to verify changes to **Learn Blazingly Fast** before you open a PR.

> Run order for a typical PR: **validators → unit tests → lint → build → e2e (if UI touched).**

---

## 1. Test pyramid in this repo

| Layer | Tool | Location | Command |
| :--- | :--- | :--- | :--- |
| **Data validators** | Node scripts | `scripts/` | `node scripts/validate_concepts.js` |
| **Unit / integration** | Vitest + Testing Library (jsdom) | colocated `*.test.js(x)` under `src/` | `npm test` |
| **E2E** | Playwright (Chromium) | `e2e/*.spec.js` | `npm run test:e2e` |
| **Lint** | ESLint 9 flat config | repo-wide | `npm run lint` |
| **Types** | TypeScript (`tsc --noEmit`) | `src/**/*.ts(x)` | `npm run typecheck` |
| **Build** | Vite/Rolldown | — | `npm run build` |

---

## 2. Data validators (run these first)

Content PRs live or die by the validators — they catch broken cross-references platform-wide.

```bash
# Schema + cross-ref validation for all 556 concepts,
# plus projects' concepts_used and roadmaps' phase concepts
node scripts/validate_concepts.js

# Prerequisite graph (every prerequisites[] slug must exist)
node scripts/validate_prerequisites.js

# Problems: runs every solution and design, and checks that the generated files are up to date (Python 3.12+)
npm run problems -- --check
```

**Pass criteria:** exit code 0, message like `Successfully validated 556 concepts.`

Common failures:

| Error | Fix |
| :--- | :--- |
| `Missing field "…"` | Add the required field (see [CONCEPT_SCHEMA.md](CONCEPT_SCHEMA.md)) |
| `"related" should be an array` | Wrap in `[...]` |
| `"… is not an existing concept slug"` | You used an `id` or typo — must be a real **slug** |
| `prerequisite "…" does not reference an existing concept` | Same — fix the slug |

> There is also `src/data/cheatsheets/cheatsheets.test.js` (runs inside `npm test`) asserting cheatsheet structure.

---

## 3. Unit tests (Vitest)

```bash
npm test              # single run
npm run test:watch    # watch mode
npm run test:ui       # interactive UI
```

**Config** lives inline in `vite.config.js`:
- environment: `jsdom`, `globals: true`
- setup: `src/test/setup.js` (polyfills `localStorage` / `sessionStorage`)
- include: `src/**/*.{test,spec}.{js,jsx}`
- CSS handling off

**What's covered today** (12+ files):

| Area | Tests |
| :--- | :--- |
| Stores | `conceptStore.test.js` (slug/id resolution) |
| Utils | `complexity`, `dailyConcept`, `shareCard`, `tiktokExport`, `visualizerPlayback`, `scenes`, `frames` |
| Algorithms | `sorting`, `searchAlgorithms`, `graphAlgorithms` |
| Services | `analytics` |
| UI components | `AdminReviewShortcut`, `TikTokCarouselModal` |
| Content | `cheatsheets.test.js` |

**Writing a test:** colocate as `foo.test.js` next to `foo.js`.

```js
import { describe, it, expect } from 'vitest'
import { myHelper } from './myHelper.js'

describe('myHelper', () => {
  it('handles the happy path', () => {
    expect(myHelper(2)).toBe(4)
  })
})
```

- Use Testing Library for component tests (`@testing-library/react` + `jest-dom` matchers available).
- Mock `localStorage` is already polyfilled by the setup file — don't re-implement it.
- Avoid real network calls; stub `fetch` or the analytics service.

---

## 4. E2E tests (Playwright)

```bash
npm run test:e2e        # headless chromium
npm run test:e2e:ui     # interactive mode (trace, time-travel)
```

**Config** (`playwright.config.js`):
- `testDir: ./e2e`, baseURL `http://localhost:4174` (a fresh production build served by `vite preview`)
- **builds and serves the app itself** (`reuseExistingServer: false`, so it never tests a stale build)
- Chromium only, `retries: 1`, screenshot on failure

**Spec files:**

| File | Covers |
| :--- | :--- |
| `e2e/navigation.spec.js` | Home loads, nav to browse/playground/leaderboard, back nav |
| `e2e/concept.spec.js` | Concept page rendering & interaction |
| `e2e/search.spec.js` | Search palette flow |
| `e2e/playground.spec.js` | Playground editor flow |

**First run on a new machine:**
```bash
npx playwright install chromium
```

**Writing a spec:**

```js
import { test, expect } from '@playwright/test'

test('my flow', async ({ page }) => {
  await page.goto('/browse')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})
```

Tips:
- Prefer role/label selectors (`getByRole`, `getByLabel`) over CSS.
- The app is **dark-only**; don't assert light-theme styles.
- Concept data is static — pick a stable slug (`/concept/dijkstra`) rather than "the first card".
- If your change affects API calls, note that e2e runs against the **Vite proxy**; start `npm run server` when the flow needs real API responses (otherwise mock or assert gracefully-degraded UI).

---

## 5. Lint, types, build

```bash
npm run lint         # 0 errors required (warnings tolerated — track in CONTEXT.md)
npm run typecheck    # tsc --noEmit — must be clean for .ts/.tsx
npm run build        # production build must succeed
```

- ESLint flat config (`eslint.config.js`): React hooks rules, refresh plugin, plus a TS section for `src/**/*.{ts,tsx}`; test files know they run in Node.
- TypeScript migration is **incremental** — plain JS still works; don't let `typecheck` regress on files you touch.

---

## 6. Pre-PR checklist

Copy into your PR description if you like:

```markdown
### Validation
- [ ] node scripts/validate_concepts.js        (content PRs)
- [ ] node scripts/validate_prerequisites.js   (if prerequisites touched)
- [ ] npm test
- [ ] npm run lint
- [ ] npm run build
- [ ] npm run typecheck                        (if .ts/.tsx touched)
- [ ] npm run test:e2e                         (if UI/routing touched)

### Manual
- [ ] Previewed on desktop + 375px mobile width
- [ ] No console errors on affected pages
- [ ] Screenshots/GIF attached (UI changes)
- [ ] Related issue linked (e.g. Closes #12)
```

---

## 7. CI notes

- `.github/workflows/social-autopost.yml` — opt-in social posting cron (not a test workflow). Enable via repo variable `AUTOPOST_ENABLED=true`.
- Tests are currently expected to run locally/PR-time; if you're adding CI test jobs, mirror the commands above exactly.

---

## 8. Debugging failures

| Symptom | Likely cause |
| :--- | :--- |
| Vitest: `localStorage is not defined` | Setup file not running — confirm `test.setupFiles` in `vite.config.js` |
| Vitest can't find tests | Filename must match `*.test.js(x)` / `*.spec.js(x)` under `src/` |
| Playwright: port 4174 in use | A previous run is still serving; stop it. The config never reuses a server, so tests can't hit a stale build |
| Playwright: browser missing | `npx playwright install chromium` |
| E2E flaky on search | Prefer asserting URL/heading over exact result counts |
| Validator: slug errors after renaming | Renames must update **every** `related`, roadmap, project, and prerequisite ref |
| `npm run typecheck` errors in untouched files | Pre-existing — note in PR; don't silently downgrade `tsconfig` |

---

## 9. Quick reference — all commands

```bash
node scripts/validate_concepts.js          # content integrity
node scripts/validate_prerequisites.js     # prereq graph
npm test                                   # vitest run
npm run test:watch                         # vitest watch
npm run test:e2e                           # playwright
npm run lint                               # eslint
npm run typecheck                          # tsc --noEmit
npm run build                              # vite build
```

---

*See also: [CONCEPT_SCHEMA.md](CONCEPT_SCHEMA.md) · [DEVELOPMENT.md](DEVELOPMENT.md) · [../CONTRIBUTING.md](../CONTRIBUTING.md)*
