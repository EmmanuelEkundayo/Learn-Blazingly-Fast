// @vitest-environment node
import { describe, it, expect, vi, afterEach } from 'vitest'
import { publishVideo, checkPost, listChannels } from './buffer.js'
import { repoSlug, prefixUrls, cdnUrls, isExpired } from '../media-host.js'

const opts = { apiKey: 'test-key', channelId: 'chan_1', pollDelayMs: 0 }

/** Queues one JSON body per expected request and records what was sent. */
function mockBuffer(...bodies) {
  const calls = []
  vi.stubGlobal('fetch', vi.fn(async (url, init) => {
    calls.push({ url, headers: init.headers, ...JSON.parse(init.body) })
    const body = bodies.shift()
    if (!body) throw new Error('unexpected extra request')
    return { ok: true, status: 200, json: async () => body }
  }))
  return calls
}

const created = (post) => ({ data: { createPost: { post } } })
const fetched = (post) => ({ data: { post } })

afterEach(() => vi.unstubAllGlobals())

describe('buffer.publishVideo', () => {
  it('creates an automatic share-now video post on the TikTok channel', async () => {
    const calls = mockBuffer(created({ id: 'p1', status: 'sent', externalLink: 'https://www.tiktok.com/@lbf/video/1' }))
    const result = await publishVideo('https://cdn.example/clip.webm', 'caption', opts)

    expect(result).toEqual({ id: 'p1', url: 'https://www.tiktok.com/@lbf/video/1', via: 'buffer' })
    expect(calls).toHaveLength(1)
    expect(calls[0].url).toBe('https://api.buffer.com')
    expect(calls[0].headers.Authorization).toBe('Bearer test-key')
    expect(calls[0].variables.input).toEqual({
      channelId: 'chan_1',
      text: 'caption',
      schedulingType: 'automatic',
      mode: 'shareNow',
      assets: [{ video: { url: 'https://cdn.example/clip.webm', metadata: { thumbnailOffset: 1000 } } }],
    })
  })

  it('checks once more when the post is still sending, then reports the link', async () => {
    const calls = mockBuffer(
      created({ id: 'p1', status: 'sending' }),
      fetched({ id: 'p1', status: 'sent', externalLink: 'https://www.tiktok.com/@lbf/video/2' }),
    )
    const result = await publishVideo('https://cdn.example/clip.webm', 'caption', opts)
    expect(result.url).toBe('https://www.tiktok.com/@lbf/video/2')
    expect(calls).toHaveLength(2)
    expect(calls[1].variables).toEqual({ id: 'p1' })
  })

  it('returns pending instead of polling again, to stay inside the request quota', async () => {
    const calls = mockBuffer(created({ id: 'p1', status: 'sending' }), fetched({ id: 'p1', status: 'sending' }))
    expect(await publishVideo('https://cdn.example/clip.webm', 'caption', opts)).toEqual({ id: 'p1', via: 'buffer', pending: true })
    expect(calls).toHaveLength(2)
  })

  it('throws when Buffer rejects the post (for example an unreachable video URL)', async () => {
    mockBuffer({ data: { createPost: { message: 'Failed to fetch video: Not Found' } } })
    await expect(publishVideo('https://cdn.example/missing.webm', 'caption', opts)).rejects.toThrow('Failed to fetch video: Not Found')
  })

  it('throws when publishing to TikTok fails', async () => {
    mockBuffer(created({ id: 'p1', status: 'sending' }), fetched({ id: 'p1', status: 'error', error: { message: 'Channel disconnected' } }))
    await expect(publishVideo('https://cdn.example/clip.webm', 'caption', opts)).rejects.toThrow('Channel disconnected')
  })

  it('surfaces API-level errors with their code', async () => {
    mockBuffer({ data: null, errors: [{ message: 'Not authorized', extensions: { code: 'UNAUTHORIZED' } }] })
    await expect(publishVideo('https://cdn.example/clip.webm', 'caption', opts)).rejects.toThrow('UNAUTHORIZED')
  })

  it('refuses to run without a key or channel, before any request', async () => {
    const calls = mockBuffer()
    await expect(publishVideo('u', 'c', { ...opts, apiKey: '' })).rejects.toThrow('BUFFER_API_KEY')
    await expect(publishVideo('u', 'c', { ...opts, channelId: '' })).rejects.toThrow('BUFFER_TIKTOK_CHANNEL_ID')
    expect(calls).toHaveLength(0)
  })

  it('trims captions to the TikTok limit', async () => {
    const calls = mockBuffer(created({ id: 'p1', status: 'sent' }))
    await publishVideo('u', 'x'.repeat(3000), opts)
    expect(calls[0].variables.input.text).toHaveLength(2200)
  })
})

describe('buffer.checkPost / listChannels', () => {
  it('settles an earlier pending post', async () => {
    mockBuffer(fetched({ id: 'p1', status: 'sent', externalLink: 'https://www.tiktok.com/@lbf/video/3' }))
    expect(await checkPost('p1', opts)).toEqual({ id: 'p1', url: 'https://www.tiktok.com/@lbf/video/3', via: 'buffer' })
  })

  it('lists channels across organizations', async () => {
    mockBuffer(
      { data: { account: { organizations: [{ id: 'o1', name: 'Mine' }] } } },
      { data: { channels: [{ id: 'c1', name: 'lbf', service: 'tiktok', isDisconnected: false, isLocked: false }] } },
    )
    expect(await listChannels(opts)).toEqual([{ id: 'c1', service: 'tiktok', name: 'lbf', organization: 'Mine', usable: true }])
  })
})

describe('media-host helpers', () => {
  it('reads owner/name from https and ssh remotes, preferring GITHUB_REPOSITORY', () => {
    expect(repoSlug('https://github.com/Owner/Repo-Name.git\n', {})).toBe('Owner/Repo-Name')
    expect(repoSlug('git@github.com:Owner/Repo.Name.git', {})).toBe('Owner/Repo.Name')
    expect(repoSlug('whatever', { GITHUB_REPOSITORY: 'a/b' })).toBe('a/b')
    expect(() => repoSlug('https://gitlab.com/a/b.git', {})).toThrow('SOCIAL_MEDIA_URL_PREFIX')
  })

  it('builds URLs for both hosting modes', () => {
    expect(prefixUrls('https://m.example/social/', 'bfs', ['/tmp/x/bfs-17s-clip.webm'])).toEqual(['https://m.example/social/bfs/bfs-17s-clip.webm'])
    expect(cdnUrls('a/b', 'abc123', '1700000000000-bfs', ['/tmp/x/clip.webm']))
      .toEqual(['https://cdn.jsdelivr.net/gh/a/b@abc123/1700000000000-bfs/clip.webm'])
  })

  it('expires media folders after a day and anything not named by timestamp', () => {
    const now = 1_700_000_000_000
    expect(isExpired(`${now - 60_000}-bfs`, now)).toBe(false)
    expect(isExpired(`${now - 25 * 3600_000}-bfs`, now)).toBe(true)
    expect(isExpired('stray-folder', now)).toBe(true)
  })
})
