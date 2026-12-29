# 📝 Content Schema Reference

The contracts for every piece of learning content in **Learn Blazingly Fast**. Follow these schemas and `scripts/validate_concepts.js` will keep your PR green.

> **Audience:** content contributors (new concepts, cheatsheets, roadmaps, projects, math tricks).
> For code changes, see [ARCHITECTURE.md](ARCHITECTURE.md).

---

## TL;DR — add a concept in 4 steps

```bash
# 1. Create the file (slug + numeric suffix)
#    src/data/concepts/my-topic-01.json

# 2. Validate schema + cross-references
node scripts/validate_concepts.js
node scripts/validate_prerequisites.js   # only if you set prerequisites

# 3. Preview
npm run dev   # → /concept/my-topic

# 4. Ship
npm test && npm run lint
```

Catalogs auto-load: `src/data/concepts/index.js` globs every `*.json` — **no manual registry edit needed.**

---

## 1. Concepts (`src/data/concepts/*.json`)

**556 concepts** across 7 domains. Filename convention: `<slug>-01.json` (the numeric suffix is stripped when resolving slugs).

### Required top-level fields

| Field | Type | Rules |
| :--- | :--- | :--- |
| `id` | string | Unique. Conventionally `<slug>-01` |
| `slug` | string | **URL + progress key.** Unique, lowercase, hyphenated. All cross-refs use this |
| `title` | string | Display title |
| `domain` | enum | `DSA` · `ML` · `AI` · `Frontend` · `Backend` · `Software Engineering` · `Business Logic` |
| `category` | string | Sub-topic (e.g. `Databases`, `Graphs`, `State Management`) |
| `difficulty` | enum | `beginner` · `intermediate` · `advanced` |
| `card` | object | See below — **all 6 sub-fields required** |
| `visualization` | object | `{ "type": <engine>, "config": { … } }` — `type` required |
| `exercise` | object | See below — **all 6 sub-fields required** |
| `related` | string[] | Slugs of related concepts (**must exist** or validator fails) |
| `tags` | string[] | Search keywords |

### Optional fields

| Field | Type | Notes |
| :--- | :--- | :--- |
| `prerequisites` | string[] | Slugs that should be learned first; validated by `validate_prerequisites.js`; rendered as prerequisite cards on the concept page |

### `card` (required — all fields)

```json
"card": {
  "intuition": "A short, memorable 1–2 sentence explanation.",
  "analogy": "A real-world analogy that builds the mental model.",
  "time_complexity": "O(V + E log V)",
  "space_complexity": "O(V)",
  "when_to_use": [
    "Single-source shortest path on non-negative weights",
    "…"
  ],
  "gotchas": [
    "Doesn't work with negative edge weights — use Bellman-Ford",
    "…"
  ]
}
```

- `when_to_use` and `gotchas` **must be arrays** (validator enforces this).

### `visualization`

```json
"visualization": {
  "type": "graph-traversal",
  "config": { }
}
```

`type` is a label from the list in `src/data/concepts/concepts.test.js` (`timeline-step`, `array-bars`, `tree-canvas`, …). What is drawn depends on `config`, which has one of two forms.

**1. A real run of an algorithm: `config.frames`**

```json
"config": { "frames": "knn" }
```

`frames` names a function in `src/utils/frames/`. It runs the algorithm and returns one frame per step: `{ note, … }` plus any of these parts, which can be combined:

| Part | Shape |
| :--- | :--- |
| `vars` | `[[name, value], …]`, chips above the picture |
| `rows` | `[{ label, cells, hl, ptr }]`, arrays, queues, stacks |
| `bars` | `{ vals, labels, hl, ptr, text, goal }` |
| `table` | `{ cols, rows, data, hl, corner, heat }` |
| `graph` | `{ nodes, edges, directed, round, h }`, also trees and networks |
| `plot` | `{ x, y, xl, yl, areas, mesh, rings, curves, segs, dots, texts, … }` |

Highlights (`hl`, `c`, `cls`): `a` happening now, `s` being looked at, `d` settled, `x` rejected, `m` muted, or a number for a category colour. Plot items that keep their `id` slide from one step to the next.

**2. A process, system or idea: `config.scene` + `config.steps`**

```json
"config": {
  "steps": [
    { "label": "Ask", "sub": "GET /me", "annotation": "The browser sends its cookie with the request." },
    { "label": "Answer", "annotation": "The server knows who is asking and replies." }
  ],
  "scene": {
    "kind": "sequence",
    "actors": ["user:You", "server:API"],
    "play": ["0>1 GET /me", "1~0 200 OK"]
  }
}
```

`play` has exactly one entry per step, in the shorthand of its kind. `icon:` names come from `src/utils/scenes/icons.js`. The full notation is in the comment above each kind in `src/utils/scenes/`.

| `kind` | Shows | `play` entry |
| :--- | :--- | :--- |
| `sequence` | messages between `actors` over time | `0>1 text \| 1~0 reply \| 2!0 blocked` |
| `net` | `nodes` on a map, with `zones` | `0>1 1~0=reply 1!2 *3 +4 -5 ?6 #7 2=badge` |
| `loop`, `road` | stages in a circle, or along a path | example text / none |
| `racks`, `fsm` | `layers` or `states` + `transitions`; used when there is no `scene` | none |
| `belt` | something being worked on, machine by machine | the product after the step |
| `code` | code with its variables and console | `lines ; name=value ; output` |
| `tape`, `links` | text cells with a window; linked nodes and pointers | `win=2-4 ok=0-1 ; caption` · `0>1 *2 ; cur=1` |
| `log`, `slots`, `tank` | event log and state; limited places; a budget filling up | `count ; state` · `waiting / inside / out / dropped` · `10,30 ; status` |
| `chat`, `dist` | a conversation; chances of the next word | `u: … \| a: … \| t: …` · `text ; word 62, word 20 ; *word` |
| `git`, `onion`, `slabs`, `pyramid`, `stairs` | commits; rings; stacked layers; levels; growing steps | see source |
| `gantt`, `plot`, `versus`, `quorum` | timing; curves; two sides compared; votes | see source |
| `page`, `ring`, `conv`, `noise` | a browser window; hash ring; image filter; image noise | see source |

Playback, captions, the phone layout, slides, video and zines come for free. Check a new one with `npx vitest run src/utils/scenes`.

### `exercise`

There are two formats in use: [fill in the blank](#fill-in-the-blank) and [spot the bug](#spot-the-bug).

#### Fill in the blank

```json
"exercise": {
  "type": "fill-in-the-blank",
  "prompt": "Fill in the blank to relax the distance:",
  "starter_code": "dist[v] = min(dist[v], dist[u] + ______)",
  "solution": "weight(u, v)",
  "hints": ["Think about edge weights", "…"],
  "test_code": "assert relax(...) == ...\nprint(\"PASS\")"
}
```

| Field | Rules |
| :--- | :--- |
| `type` | `fill-in-the-blank` |
| `prompt` | **required** — the instruction shown to the learner |
| `starter_code` | **required** — editor content (Python for Pyodide validation) |
| `solution` | **required** — reference answer |
| `hints` | **required array** — at least 2 progressive nudges, gentlest first; they are the only help before the solution |
| `test_code` | **required** — Python asserts; must end with `print("PASS")` |

#### Spot the bug

The learner reads working-looking code with one deliberate bug and clicks the faulty line.

```json
"exercise": {
  "type": "spot-the-bug",
  "prompt": "This function should add two numbers, but add(2, 3) returns -1. Click the line with the bug.",
  "starter_code": "def add(a, b):\n    return a - b",
  "bug_line": 2,
  "solution": "    return a + b",
  "hints": ["Compare the result with the inputs", "Which operator combines two numbers into a total?"],
  "explanation": "The function subtracts b from a. Adding them needs the + operator.",
  "test_code": "assert add(2, 3) == 5\nprint(\"PASS\")"
}
```

| Field | Rules |
| :--- | :--- |
| `type` | **required** — `spot-the-bug` |
| `prompt` | **required** — describe the wrong behaviour without naming the line |
| `starter_code` | **required** — the buggy code, with exactly one bug |
| `bug_line` | **required** — whole number counting from **1**, including empty lines and comments; must not point to an empty line |
| `solution` | **required** — the corrected version of that one line, with its indentation |
| `hints` | **required array** — at least 2, gentlest first. The Hint button shows **all of them at once**, so together they must not give the line away |
| `explanation` | **required** — why it is a bug. Shown after **every** answer, right or wrong |
| `test_code` | **required** — a check that fails on the buggy code and passes once `solution` replaces line `bug_line`. The page does not run it |
| `language` | optional — label above the code, `python` if omitted |
| `options`, `correct_index` | optional — at least 2 answers and the index (from **0**) of the right one. The learner then picks a diagnosis instead of clicking a line. `bug_line` is still required, to highlight the line afterwards |

The component also reads `code` in place of `starter_code`. Use `starter_code`: the validator, zines and slides read it.

The page can also render `OrderSteps`, `TraceOutput`, and `ComplexityQuiz` exercises (see `Concept.jsx`).

### Full example

```json
{
  "id": "my-topic-01",
  "slug": "my-topic",
  "title": "My Topic",
  "domain": "DSA",
  "category": "Graphs",
  "difficulty": "intermediate",
  "tags": ["graph", "shortest-path"],
  "card": {
    "intuition": "One sentence that makes it click.",
    "analogy": "Real-world comparison.",
    "time_complexity": "O(V + E)",
    "space_complexity": "O(V)",
    "when_to_use": ["When …"],
    "gotchas": ["Watch out for …"]
  },
  "visualization": {
    "type": "graph-traversal",
    "config": { }
  },
  "exercise": {
    "type": "fill-in-the-blank",
    "prompt": "…",
    "starter_code": "…",
    "solution": "…",
    "hints": ["…"],
    "test_code": "assert True\nprint(\"PASS\")"
  },
  "prerequisites": ["breadth-first-search"],
  "related": ["dijkstra", "topological-sort-kahns"]
}
```

### Validation rules (enforced by `scripts/validate_concepts.js`)

1. All required top-level and `card`/`exercise` fields present.
2. `card.when_to_use`, `card.gotchas`, `exercise.hints`, `related`, `tags` are arrays.
3. `visualization.type` present.
4. **Every `related` slug exists** among concept slugs.
5. **Every project `concepts_used` slug exists.**
6. **Every roadmap phase `concepts` slug exists.**

```bash
node scripts/validate_concepts.js         # → "Successfully validated 556 concepts."
node scripts/validate_prerequisites.js    # → "N / N concepts with prerequisites validated."
```

> ⚠️ **Slug, not id.** `related`, `prerequisites`, roadmap `concepts`, and project `concepts_used` must use the `slug` field. Using `id` breaks links and progress counting (this caused a platform-wide bug in Nov 2026).

---

## 2. Cheatsheets (`src/data/cheatsheets/*.js`)

ES modules exporting a single object. Register each file by importing it in `index.js` (`cheatsheets.test.js` asserts integrity).

```js
const mySheet = {
  id: 'my-topic',            // unique, kebab-case (URL key)
  title: 'My Topic',
  color: 'emerald',          // Tailwind accent (emerald, blue, violet, …)
  category: 'Algorithms',    // grouping in the list UI
  description: 'One-line summary',
  sections: [
    {
      title: 'Section heading',
      items: [
        {
          label: 'What it is',
          language: 'javascript',   // syntax-highlight language
          code: `// code or reference text\n`,
          note: 'Optional explanation shown under the snippet'
        }
      ]
    }
  ]
}

export default mySheet
```

- 51 sheets today (Python, JS, TS, Go, Rust, SQL, Docker, Git, System Design, ML, …).
- UI provides search/filter, one-click copy, and an **Export** menu: PDF for printing, dark PDF, or Markdown. The list page downloads every sheet as a Markdown zip.
- Section titles must be unique within a sheet. `language` picks the colours in `src/utils/codeHighlight.js`; use `text` for plain reference tables.
- Adding a sheet: create the file → import it and add it to the list in `index.js` → give it an icon in `SheetIcon` (`src/components/ui/Icons.jsx`) → `npm run sitemap` → `npm test` (integrity test) → `npm run dev` → `/cheatsheets`.

---

## 3. Roadmaps (`src/data/roadmaps/index.js`)

A roadmap is an object in the exported array:

```js
{
  id: 'frontend-engineer-30days',
  slug: 'frontend-engineer-30days',   // URL key
  title: 'Frontend Engineer in 30 Days',
  description: '…',
  estimated_weeks: 4,
  difficulty: 'intermediate',
  category: 'Frontend',
  color: 'violet',                    // accent
  phases: [
    {
      id: 'fe-p1',                    // unique within roadmap
      title: 'JS Core & Browser',
      duration: 'Week 1',
      description: '…',
      concepts: ['closures-js', 'event-loop-browser']   // ← SLUGS
    }
  ]
}
```

- **8 roadmaps** ship: FAANG interviews, frontend, backend, full stack, ML, AI engineer, system design and data structures (see file).
- `concepts` entries must be valid slugs (validator enforces).
- Progress per roadmap is stored in `progressStore` (`active_roadmap_slug`); completing steps feeds the **certificate generator**.

---

## 4. Projects (`src/data/projects/*.json`)

Guided build projects with in-browser code:

```json
{
  "id": "agents-with-tools",
  "slug": "agents-with-tools",
  "title": "Autonomous AI Agents",
  "category": "AI",
  "difficulty": "advanced",
  "stack": ["Python", "LangChain"],
  "estimated_time": "180 mins",
  "overview": {
    "what": "What you'll build",
    "how_it_works": "The pattern/approach",
    "what_you_learn": ["Bullet", "…"]
  },
  "files": [
    {
      "filename": "agent.py",
      "language": "python",
      "description": "Agent initialization",
      "code": "…full file contents…"
    }
  ],
  "concepts_used": ["gpt", "few-shot-vs-zero-shot"],   // ← SLUGS
  "tags": ["agents", "automation"]
}
```

**27 projects** today. `concepts_used` must reference existing slugs.

---

## 5. Math tricks (`src/data/mathTricks/index.js`)

Animated mental-math entries rendered via Pyodide + matplotlib:

```js
{
  id: 'collatz-conjecture',
  slug: 'collatz-conjecture',
  title: 'The Collatz Conjecture',
  tagline: 'One-line hook',
  category: 'Number Theory',
  difficulty: 'beginner',
  visualization_type: 'animated',
  wow_factor: 'Why it's mind-blowing',
  explanation: 'Markdown-ish prose…',
  tags: ['collatz', 'sequences'],
  python_code: `# matplotlib script that prints IMG:<base64> frames`
}
```

> `python_code` must print frames as `IMG:<base64-png>` (see existing entries for the `emit(fig)` helper pattern).

---

## 6. Domains & taxonomy quick reference

| Domain | Count | Color (approx) |
| :--- | ---: | :--- |
| DSA | 117 | blue |
| Software Engineering | 85 | rose |
| ML | 83 | amber |
| Backend | 75 | emerald |
| Frontend | 72 | violet |
| AI | 66 | cyan |
| Business Logic | 58 | (see `--domain-*` CSS vars) |

Difficulty: `beginner` · `intermediate` · `advanced`.

---

## 7. Quality checklist before PR

- [ ] `node scripts/validate_concepts.js` passes
- [ ] `node scripts/validate_prerequisites.js` passes (if you added `prerequisites`)
- [ ] Cross-references use **slugs**
- [ ] `card.intuition` is genuinely 1–2 sentences (not an essay)
- [ ] `card.analogy` is a real-world mental model
- [ ] `exercise.test_code` actually passes against `solution` (run it mentally or in the playground)
- [ ] `related` points at *topically* related concepts (not random)
- [ ] Preview at `/concept/<slug>` on mobile width (375px)
- [ ] `npm test && npm run lint` green
- [ ] Screenshots/GIF attached if the visualization is new

See also: [../CONTRIBUTING.md](../CONTRIBUTING.md) · [TESTING.md](TESTING.md) · [DEVELOPMENT.md](DEVELOPMENT.md)
