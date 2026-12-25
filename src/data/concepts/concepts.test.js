import { describe, it, expect } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { resolveViz } from '../../components/visualizations/registry.js'
import { hasFrames } from '../../utils/frames/index.js'
import { countBlanks, checkBlanks } from '../../utils/blanks.js'

const concepts = Object.values(import.meta.glob('./*.json', { eager: true, import: 'default' }))
const slugs = new Set(concepts.map((c) => c.slug))

const EXERCISES = ['fill-in-the-blank', 'spot-the-bug', 'complexity-quiz', 'order-the-steps', 'trace-the-output', 'multiple-choice']
const VISUALS = [
  'array-bars', 'array-pointers', 'graph-traversal', 'graph-canvas', 'matrix-grid', 'tree-canvas', 'loss-landscape',
  'cluster-plot', 'heatmap-grid', 'timeline-step', 'code-flow', 'decision-boundary', 'neural-net-diagram',
  'vector-space', 'architecture-diagram', 'state-diagram',
]
const PLACEHOLDER = /placeholder test|starter & diff|lorem ipsum|TODO:|Business logic focuses on core rules/i

/** Everything the visual shows from first to last step, as markup. */
const films = new Map()
const film = (concept) => {
  if (!films.has(concept)) {
    films.set(concept, [0, 0.25, 0.5, 0.75, 1].map((progress) =>
      renderToStaticMarkup(createElement(resolveViz(concept.visualization), { ...concept.visualization, progress }))))
  }
  return films.get(concept)
}

describe('every concept', () => {
  it('has a unique slug, id and title', () => {
    expect(slugs.size).toBe(concepts.length)
    expect(new Set(concepts.map((c) => c.id)).size).toBe(concepts.length)
    expect(new Set(concepts.map((c) => c.title.toLowerCase())).size).toBe(concepts.length)
  })

  it.each(concepts.map((c) => [c.slug, c]))('%s is complete and passable', (slug, c) => {
    expect(JSON.stringify(c)).not.toMatch(PLACEHOLDER)
    expect(c.card.intuition.length).toBeGreaterThan(40)
    expect(c.card.analogy.length).toBeGreaterThan(40)
    expect(c.related.filter((r) => r === slug || !slugs.has(r))).toEqual([])

    const { type, check, starter_code: starter, solution, answers, hints, test_code: test } = c.exercise
    expect(EXERCISES).toContain(type)
    expect(new Set(hints).size).toBeGreaterThanOrEqual(2) // written hints are the only help before the solution
    if (type !== 'fill-in-the-blank') return
    expect(countBlanks(starter)).toBeGreaterThan(0)

    if (check === 'blanks') {
      expect(answers).toHaveLength(countBlanks(starter))
      let i = 0
      const solved = starter.replace(/_{3,}/g, () => answers[i++][0])
      expect(checkBlanks(c.exercise, solved).passed).toBe(true)
      expect(checkBlanks(c.exercise, starter).passed).toBe(false)
    } else {
      expect(solution.trim()).not.toBe('')
      expect(test).toMatch(/assert|raise/)
      expect(test).toMatch(/print\(['"]PASS['"]\)/)
    }
  })

  it.each(concepts.map((c) => [c.slug, c]))('%s has a working visual', (_, c) => {
    const { type, config } = c.visualization
    expect(VISUALS).toContain(type)
    if (config.frames) expect(hasFrames(config)).toBe(true)
    const shots = film(c)
    // In JavaScript lessons "undefined" can be a real value on the picture
    const broken = JSON.stringify(config).includes('undefined') ? /NaN|\[object/ : /NaN|>undefined<|"undefined"|\[object/
    shots.forEach((html) => expect(html).not.toMatch(broken))
    expect(new Set(shots).size).toBeGreaterThan(1)
  })

  it('has a visual of its own, not one shared with another concept', () => {
    const seen = new Map()
    for (const c of concepts) {
      const key = film(c).join('\n')
      seen.set(key, [...(seen.get(key) ?? []), c.slug])
    }
    expect([...seen.values()].filter((g) => g.length > 1)).toEqual([])
  })
})
