import { SETTINGS } from '../config.js'

// Buffer GraphQL API: https://developers.buffer.com
// Used for TikTok because TikTok keeps posts from a personal-use API app private (see docs/social-autopost.md).
// Buffer's own TikTok integration is audited, so posts sent through it are public.
const API = 'https://api.buffer.com'

async function gql(query, variables, { apiKey = SETTINGS.buffer.apiKey } = {}) {
  if (!apiKey) throw new Error('BUFFER_API_KEY is not set (create one at https://publish.buffer.com/settings/api)')
  const res = await fetch(API, {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  })
  const body = await res.json().catch(() => ({}))
  if (body.errors?.length) {
    const e = body.errors[0]
    throw new Error(`Buffer API error (${e.extensions?.code || res.status}): ${e.message}`)
  }
  if (!res.ok || !body.data) throw new Error(`Buffer API request failed: HTTP ${res.status}`)
  return body.data
}

/** Every channel on the account, for finding BUFFER_TIKTOK_CHANNEL_ID. */
export async function listChannels(options) {
  const { account } = await gql('query { account { organizations { id name } } }', undefined, options)
  const rows = []
  for (const org of account.organizations) {
    const { channels } = await gql(
      `query ($organizationId: OrganizationId!) {
        channels(input: { organizationId: $organizationId }) { id name service isDisconnected isLocked }
      }`,
      { organizationId: org.id },
      options,
    )
    for (const c of channels) rows.push({ id: c.id, service: c.service, name: c.name, organization: org.name, usable: !c.isDisconnected && !c.isLocked })
  }
  return rows
}

const POST_FIELDS = 'id status externalLink error { message }'

async function fetchPost(id, options) {
  const { post } = await gql(`query ($id: PostId!) { post(input: { id: $id }) { ${POST_FIELDS} } }`, { id }, options)
  return post
}

function toResult(post) {
  if (post.status === 'error') throw new Error(`Buffer could not publish to TikTok: ${post.error?.message || 'unknown error'}`)
  if (post.status === 'sent') return { id: post.id, url: post.externalLink || undefined, via: 'buffer' }
  return { id: post.id, via: 'buffer', pending: true }
}

/**
 * Publishes a hosted video to the TikTok channel right away ("share now", automatic publishing).
 * Buffer fetches the file from videoUrl, so it must be public, direct and HTTPS.
 *
 * The free plan allows about 1,000 API requests per channel per 30 days, so this checks the result
 * only once; a post still sending then is recorded as pending and settled by checkPost on a later run.
 */
export async function publishVideo(videoUrl, caption, { channelId = SETTINGS.buffer.tiktokChannelId, pollDelayMs = 75_000, ...options } = {}) {
  if (!channelId) throw new Error('BUFFER_TIKTOK_CHANNEL_ID is not set. Run: node scripts/social/autopost.js buffer-channels')
  const { createPost } = await gql(
    `mutation ($input: CreatePostInput!) {
      createPost(input: $input) {
        ... on PostActionSuccess { post { ${POST_FIELDS} } }
        ... on MutationError { message }
      }
    }`,
    {
      input: {
        channelId,
        text: caption.slice(0, 2200),
        schedulingType: 'automatic',
        mode: 'shareNow',
        assets: [{ video: { url: videoUrl, metadata: { thumbnailOffset: 1000 } } }],
      },
    },
    options,
  )
  if (!createPost?.post) throw new Error(`Buffer rejected the post: ${createPost?.message || 'no post returned'}`)

  let post = createPost.post
  if (post.status !== 'sent' && post.status !== 'error') {
    await new Promise(r => setTimeout(r, pollDelayMs))
    post = await fetchPost(post.id, options)
  }
  return toResult(post)
}

/** Current state of an earlier post: { id, url } once sent, { pending: true } while sending; throws if it failed. */
export async function checkPost(id, options) {
  return toResult(await fetchPost(id, options))
}
