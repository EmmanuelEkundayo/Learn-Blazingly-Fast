import { describe, it, expect } from 'vitest'
import { drawCanvasVizFrame } from '../visualizerPlayback.js'
import { FRAMES, getFrames, hasFrames } from './index.js'
import { dist } from './helpers.js'
import { knnData } from './points.js'

const keys = Object.keys(FRAMES)

/** Canvas stand-in: any method call is accepted, text is measured at 6px a character. */
const fakeCtx = () => {
  const text = []
  return new Proxy({ text }, {
    get: (t, k) =>
      k in t ? t[k]
        : k === 'measureText' ? (s) => ({ width: String(s).length * 6 })
          : k === 'fillText' ? (s) => text.push(String(s))
            : () => {},
    set: (t, k, v) => { t[k] = v; return true },
  })
}

describe('concept frames', () => {
  it.each(keys)('%s has well-formed frames', (key) => {
    const frames = getFrames({ frames: key })
    expect(frames.length).toBeGreaterThanOrEqual(3)
    for (const f of frames) {
      expect(f.note?.length).toBeGreaterThan(0)
      expect(f.rows || f.table || f.bars || f.graph || f.plot).toBeTruthy()
      if (f.table) {
        expect(f.table.data).toHaveLength(f.table.rows.length)
        f.table.data.forEach((r) => expect(r).toHaveLength(f.table.cols.length))
      }
      if (f.graph) {
        const ids = new Set(f.graph.nodes.map((n) => n.id))
        expect(ids.size).toBe(f.graph.nodes.length)
        f.graph.edges.forEach((e) => expect(ids.has(e.u) && ids.has(e.v)).toBe(true))
      }
    }
    expect(new Set(frames.map((f) => JSON.stringify(f))).size).toBeGreaterThan(2)
  })

  it.each(keys)('%s plays in the video export', (key) => {
    const config = { frames: key }
    ;[0, 0.3, 0.6, 1].forEach((progress) => {
      const ctx = fakeCtx()
      drawCanvasVizFrame(ctx, { title: key, visualization: { type: 'matrix-grid', config } }, { x: 0, y: 0, width: 520, height: 325 }, progress)
      expect(ctx.text.join(' ')).not.toMatch(/NaN|undefined|\[object/)
    })
  })

  it('ignores unknown keys', () => {
    expect(hasFrames({ frames: 'nope' })).toBe(false)
    expect(hasFrames({ frames: 'toString' })).toBe(false)
    expect(hasFrames({ mode: 'coin-change' })).toBe(false)
  })

  it('k-nearest neighbours links the points that are really nearest and follows their vote', () => {
    const { q, points } = knnData()
    const nearest = points.map((p, id) => ({ id, d: dist(p.slice(0, 2), q), pink: p[2] })).sort((a, b) => a.d - b.d).slice(0, 5)
    const frame = getFrames({ frames: 'knn' }).find((f) => f.vars?.some(([k, v]) => k === 'k' && v === 5))
    expect(points).toHaveLength(36)
    expect(frame.plot.segs.map((s) => s.id).sort()).toEqual(nearest.map((p) => p.id).sort())
    expect(nearest.filter((p) => p.pink)).toHaveLength(3)
    expect(frame.vars).toContainEqual(['answer', 'pink'])
  })
})
