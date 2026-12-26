import { describe, expect, it } from 'vitest'
import { buildNotesMarkdown } from './notesMarkdown'

describe('buildNotesMarkdown', () => {
  it('returns an empty string when there are no notes', () => {
    expect(buildNotesMarkdown([])).toBe('')
  })

  it('includes every note with its title and link', () => {
    const markdown = buildNotesMarkdown([
      { slug: 'arrays', title: 'Arrays', text: 'Fast index access' },
      { slug: 'stacks', title: 'Stacks', text: 'Last in, first out' },
    ])
    expect(markdown).toContain('## [Arrays](https://learnblazinglyfast.tech/concept/arrays)\n\nFast index access')
    expect(markdown).toContain('## [Stacks](https://learnblazinglyfast.tech/concept/stacks)\n\nLast in, first out')
  })
})