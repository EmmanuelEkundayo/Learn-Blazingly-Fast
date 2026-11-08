import fs from 'node:fs'
import { PLATFORMS } from '../config.js'
import { getAccessToken } from '../tokens.js'

// TikTok Content Posting API (Direct Post): https://developers.tiktok.com/doc/content-posting-api-get-started
const API = 'https://open.tiktokapis.com/v2'
const cfg = PLATFORMS.tiktok

export const oauth = {
  scopes: ['user.info.basic', 'video.publish'],
  authorizeUrl: ({ state }) => {
    const q = new URLSearchParams({
      client_key: cfg.clientKey,
      scope: oauth.scopes.join(','),
      response_type: 'code',
      redirect_uri: cfg.redirectUri,
      state,
    })
    return `https://www.tiktok.com/v2/auth/authorize/?${q}`
  },
  exchange: (code) => tokenRequest({ grant_type: 'authorization_code', code, redirect_uri: cfg.redirectUri }),
  refresh: (refreshToken) => tokenRequest({ grant_type: 'refresh_token', refresh_token: refreshToken }),
}

async function tokenRequest(params) {
  const res = await fetch(`${API}/oauth/token/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_key: cfg.clientKey, client_secret: cfg.clientSecret, ...params }),
  })
  const data = await res.json()
  if (!res.ok || data.error) throw new Error(`TikTok token error: ${data.error_description || data.error || res.status}`)
  return {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: Date.now() + data.expires_in * 1000,
  }
}

async function api(path, body) {
  const token = await getAccessToken('tiktok', oauth.refresh)
  const res = await fetch(`${API}${path}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json; charset=UTF-8' },
    body: JSON.stringify(body ?? {}),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok || (data.error && data.error.code !== 'ok')) {
    throw new Error(`TikTok ${path} failed: ${data.error?.code || res.status} ${data.error?.message || ''}`.trim())
  }
  return data.data
}

/**
 * Picks the configured privacy level if the account allows it. Apps that haven't passed
 * TikTok's audit only get SELF_ONLY, so posts stay private until the audit is approved.
 */
async function resolvePostInfo() {
  const creator = await api('/post/publish/creator_info/query/')
  const options = creator.privacy_level_options || []
  let privacy = cfg.privacyLevel
  if (!options.includes(privacy)) {
    console.warn(`  TikTok: privacy "${privacy}" not allowed for this app/account (allowed: ${options.join(', ')}); using ${options.includes('SELF_ONLY') ? 'SELF_ONLY' : options[0]}`)
    privacy = options.includes('SELF_ONLY') ? 'SELF_ONLY' : options[0]
  }
  return {
    privacy_level: privacy,
    disable_comment: Boolean(creator.comment_disabled),
    disable_duet: Boolean(creator.duet_disabled),
    disable_stitch: Boolean(creator.stitch_disabled),
  }
}

/** Uploads a rendered video file and direct-posts it. Returns the publish_id. */
export async function publishVideo(file, caption) {
  const postInfo = await resolvePostInfo()
  const size = fs.statSync(file).size
  // Single-chunk upload: TikTok accepts one chunk for files under 64MB (ours are ~1MB)
  const init = await api('/post/publish/video/init/', {
    post_info: { ...postInfo, title: caption.slice(0, 2200), video_cover_timestamp_ms: 1000 },
    source_info: { source: 'FILE_UPLOAD', video_size: size, chunk_size: size, total_chunk_count: 1 },
  })

  const put = await fetch(init.upload_url, {
    method: 'PUT',
    headers: {
      'Content-Type': file.endsWith('.mp4') ? 'video/mp4' : 'video/webm',
      'Content-Length': String(size),
      'Content-Range': `bytes 0-${size - 1}/${size}`,
    },
    body: fs.readFileSync(file),
  })
  if (!put.ok) throw new Error(`TikTok video upload failed: ${put.status} ${await put.text()}`)

  return waitForPublish(init.publish_id)
}

/**
 * Posts a photo carousel. TikTok only accepts photos by URL (PULL_FROM_URL) from a domain or
 * URL prefix verified in the developer portal, so the PNGs must already be served at photoUrls.
 */
export async function publishPhotos(photoUrls, { title, description }) {
  const postInfo = await resolvePostInfo()
  const init = await api('/post/publish/content/init/', {
    post_info: {
      title: title.slice(0, 90),
      description: description.slice(0, 4000),
      privacy_level: postInfo.privacy_level,
      disable_comment: postInfo.disable_comment,
      auto_add_music: true,
    },
    source_info: { source: 'PULL_FROM_URL', photo_cover_index: 0, photo_images: photoUrls },
    post_mode: 'DIRECT_POST',
    media_type: 'PHOTO',
  })
  return waitForPublish(init.publish_id)
}

async function waitForPublish(publishId) {
  for (let i = 0; i < 40; i++) {
    const status = await api('/post/publish/status/fetch/', { publish_id: publishId })
    if (status.status === 'PUBLISH_COMPLETE') return { id: publishId, postId: status.publicaly_available_post_id?.[0] }
    if (status.status === 'FAILED') throw new Error(`TikTok publish failed: ${status.fail_reason}`)
    await new Promise(r => setTimeout(r, 6000))
  }
  // Still processing on TikTok's side; it usually completes on its own
  return { id: publishId, pending: true }
}
