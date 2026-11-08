import fs from 'node:fs'
import { PLATFORMS } from '../config.js'
import { getAccessToken } from '../tokens.js'

// YouTube Data API v3 resumable upload: https://developers.google.com/youtube/v3/guides/using_resumable_upload_protocol
const cfg = PLATFORMS.youtube

export const oauth = {
  scopes: ['https://www.googleapis.com/auth/youtube.upload'],
  authorizeUrl: ({ state }) => {
    const q = new URLSearchParams({
      client_id: cfg.clientId,
      redirect_uri: cfg.redirectUri,
      response_type: 'code',
      scope: oauth.scopes.join(' '),
      access_type: 'offline',
      prompt: 'consent',
      state,
    })
    return `https://accounts.google.com/o/oauth2/v2/auth?${q}`
  },
  exchange: (code) => tokenRequest({ grant_type: 'authorization_code', code, redirect_uri: cfg.redirectUri }),
  refresh: (refreshToken) => tokenRequest({ grant_type: 'refresh_token', refresh_token: refreshToken }),
}

async function tokenRequest(params) {
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: cfg.clientId, client_secret: cfg.clientSecret, ...params }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(`YouTube token error: ${data.error_description || data.error || res.status}`)
  return {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: Date.now() + data.expires_in * 1000,
  }
}

/** Uploads a Short. Returns the video id. */
export async function publishShort(file, { title, description, tags }) {
  const token = await getAccessToken('youtube', oauth.refresh)
  const size = fs.statSync(file).size
  const mime = file.endsWith('.mp4') ? 'video/mp4' : 'video/webm'

  const init = await fetch('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json; charset=UTF-8',
      'X-Upload-Content-Type': mime,
      'X-Upload-Content-Length': String(size),
    },
    body: JSON.stringify({
      snippet: { title: title.slice(0, 100), description: description.slice(0, 5000), tags, categoryId: '27' }, // 27 = Education
      status: { privacyStatus: cfg.privacyStatus, selfDeclaredMadeForKids: false },
    }),
  })
  if (!init.ok) throw new Error(`YouTube upload init failed: ${init.status} ${await init.text()}`)

  const upload = await fetch(init.headers.get('location'), {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': mime, 'Content-Length': String(size) },
    body: fs.readFileSync(file),
  })
  const video = await upload.json().catch(() => ({}))
  if (!upload.ok) throw new Error(`YouTube upload failed: ${upload.status} ${video.error?.message || ''}`)
  return { id: video.id, url: `https://youtube.com/shorts/${video.id}` }
}
