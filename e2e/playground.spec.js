import { test, expect } from '@playwright/test'

test('playground page loads', async ({ page }) => {
  await page.goto('/playground')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})

test('playground has editor area', async ({ page }) => {
  await page.goto('/playground')
  await expect(page.locator('.monaco-editor, [data-testid="editor"], textarea, [contenteditable]').first()).toBeVisible()
})

test('playground language selector works', async ({ page }) => {
  await page.goto('/playground')
  const selector = page.locator('select, [role="combobox"], button').filter({ hasText: /python|javascript|js|py/i }).first()
  if (await selector.isVisible()) {
    await selector.click()
  }
})

const editor = (page, i = 0) => page.locator('.monaco-editor').nth(i)

async function setCode(page, code, i = 0) {
  await expect(editor(page, i)).toBeVisible({ timeout: 20000 })
  await page.evaluate(([text, index]) => window.monaco.editor.getEditors()[index].setValue(text), [code, i])
}

async function openJs(page, mode = 'free') {
  await page.addInitScript(m => { localStorage.setItem('pg_lang', 'javascript'); localStorage.setItem('pg_mode', m) }, mode)
  await page.goto('/playground')
}

const run = page => page.getByRole('button', { name: /^run\b/i }).first().click()

test('JavaScript output includes timers and awaited values, in order', async ({ page }) => {
  await openJs(page)
  await setCode(page, `setTimeout(() => console.log('later'), 100)
const v = await Promise.resolve('</script> awaited')
console.log(v)
console.log('two\\nlines')`)
  await run(page)
  await expect(page.locator('.text-green-400.whitespace-pre-wrap')).toHaveText(['</script> awaited', 'two\nlines', 'later'])
})

test('an infinite loop is stopped and the Playground stays usable', async ({ page }) => {
  await openJs(page)
  await setCode(page, `console.log('before')\nwhile (true) {}`)
  await run(page)
  await expect(page.getByText('before', { exact: true }).last()).toBeVisible({ timeout: 10000 })
  await expect(page.locator('.text-red-400.whitespace-pre-wrap')).toBeVisible()
  await setCode(page, `console.log('still works')`)
  await run(page)
  await expect(page.locator('.text-green-400.whitespace-pre-wrap')).toHaveText('still works')
})

test('challenges reject the starter and accept a correct answer', async ({ page }) => {
  await openJs(page, 'challenge')
  const runTests = page.getByRole('button', { name: /run tests/i })
  await expect(editor(page)).toBeVisible({ timeout: 20000 })
  await runTests.click()
  await expect(page.getByText('0 / 2 Tests Passed')).toBeVisible()
  await setCode(page, `function flatten(arr) {
  console.log('debug')
  return arr.reduce((out, x) => out.concat(Array.isArray(x) ? flatten(x) : x), [])
}`)
  await runTests.click()
  await expect(page.getByText('2 / 2 Tests Passed')).toBeVisible()

  await page.getByRole('combobox', { name: 'Challenge' }).selectOption('debounce-challenge-js')
  await setCode(page, `function debounce(fn, delay) {
  let t
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), delay) }
}`)
  await runTests.click()
  await expect(page.getByText('1 / 1 Tests Passed')).toBeVisible()
})

test('challenge code never replaces saved code', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('pg_code_javascript', 'console.log("mine")'))
  await openJs(page, 'challenge')
  await setCode(page, 'function flatten() {}')
  await page.getByRole('button', { name: /free/i }).click()
  await expect(editor(page)).toContainText('mine')
})

test('Compare matches on output, not on code', async ({ page }) => {
  await openJs(page, 'compare')
  await setCode(page, 'console.log(1 + 2)', 0)
  await setCode(page, 'console.log(3)', 1)
  await page.getByRole('button', { name: /run both/i }).click()
  await expect(page.getByText(/outputs? match/i)).toBeVisible()
  await setCode(page, 'console.log(4)', 1)
  await page.getByRole('button', { name: /run both/i }).click()
  await expect(page.getByText(/outputs? (differ|don't match|mismatch)/i)).toBeVisible()
})
