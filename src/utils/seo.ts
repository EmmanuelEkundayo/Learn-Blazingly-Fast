const SITE_NAME = 'Learn Blazingly Fast'
const DEFAULT_DESCRIPTION = 'Master algorithms, system design, and software engineering with interactive visualizations and hands-on exercises.'
export const BASE_URL = 'https://learnblazinglyfast.tech'
export const DEFAULT_IMAGE = `${BASE_URL}/og-image.png`

/** Share images in public/og/, rendered by scripts/render_og_cards.js. */
export const SHARE_CARDS: Record<string, { title: string; subtitle: string; color: string }> = {
  'dsa': { title: 'Data Structures & Algorithms', subtitle: 'Step through each algorithm, then code it.', color: '#3b82f6' },
  'ml': { title: 'Machine Learning', subtitle: 'See how models learn, then build the pieces.', color: '#f59e0b' },
  'ai': { title: 'AI Engineering', subtitle: 'LLMs, agents and retrieval, explained visually.', color: '#06b6d4' },
  'frontend': { title: 'Frontend', subtitle: 'How browsers, CSS and React really work.', color: '#8b5cf6' },
  'backend': { title: 'Backend', subtitle: 'APIs, databases and systems that scale.', color: '#10b981' },
  'software-engineering': { title: 'Software Engineering', subtitle: 'Patterns, testing and shipping with confidence.', color: '#f43f5e' },
  'business-logic': { title: 'Business Logic', subtitle: 'Turn real-world rules into working code.', color: '#f97316' },
  'projects': { title: 'Hands-on Projects', subtitle: 'Put the concepts to work, step by step.', color: '#3b82f6' },
  'cheatsheets': { title: 'Cheat Sheets', subtitle: 'The syntax you need, on one page.', color: '#3b82f6' },
  'roadmaps': { title: 'Roadmaps', subtitle: 'Know what to learn next.', color: '#3b82f6' },
  'math': { title: 'Math Tricks', subtitle: 'Move the sliders and watch the maths happen.', color: '#3b82f6' },
}

function shareImage(card: string): string {
  const name = card.toLowerCase().replace(/ /g, '-')
  return name in SHARE_CARDS ? `${BASE_URL}/og/${name}.png` : DEFAULT_IMAGE
}

interface Concept {
  title: string
  slug: string
  domain: string
  category: string
  card?: { intuition?: string }
}

interface Project {
  title: string
  slug: string
  domain?: string
  overview?: { what?: string }
}

interface Cheatsheet {
  title: string
  id: string
  domain?: string
}

interface Roadmap {
  title: string
  slug: string
  description?: string
}

interface PageMeta {
  title: string
  description: string
}

interface ArticleMeta extends PageMeta {
  url: string
  image: string
  type: 'article'
}

export function getConceptMeta(concept: Concept): ArticleMeta {
  return {
    title: `${concept.title} — ${SITE_NAME}`,
    description: concept.card?.intuition?.slice(0, 160) || `${concept.title} — interactive lesson with visualization and exercises.`,
    url: `${BASE_URL}/concept/${concept.slug}`,
    image: shareImage(concept.domain),
    type: 'article',
  }
}

/** Same share image as the concept; the description says what the zine itself is. */
export function getZineMeta(concept: Concept): ArticleMeta {
  return {
    ...getConceptMeta(concept),
    title: `${concept.title}: a tiny zine — ${SITE_NAME}`,
    description: `${concept.title} explained in an 8-page illustrated zine. Read it online, or print one sheet and fold it.`,
    url: `${BASE_URL}/zine/${concept.slug}`,
  }
}

interface Problem extends Concept {
  track: string
  number?: number
  summary?: string
}

export function getProblemMeta(problem: Problem): ArticleMeta {
  const leetcode = problem.track === 'leetcode'
  return {
    title: leetcode ? `${problem.number}. ${problem.title}: visual solution — ${SITE_NAME}` : `System design: ${problem.title} — ${SITE_NAME}`,
    description: `${leetcode ? 'LeetCode' : 'System design'}, step by step: ${problem.card?.intuition ?? problem.summary ?? problem.title}`.slice(0, 160),
    url: `${BASE_URL}/problem/${problem.slug}`,
    image: shareImage(problem.domain),
    type: 'article',
  }
}

export function getProblemZineMeta(problem: Problem): ArticleMeta {
  return {
    ...getProblemMeta(problem),
    title: `${problem.title}: a tiny zine — ${SITE_NAME}`,
    description: `${problem.title} explained in an 8-page illustrated zine. Read it online, or print one sheet and fold it.`,
    url: `${BASE_URL}/problem/${problem.slug}/zine`,
  }
}

export function getProjectMeta(project: Project): ArticleMeta {
  return {
    title: `${project.title} — ${SITE_NAME}`,
    description: project.overview?.what?.slice(0, 160) || `${project.title} — hands-on project.`,
    url: `${BASE_URL}/project/${project.slug}`,
    image: shareImage('projects'),
    type: 'article',
  }
}

export function getCheatsheetMeta(sheet: Cheatsheet): ArticleMeta {
  return {
    title: `${sheet.title} — ${SITE_NAME}`,
    description: `Quick reference for ${sheet.title}. Syntax, examples, and best practices.`,
    url: `${BASE_URL}/cheatsheets/${sheet.id}`,
    image: shareImage('cheatsheets'),
    type: 'article',
  }
}

export function getRoadmapMeta(roadmap: Roadmap): ArticleMeta {
  return {
    title: `${roadmap.title} — ${SITE_NAME}`,
    description: roadmap.description || `Career roadmap: ${roadmap.title}`,
    url: `${BASE_URL}/roadmaps/${roadmap.slug}`,
    image: shareImage('roadmaps'),
    type: 'article',
  }
}

interface MathTrick {
  title: string
  slug: string
  category?: string
  tagline?: string
}

export function getMathTrickMeta(trick: MathTrick): ArticleMeta {
  return {
    title: `${trick.title} — ${SITE_NAME}`,
    description: trick.tagline
      ? `${trick.tagline} — ${trick.category} concept on ${SITE_NAME}.`
      : `Explore ${trick.title} interactively on ${SITE_NAME}.`,
    url: `${BASE_URL}/math/${trick.slug}`,
    image: shareImage('math'),
    type: 'article',
  }
}

const pages: Record<string, PageMeta> = {
  '/': { title: `${SITE_NAME} — 550+ CS & ML Concepts Visualized`, description: DEFAULT_DESCRIPTION },
  '/browse': { title: `Browse Concepts — ${SITE_NAME}`, description: 'Browse 550+ computer science and machine learning concepts by topic and difficulty.' },
  '/problems': { title: `LeetCode & System Design, Visualized — ${SITE_NAME}`, description: 'Watch real solutions run step by step, explained simply, with a zine and an exercise each. Blind 75, LeetCode 75, NeetCode 150 and Top Interview 150.' },
  '/projects': { title: `Projects — ${SITE_NAME}`, description: 'Hands-on projects to practice your skills.' },
  '/playground': { title: `Code Playground — ${SITE_NAME}`, description: 'Run Python, JavaScript, TypeScript, SQL, C, C++, Ruby and Lua in your browser.' },
  '/roadmaps': { title: `Roadmaps — ${SITE_NAME}`, description: 'Career learning paths for software engineers.' },
  '/cheatsheets': { title: `Cheat Sheets — ${SITE_NAME}`, description: 'Quick reference guides for programming languages, DSA, system design, ML, AI agents, and DevOps.' },
  '/zines': { title: `Zines — ${SITE_NAME}`, description: 'A tiny illustrated zine for every concept. Read online, or print one sheet and fold it.' },
  '/leaderboard': { title: `Leaderboard — ${SITE_NAME}`, description: 'Top learners on the platform.' },
  '/review': { title: `Review — ${SITE_NAME}`, description: 'Revisit concepts you missed, skipped, or have not seen in a while.' },
  '/notes': { title: `My Notes — ${SITE_NAME}`, description: 'Your personal notes on every concept, saved in your browser.' },
  '/certificates': { title: `Certificates — ${SITE_NAME}`, description: 'Earn a certificate for every domain you complete.' },
  '/testimonials': { title: `Testimonials — ${SITE_NAME}`, description: 'What developers say about learning with Learn Blazingly Fast.' },
  '/stats': { title: `Open Analytics & Platform Stats — ${SITE_NAME}`, description: `Public platform statistics, open analytics, and transparent metrics for ${SITE_NAME}.` },
  '/math': { title: `Math Tricks — ${SITE_NAME}`, description: 'Interactive math visualizations.' },
}

export const PAGE_PATHS = Object.keys(pages)

export function getPageMeta(path: string): PageMeta {
  return pages[path] ?? { title: SITE_NAME, description: DEFAULT_DESCRIPTION }
}
