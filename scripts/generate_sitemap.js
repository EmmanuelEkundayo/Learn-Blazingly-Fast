// Writes public/sitemap.xml from the content catalogs, so new content is never missing from it.
// Runs as part of `npm run build`.
import fs from 'node:fs'
import path from 'node:path'
import { loadCatalogs, root } from './load_catalogs.js'

const BASE_URL = 'https://learnblazinglyfast.tech'

// Pages with public content. /notes, /review and /certificates only show the visitor's own data.
const PAGES = [
  '/', '/browse', '/problems', '/projects', '/roadmaps', '/cheatsheets', '/zines', '/math',
  '/playground', '/leaderboard', '/testimonials', '/stats',
]

const { concepts, projects, roadmaps, cheatsheets, mathTricks, problems } = await loadCatalogs()

const paths = [
  ...PAGES,
  ...concepts.map(c => `/concept/${c.slug}`).sort(),
  ...concepts.map(c => `/zine/${c.slug}`).sort(),
  ...problems.map(p => `/problem/${p.slug}`).sort(),
  ...problems.map(p => `/problem/${p.slug}/zine`).sort(),
  ...projects.map(p => `/project/${p.slug}`).sort(),
  ...roadmaps.map(r => `/roadmaps/${r.slug}`).sort(),
  ...cheatsheets.map(s => `/cheatsheets/${s.id}`).sort(),
  ...mathTricks.map(t => `/math/${t.slug}`).sort(),
]
if (paths.some(p => p.endsWith('/undefined'))) throw new Error('A catalog entry has no slug')

const urls = [...new Set(paths)].map(p => `  <url><loc>${BASE_URL}${encodeURI(p)}</loc></url>`)
fs.writeFileSync(
  path.join(root, 'public/sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
)
console.log(`sitemap.xml: ${urls.length} URLs`)
