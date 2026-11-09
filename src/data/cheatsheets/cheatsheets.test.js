import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import cheatsheets from './index.js'

const read = file => fs.readFileSync(path.resolve(file), 'utf-8')

describe('cheat sheets', () => {
  it('have unique ids', () => {
    const ids = cheatsheets.map(s => s.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it.each(cheatsheets.map(s => [s.id, s]))('%s has the fields the pages render', (_, sheet) => {
    expect(sheet.title).toBeTruthy()
    expect(sheet.category).toBeTruthy()
    expect(sheet.description).toBeTruthy()
    expect(sheet.sections.length).toBeGreaterThan(0)
    for (const section of sheet.sections) {
      expect(section.title).toBeTruthy()
      expect(section.items.length).toBeGreaterThan(0)
      for (const item of section.items) {
        expect(item.label).toBeTruthy()
        expect(typeof item.code).toBe('string')
      }
    }
  })

  // Colors without an entry in a page's accent map silently fall back to blue
  it.each(['src/pages/CheatSheets.jsx', 'src/pages/CheatSheet.jsx'])('every color is styled in %s', file => {
    const source = read(file)
    for (const { id, color } of cheatsheets) {
      expect(source, `${id} uses "${color}"`).toMatch(new RegExp(`^\\s+${color}:\\s+\\{`, 'm'))
    }
  })

  it('are all listed in the sitemap', () => {
    const sitemap = read('public/sitemap.xml')
    for (const { id } of cheatsheets) {
      expect(sitemap).toContain(`/cheatsheets/${id}</loc>`)
    }
  })
})
