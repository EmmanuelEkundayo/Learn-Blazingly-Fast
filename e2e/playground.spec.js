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

// --- Languages that run in WebAssembly (their runtimes come from the CDN) ---

async function openLanguage(page, language, mode = 'free') {
  await page.addInitScript(([l, m]) => { localStorage.setItem('pg_lang', l); localStorage.setItem('pg_mode', m) }, [language, mode])
  await page.goto('/playground')
}

const output = page => page.locator('.text-green-400.whitespace-pre-wrap')
const errors = page => page.locator('.text-red-400.whitespace-pre-wrap')

// `broken` must report an error matching `error` and leave the language usable
const LANGUAGE_RUNS = {
  typescript: {
    code: 'const xs: number[] = [1, 2]\nconst n = await Promise.resolve(xs.length)\nconsole.log(`n=${n}`)', prints: 'n=2',
    broken: 'const n: number = "x"\nconsole.log(n)', error: /main\.ts:1:7 - error TS2322/,
  },
  sql: {
    code: "CREATE TABLE t (a INTEGER, b TEXT);\nINSERT INTO t VALUES (1, 'x'), (22, NULL);\nSELECT * FROM t;",
    prints: 'a  | b\n---+-----\n1  | x\n22 | NULL',
    broken: 'SELECT * FROM missing;', error: /no such table: missing/,
  },
  lua: {
    code: 'io.write("a", 1)\nprint("b", nil)', prints: 'a1b\tnil',
    broken: 'print("before")\nerror("boom")', error: /boom/,
  },
  ruby: {
    code: 'require "set"\nprint "a"\nputs Set[1, 1, 2].size', prints: 'a2',
    broken: 'raise ArgumentError, "boom"', error: /boom.*ArgumentError/,
  },
  c: {
    code: '#include <stdio.h>\nint main(void) { printf("%d é\\n", 6 * 7); return 0; }', prints: '42 é',
    broken: 'int main(void) { return x; }', error: /main\.c:1:25: error: use of undeclared identifier 'x'/,
  },
  cpp: {
    code: '#include <bits/stdc++.h>\nusing namespace std;\nint main() { vector<int> v{3, 1}; sort(v.begin(), v.end()); cout << v[0] << endl; }', prints: '1',
    broken: 'void f() {}', error: /needs a main\(\) function/,
  },
}

for (const [language, { code, prints, broken, error }] of Object.entries(LANGUAGE_RUNS)) {
  test(`${language} runs, reports errors and recovers`, async ({ page }) => {
    test.setTimeout(240000) // the C and C++ compiler is a 21 MB download
    await openLanguage(page, language)
    await setCode(page, broken)
    await run(page)
    await expect(errors(page).first()).toHaveText(error, { timeout: 180000 })
    await expect(page.getByRole('combobox', { name: 'Language' })).toBeEnabled({ timeout: 30000 })
    await setCode(page, code)
    await run(page)
    await expect(output(page).last()).toHaveText(prints, { timeout: 30000, useInnerText: true })
    await expect(errors(page)).toHaveCount(0)
  })
}

test('an endless program is stopped, keeps its output, and the language can run again', async ({ page }) => {
  test.setTimeout(60000)
  await openLanguage(page, 'lua')
  await setCode(page, 'print("before")\nwhile true do end')
  await run(page)
  await expect(errors(page)).toHaveText(/timed out/, { timeout: 40000 })
  await expect(output(page).last()).toHaveText('before')
  await setCode(page, 'while true do print("spam") end')
  await run(page)
  await expect(errors(page)).toHaveText(/Output stopped/, { timeout: 40000 })
})

const SOLUTIONS = {
  typescript: ['function groupBy<T>(items: T[], key: (item: T) => string) {\n  const out: Record<string, T[]> = {};\n  for (const i of items) (out[key(i)] ??= []).push(i);\n  return out;\n}', 2],
  sql: ['SELECT name, SUM(amount) AS total FROM customers c JOIN orders o ON o.customer_id = c.id GROUP BY c.id ORDER BY total DESC;', 2],
  lua: ['function reverse_words(s)\n  local w = {}\n  for x in s:gmatch("%a+") do table.insert(w, 1, x) end\n  return table.concat(w, " ")\nend', 2],
  ruby: ['def group_anagrams(words) = words.group_by { |w| w.chars.sort }.values', 2],
  c: ['int gcd(int a, int b) { return b ? gcd(b, a % b) : a; }', 3],
  cpp: ['#include <algorithm>\n#include <vector>\nvoid bubbleSort(std::vector<int>& n) { std::sort(n.begin(), n.end()); }', 2],
}

for (const [language, [solution, total]] of Object.entries(SOLUTIONS)) {
  test(`${language} challenge rejects the starter and accepts a solution`, async ({ page }) => {
    test.setTimeout(240000) // the C and C++ compiler is a 21 MB download
    await openLanguage(page, language, 'challenge')
    const runTests = page.getByRole('button', { name: /run tests/i })
    await expect(editor(page)).toBeVisible({ timeout: 20000 })
    await runTests.click()
    await expect(page.getByText(/\d \/ \d Tests Passed/)).toBeVisible({ timeout: 180000 })
    await expect(page.getByText(`${total} / ${total} Tests Passed`)).toHaveCount(0)
    await setCode(page, solution)
    await runTests.click()
    await expect(page.getByText(`${total} / ${total} Tests Passed`)).toBeVisible({ timeout: 60000 })
  })
}
