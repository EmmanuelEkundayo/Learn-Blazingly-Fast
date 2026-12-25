#!/usr/bin/env node
/**
 * Automated social posting for Learn Blazingly Fast.
 *
 *   node scripts/social/autopost.js run [--dry-run] [--force] [--platform tiktok]
 *   node scripts/social/autopost.js daemon [--every 15]      keep running, tick every N minutes
 *   node scripts/social/autopost.js plan [--count 12]        upcoming concept -> slot schedule
 *   node scripts/social/autopost.js status                   recent posts from the ledger
 *   node scripts/social/autopost.js auth <tiktok|youtube|pinterest>
 *   node scripts/social/autopost.js boards                   list Pinterest boards (for PINTEREST_BOARD_ID)
 *   node scripts/social/autopost.js buffer-channels          list Buffer channels (for BUFFER_TIKTOK_CHANNEL_ID)
 *   node scripts/social/autopost.js render <slug> <video|carousel|short|card>
 *   node scripts/social/autopost.js launchd                  write a macOS LaunchAgent that ticks every 15 min
 *
 * See docs/social-autopost.md for setup.
 */
import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import crypto from 'node:crypto'
import readline from 'node:readline/promises'
import { execSync } from 'node:child_process'
import { ROOT, STATE_DIR, MEDIA_DIR, LOCK_FILE, PLATFORMS, SETTINGS, ensureStateDir } from './config.js'
import { loadConceptQueue, readLedger, recordPost, updatePost, isDue, lastPostAt, upcoming, activeFormats } from './queue.js'
import { startApp, renderConcept } from './render.js'
import { saveTokens, hasTokens } from './tokens.js'
import * as tiktok from './platforms/tiktok.js'
import * as youtube from './platforms/youtube.js'
import * as pinterest from './platforms/pinterest.js'
import * as buffer from './platforms/buffer.js'
import { hostMedia } from './media-host.js'
import {
  getTikTokCaption,
  getPinterestPinTitle,
  getPinterestPinDescription,
  getYouTubeShortsTitle,
  getYouTubeShortsDescription,
} from '../../src/utils/socialCaptions.js'

const PROVIDERS = { tiktok, youtube, pinterest }

const args = process.argv.slice(2)
const command = args[0] || 'run'
const opt = (name) => {
  const i = args.indexOf(`--${name}`)
  return i === -1 ? undefined : (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true)
}

const log = (...m) => console.log(`[${new Date().toISOString()}]`, ...m)

function selectedPlatforms() {
  const only = opt('platform')
  if (typeof only === 'string') return only.split(',')
  const enabled = Object.keys(PLATFORMS).filter(p => PLATFORMS[p].enabled)
  return enabled.length || !opt('dry-run') ? enabled : Object.keys(PLATFORMS)
}

const viaBuffer = (platform) => platform === 'tiktok' && PLATFORMS.tiktok.via === 'buffer'

function hasCredentials(platform) {
  if (viaBuffer(platform)) return Boolean(SETTINGS.buffer.apiKey && SETTINGS.buffer.tiktokChannelId)
  return hasTokens(platform)
}

function credentialsHint(platform) {
  return viaBuffer(platform)
    ? 'set BUFFER_API_KEY and BUFFER_TIKTOK_CHANNEL_ID (node scripts/social/autopost.js buffer-channels lists the ids)'
    : `Run: node scripts/social/autopost.js auth ${platform}`
}

/** A Buffer post still sending when its run ended is settled here, so a late failure isn't counted as posted. */
async function settlePendingBufferPost() {
  const pending = readLedger().posts.findLast(p => p.platform === 'tiktok' && p.via === 'buffer' && p.status === 'posted' && p.pending)
  if (!pending) return
  try {
    const result = await buffer.checkPost(pending.id)
    if (!result.pending) updatePost(pending.id, { pending: false, url: result.url })
  } catch (err) {
    updatePost(pending.id, { status: 'failed', pending: false, error: err.message })
    log(`tiktok: earlier post ${pending.slug} FAILED at Buffer: ${err.message}`)
  }
}

// --- publishing -------------------------------------------------------------

async function publish(platform, format, concept, files) {
  const link = `${SETTINGS.siteUrl}/concept/${concept.slug}`

  if (viaBuffer(platform) && format === 'video') {
    const [url] = await hostMedia(files, concept.slug)
    return buffer.publishVideo(url, getTikTokCaption(concept))
  }
  if (platform === 'tiktok' && format === 'video') {
    return tiktok.publishVideo(files[0], getTikTokCaption(concept))
  }
  if (platform === 'tiktok' && format === 'carousel') {
    const dir = path.dirname(files[0])
    if (SETTINGS.uploadCmd) {
      execSync(SETTINGS.uploadCmd.replaceAll('{dir}', dir).replaceAll('{slug}', concept.slug), { stdio: 'inherit', cwd: ROOT })
    }
    const prefix = PLATFORMS.tiktok.photoUrlPrefix.replace(/\/$/, '')
    const urls = files.map(f => `${prefix}/${concept.slug}/${path.basename(f)}`)
    return tiktok.publishPhotos(urls, {
      title: `${concept.title}, explained visually`,
      description: getTikTokCaption(concept),
    })
  }
  if (platform === 'youtube') {
    return youtube.publishShort(files[0], {
      title: getYouTubeShortsTitle(concept),
      description: getYouTubeShortsDescription(concept),
      tags: [concept.title, concept.domain, 'programming', 'computer science', 'shorts'],
    })
  }
  if (platform === 'pinterest') {
    return pinterest.publishPin(files[0], {
      title: getPinterestPinTitle(concept),
      description: getPinterestPinDescription(concept),
      link,
      altText: `Visual explanation of ${concept.title} (${concept.domain})`,
    })
  }
  throw new Error(`No publisher for ${platform}/${format}`)
}

function acquireLock() {
  ensureStateDir()
  try {
    fs.writeFileSync(LOCK_FILE, String(process.pid), { flag: 'wx' })
    return true
  } catch {
    // A crashed run leaves the lock behind; treat it as stale after 45 minutes
    if (Date.now() - fs.statSync(LOCK_FILE).mtimeMs > 45 * 60 * 1000) {
      fs.writeFileSync(LOCK_FILE, String(process.pid))
      return true
    }
    return false
  }
}

/** One scheduler tick: every platform whose interval has elapsed gets its next concept. */
async function runOnce() {
  const dryRun = Boolean(opt('dry-run'))
  const force = Boolean(opt('force'))
  const platforms = selectedPlatforms()
  if (!platforms.length) {
    log('No platforms enabled. Set TIKTOK_ENABLED=1 (and/or YOUTUBE_ENABLED, PINTEREST_ENABLED) in .env')
    return
  }
  if (!acquireLock()) {
    log('Another autopost run is in progress; skipping this tick.')
    return
  }

  let app
  try {
    const queue = loadConceptQueue()
    for (const platform of platforms) {
      const ledger = readLedger()
      if (!force && !isDue(ledger, platform)) {
        const next = new Date(lastPostAt(ledger, platform) + PLATFORMS[platform].intervalMs)
        log(`${platform}: not due until ${next.toLocaleString()}`)
        continue
      }
      if (!dryRun && !hasCredentials(platform)) {
        log(`${platform}: no credentials yet; ${credentialsHint(platform)}`)
        continue
      }
      if (!dryRun && viaBuffer(platform)) await settlePendingBufferPost()

      const [next] = upcoming(queue, ledger, platform)
      if (!next) {
        log(`${platform}: no publishable format configured (see TIKTOK_FORMATS / TIKTOK_PHOTO_URL_PREFIX)`)
        continue
      }
      const { concept, format } = next
      log(`${platform}: rendering ${format} for "${concept.title}" (${concept.slug})`)

      try {
        app ??= await startApp()
        const files = await renderConcept(app.url, concept.slug, format)
        if (dryRun) {
          log(`${platform}: [dry run] would post ${files.length} file(s):`, files.map(f => path.relative(ROOT, f)).join(', '))
          continue
        }
        const result = await publish(platform, format, concept, files)
        recordPost({ platform, format, slug: concept.slug, title: concept.title, status: 'posted', ...result })
        log(`${platform}: posted ${concept.slug}`, result.url || result.id, result.pending ? '(still processing)' : '')
        fs.rmSync(path.join(MEDIA_DIR, concept.slug, format), { recursive: true, force: true })
      } catch (err) {
        recordPost({ platform, format, slug: concept.slug, title: concept.title, status: 'failed', error: err.message })
        log(`${platform}: FAILED ${concept.slug}: ${err.message}`)
        process.exitCode = 1
      }
    }
  } finally {
    app?.stop()
    fs.rmSync(LOCK_FILE, { force: true })
  }
}

// --- other commands ---------------------------------------------------------

function plan() {
  const count = Number(opt('count')) || 12
  const queue = loadConceptQueue()
  const ledger = readLedger()
  const rows = []
  for (const platform of selectedPlatforms().length ? selectedPlatforms() : Object.keys(PLATFORMS)) {
    const { intervalMs } = PLATFORMS[platform]
    let at = Math.max(Date.now(), lastPostAt(ledger, platform) + intervalMs)
    for (const { concept, format } of upcoming(queue, ledger, platform, count)) {
      rows.push({ at, platform, format, concept })
      at += intervalMs
    }
  }
  rows.sort((a, b) => a.at - b.at)
  console.log(`${queue.length} concepts in the rotation. Next ${count} per platform (times are approximate):\n`)
  for (const r of rows) {
    const when = new Date(r.at).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
    console.log(`${when.padEnd(22)} ${r.platform.padEnd(10)} ${r.format.padEnd(9)} ${r.concept.title}  [${r.concept.domain}]  /concept/${r.concept.slug}`)
  }
  for (const p of Object.keys(PLATFORMS)) {
    if (p === 'tiktok' && !activeFormats(p).includes('carousel') && PLATFORMS.tiktok.formats.includes('carousel')) {
      console.log(PLATFORMS.tiktok.via === 'buffer'
        ? '\nNote: TikTok goes through Buffer, which posts videos only (no carousels).'
        : '\nNote: TikTok carousels are skipped until TIKTOK_PHOTO_URL_PREFIX is set, so TikTok posts videos only.')
    }
  }
}

function status() {
  const ledger = readLedger()
  for (const platform of Object.keys(PLATFORMS)) {
    const posts = ledger.posts.filter(p => p.platform === platform)
    const ok = posts.filter(p => p.status === 'posted').length
    const cfg = PLATFORMS[platform]
    console.log(`${platform.padEnd(10)} ${cfg.enabled ? 'enabled ' : 'disabled'} every ${cfg.intervalMs / 3_600_000}h  credentials: ${hasCredentials(platform) ? 'yes' : 'no '}${viaBuffer(platform) ? ' (via Buffer)' : ''}  posted: ${ok}  failed: ${posts.length - ok}`)
  }
  const recent = ledger.posts.slice(-10).reverse()
  if (recent.length) console.log('\nMost recent:')
  for (const p of recent) {
    console.log(`  ${new Date(p.at).toLocaleString()}  ${p.platform.padEnd(9)} ${p.status.padEnd(6)} ${p.slug}  ${p.url || p.id || p.error || ''}`)
  }
}

async function auth(platform) {
  if (viaBuffer(platform)) {
    throw new Error('TikTok posts through Buffer (TIKTOK_VIA=buffer), which needs no OAuth here: ' + credentialsHint('tiktok'))
  }
  const provider = PROVIDERS[platform]
  if (!provider) throw new Error('Usage: autopost.js auth <tiktok|youtube|pinterest>')
  const { redirectUri } = PLATFORMS[platform]
  const state = crypto.randomBytes(12).toString('hex')
  const url = provider.oauth.authorizeUrl({ state })
  console.log(`\nOpen this URL, sign in to the ${platform} account you want to post from, and approve:\n\n${url}\n`)

  let code
  const redirect = new URL(redirectUri)
  if (['localhost', '127.0.0.1'].includes(redirect.hostname)) {
    code = await new Promise((resolve, reject) => {
      const server = http.createServer((req, res) => {
        const u = new URL(req.url, redirectUri)
        if (u.pathname !== redirect.pathname) return res.end()
        res.end('Authorized. You can close this tab and return to the terminal.')
        server.close()
        if (u.searchParams.get('state') !== state) return reject(new Error('OAuth state mismatch'))
        u.searchParams.get('code') ? resolve(u.searchParams.get('code')) : reject(new Error(u.searchParams.get('error_description') || 'No code returned'))
      }).listen(Number(redirect.port) || 80)
      console.log(`Waiting for the redirect on ${redirectUri} ...`)
    })
  } else {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
    const pasted = await rl.question(`After approving you'll land on ${redirectUri}. Paste that full URL here:\n> `)
    rl.close()
    code = new URL(pasted.trim()).searchParams.get('code')
  }

  saveTokens(platform, await provider.oauth.exchange(code))
  console.log(`\nSaved ${platform} credentials to .social/tokens.json`)
}

function launchd() {
  const label = 'tech.learnblazinglyfast.autopost'
  const logFile = path.join(STATE_DIR, 'autopost.log')
  const plist = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>${label}</string>
  <key>ProgramArguments</key>
  <array>
    <string>${process.execPath}</string>
    <string>${path.join(ROOT, 'scripts', 'social', 'autopost.js')}</string>
    <string>run</string>
  </array>
  <key>WorkingDirectory</key><string>${ROOT}</string>
  <key>EnvironmentVariables</key>
  <dict><key>PATH</key><string>${path.dirname(process.execPath)}:/usr/local/bin:/usr/bin:/bin</string></dict>
  <key>StartInterval</key><integer>900</integer>
  <key>RunAtLoad</key><true/>
  <key>StandardOutPath</key><string>${logFile}</string>
  <key>StandardErrorPath</key><string>${logFile}</string>
</dict>
</plist>
`
  ensureStateDir()
  const file = path.join(STATE_DIR, `${label}.plist`)
  fs.writeFileSync(file, plist)
  console.log(`Wrote ${path.relative(ROOT, file)}. To install it (ticks every 15 min, posts when each platform is due):\n`)
  console.log(`  cp "${file}" ~/Library/LaunchAgents/`)
  console.log(`  launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/${label}.plist\n`)
  console.log(`To stop:  launchctl bootout gui/$(id -u)/${label}`)
  console.log(`Logs:     tail -f "${logFile}"`)
}

// --- entry --------------------------------------------------------------------

try {
  if (command === 'run') await runOnce()
  else if (command === 'daemon') {
    const minutes = Number(opt('every')) || 15
    log(`autopost daemon started; checking every ${minutes} min (Ctrl+C to stop)`)
    for (;;) {
      await runOnce()
      await new Promise(r => setTimeout(r, minutes * 60 * 1000))
    }
  } else if (command === 'plan') plan()
  else if (command === 'status') status()
  else if (command === 'auth') await auth(args[1])
  else if (command === 'boards') console.table(await pinterest.listBoards())
  else if (command === 'buffer-channels') console.table(await buffer.listChannels())
  else if (command === 'render') {
    const app = await startApp()
    try {
      console.log(await renderConcept(app.url, args[1], args[2] || 'video', { headed: Boolean(opt('headed')) }))
    } finally {
      app.stop()
    }
  } else if (command === 'launchd') launchd()
  else {
    console.error(`Unknown command "${command}". See the header of scripts/social/autopost.js`)
    process.exitCode = 1
  }
} catch (err) {
  console.error(err.message)
  process.exitCode = 1
}
