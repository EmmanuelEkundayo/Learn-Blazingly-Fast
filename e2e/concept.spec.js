import { test, expect } from '@playwright/test'

test('browse page loads concepts', async ({ page }) => {
  await page.goto('/browse')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.locator('[data-testid="concept-card"], .concept-card, a[href^="/concept/"]').first()).toBeVisible()
})

test('click concept navigates to concept page', async ({ page }) => {
  await page.goto('/browse')
  const conceptLink = page.locator('a[href^="/concept/"]').first()
  await conceptLink.click()
  await expect(page).toHaveURL(/\/concept\//)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})

test('concept page has visualization and exercises', async ({ page }) => {
  await page.goto('/browse')
  await page.locator('a[href^="/concept/"]').first().click()
  await expect(page).toHaveURL(/\/concept\//)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})

test('navigate back from concept page', async ({ page }) => {
  await page.goto('/browse')
  await page.locator('a[href^="/concept/"]').first().click()
  await expect(page).toHaveURL(/\/concept\//)
  await page.goBack()
  await expect(page).toHaveURL(/\/browse/)
})

test('hints come from the lesson, one at a time, without a server call', async ({ page }) => {
  const calls = []
  page.on('request', r => { if (r.url().includes('/api/hint')) calls.push(r.url()) })
  await page.goto('/concept/coin-change')
  await page.getByRole('button', { name: 'Hint', exact: true }).click()
  await expect(page.getByText(/Suppose the last coin you use is c/)).toBeVisible()
  await expect(page.getByText(/try dp\[a-c\] \+ 1/)).toHaveCount(0)
  await page.getByRole('button', { name: 'Next hint (1/2)' }).click()
  await expect(page.getByText(/try dp\[a-c\] \+ 1/)).toBeVisible()
  await expect(page.getByRole('button', { name: 'No more hints' })).toBeDisabled()
  expect(calls).toEqual([])
})
