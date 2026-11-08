import fs from 'node:fs'
import { PLATFORMS } from '../config.js'
import { getAccessToken } from '../tokens.js'

// Pinterest API v5: https://developers.pinterest.com/docs/api/v5/pins-create
const cfg = PLATFORMS.pinterest

export const oauth = {
  scopes: ['boards:read', 'pins:read', 'pins:write'],
  authorizeUrl: ({ state }) => {
    const q = new URLSearchParams({
      client_id: cfg.clientId,
      redirect_uri: cfg.redirectUri,
      response_type: 'code',
      scope: oauth.scopes.join(','),
      state,
    })
    return `https://www.pinterest.com/oauth/?${q}`
  },
  exchange: (code) => tokenRequest({ grant_type: 'authorization_code', code, redirect_uri: cfg.redirectUri }),
  refresh: (refreshToken) => tokenRequest({ grant_type: 'refresh_token', refresh_token: refreshToken }),
}

async function tokenRequest(params) {
  const res = await fetch(`${cfg.apiBase}/v5/oauth/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${cfg.clientId}:${cfg.clientSecret}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams(params),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(`Pinterest token error: ${data.message || res.status}`)
  return {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: Date.now() + data.expires_in * 1000,
  }
}

/** Creates an image pin on PINTEREST_BOARD_ID. Returns the pin id. */
export async function publishPin(file, { title, description, link, altText }) {
  if (!cfg.boardId) throw new Error('PINTEREST_BOARD_ID is not set (run: node scripts/social/autopost.js boards)')
  const token = await getAccessToken('pinterest', oauth.refresh)
  const res = await fetch(`${cfg.apiBase}/v5/pins`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      board_id: cfg.boardId,
      title: title.slice(0, 100),
      description: description.slice(0, 800),
      link,
      alt_text: altText.slice(0, 500),
      media_source: { source_type: 'image_base64', content_type: 'image/png', data: fs.readFileSync(file).toString('base64') },
    }),
  })
  const pin = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(`Pinterest pin failed: ${res.status} ${pin.message || ''}`)
  return { id: pin.id, url: `https://www.pinterest.com/pin/${pin.id}/` }
}

export async function listBoards() {
  const token = await getAccessToken('pinterest', oauth.refresh)
  const res = await fetch(`${cfg.apiBase}/v5/boards?page_size=100`, { headers: { Authorization: `Bearer ${token}` } })
  const data = await res.json()
  if (!res.ok) throw new Error(`Pinterest boards failed: ${res.status} ${data.message || ''}`)
  return data.items.map(b => ({ id: b.id, name: b.name }))
}
