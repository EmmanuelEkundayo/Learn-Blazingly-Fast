# Learn Blazingly Fast ⚡️

<div align="center">

[![Live Demo](https://img.shields.io/badge/Live%20Site-learnblazinglyfast.tech-0ea5e9?style=for-the-badge&logo=vercel)](https://learnblazinglyfast.tech)
[![React](https://img.shields.io/badge/React-18-61dafb?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-5-646cff?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38bdf8?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Tests](https://img.shields.io/badge/Vitest-107%20Passed-22c55e?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)
[![Product Hunt](https://img.shields.io/badge/Product%20Hunt-Support%20Launch-da552f?style=for-the-badge&logo=producthunt&logoColor=white)](https://www.producthunt.com/products/learn-blazingly-fast)
[![Show HN](https://img.shields.io/badge/Show%20HN-Join%20Discussion-ff6600?style=for-the-badge&logo=ycombinator&logoColor=white)](https://news.ycombinator.com)

**550+ Computer Science, Machine Learning, and Software Engineering Concepts Visualized.**  
*Interactive simulations, step-by-step algorithms, and hands-on coding exercises. Under 5 minutes each.*

<p align="center">
  <a href="https://www.producthunt.com/products/learn-blazingly-fast" target="_blank" rel="noopener noreferrer">
    <img src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=learn-blazingly-fast&theme=dark" alt="Learn Blazingly Fast - 550+ Interactive CS, DSA & ML Visualizers | Product Hunt" style="width: 250px; height: 54px;" width="250" height="54" />
  </a>
</p>

[Explore the Platform](https://learnblazinglyfast.tech) • [Browse Concepts](https://learnblazinglyfast.tech/browse) • [Career Roadmaps](https://learnblazinglyfast.tech/roadmaps) • [Contribute](#contributing)

</div>

---

## 📸 Preview

<div align="center">

### Interactive Concept Visualizations
![Concept Visualization Preview](docs/images/concept-visualization.png)

### Platform Dashboard & Daily Challenges
![Platform Home Preview](docs/images/platform-home.png)

</div>

---

## ⚡️ What is Learn Blazingly Fast?

**Learn Blazingly Fast** is an open-source educational platform designed to build intuitive mental models for complex technical concepts. Rather than reading dense walls of documentation or passively watching videos, developers learn through **real-time stepping, interactive state machines, visual architecture diagrams, and live in-browser coding exercises**.

---

## 🌟 Key Features

- 🧠 **550+ Visual Concepts**: Covering Data Structures & Algorithms, Machine Learning, AI Systems, Frontend Internals, Backend Architecture, System Design, and Business Logic.
- 🕹️ **A Picture for Every Concept**:
  - **Real Algorithm Runs**: Sorting, trees, graphs, dynamic programming, optimizers, clustering and neural nets, computed step by step.
  - **Systems in Motion**: Requests travelling between services, queues filling up, caches, deployments, consensus votes.
  - **Code & Memory**: Code running line by line with its variables and console output, linked nodes, event logs.
  - **Ideas Made Visible**: Commit graphs, browser windows, side-by-side comparisons, timelines, token budgets.
- ⏯️ **Interactive Step-by-Step Playback**: Scrub backward/forward through algorithmic executions, change speeds (0.5× to 3×), and inspect intermediate state annotations.
- 💻 **In-Browser Code Exercises**: Write and test Python (via WebAssembly Pyodide) and JavaScript directly in Monaco Editor without local environment setup.
- 🧩 **Interview Problems**: 295 LeetCode solutions you can watch run line by line, on our example or your own input, among them all of Blind 75, LeetCode 75, NeetCode 150 and Top Interview 150, and 27 system designs with estimates, trade-offs and follow-up questions. Each has a simple explanation, an exercise and a zine.
- 🗺️ **Guided Career Roadmaps**: Curated learning paths for Frontend Engineers, Backend Architects, ML Practitioners, and DevOps Specialists.
- 📑 **Fast Syntax Cheat Sheets**: Quick-reference syntax and idiomatic patterns for Python, JavaScript, TypeScript, SQL, and Docker.
- 📱 **Mobile-First Responsiveness**: Tailored mobile touch layouts, gesture-friendly scrolling, and compact playback controls.
- 📸 **Rich Social Sharing**: 1-click share card generation with automatic clipboard image copying for Twitter/X and native OS share sheets.

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | [React 18](https://react.dev/) + [Vite](https://vitejs.dev/) |
| **Routing** | [React Router v7](https://reactrouter.com/) |
| **Styling** | [Tailwind CSS](https://tailwindcss.com/) + Custom Glassmorphism Design System |
| **Animations** | [Framer Motion](https://www.framer.com/motion/) |
| **Code Editor** | [Monaco Editor](https://microsoft.github.io/monaco-editor/) |
| **In-Browser Python** | [Pyodide](https://pyodide.org/) (WebAssembly) |
| **State Management** | [Zustand](https://zustand-demo.pmnd.rs/) with LocalStorage persistence |
| **Card Generation** | [html2canvas](https://html2canvas.hertzen.com/) |
| **Unit Testing** | [Vitest](https://vitest.dev/) (100+ automated tests) + [Playwright](https://playwright.dev/) E2E |
| **Deployment** | [Vercel](https://vercel.com/) |

---

## 🚀 Getting Started

Follow these steps to run the platform locally on your machine:

### 1. Clone the repository

```bash
git clone https://github.com/EmmanuelEkundayo/Learn-Blazingly-Fast.git
cd Learn-Blazingly-Fast
```

### 2. Install dependencies

```bash
npm install
```

### 3. Launch the development server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser to start exploring.

### 4. Run tests & production build

```bash
# Run unit tests
npm test

# Build for production
npm run build
```

---

## 📂 Project Structure

```text
Learn-Blazingly-Fast/
├── content/                  # LeetCode solutions and system designs, as commented Python
├── src/
│   ├── components/
│   │   ├── visualizations/   # Player for the pictures drawn in utils/scenes
│   │   ├── exercises/        # Interactive coding challenges
│   │   └── ui/               # Reusable UI components & layouts
│   ├── data/
│   │   ├── concepts/         # 550+ individual concept JSON definitions
│   │   ├── problems/         # Built from content/ by `npm run problems`
│   │   ├── cheatsheets/      # Language & tooling cheat sheets
│   │   └── roadmaps/         # Career path curriculums
│   ├── store/                # Zustand client stores
│   ├── utils/                # Pyodide runtime, SEO helpers, share cards
│   └── pages/                # Route views (Home, Browse, Concept, etc.)
├── public/                   # Static icons, favicons, OG preview cards
└── docs/                     # Documentation, guides, and preview images
```

---

## 📚 Documentation

Full docs live in the **[`docs/`](docs/)** folder:

| Guide | Description |
| :--- | :--- |
| [📚 Docs Hub](docs/README.md) | Start here — index of all documentation |
| [🛠️ Development](docs/DEVELOPMENT.md) | Local setup, environment variables, npm scripts, troubleshooting |
| [🏗️ Architecture](docs/ARCHITECTURE.md) | System design: frontend, data layer, visualization/exercise engines, backend |
| [📝 Concept Schema](docs/CONCEPT_SCHEMA.md) | JSON contracts for concepts, cheatsheets, roadmaps & projects |
| [🧩 Problem Format](docs/PROBLEM_FORMAT.md) | How to write a LeetCode problem or a system design |
| [🔌 API Reference](docs/API.md) | REST endpoints: reviews, leaderboard, OG images |
| [🚀 Deployment](docs/DEPLOYMENT.md) | Vercel setup, env vars, serverless functions, Redis persistence |
| [🧪 Testing](docs/TESTING.md) | Vitest, Playwright, data validators & pre-PR checklist |
| [📊 Analytics](docs/ANALYTICS_GUIDE.md) | PostHog + GoatCounter setup and event tracking |
| [🤖 Social Autopost](docs/social-autopost.md) | Automated TikTok/YouTube/Pinterest pipeline |
| [🤝 Contributing](CONTRIBUTING.md) | Good first issues, PR guidelines, code of conduct |

---

## 🤝 Contributing

We welcome contributions of all kinds! Whether you want to add new concept visualizations, write cheat sheets, improve performance, or fix bugs, your help is appreciated.

### Good First Issues
Check out beginner-friendly issues tagged with **[`good first issue`](https://github.com/EmmanuelEkundayo/Learn-Blazingly-Fast/labels/good%20first%20issue)**:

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

Please read our **[CONTRIBUTING.md](CONTRIBUTING.md)** guide for instructions on local setup, schema specifications, and pull request guidelines — and see the **[docs/](docs/)** folder for deep-dive guides on [architecture](docs/ARCHITECTURE.md), [content schema](docs/CONCEPT_SCHEMA.md), and [testing](docs/TESTING.md).

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

Built with ❤️ by [Emma](https://twitter.com/ekunday00) • Live at **[learnblazinglyfast.tech](https://learnblazinglyfast.tech)**

</div>
