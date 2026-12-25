import { test, expect } from '@playwright/test'

const apiDown = page => page.route('**/api/v1/**', route =>
  route.fulfill({ status: 503, contentType: 'application/json', body: '{"error":"Storage not configured"}' }))

test('leaderboard survives an API outage and can retry', async ({ page }) => {
  await apiDown(page)
  await page.goto('/leaderboard')
  await expect(page.getByText("We couldn't load the leaderboard.")).toBeVisible()
  await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible()
})

test('testimonials survive an API outage', async ({ page }) => {
  await apiDown(page)
  await page.goto('/testimonials')
  await expect(page.getByText(/couldn't load testimonials/)).toBeVisible()
})

test('opening a concept from far down Browse starts at the top', async ({ page }) => {
  await page.goto('/browse')
  await page.locator('a[href^="/concept/"]').nth(60).click()
  await expect(page).toHaveURL(/\/concept\//)
  await expect(page.getByText('Intuition').first()).toBeVisible()
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
})

test('each page declares its own single canonical URL', async ({ page }) => {
  await page.goto('/concept/binary-search')
  await expect(page).toHaveTitle(/Binary Search/)
  const canonical = page.locator('link[rel="canonical"]')
  await expect(canonical).toHaveCount(1)
  await expect(canonical).toHaveAttribute('href', 'https://learnblazinglyfast.tech/concept/binary-search')
  await expect(page.locator('meta[name="description"]')).toHaveCount(1)
})

test('search finds cheat sheets, which load on demand', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('link', { name: /home/i })).toBeVisible()
  await page.keyboard.press('Meta+k')
  const palette = page.getByRole('dialog', { name: 'Search' })
  await palette.getByRole('textbox', { name: 'Search' }).fill('git rebase')
  await expect(palette.getByRole('heading', { name: 'Cheat Sheets' })).toBeVisible()
})
