import { expect, it } from 'vitest'
import cheatsheets from '../data/cheatsheets/index.js'
import { cheatsheetToMarkdown } from './cheatsheetMarkdown.js'

it('includes notes and fences code that itself contains fences', () => {
  const md = cheatsheetToMarkdown({ id: 'x', title: 'X', description: 'd', sections: [{ title: 'S', items: [{ label: 'L', language: 'text', code: '```js\n1\n```', note: 'careful' }] }] })
  expect(md).toContain('## S\n\n### L\n\n````\n```js\n1\n```\n````\n\n> careful')
})

it.each(cheatsheets.map(s => [s.id, s]))('%s exports every item', (_, sheet) => {
  const md = cheatsheetToMarkdown(sheet)
  for (const item of sheet.sections.flatMap(s => s.items)) expect(md).toContain(item.code)
})
