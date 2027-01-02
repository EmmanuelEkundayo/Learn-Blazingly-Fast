import { drawScene, getScene, sceneSize } from './index.js'

// Used by the content tests only.

const NUMBERS = ['x', 'y', 'w', 'h', 'r', 'op', 'sc', 'tx', 'ty', 'size']

/** What is wrong with a shape, or nothing. In JavaScript lessons "undefined" can be a real value: `known` holds their text. */
function fault(s, W, H, known) {
  if (NUMBERS.some((k) => s[k] !== undefined && !Number.isFinite(s[k]))) return 'bad number'
  if (s.d && /NaN|undefined/.test(s.d)) return 'bad path'
  if (s.k !== 'text') return null
  if (/NaN|\[object/.test(s.s) || (/undefined/.test(s.s) && !known.includes('undefined'))) return 'bad text'
  return s.x >= 0 && s.x <= W && s.y >= 0 && s.y <= H ? null : 'off the picture'
}

/** Everything wrong with a visualization's pictures, at every step, on wide and narrow screens. */
export function sceneFaults(visualization) {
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
  return faults
}

const overlap = (a, b) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 3 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 3

/** Labels of a `net` scene that cover a tile or each other, and arrows that run through a tile they don't belong to. */
export function netCollisions(visualization) {
  const scene = getScene(visualization), { nodes, steps } = scene.model, found = new Set()
  for (const narrow of [false, true]) {
    steps.forEach((step, i) => {
      const shapes = drawScene(scene, i, 1, { narrow }), report = (text) => found.add(`${narrow ? 'narrow' : 'wide'}, step ${i + 1}: ${text}`)
      const tiles = shapes.filter((s) => s.k === 'rect' && s.w === s.h && [34, 42].includes(s.w)).slice(-nodes.length)
      const chips = shapes.flatMap((s, k) => (s.k === 'rect' && s.h === 20 ? [{ ...s, text: shapes[k + 1].s }] : []))
      chips.forEach((c, k) => {
        tiles.forEach((t, n) => overlap(c, t) && report(`"${c.text}" covers ${nodes[n].label}`))
        chips.slice(k + 1).forEach((d) => overlap(c, d) && report(`"${c.text}" covers "${d.text}"`))
      })
      const at = tiles.map((t) => [t.x + t.w / 2, t.y + t.h / 2])
      for (const { a, b } of step.hops) {
        const [[x1, y1], [x2, y2]] = [at[a], at[b]], dx = x2 - x1, dy = y2 - y1
        at.forEach(([x, y], n) => {
          const u = ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy || 1)
          if (n !== a && n !== b && u > 0 && u < 1 && Math.hypot(x - x1 - u * dx, y - y1 - u * dy) < 24) report(`${nodes[a].label} → ${nodes[b].label} runs through ${nodes[n].label}`)
        })
      }
    })
  }
  return [...found]
}
