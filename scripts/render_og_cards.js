// Renders the 1200x630 share images in public/og/, one per topic. Run by hand after changing
// SHARE_CARDS in src/utils/seo.ts; the PNGs are committed because the host's build has no browser.
import fs from 'node:fs'
import path from 'node:path'
import { chromium } from 'playwright'
import { loadCatalogs, root } from './load_catalogs.js'

const { seo } = await loadCatalogs()
const out = path.join(root, 'public/og')
fs.mkdirSync(out, { recursive: true })
const logo = fs.readFileSync(path.join(root, 'public/logo.svg'), 'utf8')

const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  for (const [name, { title, subtitle, color }] of Object.entries(seo.SHARE_CARDS)) {
    await page.setContent(`<style>
      * { box-sizing: border-box; margin: 0 }
      body { width: 1200px; height: 630px; padding: 80px; background: #0d0d0f; color: #fff; font-family: Inter, -apple-system, 'Segoe UI', sans-serif;
             display: flex; flex-direction: column; justify-content: space-between }
      h1 { font-size: 104px; line-height: 1.05; letter-spacing: -3px; font-weight: 800 }
      p { font-size: 38px; line-height: 1.35; color: #9ca3af; margin-top: 28px; max-width: 980px }
      .bar { width: 96px; height: 10px; background: ${color}; margin-bottom: 36px }
      .foot { display: flex; align-items: center; gap: 18px; font-size: 30px; font-weight: 700 }
      .foot span { color: #9ca3af; font-weight: 400; margin-left: auto }
      svg { height: 52px; width: 52px }
    </style><div><div class="bar"></div><h1>${title}</h1><p>${subtitle}</p></div>
    <div class="foot">${logo.replace(/<\?xml.*?\?>/, '')}Learn Blazingly Fast<span>learnblazinglyfast.tech</span></div>`)
    await page.screenshot({ path: path.join(out, `${name}.png`) })
  }
} finally {
  await browser.close()
}
