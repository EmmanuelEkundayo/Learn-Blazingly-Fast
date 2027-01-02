// Writes dist/<route>/index.html for every public page, with that page's own title, description,
// canonical URL and share image. Link-preview bots (Slack, X, WhatsApp, LinkedIn...) don't run
// JavaScript, so without this every shared link looked like the homepage.
// Runs after `vite build`; the host serves these files before its catch-all rewrite to /index.html.
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { loadCatalogs, root } from './load_catalogs.js'

const escapeHtml = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** `template` with its default title and `data-rh` tags replaced by the page's own. */
export function renderPage(template, { title, description, url, image, type = 'website' }) {
  const values = {
    description, 'og:type': type, 'og:title': title, 'og:description': description, 'og:image': image,
    'twitter:title': title, 'twitter:description': description, 'twitter:image': image,
  }
  const html = template
    .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${escapeHtml(title)}</title>`)
    .replace(/(<meta data-rh="true" (?:name|property)="([^"]+)" content=")[^"]*(")/g,
      (tag, before, key, after) => (key in values ? before + escapeHtml(values[key]) + after : tag))
  return html.replace('</head>', () =>
    `  <link data-rh="true" rel="canonical" href="${escapeHtml(url)}" />\n` +
    `    <meta data-rh="true" property="og:url" content="${escapeHtml(url)}" />\n  </head>`)
}

async function main() {
  const dist = path.join(root, 'dist')
  const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
  const { concepts, projects, roadmaps, cheatsheets, mathTricks, problems, seo } = await loadCatalogs()

  const metas = [
    ...seo.PAGE_PATHS.filter(p => p !== '/').map(p => ({ ...seo.getPageMeta(p), url: seo.BASE_URL + p })),
    ...concepts.map(seo.getConceptMeta),
    ...concepts.map(seo.getZineMeta),
    ...problems.map(seo.getProblemMeta),
    ...problems.map(seo.getProblemZineMeta),
    ...projects.map(seo.getProjectMeta),
    ...roadmaps.map(seo.getRoadmapMeta),
    ...cheatsheets.map(seo.getCheatsheetMeta),
    ...mathTricks.map(seo.getMathTrickMeta),
  ]
  for (const meta of metas) {
    const image = meta.image ?? seo.DEFAULT_IMAGE
    if (!fs.existsSync(path.join(dist, new URL(image).pathname))) throw new Error(`Missing share image ${image} (run scripts/render_og_cards.js)`)
    const dir = path.join(dist, new URL(meta.url).pathname)
    if (!dir.startsWith(dist + path.sep)) throw new Error(`Bad page URL ${meta.url}`)
    fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(path.join(dir, 'index.html'), renderPage(template, { ...meta, image }))
  }
  console.log(`page metadata: ${metas.length} pages`)
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main()
