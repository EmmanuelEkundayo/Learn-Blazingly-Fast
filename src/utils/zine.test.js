import { describe, expect, it } from 'vitest'
import concepts from '../data/concepts/index.js'
import { resolveViz } from '../components/visualizations/registry.js'
import { lightenPixels } from './lightInk.js'
import { buildZine, excerptCode, FOLD_LAYOUT, seededRandom } from './zine.js'

describe('zines', () => {
  it.each(concepts.map(c => [c.slug, c]))('%s has something on every page', (_, concept) => {
    const zine = buildZine(concept, slug => slug)
    for (const key of ['title', 'intuition', 'analogy', 'time', 'space', 'prompt']) expect(zine[key], key).toBeTruthy()
    expect(zine.whenToUse.length).toBeGreaterThan(0)
    expect(zine.gotchas.length).toBeGreaterThan(0)
    const { type, starter_code: starter, bug_line: bugLine } = concept.exercise
    if (type === 'spot-the-bug') expect(zine.code.split('\n')).toContain(starter.split('\n')[bugLine - 1])
    else expect(zine.code).toMatch(/_{3,}/)
    expect(zine.answers.length).toBeGreaterThan(0)
    if (zine.panels) for (const half of zine.panels) expect(half.length).toBeGreaterThan(0)
    else expect(resolveViz(concept.visualization)).toBeTruthy()
  })

  it('folds: neighbouring pages touch on the printed sheet', () => {
    const { top, bottom } = FOLD_LAYOUT
    const around = [...bottom, ...[...top].reverse()]
    around.forEach((n, i) => expect(around[(i + 1) % 8]).toBe((n % 8) + 1))
  })

  it('shortens long code around the first blank', () => {
    const code = [...Array.from({ length: 30 }, (_, i) => `line ${i}`), 'x = ____', 'end'].join('\n')
    const out = excerptCode(code, 10).split('\n')
    expect(out).toHaveLength(11)
    expect(out[0]).toBe('…')
    expect(out).toContain('x = ____')
  })

  it('draws the same cover every time', () => {
    const [a, b] = [seededRandom('dijkstra'), seededRandom('dijkstra')]
    const values = Array.from({ length: 5 }, a)
    expect(values).toEqual(Array.from({ length: 5 }, b))
    expect(new Set(values).size).toBe(5)
  })

  it('turns dark panels light and keeps blue blue', () => {
    const [bg, , , , r, g, b] = lightenPixels(new Uint8ClampedArray([20, 20, 24, 255, 30, 58, 138, 255]))
    expect(bg).toBeGreaterThan(220)
    expect(b).toBeGreaterThan(r)
    expect(b).toBeGreaterThan(g)
  })
})
