# 🔌 API Reference

The HTTP API behind **Learn Blazingly Fast**. The same surface runs in two places:

| Environment | Implementation | Base URL |
| :--- | :--- | :--- |
| **Local dev** | Express — [`server/index.js`](../server/index.js) | `http://localhost:3001` (proxied from `:5173` by Vite) |
| **Production** | Vercel serverless — [`api/`](../api/) | `https://learnblazinglyfast.tech` |

> All REST endpoints are versioned under **`/api/v1/`**. Two exceptions: `POST /api/hint` and `GET /api/og` (non-REST utilities).

**Keep both implementations in sync** — any route change must be mirrored in `server/index.js` *and* `api/v1/`.

---

## Contents

1. [Conventions](#1-conventions)
2. [Rate limits & security](#2-rate-limits--security)
3. [Reviews](#3-reviews)
4. [Leaderboard](#4-leaderboard)
5. [Support status](#5-support-status)
6. [AI hints](#6-ai-hints)
7. [OG image generator](#7-og-image-generator)
8. [Errors](#8-errors)

---

## 1. Conventions

- **JSON** request/response bodies (`Content-Type: application/json`).
- **Slugs/ids** are strings; timestamps are ISO-8601 strings.
- Admin endpoints require the `x-admin-token` header (see [Deployment](DEPLOYMENT.md)).
- In development, call through the Vite origin (`http://localhost:5173`) — the proxy forwards to `:3001`.

---

## 2. Rate limits & security

Applied in Express (`server/index.js`); serverless mirrors key checks with in-instance throttles (best-effort — instances don't share memory).

| Limiter | Scope | Limit |
| :--- | :--- | :--- |
| General API | all `/api/v1/*` | 100 requests / 15 min / IP |
| Write limiter | `POST`/`PATCH`/`DELETE` mutations | 20 requests / 15 min / IP |
| Hint limiter | `POST /api/hint` | 20 requests / 15 min / IP (Express) · 20 / 15 min per-instance (Vercel) |

Other protections:

- **Body size caps:** `10kb` (general), `32kb` (hint).
- **Input sanitization:** `sanitizeString` (length-capped), `sanitizeInt` (clamped), email regex validation.
- **CORS:** allowlist from `ALLOWED_ORIGINS` (default `localhost:5173,localhost:3001`).
- **Security headers:** `helmet` (Express) + `vercel.json` (HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`).
- **No auth accounts** — progress is localStorage-only; reviews are public submissions held for moderation.

---

## 3. Reviews

Public testimonials with admin moderation. New reviews are stored with `approved: false` and hidden until approved.

### `GET /api/v1/reviews`

List **approved** reviews, anonymized (first name only).

**Response `200`**
```json
[
  {
    "id": "r_1712345678901_ab12cd",
    "first_name": "Emma",
    "occupation": "Frontend Engineer",
    "review_text": "The visualizations finally made DP click for me.",
    "concepts_seen_count": 42,
    "submitted_at": "2026-11-01T12:00:00.000Z"
  }
]
```

### `POST /api/v1/reviews`

Submit a review (starts unapproved).

**Request**
```json
{
  "name": "Emma Ekundayo",
  "occupation": "Frontend Engineer",
  "review_text": "…max 2000 chars…",
  "concepts_seen_count": 42,
  "rating": 5,
  "concepts_seen": ["dijkstra", "closures-js"]
}
```

| Field | Type | Rules |
| :--- | :--- | :--- |
| `name` | string | **required**, ≤100 chars (sanitized) |
| `review_text` | string | **required**, ≤2000 chars |
| `occupation` | string | optional, ≤100 |
| `concepts_seen_count` | int | optional, clamped 0–9999 |
| `rating` | int | optional, clamped 0–5 |
| `concepts_seen` | string[] | optional, max 50 entries × 100 chars |

**Responses:** `201 { "message": "Review saved. Awaiting approval." }` · `400` missing fields · `429` rate-limited · `500` write failure

### `GET /api/v1/reviews/admin` 🔒

All reviews (including unapproved), with full name. **Requires admin token.**

**Headers:** `x-admin-token: <REVIEWS_ADMIN_TOKEN>`

**Response `200`**
```json
[
  {
    "id": "r_…",
    "name": "Emma Ekundayo",
    "occupation": "Frontend Engineer",
    "review_text": "…",
    "concepts_seen_count": 42,
    "rating": 5,
    "approved": false,
    "submitted_at": "2026-11-01T12:00:00.000Z"
  }
]
```

**Responses:** `401` missing/wrong token (or admin disabled) · `405` wrong method

> In the UI, open the admin modal with **`Ctrl+Option+O`** (see `AdminReviewShortcut` / `AdminReviewModal`).

### `PATCH /api/v1/reviews/:id` 🔒

Approve or unapprove.

**Request:** `{ "approved": true }`  
**Responses:** `200 { "message": "Review approved", "id": "…", "approved": true }` · `404` unknown id

### `DELETE /api/v1/reviews/:id` 🔒

Delete a review.

**Responses:** `200 { "message": "Review deleted", "id": "…" }` · `404`

---

## 4. Leaderboard

Opt-in public rankings. Entries store email server-side for upsert/opt-out, but the public GET never returns it.

### `GET /api/v1/leaderboard`

Top 50 by `concepts_passed` (descending).

**Response `200`**
```json
[
  {
    "rank": 1,
    "name": "Emma",
    "occupation": "Frontend Engineer",
    "concepts_passed": 120,
    "domains_completed": 4,
    "streak": 14
  }
]
```

### `POST /api/v1/leaderboard/submit`

Create or update the caller's entry (upsert by email). **Requires `opted_in: true`.**

**Request**
```json
{
  "name": "Emma Ekundayo",
  "email": "emma@example.com",
  "occupation": "Frontend Engineer",
  "concepts_passed": 120,
  "domains_completed": 4,
  "streak": 14,
  "opted_in": true
}
```

| Field | Rules |
| :--- | :--- |
| `name` | **required**, ≤100 (only first token stored publicly) |
| `email` | **required**, valid format, ≤320 |
| `occupation` | optional, ≤100 |
| `concepts_passed` | int 0–10000 |
| `domains_completed` | int 0–100 |
| `streak` | int 0–10000 |
| `opted_in` | must be `true` or `400` |

**Responses:** `200 { "message": "Stats updated" }` · `400` · `429` · `500`

### `POST /api/v1/leaderboard/opt-out`

Remove an email from the leaderboard (GDPR-friendly).

**Request:** `{ "email": "emma@example.com" }`  
**Responses:** `200 { "message": "Removed from leaderboard" }` · `400`

---

## 5. Support status

### `GET /api/v1/support-status?email=<addr>`

Whether the user has already submitted a review (used to suppress the support modal).

**Responses:** `200 { "completed": true }` · `400` missing/oversized email

---

## 6. AI hints

Server-built prompt — the browser only sends exercise fields, so the Anthropic key can't be abused as a general proxy.

### `POST /api/hint`

**Request**
```json
{
  "conceptTitle": "Dijkstra's Algorithm",
  "prompt": "Fill in the blank to relax the distance:",
  "code": "dist[v] = min(dist[v], dist[u] + ______)",
  "previousHints": ["Think about edge weights", "You're close…"]
}
```

| Field | Rules |
| :--- | :--- |
| `prompt` | **required**, ≤1500 chars |
| `conceptTitle` | optional, ≤120 |
| `code` | optional, ≤6000 chars |
| `previousHints` | optional array, max 8 × 400 chars |

**Responses**

| Status | Body | When |
| :--- | :--- | :--- |
| `200` | `{ "hint": "…" }` | Success (2–3 sentence nudge, never the full answer) |
| `400` | `{ "error": "prompt is required" }` | Validation failed |
| `405` | `{ "error": "Method … Not Allowed" }` | Not POST |
| `429` | `{ "error": "Too many hint requests…" }` | Rate limited |
| `503` | `{ "error": "AI hints are not configured…" }` | `ANTHROPIC_API_KEY` missing |
| `502` | `{ "error": "Could not generate a hint" }` | Upstream/Anthropic failure |

**Implementation:** shared logic in [`api/_lib/hint.js`](../api/_lib/hint.js) (model + prompt fixed server-side); Express route in `server/index.js`; Vercel entry in [`api/hint.js`](../api/hint.js). Dev proxy: `/api/hint` → `:3001`.

---

## 7. OG image generator

Dynamic Open Graph images (SVG) for sharing.

### `GET /api/og?title=…&domain=…&category=…`

| Param | Required | Notes |
| :--- | :--- | :--- |
| `title` | ✅ | ≤60 chars decoded |
| `domain` | no | Picks accent color (`DSA`, `ML`, `Frontend`, `Backend`, `Software Engineering`, …) |
| `category` | no | Shown as a badge |

**Response `200`:** `Content-Type: image/svg+xml` — 1200×630 card.  
**Response `400`:** JSON error if `title` missing.

Caching: `Cache-Control` set for CDN reuse (see `api/og.js` / `vercel.json`).

---

## 8. Errors

Error bodies are always JSON:

```json
{ "error": "Human-readable message" }
```

| Status | Meaning |
| :--- | :--- |
| `400` | Validation failed (missing/invalid fields) |
| `401` | Missing or invalid admin token |
| `404` | Unknown id / route |
| `405` | Method not allowed |
| `429` | Rate limited |
| `500` | Storage/write failure |
| `502` | Upstream AI provider failure |
| `503` | Dependency unconfigured (e.g. no Redis on Vercel, no API key) |

> **Vercel persistence caveat:** on Vercel, reviews/leaderboard require Upstash Redis (`KV_REST_API_URL`/`TOKEN`). Without it, writes return **503** instead of silently discarding data. Locally, JSON files under `./data` are used. Details: [DEPLOYMENT.md](DEPLOYMENT.md).

---

## Quick curl examples

```bash
# Public reviews
curl http://localhost:3001/api/v1/reviews

# Submit a review
curl -X POST http://localhost:3001/api/v1/reviews \
  -H 'Content-Type: application/json' \
  -d '{"name":"Emma","review_text":"Great platform!","rating":5}'

# Leaderboard top 50
curl http://localhost:3001/api/v1/leaderboard

# AI hint
curl -X POST http://localhost:3001/api/hint \
  -H 'Content-Type: application/json' \
  -d '{"conceptTitle":"Big-O","prompt":"What is the complexity?","code":""}'

# Admin: list all reviews
curl http://localhost:3001/api/v1/reviews/admin \
  -H "x-admin-token: $REVIEWS_ADMIN_TOKEN"

# OG image → save locally
curl -o og.svg "http://localhost:3001/api/og?title=Big%20O%20Notation&domain=DSA"
```

---

*See also: [ARCHITECTURE.md](ARCHITECTURE.md) · [DEPLOYMENT.md](DEPLOYMENT.md) · [DEVELOPMENT.md](DEVELOPMENT.md)*
