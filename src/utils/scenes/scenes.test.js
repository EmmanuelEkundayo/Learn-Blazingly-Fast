import { describe, expect, it } from 'vitest'
import concepts from '../../data/concepts/index.js'
import { getScene, hasScene, sceneAt } from './index.js'
import { sceneFaults } from './sceneFaults.js'

const all = concepts.map((c) => [c.slug, c.visualization])
describe('scenes', () => {
  it.each(all)('%s draws every step, on wide and narrow screens', (_, visualization) => {
    expect(sceneFaults(visualization)).toEqual([])
  })

  it('has nothing to draw for an unknown concept', () => {
    expect(hasScene(undefined)).toBe(false)
    expect(getScene({ type: 'nope', config: {} })).toBe(null)
  })

  it('plays every short run and skips through long ones, first and last step included', () => {
    const steps = (n) => ({ steps: Array.from({ length: n }) })
    const seen = (n) => [...new Set(Array.from({ length: 200 }, (_, k) => sceneAt(steps(n), k / 199).i))]
    expect(seen(5)).toEqual([0, 1, 2, 3, 4])
    expect(seen(40)).toHaveLength(8)
    expect(seen(40)[0]).toBe(0)
    expect(seen(40).at(-1)).toBe(39)
    expect(sceneAt(steps(5), 7).i).toBe(4)
    expect(sceneAt(steps(5), -1)).toMatchObject({ i: 0, t: 0 })
  })
})
