import { test, expect } from '@playwright/test'

test('find a problem, step through its solution and open its zine', async ({ page }) => {
  await page.goto('/problems')
  await page.getByPlaceholder('Name, number or topic').fill('two sum')
  await page.getByRole('link', { name: /1 Two Sum/ }).first().click()
  await expect(page).toHaveURL(/\/problem\/two-sum$/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('1. Two Sum')

  const picture = page.locator('#concept-visualization-section')
  await expect(picture).toContainText(/1 \/ \d+/)
  await picture.getByRole('button', { name: /next/i }).first().click()
  await expect(picture).toContainText(/2 \/ \d+/)
  await expect(page.getByLabel('Try your own input')).toHaveValue(/two_sum\(/)
  await expect(page.getByRole('link', { name: 'LeetCode', exact: true }).first()).toHaveAttribute('href', 'https://leetcode.com/problems/two-sum/')

  await page.getByRole('link', { name: 'Zine', exact: true }).click()
  await expect(page).toHaveURL(/\/problem\/two-sum\/zine$/)
  await expect(page.getByText('1 of 8')).toBeVisible()
})

test('a well-known list narrows the problems down', async ({ page }) => {
  await page.goto('/problems')
  const first = page.getByRole('link', { name: /1 Two Sum/ })
  const rare = page.getByRole('link', { name: /355 Design Twitter/ })
  await expect(first).toBeVisible()
  await expect(rare).toBeVisible()
  await page.getByLabel('List', { exact: true }).selectOption('Blind 75')
  await expect(page).toHaveURL(/list=blind-75$/)
  await expect(page.getByText('0 of 75 solved')).toBeVisible()
  await expect(first).toBeVisible()
  await expect(rare).toHaveCount(0)

  await page.getByLabel('Search problems').fill('no such problem')
  await page.getByRole('button', { name: 'Clear the filters' }).click()
  await expect(rare).toBeVisible()
})

test('a system design has every part of the answer', async ({ page }) => {
  await page.goto('/problems?track=system-design')
  await page.getByRole('link', { name: /started URL Shortener/ }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('URL Shortener')
  for (const part of ['Agree on what to build', 'Do the maths', 'Shape the API', 'Decide what to store', 'Go deep', 'Defend your choices', 'Expect these follow-ups']) {
    await expect(page.getByRole('heading', { name: new RegExp(part) })).toBeVisible()
  }
  await page.getByText('What if two people shorten the same link?').click()
  await expect(page.getByText(/Give them two codes/)).toBeVisible()
  await page.getByRole('button', { name: 'Hint', exact: true }).click()
  await expect(page.getByText(/How do you write a number in base 10/)).toBeVisible()
})

test('an unknown problem says so', async ({ page }) => {
  await page.goto('/problem/no-such-problem')
  await expect(page.getByRole('link', { name: /problems/i }).first()).toBeVisible()
  await expect(page.locator('#concept-visualization-section')).toHaveCount(0)
})
