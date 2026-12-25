import { describe, it, expect } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import FrameViz from '../../components/visualizations/FrameViz.jsx'
import { drawCanvasVizFrame } from '../visualizerPlayback.js'
import { FRAMES, getFrames, hasFrames, frameIndex } from './index.js'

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
      expect(f.rows || f.table || f.bars || f.graph).toBeTruthy()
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

  it.each(keys)('%s renders on the page and in video export', (key) => {
    const config = { frames: key }
    const frames = getFrames(config)
    frames.forEach((_, i) => {
      const progress = (i + 0.5) / frames.length
      const html = renderToStaticMarkup(createElement(FrameViz, { config, progress }))
      expect(html).not.toMatch(/NaN|undefined|\[object/)
      const ctx = fakeCtx()
      drawCanvasVizFrame(ctx, { title: key, visualization: { type: 'matrix-grid', config } }, { x: 0, y: 0, width: 520, height: 325 }, progress)
      expect(ctx.text.join(' ')).not.toMatch(/NaN|undefined|\[object/)
    })
  })

  it('ignores unknown keys and clamps progress', () => {
    expect(hasFrames({ frames: 'nope' })).toBe(false)
    expect(hasFrames({ frames: 'toString' })).toBe(false)
    expect(hasFrames({ mode: 'coin-change' })).toBe(false)
    expect(frameIndex([1, 2, 3], 1)).toBe(2)
    expect(frameIndex([1, 2, 3], -1)).toBe(0)
  })
})
