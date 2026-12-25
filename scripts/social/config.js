import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
export const STATE_DIR = path.join(ROOT, '.social')
export const MEDIA_DIR = path.join(STATE_DIR, 'media')
export const TOKENS_FILE = path.join(STATE_DIR, 'tokens.json')
export const LEDGER_FILE = path.join(STATE_DIR, 'ledger.json')
export const LOCK_FILE = path.join(STATE_DIR, 'autopost.lock')

try {
  process.loadEnvFile(path.join(ROOT, '.env'))
} catch {
  // .env is optional; env vars may come from the shell / launchd
}

const env = process.env

const hours = (v, fallback) => (Number(v) > 0 ? Number(v) : fallback) * 60 * 60 * 1000
const list = (v, fallback) => (v ? v.split(',').map(s => s.trim()).filter(Boolean) : fallback)
const flag = (v) => v === '1' || v === 'true'

/**
 * Per-platform cadence and formats. Every value can be overridden in .env.
 * YouTube defaults to every 4h because one upload costs 1,600 of the 10,000 daily API quota units.
 */
export const PLATFORMS = {
  tiktok: {
    enabled: flag(env.TIKTOK_ENABLED),
    // 'buffer' posts through Buffer (public posts, no TikTok developer app); 'api' is TikTok's own
    // Content Posting API, which keeps posts private until TikTok audits the app
    via: ['buffer', 'api'].includes(env.TIKTOK_VIA) ? env.TIKTOK_VIA : (env.BUFFER_API_KEY ? 'buffer' : 'api'),
    intervalMs: hours(env.TIKTOK_INTERVAL_HOURS, 2),
    // 'carousel' needs TIKTOK_PHOTO_URL_PREFIX (TikTok only pulls photos from a verified URL)
    formats: list(env.TIKTOK_FORMATS, ['video', 'carousel']),
    privacyLevel: env.TIKTOK_PRIVACY_LEVEL || 'PUBLIC_TO_EVERYONE',
    photoUrlPrefix: env.TIKTOK_PHOTO_URL_PREFIX || '',
    clientKey: env.TIKTOK_CLIENT_KEY,
    clientSecret: env.TIKTOK_CLIENT_SECRET,
    redirectUri: env.TIKTOK_REDIRECT_URI || 'http://localhost:8765/callback',
  },
  youtube: {
    enabled: flag(env.YOUTUBE_ENABLED),
    intervalMs: hours(env.YOUTUBE_INTERVAL_HOURS, 4),
    formats: ['short'],
    privacyStatus: env.YOUTUBE_PRIVACY_STATUS || 'public',
    clientId: env.YOUTUBE_CLIENT_ID,
    clientSecret: env.YOUTUBE_CLIENT_SECRET,
    redirectUri: env.YOUTUBE_REDIRECT_URI || 'http://localhost:8765/callback',
  },
  pinterest: {
    enabled: flag(env.PINTEREST_ENABLED),
    intervalMs: hours(env.PINTEREST_INTERVAL_HOURS, 3),
    formats: ['card'],
    boardId: env.PINTEREST_BOARD_ID,
    apiBase: env.PINTEREST_API_BASE || 'https://api.pinterest.com',
    clientId: env.PINTEREST_CLIENT_ID,
    clientSecret: env.PINTEREST_CLIENT_SECRET,
    redirectUri: env.PINTEREST_REDIRECT_URI || 'http://localhost:8765/callback',
  },
}

export const SETTINGS = {
  // App URL the renderer drives. If nothing answers there, a Vite dev server is started on this port.
  baseUrl: env.SOCIAL_BASE_URL || 'http://localhost:5199',
  siteUrl: env.SOCIAL_SITE_URL || 'https://learnblazinglyfast.tech',
  videoSeconds: [17, 30, 60].includes(Number(env.SOCIAL_VIDEO_SECONDS)) ? Number(env.SOCIAL_VIDEO_SECONDS) : 17,
  // Optional shell command run after carousel PNGs are rendered, to put them behind TIKTOK_PHOTO_URL_PREFIX.
  // "{dir}" and "{slug}" are substituted, e.g. `rclone copy {dir} r2:lbf-social/{slug}`
  uploadCmd: env.SOCIAL_UPLOAD_CMD || '',
  buffer: {
    apiKey: env.BUFFER_API_KEY || '',
    tiktokChannelId: env.BUFFER_TIKTOK_CHANNEL_ID || '',
  },
  // Where renders are served from when a service fetches media by URL (see media-host.js).
  // No prefix = the autopost-media branch of this repository via jsDelivr.
  media: {
    urlPrefix: env.SOCIAL_MEDIA_URL_PREFIX || '',
    uploadCmd: env.SOCIAL_UPLOAD_CMD || '',
  },
  // Ticks closer than this to a platform's interval still count as due (launchd fires every 15 min;
  // the GitHub Actions workflow ticks every 30 min with cron delays, so it sets 25).
  graceMs: (Number(env.SOCIAL_GRACE_MINUTES) >= 0 && env.SOCIAL_GRACE_MINUTES ? Number(env.SOCIAL_GRACE_MINUTES) : 10) * 60 * 1000,
}

export function ensureStateDir() {
  fs.mkdirSync(MEDIA_DIR, { recursive: true })
}

export function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch {
    return fallback
  }
}

export function writeJson(file, data) {
  ensureStateDir()
  const tmp = `${file}.tmp`
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2))
  fs.renameSync(tmp, file)
}
