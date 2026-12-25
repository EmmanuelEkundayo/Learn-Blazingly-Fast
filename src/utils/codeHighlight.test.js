import { describe, expect, it } from 'vitest'
import { highlight } from './codeHighlight'
import cheatsheets from '../data/cheatsheets'

const textOf = (html) => html
  .replace(/<\/?span[^>]*>/g, '')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')

describe('highlight', () => {
  it('never changes the code of any cheat sheet, only its colours', () => {
    for (const sheet of cheatsheets) {
      for (const section of sheet.sections) {
        for (const item of section.items) {
          expect(textOf(highlight(item.code, item.language)), `${sheet.id}: ${item.label}`).toBe(item.code)
        }
      }
    }
  })

  it('colours every language the cheat sheets use', () => {
    const plain = new Set(['text', 'plain', 'regex'])
    const used = new Set(cheatsheets.flatMap(s => s.sections.flatMap(x => x.items.map(i => i.language))))
    for (const language of used) {
      if (plain.has(language)) continue
      const codes = cheatsheets.flatMap(s => s.sections.flatMap(x => x.items)).filter(i => i.language === language)
      expect(codes.some(i => highlight(i.code, language).includes('<span')), language).toBe(true)
    }
  })

  it('escapes HTML', () => {
    expect(highlight('<img src=x onerror=alert(1)>', 'text')).not.toContain('<img')
    expect(highlight('<img src=x onerror=alert(1)>', 'jsx')).not.toContain('<img')
  })

  it('colours a function call after a number correctly', () => {
    expect(highlight('run(1)', 'javascript')).toMatch(/#60a5fa[^>]*>run</)
  })
})
