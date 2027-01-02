# Contributing to Learn Blazingly Fast ⚡️

First off, thank you for considering contributing to **Learn Blazingly Fast**! 🎉

Whether you're fixing a typo, adding a new interactive visualization, writing a cheat sheet, or polishing mobile responsiveness, your contributions make computer science and software engineering education accessible and enjoyable for thousands of developers.

---

## 📚 Table of Contents

1. [Code of Conduct](#code-of-conduct)
2. [Good First Issues](#good-first-issues)
3. [Local Development Setup](#local-development-setup)
4. [Project Architecture](#project-architecture)
5. [How to Contribute](#how-to-contribute)
   - [Adding a New Concept](#1-adding-a-new-concept)
   - [Enhancing or Adding a Visualization](#2-enhancing-or-adding-a-visualization)
   - [Adding a Cheat Sheet](#3-adding-a-cheat-sheet)
   - [Adding a LeetCode Problem or System Design](#4-adding-a-leetcode-problem-or-system-design)
6. [Testing & Quality Checks](#testing--quality-checks)
7. [Submitting a Pull Request](#submitting-a-pull-request)
8. [Questions or Help](#questions-or-help)

> **📖 Deeper guides:** this document is the short path. Full documentation lives in [`docs/`](docs/README.md):
> [Development](docs/DEVELOPMENT.md) · [Architecture](docs/ARCHITECTURE.md) · [Content Schema](docs/CONCEPT_SCHEMA.md) · [Problem Format](docs/PROBLEM_FORMAT.md) · [API](docs/API.md) · [Testing](docs/TESTING.md) · [Deployment](docs/DEPLOYMENT.md)

---

## 🤝 Code of Conduct

We are committed to providing a welcoming, inclusive, and harassment-free experience for everyone. Please be respectful, constructive, and kind in all discussions, code reviews, and issue tickets.

---

## 🎯 Good First Issues

Looking for an easy way to get started? Check out our beginner-friendly issues tagged with **[`good first issue`](https://github.com/EmmanuelEkundayo/Learn-Blazingly-Fast/labels/good%20first%20issue)**:

**Content, little or no React**

- [#14: Add a PHP cheat sheet](https://github.com/EmmanuelEkundayo/Learn-Blazingly-Fast/issues/14)
- [#15: Add a Kotlin cheat sheet](https://github.com/EmmanuelEkundayo/Learn-Blazingly-Fast/issues/15)
- [#16: Add a Swift cheat sheet](https://github.com/EmmanuelEkundayo/Learn-Blazingly-Fast/issues/16)
- [#17: Link graph concepts to what learners should know first](https://github.com/EmmanuelEkundayo/Learn-Blazingly-Fast/issues/17)
- [#23: Add a "Monte Carlo pi" math trick](https://github.com/EmmanuelEkundayo/Learn-Blazingly-Fast/issues/23)

**Code**

- [#18: Turn five fill-in-the-blank exercises into "spot the bug"](https://github.com/EmmanuelEkundayo/Learn-Blazingly-Fast/issues/18)
- [#19: Let learners download their notes as Markdown](https://github.com/EmmanuelEkundayo/Learn-Blazingly-Fast/issues/19)
- [#22: Convert three small utilities to TypeScript](https://github.com/EmmanuelEkundayo/Learn-Blazingly-Fast/issues/22)
- [#3: Optimize mobile touch responsiveness on Canvas visualizations](https://github.com/EmmanuelEkundayo/Learn-Blazingly-Fast/issues/3)
- [#4: Add interactive visualization for A* Search pathfinding on 2D grid](https://github.com/EmmanuelEkundayo/Learn-Blazingly-Fast/issues/4)

**Project setup**

- [#20: Run tests, lint and type checks on every pull request](https://github.com/EmmanuelEkundayo/Learn-Blazingly-Fast/issues/20)
- [#21: Add issue templates and a pull request template](https://github.com/EmmanuelEkundayo/Learn-Blazingly-Fast/issues/21)

Feel free to comment on any issue to claim it!

---

## 🚀 Local Development Setup

### Prerequisites

- **Node.js**: v20.19 or later, or v22.12 or later
- **npm**: v9.0.0 or later
- **Git**: Installed and configured

### 1. Clone the Repository

```bash
git clone https://github.com/EmmanuelEkundayo/Learn-Blazingly-Fast.git
cd Learn-Blazingly-Fast
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Start the Development Server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser. Vite will hot-reload automatically as you edit files.

### 4. Run the Test Suite

```bash
npm test
```

### 5. Verify Production Build

```bash
npm run build
```

---

## 📂 Project Architecture

Here's an overview of how the codebase is organized (deep-dive: **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)**):

```text
Learn-Blazingly-Fast/
├── content/                  # LeetCode solutions and system designs, as commented Python
├── src/
│   ├── components/
│   │   ├── visualizations/   # Player for the pictures drawn in src/utils/scenes
│   │   │   ├── SceneViz.jsx        # Step-by-step player
│   │   │   ├── SceneSvg.jsx        # Paints a scene's shapes as SVG
│   │   │   └── StepControls.jsx    # Playback bar (play/pause, speeds, scrubbing)
│   │   ├── exercises/        # Interactive exercises (Fill-in-blank, Spot-the-bug, Quizzes)
│   │   └── ui/               # Layout, Navbar, SearchPalette, SEO, Toaster
│   ├── data/
│   │   ├── concepts/         # 550+ concept JSON files (DSA, ML, Frontend, Backend, etc.)
│   │   ├── cheatsheets/      # Syntax & pattern cheat sheets (Python, JS, TS, SQL, Docker)
│   │   ├── roadmaps/         # Career roadmaps (Frontend, Backend, ML Engineer, DevOps)
│   │   └── math/             # Fast mental math tricks and geometric proofs
│   ├── store/                # Zustand stores (progressStore, conceptStore, notesStore)
│   ├── utils/                # Helper utilities (Pyodide Python runtime, shareCard, SEO)
│   └── pages/                # Route views (Home, Browse, Concept, Projects, Roadmaps)
├── public/                   # Static assets, logos, favicon, OG cards
└── docs/                     # Documentation images and screenshots
```

---

## 🛠️ How to Contribute

### 1. Adding a New Concept

Each concept lives in `src/data/concepts/<slug>-01.json`.

**Required schema structure:**
```json
{
  "id": "my-new-concept",
  "slug": "my-new-concept",
  "title": "My New Concept",
  "domain": "Frontend", // DSA | ML | AI | Frontend | Backend | Software Engineering
  "category": "State Management",
  "difficulty": "intermediate", // beginner | intermediate | advanced
  "tags": ["react", "state", "architecture"],
  "card": {
    "intuition": "A short, memorable 1-2 sentence explanation.",
    "analogy": "A real-world analogy to build mental models.",
    "time_complexity": "O(1)",
    "space_complexity": "O(N)",
    "when_to_use": [
      "When managing complex multi-component state",
      "When tracking optimistic updates"
    ],
    "gotchas": [
      "Avoid mutating state directly in renders"
    ]
  },
  "visualization": {
    "type": "state-diagram", // One of the 14 supported visualization types
    "config": {
      "mode": "state-management"
    }
  },
  "exercise": {
    "type": "fill-in-the-blank",
    "prompt": "Fill in the blank to dispatch an action:",
    "starter_code": "dispatch({ type: ___________ })",
    "solution": "dispatch({ type: 'ADD_ITEM' })"
  }
}
```

Once added, register it in `src/data/concepts/index.js` (or ensure your JSON file is imported in the registry).

> **Full field-by-field reference** (required fields, visualization types, exercise types, validation rules): **[docs/CONCEPT_SCHEMA.md](docs/CONCEPT_SCHEMA.md)**

---

### 2. Enhancing or Adding a Visualization

Pictures are data, not components. In the concept's JSON, `visualization.config` has either:

- `frames`: the name of a function in `src/utils/frames/` that runs the algorithm and returns one frame per step, or
- `scene` + `steps`: one of the scene kinds in `src/utils/scenes/` and what happens at each step.

[docs/CONCEPT_SCHEMA.md](docs/CONCEPT_SCHEMA.md#visualization) lists the kinds and their notation. Playback, the phone layout, slides, video and zines come for free.

Run `npx vitest run src/utils/scenes` to check that every step draws on wide and narrow screens, and look at the lesson at 375px and up.

---

### 3. Adding a Cheat Sheet

1. Create a JSON file in `src/data/cheatsheets/<topic>.json`.
2. Structure sections into `title`, `description`, and `sections: [{ heading, items: [{ label, code, tip }] }]`.
3. Register the sheet in `src/data/cheatsheets/index.js`.

### 4. Adding a LeetCode Problem or System Design

1. Write the solution in `content/problems/<number>-<slug>.py` (or a design in `content/designs/<slug>.py`), with comments that say what to draw and which parts become blanks.
2. Run `npm run problems`. It tests the solution, draws every step and writes the page's data.
3. Commit your file and the generated JSON.

Describe the task in your own words; LeetCode's texts are copyrighted. The full notation is in **[docs/PROBLEM_FORMAT.md](docs/PROBLEM_FORMAT.md)**.

---

## 🧪 Testing & Quality Checks

Before committing and submitting your PR, ensure all tests pass and the production bundle builds cleanly:

```bash
# 1. Validate content (required for concept/cheatsheet/roadmap PRs)
node scripts/validate_concepts.js
node scripts/validate_prerequisites.js
npm run problems -- --check   # problems: needs Python 3.12+

# 2. Run unit tests
npm test

# 3. Lint + typecheck
npm run lint
npm run typecheck

# 4. Verify production build
npm run build

# 5. E2E tests (if you touched UI or routing)
npm run test:e2e
```

Full details, debugging tips, and a copy-paste PR checklist: **[docs/TESTING.md](docs/TESTING.md)**.

---

## 🚀 Submitting a Pull Request

1. **Create a branch**:
   ```bash
   git checkout -b feat/add-dijkstra-visualizer
   ```
2. **Make your changes** following existing conventions.
3. **Commit with a descriptive message**:
   ```bash
   git commit -m "feat(viz): add Dijkstra weighted graph visualizer"
   ```
4. **Push to your fork**:
   ```bash
   git push origin feat/add-dijkstra-visualizer
   ```
5. **Open a Pull Request** on GitHub against the `main` branch.
   - Describe what changed and why.
   - Include before/after screenshots or GIFs if your changes impact the UI.
   - Link any related issues (e.g., `Closes #1`).

---

## 💬 Questions or Help?

If you have questions, encounter an issue, or want to discuss a new idea:
- Open a GitHub issue or start a discussion.
- Reach out via email at `learnblazinglyfast@gmail.com` or on X [@ekunday00](https://twitter.com/ekunday00).

Happy hacking! ⚡️
