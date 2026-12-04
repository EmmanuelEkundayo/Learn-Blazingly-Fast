# 🚀 Deployment Guide

How **Learn Blazingly Fast** ships to production on **Vercel**, and what you need configured for every feature to work.

> Local setup lives in [DEVELOPMENT.md](DEVELOPMENT.md). Endpoint behavior: [API.md](API.md).

---

## 1. How production works

| Layer | Technology |
| :--- | :--- |
| **Static frontend** | Vite build → Vercel CDN (`/assets/*` cached `immutable` for 1 year) |
| **API** | Vercel serverless functions in [`api/`](../api/) |
| **Routing** | `vercel.json` rewrites: API routes first, everything else → `index.html` (SPA) |
| **Persistence** | **Upstash Redis** (Vercel FS is read-only — JSON files won't persist) |
| **Secrets** | Vercel Environment Variables (Production/Preview/Development) |
| **Analytics** | PostHog + GoatCounter (client-side, free tiers) |

```text
Browser ──► Vercel CDN (index.html + assets)
   │
   ├─ /api/v1/*   ──► api/v1/{reviews,leaderboard,support-status}.js
   ├─ /api/hint   ──► api/hint.js  (+ Anthropic)
   └─ /api/og     ──► api/og.js    (SVG OG images)
```

> **Note:** the Express server (`server/index.js`) is **dev-only**. Production never runs it.

---

## 2. One-time Vercel setup

### 2.1 Import the repo
1. [vercel.com/new](https://vercel.com/new) → import `EmmanuelEkundayo/Learn-Blazingly-Fast`.
2. Framework preset: **Vite** (auto-detected). Build: `npm run build`. Output: `dist`.
3. Deploy — the site works immediately for static content and most UI features.

### 2.2 Environment variables

Set in **Project → Settings → Environment Variables** (Production at minimum):

| Variable | Required? | Purpose |
| :--- | :--- | :--- |
| `ANTHROPIC_API_KEY` | Recommended | AI exercise hints (`POST /api/hint`). Without → 503, graceful. |
| `REVIEWS_ADMIN_TOKEN` | Recommended | Enables review admin (`x-admin-token`). Use `openssl rand -hex 24`. Placeholder `change-me` is rejected. |
| `KV_REST_API_URL` | **Yes for reviews/leaderboard** | Upstash Redis REST URL |
| `KV_REST_API_TOKEN` | **Yes for reviews/leaderboard** | Upstash Redis REST token |
| `ALLOWED_ORIGINS` | Optional | Extra CORS origins (comma-separated) |
| `VITE_POSTHOG_KEY` | Optional | PostHog analytics (`phc_…`) — see [ANALYTICS_GUIDE.md](ANALYTICS_GUIDE.md) |
| `VITE_POSTHOG_HOST` | Optional | `https://us.i.posthog.com` or EU host |
| `VITE_GOATCOUNTER_URL` | Optional | Public GoatCounter dashboard |

> `VITE_*` variables are **embedded in the client bundle** — never put secrets in them.

**Fastest path for Redis:** Vercel Marketplace → **Upstash for Redis** → Install. The integration injects `KV_REST_API_URL` / `KV_REST_API_TOKEN` automatically.

Alternatively (equally supported):
```bash
# api/_lib/store.js also accepts:
UPSTASH_REDIS_REST_URL
UPSTASH_REDIS_REST_TOKEN
```

### 2.3 Verify a deploy

| Check | Expected |
| :--- | :--- |
| `GET /` | App loads, concepts browseable |
| `GET /api/v1/reviews` | `200` JSON array |
| `GET /api/v1/leaderboard` | `200` top-50 array |
| `POST /api/v1/reviews` (valid body) | `201` — **without Redis this is `503`** |
| `GET /api/og?title=Test` | SVG image |
| `POST /api/hint` (with key) | `200 { hint }` — without key `503` |
| Concept page | Visualization + exercise render |

---

## 3. Persistence: why Redis is mandatory for writes

Vercel's filesystem is **read-only** at runtime. Earlier builds wrote reviews/leaderboard to `./data` and *appeared* to succeed while silently dropping data.

**Current behavior** (`api/_lib/store.js`):

```text
KV_REST_API_URL + KV_REST_API_TOKEN set?
├── yes → Upstash Redis (keys prefixed "lbf:")
└── no  → local JSON files (works locally)
          on Vercel → StorageUnavailableError → HTTP 503
```

So: **local dev needs no Redis; production writes need Redis.** Reads return `[]` rather than crashing when unconfigured.

---

## 4. `vercel.json` explained

```jsonc
{
  "rewrites": [
    // Query-param routing for Vercel's file-based functions
    { "source": "/api/v1/reviews/:id",   "destination": "/api/v1/reviews?id=:id" },
    { "source": "/api/v1/leaderboard/:action", "destination": "/api/v1/leaderboard?action=:action" },
    { "source": "/api/og",               "destination": "/api/og" },
    // SPA fallback — must be last
    { "source": "/(.*)",                 "destination": "/index.html" }
  ],
  "headers": [
    // Security headers for /api/* and all routes:
    // HSTS, X-Frame-Options DENY, nosniff, Referrer-Policy, Permissions-Policy
    // + Cache-Control: immutable for /assets/*
  ]
}
```

**When you add a serverless function**, you may need a matching rewrite if it uses path params (as reviews/leaderboard do). Method-based dispatch inside a single file uses `?action=` / `?id=` query params — that's why the rewrites look like this.

Also: `git.deploymentEnabled["autopost-state"] = false` — the social-token ledger branch must **not** auto-deploy.

---

## 5. Serverless functions map

| URL | File | Notes |
| :--- | :--- | :--- |
| `GET/POST /api/v1/reviews` | `api/v1/reviews.js` | List approved / submit (pending) |
| `GET /api/v1/reviews/admin` | `api/v1/reviews.js` | Admin list — `x-admin-token` |
| `PATCH/DELETE /api/v1/reviews/:id` | `api/v1/reviews.js` | Moderation |
| `GET /api/v1/leaderboard` | `api/v1/leaderboard.js` | Top 50 |
| `POST /api/v1/leaderboard/submit` | `api/v1/leaderboard.js` | Opt-in upsert |
| `POST /api/v1/leaderboard/opt-out` | `api/v1/leaderboard.js` | Remove by email |
| `GET /api/v1/support-status` | `api/v1/support-status.js` | Modal suppression |
| `POST /api/hint` | `api/hint.js` | Anthropic hints (throttled) |
| `GET /api/og` | `api/og.js` | SVG OG image |

Shared helpers: `api/_lib/{store,hint,admin}.js`.

---

## 6. Security checklist (production)

- [ ] `REVIEWS_ADMIN_TOKEN` set to a long random value (not `change-me`, not `12345`)
- [ ] `ANTHROPIC_API_KEY` set **only** as a server env var (never `VITE_`)
- [ ] Upstash integration added (so writes persist and return 200, not 503)
- [ ] Confirm security headers: `curl -I https://learnblazinglyfast.tech/` → HSTS + `X-Frame-Options: DENY`
- [ ] Confirm `/assets/*` → `Cache-Control: immutable`
- [ ] `npm audit` reviewed (remaining issues are typically dev-only — track in `CONTEXT.md`)
- [ ] Rate limits active (test rapid `POST /api/v1/reviews` → `429`)

---

## 7. Preview deployments & branches

- Every PR/push to a non-production branch gets a **Preview URL** on Vercel.
- Preview env vars can differ (use separate `REVIEWS_ADMIN_TOKEN` if testing admin flows).
- **`autopost-state` branch:** holds the social-posting ledger/tokens; deployment is disabled for it (see `vercel.json`). See [social-autopost.md](social-autopost.md).

---

## 8. Custom domain

1. Vercel → **Domains** → add `learnblazinglyfast.tech`.
2. Point apex + `www` DNS (A/ALIAS or CNAME per Vercel's instructions).
3. SSL is automatic.
4. Update `ALLOWED_ORIGINS` if you call the API cross-origin (same-origin needs nothing).
5. Update analytics host URLs if self-hosting GoatCounter.

---

## 9. Social autopost in CI (optional)

`.github/workflows/social-autopost.yml` runs every 30 minutes when the repo variable **`AUTOPOST_ENABLED=true`**.

Setup (summary — full guide in [social-autopost.md](social-autopost.md)):

```bash
node scripts/social/cloud.js setup   # writes required GitHub Secrets from .social/ tokens
```

- Tokens live only in **GitHub Secrets** (public repo — never commit them).
- Ledger lives on the `autopost-state` branch (deploys disabled for it).
- `AUTOPOST_SECRETS_PAT`: fine-grained PAT with Secrets read/write on this repo.

---

## 10. Rollback & troubleshooting

| Problem | Likely cause | Fix |
| :--- | :--- | :--- |
| Reviews POST → 503 | Redis not configured on Vercel | Add Upstash integration / set `KV_*` vars |
| Hints → 503 | `ANTHROPIC_API_KEY` missing in Vercel | Add env var, redeploy |
| Admin modal → 401 | Token unset or mismatched | Set identical `REVIEWS_ADMIN_TOKEN` locally & Vercel |
| 404 on refresh of `/concept/x` | SPA rewrite broken | Ensure catch-all `/(.*)` → `/index.html` is **last** |
| API returns `index.html` | Missing rewrite for new route | Add rewrite like reviews/leaderboard |
| CORS errors | Origin not allowlisted | Extend `ALLOWED_ORIGINS` |
| Stale assets | Old CDN cache | Bump assets (hashed filenames handle this) — `immutable` is intentional |
| OG image 400 | Missing `title` param | `?title=…` required |

**Rollback:** Vercel → **Deployments** → pick previous → **Promote to Production**.

---

## 11. Local “production” smoke test

```bash
npm run build
npm run preview        # serves dist/ — but NO api/* (preview has no Express)
# For full local prod-like API:
npm run server         # terminal 1
npm run preview        # terminal 2  (note: preview doesn't proxy — use dev for proxied API)
```

For an API-included prod test, run `npm run dev` (it proxies to Express) or deploy a Preview on Vercel.

---

*See also: [API.md](API.md) · [DEVELOPMENT.md](DEVELOPMENT.md) · [ARCHITECTURE.md](ARCHITECTURE.md)*
