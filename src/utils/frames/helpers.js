/**
 * A "frame" is one step of a concept visualization, drawn by utils/scenes/frames.js:
 *   { note, vars?, rows?, table?, bars?, graph?, plot? }
 * Highlight classes: a = active, s = source/compared, d = done/accepted, x = rejected, m = muted
 */
export const f = (note, parts = {}) => ({ note, ...parts })
export const row = (label, cells, hl = {}, ptr = {}) => ({ label, cells: [...cells], hl, ptr })

/** Highlight map for a list or inclusive range of indices. */
export const mark = (idx, cls) => Object.fromEntries(idx.map((i) => [i, cls]))
export const span = (lo, hi) => Array.from({ length: Math.max(0, hi - lo + 1) }, (_, i) => lo + i)

/** hl keys are "row,col". */
export const table = (cols, rows, data, hl = {}, corner = '') =>
  ({ cols: [...cols], rows: [...rows], data: data.map((r) => [...r]), hl, corner })

/**
 * Graph builder. pos: { id: [x, y] } on a 100 x 60 canvas; edges: [[u, v, weight?]].
 * g({ nodeId: cls }, { 'u-v': cls }, { nodeId: caption }, { 'u-v': label })
 */
export const graph = (pos, edges, directed = false) => (nodes = {}, active = {}, caps = {}, labels = {}) => ({
  directed,
  nodes: Object.entries(pos).map(([id, [x, y, label]]) => ({ id, x, y, label: label ?? id, cls: nodes[id], cap: caps[id] })),
  edges: edges.map(([u, v, w]) => ({ u: String(u), v: String(v), w: labels[`${u}-${v}`] ?? w, cls: active[`${u}-${v}`] ?? (directed ? undefined : active[`${v}-${u}`]) })),
})

export const inf = (x) => (x === Infinity ? '∞' : x)

/** Rounded for display, without trailing zeros. */
export const fmt = (x, digits = 2) => +x.toFixed(digits) || 0

/** Seeded random numbers in 0..1, so a "random" run is the same on the page, in a zine and in a video. */
export function rng(seed) {
  let s = seed
  return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}
/** Bell-curve random numbers from an rng. */
export const normal = (rand) => Math.sqrt(-2 * Math.log(rand() || 1e-9)) * Math.cos(2 * Math.PI * rand())

export const sum = (v) => v.reduce((a, b) => a + b, 0)
export const mean = (v) => sum(v) / v.length
export const std = (v) => Math.sqrt(mean(v.map((x) => (x - mean(v)) ** 2)))
export const sigmoid = (x) => 1 / (1 + Math.exp(-x))
export const dist = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]))
export const dot = (a, b) => sum(a.map((x, i) => x * b[i]))
/** Turns scores into shares that add up to 1. */
export function softmax(v, heat = 1) {
  const top = Math.max(...v), e = v.map((x) => Math.exp((x - top) / heat)), all = sum(e)
  return e.map((x) => x / all)
}

// ─── Geometry for the `plot` part ──────────────────────────────────────────
/** Points of y = fn(x). */
export const curveOf = (fn, lo, hi, n = 60) => Array.from({ length: n + 1 }, (_, i) => { const x = lo + ((hi - lo) * i) / n; return [x, fn(x)] })
/** The contour line fn(x, y) = level, as short segments (marching squares). */
export function contour(fn, [x0, x1], [y0, y1], level, n = 40) {
  const X = (i) => x0 + ((x1 - x0) * i) / n, Y = (j) => y0 + ((y1 - y0) * j) / n, V = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => fn(X(i), Y(j)) - level)), segs = []
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], hit = []
    c.forEach(([a, b], k) => { const [d, e] = c[(k + 1) % 4], p = V[a][b], q = V[d][e]; if (p < 0 !== q < 0) { const t = p / (p - q); hit.push([X(a) + (X(d) - X(a)) * t, Y(b) + (Y(e) - Y(b)) * t]) } })
    for (let k = 0; k + 1 < hit.length; k += 2) segs.push([...hit[k], ...hit[k + 1]])
  }
  return segs
}
/** The part of the plot where a*x + b*y + c > 0, as a polygon. */
export function half([a, b, c], [x0, x1], [y0, y1]) {
  const box = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], v = ([x, y]) => a * x + b * y + c
  return box.flatMap((p, i) => { const q = box[(i + 1) % 4], vp = v(p), vq = v(q), t = vp / (vp - vq); return [...(vp > 0 ? [p] : []), ...(vp > 0 !== vq > 0 ? [[p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]] : [])] })
}
/** The line a*x + b*y + c = 0 inside the plot, as a `segs` entry; undefined when it misses the plot. */
export function lineIn(abc, xr, yr, style) {
  const on = half(abc, xr, yr).filter(([x, y]) => Math.abs(abc[0] * x + abc[1] * y + abc[2]) < 1e-9).sort((p, q) => p[0] - q[0] || p[1] - q[1])
  return on.length < 2 ? undefined : { x1: on[0][0], y1: on[0][1], x2: on.at(-1)[0], y2: on.at(-1)[1], ...style }
}
