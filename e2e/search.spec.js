import { test, expect } from '@playwright/test'

// The home page has its own search box and concept links, so scope every lookup to the palette dialog
const palette = page => page.getByRole('dialog', { name: 'Search' })

// The Ctrl/Cmd+K listener is attached by the layout after it renders; wait for the header first
async function openPalette(page) {
  await expect(page.getByRole('link', { name: /home/i })).toBeVisible()
  await page.keyboard.press('Meta+k')
  await expect(palette(page)).toBeVisible()
}

test('search palette opens with keyboard shortcut', async ({ page }) => {
  await page.goto('/')
  await openPalette(page)
  await expect(palette(page).getByRole('textbox', { name: 'Search' })).toBeVisible()
})

test('search returns results for valid query', async ({ page }) => {
  await page.goto('/')
  await openPalette(page)
  await palette(page).getByRole('textbox', { name: 'Search' }).fill('array')
  await expect(palette(page).locator('mark').first()).toBeVisible()
})

test('search palette closes with Escape', async ({ page }) => {
  await page.goto('/')
  await openPalette(page)
  await expect(palette(page)).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(palette(page)).not.toBeVisible()
})

test('click search result navigates to concept', async ({ page }) => {
  await page.goto('/')
  // Concepts load just after first paint; cheat sheets are bundled, so wait or the first hit may be a sheet
  await expect(page.getByText(/of \d+ completed/)).toBeVisible()
  await openPalette(page)
  await palette(page).getByRole('textbox', { name: 'Search' }).fill('binary search')
  await palette(page).getByRole('option').first().click()
  await expect(page).toHaveURL(/\/concept\//)
})
