# 📚 Learn Blazingly Fast — Documentation

Welcome to the documentation hub for **Learn Blazingly Fast** — an open-source interactive learning platform with 550+ visualized Computer Science, ML, and Software Engineering concepts.

Pick a guide below depending on what you want to do:

---

## 🚀 I want to…

### Run the project locally
| Guide | What's inside |
| :--- | :--- |
| **[Development Guide](DEVELOPMENT.md)** | Prerequisites, install, dev servers, environment variables, npm scripts, project structure, and a day-in-the-life workflow. |

### Understand how the codebase works
| Guide | What's inside |
| :--- | :--- |
| **[Architecture](ARCHITECTURE.md)** | High-level system design: frontend, data layer, state stores, visualization engines, exercise engines, backend/API, and the build pipeline. |
| **[Concept Schema](CONCEPT_SCHEMA.md)** | The JSON contracts for concepts, cheatsheets, roadmaps, and projects — plus how to add and validate new content. |

### Contribute code or content
| Guide | What's inside |
| :--- | :--- |
| **[Contributing](../CONTRIBUTING.md)** | Code of conduct, good first issues, local setup, how to add a concept/visualization/cheatsheet, and PR guidelines. |
| **[Concept Schema](CONCEPT_SCHEMA.md)** | Full field-by-field reference for authoring content that passes validation. |
| **[Problem Format](PROBLEM_FORMAT.md)** | How to write a LeetCode problem or a system design as one commented Python file. |
| **[Testing](TESTING.md)** | Unit tests (Vitest), E2E tests (Playwright), data validators, and the pre-PR checklist. |

### Work with the backend / integrations
| Guide | What's inside |
| :--- | :--- |
| **[API Reference](API.md)** | Every REST endpoint: reviews, leaderboard, OG images — request/response shapes, rate limits, and error codes. |
| **[Deployment](DEPLOYMENT.md)** | Vercel deployment, serverless functions, environment variables, security headers, and persistence (Upstash Redis). |

### Operate the platform
| Guide | What's inside |
| :--- | :--- |
| **[Analytics Guide](ANALYTICS_GUIDE.md)** | PostHog + GoatCounter setup, event tracking, and the public `/stats` dashboard. |
| **[Social Autopost](social-autopost.md)** | Automated TikTok/YouTube/Pinterest posting pipeline (local + GitHub Actions). |
| **[Community Submissions](COMMUNITY_SUBMISSIONS.md)** | Pre-formatted blurbs for directory/list submissions (FMHY, awesome lists, etc.). |

---

## 🗺️ Quick orientation

```text
Learn-Blazingly-Fast/
├── src/                  # React 18 + Vite frontend
│   ├── pages/            # Route views (Home, Browse, Concept, Playground, …)
│   ├── components/       # visualizations/ (14 engines), exercises/ (5 types), ui/
│   ├── data/             # concepts/ (556 JSON), cheatsheets/, roadmaps/, projects/
│   ├── store/            # Zustand stores (concept, project, progress, notes)
│   └── utils/            # Pyodide runtime, sandbox, SEO, share cards, playback
├── server/index.js       # Local Express API (port 3001)
├── api/                  # Vercel serverless functions (production API)
├── scripts/              # Data validators + social autopost pipeline
├── e2e/                  # Playwright end-to-end tests
└── docs/                 # ← you are here
```

**Live site:** [learnblazinglyfast.tech](https://learnblazinglyfast.tech)
**Repo:** [github.com/EmmanuelEkundayo/Learn-Blazingly-Fast](https://github.com/EmmanuelEkundayo/Learn-Blazingly-Fast)

---

## 📖 Other reference docs

- **[README](../README.md)** — project overview, features, tech stack.
- **[MINDMAP](../MINDMAP.md)** — annotated architecture mindmap (Mermaid).
- **[CONTEXT](../CONTEXT.md)** — living continuity doc: current status, what's in flight, how to resume work.
- **[PROMPT.md](../PROMPT.md.md)** — original product/build spec.

---

*Docs last updated: 2026-12-04. Found something outdated? [Open an issue](https://github.com/EmmanuelEkundayo/Learn-Blazingly-Fast/issues) or a PR — contributions welcome!*
