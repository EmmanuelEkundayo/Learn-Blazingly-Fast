import { execFileSync } from 'node:child_process'
import { describe, expect, it } from 'vitest'
import concepts from '../concepts/index.js'
import catalog, { loadProblem } from './index.js'
import { LEVELS, TRACKS } from './groups.js'
import { LISTS } from './lists.js'
import { resolveViz } from '../../components/visualizations/registry.js'
import { countBlanks } from '../../utils/blanks.js'
import { netCollisions, sceneFaults } from '../../utils/scenes/sceneFaults.js'
import { buildZine } from '../../utils/zine.js'

const problems = await Promise.all(catalog.map(loadProblem))
const named = (list) => list.map((p) => [p.slug, p])
const lessons = new Set(concepts.map((c) => c.slug))
const slugs = { leetcode: new Set(), 'system-design': new Set() }
problems.forEach((p) => slugs[p.track].add(p.slug))

describe('problems', () => {
  it.each(named(problems))('%s draws every step, on wide and narrow screens', (_, { visualization }) => {
    expect(sceneFaults(visualization)).toEqual([])
  })

  it.each(named(problems.filter((p) => p.track === 'system-design')))('%s has a diagram without collisions', (_, { visualization }) => {
    expect(netCollisions(visualization)).toEqual([])
  })

  it.each(named(problems))('%s has an exercise and a zine', (_, problem) => {
    const { starter_code, solution, hints, test_code } = problem.exercise
    expect(countBlanks(starter_code)).toBe(solution.split('\n').length)
    expect(hints.length).toBeGreaterThanOrEqual(2)
    expect(test_code).toMatch(/assert [\s\S]*print\("PASS"\)/)
    const zine = buildZine(problem, (slug) => slug)
    for (const key of ['title', 'intuition', 'analogy', 'time', 'space', 'prompt']) expect(zine[key], key).toBeTruthy()
    for (const key of ['whenToUse', 'gotchas', 'answers', 'related']) expect(zine[key].length, key).toBeGreaterThan(0)
    // Pages 4 and 5: pictures of the run, or the steps in words
    if (problem.visualization.config.frames) expect(resolveViz(problem.visualization)).toBeTruthy()
    else expect(zine.panels.flat().length).toBeGreaterThanOrEqual(4)
  })

  it('belongs to a group and links only to things that exist', () => {
    const wrong = problems.flatMap((p) => [
      ...(TRACKS[p.track].groups.some((g) => g.name === p.category) ? [] : [`${p.slug}: no group ${p.category}`]),
      ...(LEVELS[p.difficulty] ? [] : [`${p.slug}: no level ${p.difficulty}`]),
      ...p.lessons.filter((s) => !lessons.has(s)).map((s) => `${p.slug}: no lesson ${s}`),
      ...p.related.filter((s) => s === p.slug || !slugs[p.track].has(s)).map((s) => `${p.slug}: cannot relate to ${s}`),
    ])
    const groups = Object.values(TRACKS).flatMap((t) => t.groups)
    expect(wrong).toEqual([])
    expect(groups.filter((g) => g.lesson && !lessons.has(g.lesson))).toEqual([])
    expect(groups.filter((g) => !problems.some((p) => p.category === g.name))).toEqual([])
    expect(new Set(problems.map((p) => p.slug)).size).toBe(problems.length)
  })

  it.each(Object.values(LISTS).map((l) => [l.label, l]))('%s is complete', (label, { numbers }) => {
    const known = new Set(problems.map((p) => p.number))
    expect(numbers.filter((n) => !known.has(n))).toEqual([])
    expect(numbers.length).toBe(Number(label.match(/\d+$/)[0]))
    expect(new Set(numbers).size).toBe(numbers.length)
  })

  it('is what `npm run problems` makes of content/', () => {
    let version
    try { version = execFileSync('python3', ['-c', 'import sys; print(sys.version_info >= (3, 12))']).toString().trim() } catch { version = 'False' }
    if (version !== 'True') return // the build needs Python 3.12
    expect(execFileSync('python3', ['scripts/build_problems.py', '--check']).toString()).toMatch(/ 0 files stale\.\s*$/)
  }, 30000)
})
