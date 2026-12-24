# Social Autopost

Posts a concept to TikTok, YouTube Shorts and Pinterest on a fixed cadence, unattended.
Media is rendered by the same export modal used on concept pages (`TikTokCarouselModal`),
driven headlessly with Playwright, then published through each platform's official API (TikTok goes through Buffer; see below).

```
launchd (every 15 min) ──► autopost.js run
                             ├─ for each enabled platform that is due (TikTok every 2h, ...)
                             │    ├─ pick next concept   (queue.js: round-robin across domains, least-posted first)
                             │    ├─ render media        (render.js: concept page → Share → export modal → download)
                             │    ├─ publish             (platforms/*.js)
                             │    └─ record in ledger    (.social/ledger.json)
                             └─ stop the temporary Vite server
```

| Platform  | What gets posted                         | Default cadence | API |
|-----------|------------------------------------------|-----------------|-----|
| TikTok    | 17s motion video (alternates with the 7-slide photo carousel when configured) | every 2h | Buffer API (or TikTok's Content Posting API) |
| YouTube   | 9:16 Short                               | every 4h        | Data API v3 `videos.insert` |
| Pinterest | 1080×1350 summary card (slide 1), linking to the concept page | every 3h | API v5 `POST /pins` |

All state lives in `.social/` (gitignored): `tokens.json` (OAuth tokens, chmod 600),
`ledger.json` (every post and failure), `media/` (renders; deleted after a successful post),
`autopost.log`.

## Commands

```bash
npm run social:plan                                   # which concept goes out on which platform, and when
npm run social:status                                 # enabled platforms, credentials, posted/failed counts
node scripts/social/autopost.js run --dry-run         # render what is due, publish nothing
node scripts/social/autopost.js run --force --platform tiktok   # post now, ignoring the interval
node scripts/social/autopost.js render <slug> video --headed     # render one concept and watch it happen
node scripts/social/autopost.js daemon                # alternative to launchd: keep a terminal running
```

## Setup

### 1. TikTok (through Buffer)

TikTok's own API is not usable for a personal posting pipeline: posts from an unaudited app are private
(`SELF_ONLY`, and the account itself must be private), and TikTok's audit rejects tools that only upload to
accounts you manage ([Content Sharing Guidelines](https://developers.tiktok.com/doc/content-sharing-guidelines)).
Buffer's TikTok integration is already audited, its API is included in the free plan, and it publishes
automatically, so TikTok posts go through Buffer by default.

1. Create a Buffer account at <https://buffer.com> and connect your TikTok account as a channel.
   In the channel's settings, make sure TikTok posts publish automatically (not by phone reminder).
2. Create a personal API key at <https://publish.buffer.com/settings/api>.
3. In `.env`: `TIKTOK_ENABLED=1`, `TIKTOK_VIA=buffer`, `BUFFER_API_KEY=...`
4. `node scripts/social/autopost.js buffer-channels` and copy the TikTok row's id into `BUFFER_TIKTOK_CHANNEL_ID`.
5. `node scripts/social/autopost.js run --force --platform tiktok` to send a first real post.

**Where the video is hosted.** Buffer has no upload endpoint; it fetches the video from a public URL. By default
each render is pushed to the `autopost-media` branch of this repository and served through jsDelivr
(`cdn.jsdelivr.net/gh/<owner>/<repo>@<commit>/...`). The branch is rewritten as one commit holding only the last
24 hours of renders, so the repository does not grow. This needs the repository to be public and push access from
wherever the script runs. To use your own storage instead, set `SOCIAL_MEDIA_URL_PREFIX` (files must appear at
`<prefix>/<slug>/<file>`) and `SOCIAL_UPLOAD_CMD` (a command that uploads `{dir}` there).

**Limits.** Buffer's free plan allows about 1,000 API requests per connected channel per 30 days (up to 3,000).
A post costs 2 to 3 requests, so the default of one post every 2h (about 360 posts a month) fits with one channel;
don't lower `TIKTOK_INTERVAL_HOURS` below 2 on the free plan. Buffer posts videos only here; carousels are skipped.
A post still sending when the run ends is recorded as pending and settled at the start of the next TikTok run.

### 1b. TikTok's own API (`TIKTOK_VIA=api`)

Only useful if you get an app through TikTok's audit. Until then every post is private.

1. Create an app at <https://developers.tiktok.com>, add **Login Kit** and **Content Posting API**
   (enable *Direct Post*), request scopes `user.info.basic` and `video.publish`.
2. Add the redirect URI `http://localhost:8765/callback` (or set `TIKTOK_REDIRECT_URI` to one TikTok accepts;
   for a non-localhost URI the auth command asks you to paste the URL you were redirected to).
3. In `.env`: `TIKTOK_ENABLED=1`, `TIKTOK_CLIENT_KEY`, `TIKTOK_CLIENT_SECRET`.
4. `node scripts/social/autopost.js auth tiktok` and approve with the account that should post.

**Audit:** until TikTok approves the app's audit, Direct Post only allows `SELF_ONLY` (private) posts,
and the script falls back to that automatically with a warning. Submit the app for audit to post publicly.

**Photo carousels:** TikTok only accepts photos by URL, from a domain or URL prefix verified in the
developer portal. To enable them, serve the PNGs somewhere you've verified and set:

```
TIKTOK_PHOTO_URL_PREFIX=https://media.example.com/social   # files must appear at <prefix>/<slug>/slide-01.png
SOCIAL_UPLOAD_CMD=rclone copy {dir} r2:bucket/social/{slug}   # any command that uploads {dir} there
```

Without these, TikTok posts videos only.

### 2. YouTube

1. In Google Cloud Console enable **YouTube Data API v3**, create an OAuth client of type **Desktop app**.
2. Publish the OAuth consent screen to *In production*. (In *Testing*, refresh tokens expire after 7 days.)
3. `.env`: `YOUTUBE_ENABLED=1`, `YOUTUBE_CLIENT_ID`, `YOUTUBE_CLIENT_SECRET`, then `node scripts/social/autopost.js auth youtube`.

Quota: one upload costs 1,600 of the default 10,000 units/day, so at most 6 uploads/day, which is why the default is every 4h.
Unaudited API projects have uploads locked to private until the project passes Google's API compliance audit.

### 3. Pinterest

1. Create an app at <https://developers.pinterest.com>, add redirect URI `http://localhost:8765/callback`.
2. `.env`: `PINTEREST_ENABLED=1`, `PINTEREST_CLIENT_ID`, `PINTEREST_CLIENT_SECRET`, then `node scripts/social/autopost.js auth pinterest`.
3. `node scripts/social/autopost.js boards` and set `PINTEREST_BOARD_ID`.

Apps on *Trial* access can only write to the sandbox (`PINTEREST_API_BASE=https://api-sandbox.pinterest.com`)
until upgraded to Standard access.

### 4. Schedule it

Pick **one**: your Mac (below) or [GitHub Actions](#run-in-the-cloud-github-actions), which keeps posting while the Mac is off.
Never run both: they keep separate ledgers (double posts), and a token refreshed in one place can stop working in the other.

```bash
node scripts/social/autopost.js run --dry-run   # check renders land in .social/media/
node scripts/social/autopost.js launchd         # writes the LaunchAgent and prints the install commands
```

The LaunchAgent ticks every 15 minutes; each platform posts only when its interval has passed, so a
sleeping laptop catches up with one post per platform instead of a burst. The Mac must be awake for posts to go out.

If the log shows `Operation not permitted` reading the repo, macOS is blocking the background job from
`~/Documents`: give the `node` binary Full Disk Access (System Settings → Privacy & Security), or use `daemon` in a terminal.

## Run in the cloud (GitHub Actions)

`.github/workflows/social-autopost.yml` runs the same script on GitHub's runners every 30 minutes, so posting
continues while your Mac is off. The repository is public, so it is built to keep credentials out of the repo:

| What | Where it lives | Visible to the public? |
|------|----------------|------------------------|
| OAuth tokens (`SOCIAL_TOKENS`), client keys/secrets | GitHub encrypted **Secrets** | No (not readable by anyone, not copied to forks, masked in logs) |
| Intervals, enabled platforms, board id, privacy | Repository **Variables** | Settings only; no credentials |
| Post ledger | `autopost-state` branch (`ledger.json`) | Yes, but it only holds public post ids |

The job is skipped unless the repository variable `AUTOPOST_ENABLED` is `true`, so forks and contributors never
post. Contributors can reuse the workflow with their own accounts by running setup on their fork.

**One-time setup** (on your Mac, after `auth` has worked for each platform locally):

1. Create a fine-grained personal access token at <https://github.com/settings/personal-access-tokens/new>:
   *Repository access* → only this repository, *Permissions* → **Secrets: Read and write**. Nothing else.
   The workflow uses it to save refreshed TikTok/Pinterest tokens back into the `SOCIAL_TOKENS` secret
   (those platforms can rotate refresh tokens; without the PAT, posting to them stops after a rotation).
2. Copy your settings and tokens to GitHub (needs `gh auth login`; preview first with `--dry-run`):

   ```bash
   node scripts/social/cloud.js setup --dry-run
   node scripts/social/cloud.js setup
   ```

   It sets the secrets (values go to `gh` over stdin, never the command line), the variables, asks for the PAT
   without echoing it, seeds `autopost-state` with your local ledger so the cloud continues where the Mac left off,
   and sets `AUTOPOST_ENABLED=true` last.
3. Stop the local LaunchAgent if you installed one: `launchctl bootout gui/$(id -u)/tech.learnblazinglyfast.autopost`
4. GitHub → **Actions → Social autopost → Run workflow** with `dry_run` ticked. Check the log shows the renders,
   then run once with `force` + `platform: tiktok` to confirm a real post.

**How a tick works:** load the ledger from `autopost-state` → `cloud.js due` decides whether anything is due
(idle ticks stop here and take seconds) → install deps + Chromium → render and post → save rotated tokens →
commit the ledger back to `autopost-state` (normal push, never force). If the state branch can't be read, the run
fails instead of starting from an empty ledger, so it never reposts everything. Renders from failed runs are kept
as a workflow artifact for 3 days.

With `TIKTOK_VIA=buffer`, `cloud.js setup` copies `BUFFER_API_KEY` as a secret and the channel id as a variable;
no OAuth tokens or PAT are needed for TikTok. The runner pushes renders to `autopost-media` with the workflow's
own token.

**Things to know**

- GitHub runs scheduled workflows late at busy times (often 5 to 30 min), and occasionally skips a tick. Posts
  stay about every 2h, not on the minute.
- GitHub disables scheduled workflows in public repos after 60 days without repository activity. The ledger
  commits should keep it active; if you get an email saying it was disabled, re-enable it from the Actions tab.
- TikTok photo carousels are not posted from the cloud (the runner has no uploader for `TIKTOK_PHOTO_URL_PREFIX`),
  so cloud runs post TikTok videos.
- The workflow only triggers on schedule and manual runs, never on pull requests, so outside contributions can't
  run with your secrets. But anything merged to `main` does: review PRs that touch `scripts/social/` or
  `.github/workflows/` carefully.
- Changing settings later: edit them under **Settings → Secrets and variables → Actions**, or update `.env` and re-run setup.
- To pause: set `AUTOPOST_ENABLED` to `false` (or disable the workflow in the Actions tab).

## Behaviour notes

- **Order:** concepts are interleaved by domain (AI, Backend, DSA, Frontend, ML, ...) and each platform
  walks the list independently. After every concept has been posted the cycle starts again.
- **Failures:** a failed render/post is logged in the ledger and retried on the next tick; a concept that
  fails twice on a platform is skipped from then on.
- **Captions** come from `src/utils/socialCaptions.js`, the same builders the export modal copies to the clipboard.
- **Rendering** reuses an app already running at `SOCIAL_BASE_URL` (default `http://localhost:5199`),
  otherwise starts a Vite dev server for the run. Analytics requests are blocked during renders.
