import fs from 'node:fs'
import { test, expect } from '@playwright/test'

const saved = state => [s => {
  if (!localStorage.getItem('learnblazinglyfast-progress')) localStorage.setItem('learnblazinglyfast-progress', JSON.stringify({ state: s, version: 0 }))
  localStorage.setItem('completed_support', 'true')
}, state]

test('joining the leaderboard only counts once the server accepts it', async ({ page }) => {
  let up = false
  const sent = []
  await page.route('**/api/v1/leaderboard**', route => {
    if (route.request().method() === 'POST') sent.push(route.request().postDataJSON())
    return up ? route.fulfill({ json: [] }) : route.fulfill({ status: 503, json: { error: 'down' } })
  })
  await page.addInitScript(...saved({
    progress: { quicksort: { exercise_passed: true, last_seen: 1 } },
    streak: { count: 9, last_date: '2020-01-01' }, // long broken
  }))
  await page.goto('/leaderboard')
  await page.getByRole('button', { name: /join/i }).first().click()
  await page.getByPlaceholder('e.g. Emma').fill('Ada')
  await page.getByPlaceholder('you@example.com').fill('ada@example.com')
  const join = page.getByRole('button', { name: 'Join Now' })
  await join.click()
  await expect(page.getByText("We couldn't add you right now. Please try again.")).toBeVisible()
  await expect(join).toBeVisible()
  up = true
  await join.click()
  await expect(page.getByText("You're on the leaderboard!")).toBeVisible()
  expect(sent.at(-1)).toMatchObject({ name: 'Ada', email: 'ada@example.com', concepts_passed: 1, domains_completed: 0, streak: 0, opted_in: true })
})

test('a finished roadmap asks for a name before the certificate', async ({ page }) => {
  await page.goto('/roadmaps')
  const link = page.locator('a[href^="/roadmaps/"]').first()
  await link.click()
  await expect(page.locator('a[href^="/concept/"]').first()).toBeVisible()
  const slugs = await page.locator('a[href^="/concept/"]').evaluateAll(as => as.map(a => a.getAttribute('href').split('/').pop()))
  await page.evaluate(list => localStorage.setItem('learnblazinglyfast-progress', JSON.stringify({
    version: 0, state: { progress: Object.fromEntries(list.map(s => [s, { exercise_passed: true, last_seen: Date.now() }])) },
  })), slugs)
  await page.reload()
  await page.getByRole('button', { name: /Download Roadmap Certificate/i }).click()
  await page.getByPlaceholder('Enter your full name').fill('Ada Lovelace')
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Continue', exact: true }).click()
  expect((await download).suggestedFilename()).toMatch(/\.pdf$/)
})

test('a math trick opens in the Playground with its slider values', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('pg_mode', 'challenge'))
  await page.goto('/math')
  await page.locator('a[href^="/math/"]').first().click()
  await page.getByRole('button', { name: 'Run in Playground' }).click()
  await expect(page).toHaveURL(/\/playground/)
  const code = await page.evaluate(() => [localStorage.getItem('pg_mode'), localStorage.getItem('pg_code_python')])
  expect(code[0]).toBe('free')
  expect(code[1].length).toBeGreaterThan(50)
})

test('cheat sheet PDF has several full-width pages', async ({ page }) => {
  await page.goto('/cheatsheets/python')
  const download = page.waitForEvent('download', { timeout: 25000 })
  await page.getByRole('button', { name: 'Export', exact: true }).click()
  await page.getByRole('button', { name: /PDF for printing/ }).click()
  const pdf = fs.readFileSync(await (await download).path(), 'latin1')
  expect(pdf.startsWith('%PDF')).toBe(true)
  expect(pdf.match(/\/Type \/Page\b(?!s)/g).length).toBeGreaterThan(2)
})

test('a zine reads page by page and exports as one sheet to fold', async ({ page }) => {
  await page.goto('/concept/dijkstra')
  await page.getByRole('link', { name: 'Zine', exact: true }).click()
  await expect(page.getByText('a tiny zine about')).toBeVisible()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('heading', { name: 'The big idea' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Think of it like this' })).toBeVisible()
  const download = page.waitForEvent('download', { timeout: 25000 })
  await page.getByRole('button', { name: /Print & fold/ }).click()
  const file = await download
  expect(file.suggestedFilename()).toBe('dijkstra-zine-print-and-fold.pdf')
  const pdf = fs.readFileSync(await file.path(), 'latin1')
  expect(pdf.match(/\/Type \/Page\b(?!s)/g)).toHaveLength(1)
})
