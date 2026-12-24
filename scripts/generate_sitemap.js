// Writes public/sitemap.xml from the content catalogs, so new content is never missing from it.
// Runs as part of `npm run build`.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const BASE_URL = 'https://learnblazinglyfast.tech'

// Pages with public content. /notes, /review and /certificates only show the visitor's own data.
const PAGES = [
  '/', '/browse', '/projects', '/roadmaps', '/cheatsheets', '/math',
  '/playground', '/leaderboard', '/testimonials', '/stats',
]

// Vite resolves the catalogs' import.meta.glob calls and extensionless imports
const vite = await createServer({
  root,
  configFile: false,
  appType: 'custom',
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true, include: [] },
})

try {
  const load = async name => (await vite.ssrLoadModule(`/src/data/${name}/index.js`)).default
  const [concepts, projects, roadmaps, cheatsheets, mathTricks] = await Promise.all(
    ['concepts', 'projects', 'roadmaps', 'cheatsheets', 'mathTricks'].map(load)
  )

  const paths = [
    ...PAGES,
    ...concepts.map(c => `/concept/${c.slug}`).sort(),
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
} finally {
  await vite.close()
}
