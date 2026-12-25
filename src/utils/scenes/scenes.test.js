import { describe, expect, it } from 'vitest'
import concepts from '../../data/concepts/index.js'
import { drawScene, getScene, hasScene, sceneAt, sceneSize } from './index.js'

const all = concepts.map((c) => [c.slug, c.visualization])
const NUMBERS = ['x', 'y', 'w', 'h', 'r', 'op', 'sc', 'tx', 'ty', 'size']

/** What is wrong with a shape, or nothing. In JavaScript lessons "undefined" can be a real value: `known` holds their text. */
function fault(s, W, H, known) {
  if (NUMBERS.some((k) => s[k] !== undefined && !Number.isFinite(s[k]))) return 'bad number'
  if (s.d && /NaN|undefined/.test(s.d)) return 'bad path'
  if (s.k !== 'text') return null
  if (/NaN|\[object/.test(s.s) || (/undefined/.test(s.s) && !known.includes('undefined'))) return 'bad text'
  return s.x >= 0 && s.x <= W && s.y >= 0 && s.y <= H ? null : 'off the picture'
}

describe('scenes', () => {
  it.each(all)('%s draws every step, on wide and narrow screens', (_, visualization) => {
    const scene = getScene(visualization), known = JSON.stringify(visualization)
    const faults = scene.steps.flatMap((s, i) => (s.note ? [] : [`step ${i + 1} explains nothing`]))
    for (const narrow of [false, true]) {
      const { W, H } = sceneSize(scene, narrow)
      const pictures = new Set()
      scene.steps.forEach((_step, i) => {
        for (const t of [0, 0.5, 1]) {
          const shapes = drawScene(scene, i, t, { narrow })
          if (!shapes.length) faults.push(`step ${i + 1} is empty`)
          for (const s of shapes) {
            const why = fault(s, W, H, known)
            if (why) faults.push(`step ${i + 1}, ${why}: ${JSON.stringify(s)}`)
          }
          if (t === 1) pictures.add(JSON.stringify(shapes))
        }
      })
      if (pictures.size < Math.min(3, scene.steps.length)) faults.push('nothing moves')
    }
    expect(faults).toEqual([])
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
