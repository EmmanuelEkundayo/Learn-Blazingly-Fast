import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { chromium } from '@playwright/test'
import JSZip from 'jszip'
import { ROOT, MEDIA_DIR, SETTINGS } from './config.js'

/**
 * What each format clicks in the concept page's export modal (TikTokCarouselModal).
 * menu: the Share-menu entry that opens the modal; tab: optional mode toggle; button: the export trigger.
 */
const FORMATS = {
  video:    { menu: 'Export to TikTok / Reels', tab: 'Video Clip', button: /Export Video Clip & Open TikTok|Re-Export Video Clip/, video: true },
  carousel: { menu: 'Export to TikTok / Reels', tab: '7-Slide Carousel', button: /Download All Slides & Open TikTok/ },
  short:    { menu: 'Export to YouTube Shorts', button: /Export Shorts Video & Open Studio|Re-Export Shorts Video/, video: true },
  // Summary Card = slide 1 at 1080x1350 (the modal's "Pin Card" export currently renders with black margins)
  card:     { menu: 'Export to TikTok / Reels', tab: '7-Slide Carousel', button: /Summary Card/ },
}

async function isUp(url) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(3000) })
    return res.ok
  } catch {
    return false
  }
}

/** Reuses an app already serving SETTINGS.baseUrl, otherwise starts a Vite dev server for the run. */
export async function startApp() {
  if (await isUp(SETTINGS.baseUrl)) return { url: SETTINGS.baseUrl, stop: () => {} }

  const port = new URL(SETTINGS.baseUrl).port || '5199'
  const child = spawn(process.execPath, [path.join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js'), '--port', port, '--strictPort'], {
    cwd: ROOT,
    stdio: 'ignore',
    detached: false,
  })
  for (let i = 0; i < 60; i++) {
    if (await isUp(SETTINGS.baseUrl)) return { url: SETTINGS.baseUrl, stop: () => child.kill() }
    await new Promise(r => setTimeout(r, 1000))
  }
  child.kill()
  throw new Error(`App did not start on ${SETTINGS.baseUrl}`)
}

/**
 * Renders one concept in one format and returns the saved files.
 * video/short -> [<slug>-*.webm], card -> [<slug>-pinterest-pin.png], carousel -> [slide-01.png ... slide-07.png]
 */
export async function renderConcept(baseUrl, slug, format, options = {}) {
  try {
    return await renderOnce(baseUrl, slug, format, options)
  } catch (err) {
    console.warn(`  render failed (${err.message.split('\n')[0]}), retrying once...`)
    return renderOnce(baseUrl, slug, format, options)
  }
}

async function renderOnce(baseUrl, slug, format, { headed = false } = {}) {
  const spec = FORMATS[format]
  if (!spec) throw new Error(`Unknown format "${format}"`)

  const outDir = path.join(MEDIA_DIR, slug, format)
  fs.rmSync(outDir, { recursive: true, force: true })
  fs.mkdirSync(outDir, { recursive: true })

  const browser = await chromium.launch({ headless: !headed })
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, acceptDownloads: true })
    await context.addInitScript(() => {
      globalThis.localStorage.setItem('lbf_onboarding_complete', 'true')
      globalThis.open = () => null // export buttons also open the platform's upload page
    })
    // Keep automated renders out of product analytics
    await context.route(/posthog\.com|goatcounter\.com/, route => route.abort())

    const page = await context.newPage()
    await page.goto(`${baseUrl}/concept/${slug}`, { waitUntil: 'domcontentloaded' })
    await page.getByRole('button', { name: 'Share', exact: true }).first().click({ timeout: 90_000 })
    await page.getByRole('button', { name: new RegExp(spec.menu.replace(/[/]/g, '\\/')) }).click()

    if (spec.tab) await page.getByRole('button', { name: spec.tab, exact: true }).click()
    if (spec.video && SETTINGS.videoSeconds !== 17) {
      await page.getByRole('button', { name: SETTINGS.videoSeconds === 60 ? '1 min' : `${SETTINGS.videoSeconds}s`, exact: true }).click()
    }

    // Slide frames and the captured visualization mount asynchronously after the modal opens
    await page.waitForTimeout(2500)

    const timeout = (spec.video ? SETTINGS.videoSeconds * 1000 * 2 : 0) + 90_000
    const downloadEvent = page.waitForEvent('download', { timeout })
    const button = page.getByRole('button', { name: spec.button })
    // If the slides weren't mounted yet the modal toasts "Preparing slide frames..." and does nothing,
    // so click again until an export actually starts (encoding/rendering progress or the download itself)
    for (let attempt = 0; attempt < 4; attempt++) {
      await button.click()
      const started = await Promise.race([
        downloadEvent.then(() => true, () => true), // a timeout surfaces at `await downloadEvent` below
        page.getByText(/Encoding|Rendering/).first().waitFor({ timeout: 15_000 }).then(() => true, () => false),
      ])
      if (started) break
    }
    const download = await downloadEvent

    const target = path.join(outDir, download.suggestedFilename())
    await download.saveAs(target)

    if (format !== 'carousel') return [target]

    const zip = await JSZip.loadAsync(fs.readFileSync(target))
    const files = []
    for (const entry of Object.values(zip.files)) {
      if (entry.dir || !entry.name.endsWith('.png')) continue
      const file = path.join(outDir, path.basename(entry.name))
      fs.writeFileSync(file, await entry.async('nodebuffer'))
      files.push(file)
    }
    fs.rmSync(target)
    return files.sort()
  } finally {
    await browser.close()
  }
}
