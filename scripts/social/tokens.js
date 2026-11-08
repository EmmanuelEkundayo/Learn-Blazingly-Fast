import fs from 'node:fs'
import { TOKENS_FILE, readJson, writeJson } from './config.js'

export function saveTokens(platform, tokens) {
  // GitHub Actions logs are public for this repo: hide freshly issued tokens before anything can print them
  if (process.env.GITHUB_ACTIONS === 'true') {
    for (const v of [tokens.access_token, tokens.refresh_token]) if (v) console.log(`::add-mask::${v}`)
  }
  const all = readJson(TOKENS_FILE, {})
  // Some providers omit the refresh token on refresh; keep the previous one then
  all[platform] = { ...all[platform], ...Object.fromEntries(Object.entries(tokens).filter(([, v]) => v != null)) }
  writeJson(TOKENS_FILE, all)
  fs.chmodSync(TOKENS_FILE, 0o600)
}

export function hasTokens(platform) {
  return Boolean(readJson(TOKENS_FILE, {})[platform]?.refresh_token)
}

/** Returns a valid access token, refreshing (and persisting the rotated tokens) when close to expiry. */
export async function getAccessToken(platform, refresh) {
  const tokens = readJson(TOKENS_FILE, {})[platform]
  if (!tokens?.refresh_token) {
    throw new Error(`No ${platform} credentials. Run: node scripts/social/autopost.js auth ${platform}`)
  }
  if (tokens.access_token && tokens.expires_at > Date.now() + 5 * 60 * 1000) return tokens.access_token

  const fresh = await refresh(tokens.refresh_token)
  saveTokens(platform, fresh)
  return fresh.access_token
}
