import fs from 'node:fs'
import path from 'node:path'
import { ROOT, LEDGER_FILE, PLATFORMS, SETTINGS, readJson, writeJson } from './config.js'

const CONCEPTS_DIR = path.join(ROOT, 'src', 'data', 'concepts')

/**
 * All concepts in posting order: round-robin across domains so consecutive posts
 * don't all come from the same topic (DSA, ML, Backend, ...). Deterministic, so
 * the same concept list always produces the same schedule.
 */
export function loadConceptQueue() {
  const byDomain = new Map()
  for (const file of fs.readdirSync(CONCEPTS_DIR).filter(f => f.endsWith('.json')).sort()) {
    const c = JSON.parse(fs.readFileSync(path.join(CONCEPTS_DIR, file), 'utf8'))
    if (!c.slug || !c.title) continue
    const domain = c.domain || 'Other'
    if (!byDomain.has(domain)) byDomain.set(domain, [])
    byDomain.get(domain).push({ slug: c.slug, title: c.title, domain, card: c.card || {} })
  }

  const buckets = [...byDomain.keys()].sort().map(d => byDomain.get(d))
  const queue = []
  for (let i = 0; queue.length < buckets.reduce((n, b) => n + b.length, 0); i++) {
    for (const bucket of buckets) {
      if (i < bucket.length) queue.push(bucket[i])
    }
  }
  return queue
}

export function readLedger() {
  return readJson(LEDGER_FILE, { posts: [] })
}

/** Merges patch into the ledger entry with this post id (used to settle posts recorded as pending). */
export function updatePost(id, patch) {
  const ledger = readLedger()
  const entry = ledger.posts.find(p => p.id === id)
  if (!entry) return
  Object.assign(entry, patch)
  writeJson(LEDGER_FILE, ledger)
}

export function recordPost(entry) {
  const ledger = readLedger()
  ledger.posts.push({ at: new Date().toISOString(), ...entry })
  writeJson(LEDGER_FILE, ledger)
}

function successfulPosts(ledger, platform) {
  return ledger.posts.filter(p => p.platform === platform && p.status === 'posted')
}

export function lastPostAt(ledger, platform) {
  const posts = successfulPosts(ledger, platform)
  return posts.length ? new Date(posts[posts.length - 1].at).getTime() : 0
}

export function isDue(ledger, platform, now = Date.now()) {
  return now - lastPostAt(ledger, platform) >= PLATFORMS[platform].intervalMs - SETTINGS.graceMs
}

/** Formats this platform can actually publish with the current config. */
export function activeFormats(platform) {
  const cfg = PLATFORMS[platform]
  // Carousels only go out through TikTok's own API, and only with a verified photo URL prefix
  return cfg.formats.filter(f => !(platform === 'tiktok' && f === 'carousel' && (cfg.via === 'buffer' || !cfg.photoUrlPrefix)))
}

/**
 * The next N posts for a platform: concepts it has posted least often come first
 * (so after a full cycle it starts over), formats rotate per post.
 */
export function upcoming(queue, ledger, platform, count = 1) {
  const posts = successfulPosts(ledger, platform)
  const timesPosted = new Map()
  for (const p of posts) timesPosted.set(p.slug, (timesPosted.get(p.slug) || 0) + 1)

  // A concept that keeps failing to render/post on this platform is skipped rather than retried forever
  const failures = new Map()
  for (const p of ledger.posts.filter(p => p.platform === platform && p.status === 'failed')) {
    failures.set(p.slug, (failures.get(p.slug) || 0) + 1)
  }

  const order = queue
    .filter(c => (failures.get(c.slug) || 0) < 2)
    .map((c, i) => ({ c, i, n: timesPosted.get(c.slug) || 0 }))
    .sort((a, b) => a.n - b.n || a.i - b.i)
    .map(x => x.c)

  const formats = activeFormats(platform)
  const result = []
  for (let k = 0; k < count && formats.length; k++) {
    result.push({
      concept: order[k % order.length],
      format: formats[(posts.length + k) % formats.length],
    })
  }
  return result
}
