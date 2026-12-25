#!/usr/bin/env node
/**
 * Helpers for running autopost on GitHub Actions (.github/workflows/social-autopost.yml).
 * Uses only Node builtins + config/queue so it runs before `npm ci`.
 *
 *   node scripts/social/cloud.js setup [--dry-run]          one-time, on your machine: copy .env + tokens to GitHub
 *   node scripts/social/cloud.js due [--platform x] [--force] [--dry-run]   prints due=true|false (for $GITHUB_OUTPUT)
 *   node scripts/social/cloud.js mask                       ::add-mask:: every token value (Actions logs are public)
 *   node scripts/social/cloud.js state-pull [--remote origin]   ledger.json from the autopost-state branch
 *   node scripts/social/cloud.js state-push [--remote origin]   commit ledger.json back to autopost-state
 *   node scripts/social/cloud.js tokens-save --since <file>     write rotated tokens back to the SOCIAL_TOKENS secret
 *
 * Nothing secret is ever committed: tokens live only in GitHub encrypted Secrets, and the
 * autopost-state branch holds just the public post ledger.
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import readline from 'node:readline/promises'
import { spawnSync } from 'node:child_process'
import { ROOT, LEDGER_FILE, TOKENS_FILE, PLATFORMS, readJson, ensureStateDir } from './config.js'
import { readLedger, isDue } from './queue.js'

const STATE_BRANCH = 'autopost-state'
const LAUNCH_AGENT = path.join(os.homedir(), 'Library', 'LaunchAgents', 'tech.learnblazinglyfast.autopost.plist')

const SECRET_NAMES = [
  'TIKTOK_CLIENT_KEY', 'TIKTOK_CLIENT_SECRET', 'BUFFER_API_KEY',
  'YOUTUBE_CLIENT_ID', 'YOUTUBE_CLIENT_SECRET',
  'PINTEREST_CLIENT_ID', 'PINTEREST_CLIENT_SECRET',
]
// Non-secret settings, stored as repository Variables. TIKTOK_PHOTO_URL_PREFIX / SOCIAL_UPLOAD_CMD are
// left out on purpose: the runner has no uploader or upload credentials, so cloud runs post TikTok videos only.
const VARIABLE_NAMES = [
  'TIKTOK_ENABLED', 'TIKTOK_INTERVAL_HOURS', 'TIKTOK_PRIVACY_LEVEL', 'TIKTOK_FORMATS',
  'TIKTOK_VIA', 'BUFFER_TIKTOK_CHANNEL_ID', 'SOCIAL_MEDIA_URL_PREFIX',
  'YOUTUBE_ENABLED', 'YOUTUBE_INTERVAL_HOURS', 'YOUTUBE_PRIVACY_STATUS',
  'PINTEREST_ENABLED', 'PINTEREST_INTERVAL_HOURS', 'PINTEREST_BOARD_ID', 'PINTEREST_API_BASE',
  'SOCIAL_VIDEO_SECONDS', 'SOCIAL_SITE_URL',
]

const args = process.argv.slice(2)
const command = args[0]
const opt = (name) => {
  const i = args.indexOf(`--${name}`)
  return i === -1 ? undefined : (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true)
}
const remote = typeof opt('remote') === 'string' ? opt('remote') : 'origin'

function run(cmd, cmdArgs, { input, cwd = ROOT, allowFail = false } = {}) {
  const r = spawnSync(cmd, cmdArgs, { cwd, input, encoding: 'utf8' })
  if (r.error) throw r.error
  if (r.status !== 0 && !allowFail) {
    throw new Error(`${cmd} ${cmdArgs.join(' ')} failed (${r.status}): ${(r.stderr || r.stdout).trim()}`)
  }
  return r
}

// --- scheduler tick helpers ---------------------------------------------------

function due() {
  const platformOpt = opt('platform')
  const platforms = typeof platformOpt === 'string' && platformOpt
    ? platformOpt.split(',')
    : Object.keys(PLATFORMS).filter(p => PLATFORMS[p].enabled)

  let result
  if (opt('force') || opt('dry-run')) result = true
  else if (!platforms.length) {
    console.error('No platforms enabled (set the TIKTOK_ENABLED / YOUTUBE_ENABLED / PINTEREST_ENABLED repository variables).')
    result = false
  } else {
    const ledger = readLedger()
    const duePlatforms = platforms.filter(p => PLATFORMS[p] && isDue(ledger, p))
    console.error(duePlatforms.length ? `Due: ${duePlatforms.join(', ')}` : `Nothing due yet (${platforms.join(', ')})`)
    result = duePlatforms.length > 0
  }
  console.log(`due=${result}`)
}

function tokenValues(tokens) {
  return Object.values(tokens || {})
    .flatMap(t => Object.values(t || {}))
    .filter(v => typeof v === 'string' && v.length >= 8)
}

function mask() {
  for (const value of tokenValues(readJson(TOKENS_FILE, {}))) console.log(`::add-mask::${value}`)
}

function refreshTokens(tokens) {
  return Object.fromEntries(Object.entries(tokens || {}).map(([p, t]) => [p, t?.refresh_token]))
}

/** Persists rotated refresh tokens; without this a rotated TikTok/Pinterest token would break the next run. */
function tokensSave() {
  const since = opt('since')
  if (typeof since !== 'string') throw new Error('Usage: cloud.js tokens-save --since <tokens file from before the run>')
  if (!fs.existsSync(TOKENS_FILE)) return console.log('No tokens file; nothing to save.')

  const before = refreshTokens(readJson(since, {}))
  const after = refreshTokens(readJson(TOKENS_FILE, {}))
  const rotated = Object.keys(after).filter(p => after[p] && after[p] !== before[p])
  if (!rotated.length) return console.log('Refresh tokens unchanged.')

  if (!process.env.GH_TOKEN) {
    console.log(`::error::Refresh token rotated for ${rotated.join(', ')} but AUTOPOST_SECRETS_PAT is not set, so it could not be saved. ` +
      'The next run will fail for those platforms: re-run `autopost.js auth <platform>` locally and `cloud.js setup`, and add the PAT.')
    process.exitCode = 1
    return
  }
  const repo = process.env.GITHUB_REPOSITORY
  run('gh', ['secret', 'set', 'SOCIAL_TOKENS', ...(repo ? ['--repo', repo] : [])], { input: fs.readFileSync(TOKENS_FILE, 'utf8') })
  console.log(`Saved rotated refresh token(s) for ${rotated.join(', ')} to the SOCIAL_TOKENS secret.`)
}

// --- ledger persistence on the autopost-state branch -------------------------

/** true / false, or throws when the remote can't be reached (never treat that as "no state"). */
function stateBranchExists() {
  const r = run('git', ['ls-remote', '--exit-code', '--heads', remote, STATE_BRANCH], { allowFail: true })
  if (r.status === 0) return true
  if (r.status === 2) return false
  throw new Error(`Could not query ${remote} for ${STATE_BRANCH} (git exit ${r.status}): ${r.stderr.trim()}`)
}

function statePull() {
  ensureStateDir()
  if (!stateBranchExists()) {
    console.log(`No ${STATE_BRANCH} branch on ${remote} yet; starting with an empty ledger.`)
    return
  }
  run('git', ['fetch', '--depth=1', remote, STATE_BRANCH])
  const ledger = run('git', ['show', 'FETCH_HEAD:ledger.json']).stdout
  JSON.parse(ledger) // refuse to continue with a corrupt ledger
  fs.writeFileSync(LEDGER_FILE, ledger)
  console.log(`Loaded ledger from ${STATE_BRANCH} (${JSON.parse(ledger).posts.length} entries).`)
}

function statePush() {
  if (!fs.existsSync(LEDGER_FILE)) return console.log('No local ledger; nothing to push.')

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'autopost-state-'))
  const tempBranch = `autopost-state-tmp-${process.pid}`
  const exists = stateBranchExists()
  try {
    if (exists) {
      run('git', ['fetch', '--depth=1', remote, STATE_BRANCH])
      run('git', ['worktree', 'add', '--detach', dir, 'FETCH_HEAD'])
    } else {
      run('git', ['worktree', 'add', '--orphan', '-b', tempBranch, dir])
    }

    fs.copyFileSync(LEDGER_FILE, path.join(dir, 'ledger.json'))
    fs.writeFileSync(path.join(dir, 'vercel.json'), JSON.stringify({ git: { deploymentEnabled: false } }, null, 2) + '\n')
    fs.writeFileSync(path.join(dir, 'README.md'),
      '# autopost-state\n\nPost ledger written by `.github/workflows/social-autopost.yml` (see `docs/social-autopost.md` on main).\n' +
      'Contains only public post ids. No credentials are stored here.\n')

    run('git', ['add', '-A'], { cwd: dir })
    if (run('git', ['diff', '--cached', '--quiet'], { cwd: dir, allowFail: true }).status === 0) {
      return console.log('Ledger unchanged; nothing to push.')
    }
    run('git', ['commit', '-q', '-m', 'chore(autopost): update ledger'], { cwd: dir })
    const commit = run('git', ['rev-parse', 'HEAD'], { cwd: dir }).stdout.trim()
    // Pushed from the main checkout so the remote resolves exactly as it did for the fetch.
    // Plain push: if someone else moved the branch it is rejected rather than overwritten
    run('git', ['push', '-q', remote, `${commit}:refs/heads/${STATE_BRANCH}`])
    console.log(`Pushed ledger to ${STATE_BRANCH}.`)
  } finally {
    run('git', ['worktree', 'remove', '--force', dir], { allowFail: true })
    if (!exists) run('git', ['branch', '-D', tempBranch], { allowFail: true })
    fs.rmSync(dir, { recursive: true, force: true })
  }
}

// --- one-time setup from the maintainer's machine ----------------------------

async function ask(question, { hidden = false } = {}) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true })
  if (hidden) {
    // Don't echo pasted tokens to the terminal
    rl._writeToOutput = (s) => { if (s.includes(question)) process.stdout.write(s) }
  }
  const answer = await rl.question(question)
  rl.close()
  if (hidden) process.stdout.write('\n')
  return answer.trim()
}

async function setup() {
  const dryRun = Boolean(opt('dry-run'))
  const repo = typeof opt('repo') === 'string'
    ? opt('repo')
    : run('gh', ['repo', 'view', '--json', 'nameWithOwner', '-q', '.nameWithOwner']).stdout.trim()

  // TikTok through Buffer needs only an API key, so there may be no OAuth tokens at all
  const usesBuffer = PLATFORMS.tiktok.via === 'buffer' && Boolean(process.env.BUFFER_API_KEY)
  const tokens = readJson(TOKENS_FILE, usesBuffer ? {} : null)
  if (!tokens) throw new Error('No .social/tokens.json. Run `node scripts/social/autopost.js auth <platform>` first.')

  const secrets = SECRET_NAMES.filter(n => process.env[n])
  const variables = VARIABLE_NAMES.filter(n => process.env[n])
  const enabled = Object.keys(PLATFORMS).filter(p => PLATFORMS[p].enabled)
  const missingTokens = enabled.filter(p => !(p === 'tiktok' && usesBuffer) && !tokens[p]?.refresh_token)

  console.log(`Repository:  ${repo}`)
  console.log(`Secrets:     SOCIAL_TOKENS (${Object.keys(tokens).join(', ') || 'none'}), ${secrets.join(', ') || '(no client keys in .env)'}`)
  console.log(`Variables:   ${[...variables, 'AUTOPOST_ENABLED'].join(', ')}`)
  console.log(`Enabled:     ${enabled.join(', ') || 'none (set TIKTOK_ENABLED=1 etc. in .env)'}`)
  if (missingTokens.length) console.log(`Warning:     no credentials for ${missingTokens.join(', ')}; run autopost.js auth for them first.`)
  if (process.env.TIKTOK_PHOTO_URL_PREFIX) console.log('Note:        TikTok carousels are not copied to the cloud (no uploader on the runner); cloud runs post videos.')

  if (dryRun) return console.log('\n[dry run] Nothing was changed.')
  if ((await ask('\nCopy these to GitHub? [y/N] ')).toLowerCase() !== 'y') return console.log('Cancelled.')

  // Values go over stdin, never argv, so they don't show up in the process list
  const setSecret = (name, value) => run('gh', ['secret', 'set', name, '--repo', repo], { input: value })
  if (fs.existsSync(TOKENS_FILE)) setSecret('SOCIAL_TOKENS', fs.readFileSync(TOKENS_FILE, 'utf8'))
  for (const name of secrets) setSecret(name, process.env[name])

  const pat = process.env.AUTOPOST_SECRETS_PAT || await ask(
    'Fine-grained PAT for this repo with "Secrets: Read and write" (lets the workflow save rotated tokens). Enter to skip: ',
    { hidden: true },
  )
  if (pat) setSecret('AUTOPOST_SECRETS_PAT', pat)
  else console.log('Skipped the PAT. If TikTok or Pinterest rotate a refresh token, cloud posting for it stops until you re-run setup.')

  for (const name of variables) run('gh', ['variable', 'set', name, '--repo', repo, '--body', process.env[name]])

  if (fs.existsSync(LEDGER_FILE) && !stateBranchExists()) {
    statePush()
    console.log('Seeded the autopost-state branch with your local ledger, so the cloud continues where this Mac left off.')
  }

  // Last, so the workflow can't start with half the configuration in place
  run('gh', ['variable', 'set', 'AUTOPOST_ENABLED', '--repo', repo, '--body', 'true'])
  console.log(`\nDone. Trigger a first test from https://github.com/${repo}/actions/workflows/social-autopost.yml → Run workflow (dry_run).`)

  if (fs.existsSync(LAUNCH_AGENT)) {
    console.log('\nThe local LaunchAgent is installed. Stop it, or both will post (and the cloud may rotate tokens the Mac still uses):')
    console.log('  launchctl bootout gui/$(id -u)/tech.learnblazinglyfast.autopost')
  }
}

// --- entry ---------------------------------------------------------------------

const COMMANDS = { due, mask, 'state-pull': statePull, 'state-push': statePush, 'tokens-save': tokensSave, setup }

try {
  if (!COMMANDS[command]) {
    console.error(`Usage: cloud.js <${Object.keys(COMMANDS).join('|')}>. See the header of scripts/social/cloud.js`)
    process.exitCode = 1
  } else {
    await COMMANDS[command]()
  }
} catch (err) {
  console.error(err.message)
  process.exitCode = 1
}
