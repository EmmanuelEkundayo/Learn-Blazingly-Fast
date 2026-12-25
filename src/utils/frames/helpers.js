/**
 * A "frame" is one step of a concept visualization, rendered by FrameViz:
 *   { note, vars?, rows?, table?, bars?, graph? }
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
