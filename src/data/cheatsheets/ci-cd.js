const ciCd = {
  id: 'ci-cd',
  title: 'CI/CD & Deployments',
  color: 'blue',
  category: 'DevOps',
  description: 'GitHub Actions workflows, caching, secrets, release pipelines, deployment strategies, and rollbacks',
  sections: [
    {
      title: 'Concepts',
      items: [
        { label: 'Vocabulary', language: 'text', code: `CI                  every push is built and tested automatically
Continuous delivery every green build is ready to release (a human clicks deploy)
Continuous deploy   every green build goes to production automatically
Pipeline            ordered stages: build -> test -> package -> deploy
Artifact            the built output (bundle, binary, image) that gets deployed
Environment         a deploy target: preview, staging, production` },
        { label: 'A typical pipeline', language: 'text', code: `On pull request:  install -> lint -> unit tests -> build -> preview deploy
On merge to main: build once -> push artifact/image -> deploy to staging
                  -> smoke tests -> (approval) -> deploy same artifact to prod`, note: 'Build once and promote the same artifact. Rebuilding per environment means you test one thing and ship another' },
      ]
    },
    {
      title: 'GitHub Actions Basics',
      items: [
        { label: 'Test every push and PR', language: 'yaml', code: `# .github/workflows/ci.yml
name: CI
on:
  push: { branches: [main] }
  pull_request:

permissions:
  contents: read

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: npm }
      - run: npm ci
      - run: npm run lint
      - run: npm test
      - run: npm run build` },
        { label: 'Anatomy', language: 'text', code: `workflow   a YAML file in .github/workflows/
on         triggers: push, pull_request, schedule, workflow_dispatch, ...
job        runs on its own fresh machine; jobs run in parallel by default
needs      makes a job wait for others
step       a shell command (run) or a reusable action (uses)
runner     the machine: ubuntu-latest, windows-latest, macos-latest` },
        { label: 'Triggers', language: 'yaml', code: `on:
  push:
    branches: [main]
    paths: ['src/**', 'package.json']   # skip docs-only changes
  pull_request:
  workflow_dispatch:                    # "Run workflow" button
  schedule:
    - cron: '0 6 * * 1'                 # Mondays 06:00 UTC`, note: 'Scheduled runs use UTC and can start several minutes late under load' },
      ]
    },
    {
      title: 'Jobs, Matrix & Artifacts',
      items: [
        { label: 'Matrix builds', language: 'yaml', code: `jobs:
  test:
    runs-on: \${{ matrix.os }}
    strategy:
      fail-fast: false
      matrix:
        os: [ubuntu-latest, windows-latest]
        node: [20, 22]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: "\${{ matrix.node }}" }
      - run: npm ci && npm test` },
        { label: 'Pass build output between jobs', language: 'yaml', code: `  build:
    runs-on: ubuntu-latest
    steps:
      - run: npm ci && npm run build
      - uses: actions/upload-artifact@v4
        with: { name: dist, path: dist/ }

  deploy:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - uses: actions/download-artifact@v4
        with: { name: dist, path: dist/ }`, note: 'Each job starts on a clean machine, so files only cross jobs as artifacts' },
        { label: 'Cancel outdated runs', language: 'yaml', code: `concurrency:
  group: \${{ github.workflow }}-\${{ github.ref }}
  cancel-in-progress: true`, note: 'Pushing twice to a PR cancels the first run instead of wasting minutes' },
      ]
    },
    {
      title: 'Secrets & Security',
      items: [
        { label: 'Using secrets', language: 'yaml', code: `steps:
  - run: ./deploy.sh
    env:
      DEPLOY_TOKEN: \${{ secrets.DEPLOY_TOKEN }}
    if: github.ref == 'refs/heads/main'`, note: 'Secrets are masked in logs and are not given to pull requests from forks' },
        { label: 'Hardening checklist', language: 'text', code: `Set "permissions:" to the minimum each workflow needs
Pin third-party actions to a full commit SHA
Use environments with required reviewers for production
Prefer OIDC (short-lived cloud credentials) over long-lived keys
Never echo secrets or write them into artifacts
Be careful with pull_request_target: it runs with secrets on fork code` },
      ]
    },
    {
      title: 'Shipping Containers',
      items: [
        { label: 'Build and push an image', language: 'yaml', code: `jobs:
  image:
    runs-on: ubuntu-latest
    permissions: { contents: read, packages: write }
    steps:
      - uses: actions/checkout@v4
      - uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: \${{ github.actor }}
          password: \${{ secrets.GITHUB_TOKEN }}
      - uses: docker/build-push-action@v6
        with:
          push: true
          tags: ghcr.io/\${{ github.repository }}:\${{ github.sha }}`, note: 'Tag images with the commit SHA so every deploy maps to exact code' },
      ]
    },
    {
      title: 'Deployment Strategies',
      items: [
        { label: 'Options', language: 'text', code: `Recreate     stop old, start new           downtime; simplest
Rolling      replace instances a few at a time   default in Kubernetes
Blue/green   run both, switch traffic at once     instant rollback, 2x resources
Canary       send 1-5% of traffic to new version  catch issues with small blast radius
Shadow       copy live traffic to new version     test with real load, users unaffected`, note: 'Database migrations must work with both the old and new code during a rolling or canary deploy' },
        { label: 'Feature flags', language: 'text', code: `Deploy code dark, then turn it on per user / percentage / region
Decouples "deploy" (technical) from "release" (product decision)
Kill switch: turn a broken feature off without a redeploy
Remove stale flags; each one is a branch in your code` },
        { label: 'Safe database changes', language: 'text', code: `Expand / contract:
1. Add the new column (nullable)         - old code still works
2. Deploy code that writes both          - backfill old rows
3. Deploy code that reads the new column
4. Drop the old column in a later release` },
      ]
    },
    {
      title: 'Releases & Rollbacks',
      items: [
        { label: 'Versioning', language: 'text', code: `Semantic versioning  MAJOR.MINOR.PATCH
  MAJOR  breaking change
  MINOR  new feature, backwards compatible
  PATCH  bug fix
Tag releases in git: git tag v1.4.2 && git push --tags` },
        { label: 'When a deploy goes wrong', language: 'text', code: `1. Roll back first, debug second
2. Rollback = redeploy the previous artifact (or flip the flag)
3. Check dashboards: error rate, latency, saturation
4. Write a short blameless post-mortem: timeline, cause, fix, prevention`, note: 'Know how long a rollback takes before you need one' },
        { label: 'Health signals to watch', language: 'text', code: `Error rate (5xx, exceptions)
Latency p95 / p99
Saturation (CPU, memory, queue depth)
Business metric (signups, checkouts) for silent failures` },
      ]
    },
    {
      title: 'Faster Pipelines',
      items: [
        { label: 'Cache dependencies', language: 'yaml', code: `steps:\n  - uses: actions/checkout@v4\n  - uses: actions/setup-node@v4\n    with:\n      node-version: 22\n      cache: npm                      # built-in cache\n  - run: npm ci\n  - uses: actions/cache@v4            # anything else\n    with:\n      path: ~/.cache/ms-playwright\n      key: playwright-\${{ hashFiles('package-lock.json') }}` },
        { label: 'Run only what changed', language: 'yaml', code: `on:\n  push:\n    branches: [main]\n    paths: ["api/**", ".github/workflows/api.yml"]` },
        { label: 'Make it quick', language: 'text', code: `Run lint, types and unit tests in parallel, slow tests after\nSplit long suites: npx playwright test --shard=1/4\nFail fast on pull requests, run everything on main\nAim for under 10 minutes, or people stop waiting for it` },
      ]
    },
    {
      title: 'Reuse & Control',
      items: [
        { label: 'Reusable workflow', language: 'yaml', code: `# .github/workflows/deploy.yml\non:\n  workflow_call:\n    inputs:\n      env: { type: string, required: true }\njobs:\n  deploy:\n    runs-on: ubuntu-latest\n    environment: \${{ inputs.env }}    # approvals and secrets per environment\n    steps:\n      - run: echo "Deploying to \${{ inputs.env }}"\n\n# caller\n# jobs:\n#   staging:\n#     uses: ./.github/workflows/deploy.yml\n#     with: { env: staging }` },
        { label: 'Conditions and outputs', language: 'yaml', code: `jobs:\n  build:\n    runs-on: ubuntu-latest\n    outputs:\n      tag: \${{ steps.meta.outputs.tag }}\n    steps:\n      - id: meta\n        run: echo "tag=\${GITHUB_SHA::7}" >> "$GITHUB_OUTPUT"\n  deploy:\n    needs: build\n    if: github.ref == 'refs/heads/main'\n    runs-on: ubuntu-latest\n    steps:\n      - run: echo "Deploy \${{ needs.build.outputs.tag }}"\n      - if: failure()\n        run: echo "Tell someone"` },
        { label: 'Log in to a cloud without stored keys', language: 'yaml', code: `permissions:\n  id-token: write\n  contents: read\nsteps:\n  - uses: aws-actions/configure-aws-credentials@v4\n    with:\n      role-to-assume: arn:aws:iam::123456789012:role/deploy\n      aws-region: eu-west-1` },
      ]
    },
    {
      title: 'GitLab & Debugging',
      items: [
        { label: 'GitLab CI', language: 'yaml', code: `stages: [test, deploy]\n\ntest:\n  stage: test\n  image: node:22\n  cache: { key: { files: [package-lock.json] }, paths: [.npm] }\n  script:\n    - npm ci --cache .npm\n    - npm test\n\ndeploy:\n  stage: deploy\n  script: ./deploy.sh\n  environment: production\n  rules:\n    - if: $CI_COMMIT_BRANCH == "main"\n      when: manual` },
        { label: 'Debug a failing run', language: 'bash', code: `gh run list --limit 5\ngh run view --log-failed\ngh run rerun --failed\ngh workflow run deploy.yml -f env=staging\nact pull_request                 # run GitHub workflows locally in Docker` },
        { label: '"Works on my machine"', language: 'text', code: `Different version    pin runtime versions in the repo (.nvmrc, .python-version)\nnpm install          use npm ci\nFile name case       macOS ignores case, Linux does not\nMissing variable     secrets are not given to pull requests from forks\nTime zone            CI runs in UTC` },
        { label: 'DORA metrics', language: 'text', code: `Deployment frequency       how often you ship\nLead time for changes      commit to production\nChange failure rate        how many deploys cause a problem\nFailed deployment recovery how quickly you are back` },
      ]
    },
  ]
}

export default ciCd
