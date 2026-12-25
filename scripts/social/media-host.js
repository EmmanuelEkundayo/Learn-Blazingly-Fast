import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execSync, spawnSync } from 'node:child_process'
import { ROOT, SETTINGS } from './config.js'

/**
 * Puts rendered files at public HTTPS URLs, for services that fetch media by URL (Buffer).
 *
 * - SOCIAL_MEDIA_URL_PREFIX set: runs SOCIAL_UPLOAD_CMD (if any) and returns <prefix>/<slug>/<file>.
 * - Otherwise: commits the files to the `autopost-media` branch of this repository and returns
 *   jsDelivr URLs pinned to that commit. The branch is rewritten as a single commit holding only the
 *   last day of renders, so the repository does not grow. The repository must be public.
 */
export const MEDIA_BRANCH = 'autopost-media'
const KEEP_MS = 24 * 60 * 60 * 1000

function git(args, { cwd = ROOT, allowFail = false } = {}) {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8' })
  if (r.error) throw r.error
  if (r.status !== 0 && !allowFail) throw new Error(`git ${args.join(' ')} failed (${r.status}): ${(r.stderr || r.stdout).trim()}`)
  return r
}

/** "owner/name" from GITHUB_REPOSITORY or the remote URL (https or ssh form). */
export function repoSlug(remoteUrl = '', env = process.env) {
  if (env.GITHUB_REPOSITORY) return env.GITHUB_REPOSITORY
  const m = remoteUrl.trim().match(/github\.com[:/]([^/]+)\/(.+?)(?:\.git)?\/?$/)
  if (!m) throw new Error(`Cannot tell the GitHub repository from remote "${remoteUrl.trim()}"; set SOCIAL_MEDIA_URL_PREFIX instead`)
  return `${m[1]}/${m[2]}`
}

export function prefixUrls(prefix, slug, files) {
  return files.map(f => `${prefix.replace(/\/$/, '')}/${slug}/${path.basename(f)}`)
}

export function cdnUrls(repo, commit, dir, files) {
  return files.map(f => `https://cdn.jsdelivr.net/gh/${repo}@${commit}/${dir}/${path.basename(f)}`)
}

/** Folders on the media branch are named <epoch ms>-<slug>; anything older than a day is dropped. */
export function isExpired(name, now = Date.now()) {
  const at = Number(name.split('-')[0])
  return !Number.isFinite(at) || at <= 0 || now - at > KEEP_MS
}

async function waitUntilReachable(url) {
  for (let i = 0; i < 10; i++) {
    try {
      const res = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(10_000) })
      if (res.ok) return
    } catch {
      // not there yet
    }
    await new Promise(r => setTimeout(r, 4000))
  }
  throw new Error(`Hosted media never became reachable at ${url}`)
}

function pushToMediaBranch(files, slug, remote) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'autopost-media-'))
  const tempBranch = `autopost-media-tmp-${process.pid}`
  try {
    // An orphan worktree of the main checkout, so the push below authenticates the same way a normal push does
    git(['worktree', 'add', '--orphan', '-b', tempBranch, dir])
    if (git(['ls-remote', '--exit-code', '--heads', remote, MEDIA_BRANCH], { allowFail: true }).status === 0) {
      git(['fetch', '--depth=1', remote, MEDIA_BRANCH])
      // FETCH_HEAD belongs to the main checkout, so pass the commit itself into the worktree
      const previous = git(['rev-parse', 'FETCH_HEAD']).stdout.trim()
      git(['checkout', previous, '--', '.'], { cwd: dir })
    }
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory() && isExpired(entry.name)) fs.rmSync(path.join(dir, entry.name), { recursive: true, force: true })
    }

    const folder = `${Date.now()}-${slug}`
    fs.mkdirSync(path.join(dir, folder))
    for (const f of files) fs.copyFileSync(f, path.join(dir, folder, path.basename(f)))
    fs.writeFileSync(path.join(dir, 'vercel.json'), JSON.stringify({ git: { deploymentEnabled: false } }, null, 2) + '\n')
    fs.writeFileSync(path.join(dir, 'README.md'),
      '# autopost-media\n\nRendered social posts from the last day, served to the scheduler by URL ' +
      '(see `docs/social-autopost.md` on main).\nThis branch is rewritten on every post; do not build on it.\n')

    git(['add', '-A'], { cwd: dir })
    git(['-c', 'user.name=autopost', '-c', 'user.email=autopost@users.noreply.github.com',
      'commit', '-q', '-m', `chore(autopost): media for ${slug}`], { cwd: dir })
    const commit = git(['rev-parse', 'HEAD'], { cwd: dir }).stdout.trim()
    // Force push on purpose: this branch only ever holds one commit
    git(['push', '-q', '--force', remote, `${commit}:refs/heads/${MEDIA_BRANCH}`])
    return { commit, folder }
  } finally {
    git(['worktree', 'remove', '--force', dir], { allowFail: true })
    git(['branch', '-D', tempBranch], { allowFail: true })
    fs.rmSync(dir, { recursive: true, force: true })
  }
}

/** Returns one public URL per file, in the same order. */
export async function hostMedia(files, slug, { remote = 'origin' } = {}) {
  const { urlPrefix, uploadCmd } = SETTINGS.media
  let urls
  if (urlPrefix) {
    if (uploadCmd) {
      execSync(uploadCmd.replaceAll('{dir}', path.dirname(files[0])).replaceAll('{slug}', slug), { stdio: 'inherit', cwd: ROOT })
    }
    urls = prefixUrls(urlPrefix, slug, files)
  } else {
    const repo = repoSlug(git(['remote', 'get-url', remote]).stdout)
    const { commit, folder } = pushToMediaBranch(files, slug, remote)
    urls = cdnUrls(repo, commit, folder, files)
  }
  await waitUntilReachable(urls[0])
  return urls
}
