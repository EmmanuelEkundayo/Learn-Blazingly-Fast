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

const isText = (value) => typeof value === 'string' && value.trim() !== ''

/** What is wrong with a spot-the-bug exercise, or [] when the page can show and grade it. */
function spotTheBugProblems(exercise) {
  const { prompt, starter_code: starter, code, bug_line: bugLine, solution, explanation, options, correct_index: correct } = exercise
  const problems = []
  if (!isText(prompt)) problems.push('prompt')
  if (!isText(explanation)) problems.push('explanation')
  if (!isText(starter)) return [...problems, 'starter_code']
  // The page shows `code` in preference to `starter_code`, so the two must not disagree
  if (code !== undefined && code !== starter) problems.push('code')

  const lines = starter.split('\n')
  if (!Number.isInteger(bugLine) || !isText(lines[bugLine - 1])) problems.push('bug_line')
  else if (!isText(solution) || solution.includes('\n') || solution.trim() === lines[bugLine - 1].trim()) problems.push('solution')

  // Options are optional: with them the learner picks a diagnosis instead of clicking a line
  if (options !== undefined) {
    if (!Array.isArray(options) || options.length < 2 || !options.every(isText) || new Set(options).size !== options.length) problems.push('options')
    else if (!Number.isInteger(correct) || correct < 0 || correct >= options.length) problems.push('correct_index')
  }
  return problems
}

describe('spot-the-bug validation', () => {
  const valid = {
    prompt: 'Click the buggy line.',
    starter_code: 'def add(a, b):\n\n    return a - b',
    bug_line: 3,
    solution: '    return a + b',
    explanation: 'Adding needs a plus.',
  }

  it('accepts line mode and multiple-choice mode', () => {
    expect(spotTheBugProblems(valid)).toEqual([])
    expect(spotTheBugProblems({ ...valid, options: ['Wrong operator', 'Wrong name'], correct_index: 0 })).toEqual([])
  })

  it.each([
    ['a missing prompt', { prompt: '' }, 'prompt'],
    ['a missing explanation', { explanation: undefined }, 'explanation'],
    ['missing code', { starter_code: undefined }, 'starter_code'],
    ['code that differs from starter_code', { code: 'pass' }, 'code'],
    ['a missing bug line', { bug_line: undefined }, 'bug_line'],
    ['a bug line written as text', { bug_line: '3' }, 'bug_line'],
    ['a zero-based bug line', { bug_line: 0 }, 'bug_line'],
    ['a bug line past the end', { bug_line: 4 }, 'bug_line'],
    ['a blank bug line', { bug_line: 2 }, 'bug_line'],
    ['a missing solution', { solution: undefined }, 'solution'],
    ['a solution that changes nothing', { solution: 'return a - b' }, 'solution'],
    ['a single option', { options: ['Only one'], correct_index: 0 }, 'options'],
    ['an answer outside the options', { options: ['A', 'B'], correct_index: 2 }, 'correct_index'],
  ])('rejects %s', (_, change, field) => {
    expect(spotTheBugProblems({ ...valid, ...change })).toContain(field)
  })
})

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
    if (type === 'spot-the-bug') expect(spotTheBugProblems(c.exercise)).toEqual([])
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
