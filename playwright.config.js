import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  timeout: 30000,
  retries: 1,
  use: {
    baseURL: 'http://localhost:4174',
    headless: true,
    screenshot: 'only-on-failure',
  },
  webServer: {
    // Test the production build: it's what ships, and the dev server makes one request
    // per concept file (550+ per page load), which made these tests slow and flaky.
    command: 'npm run build && npx vite preview --port 4174 --strictPort',
    port: 4174,
    reuseExistingServer: false, // never test a stale build
    timeout: 90000,
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
  ],
})
