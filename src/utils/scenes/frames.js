/**
 * Draws frames (utils/frames): a real run of an algorithm, one picture per step. Every step eases out of the one
 * before it: things that moved slide, values that changed flip over, and dots run along the link in use.
 */
import { getFrames } from '../frames/index.js'
import { HUES, INK, alpha, boxEdge, clamp, curve, ease, lerp, textWidth } from './kit.js'

// Fill, border and text for a = active, s = source/compared, d = done, x = rejected, m = muted; a number is a category
const CLS = {
  a: ['#43290a', '#f59e0b', '#fde68a'], s: ['#172554', '#3b82f6', '#bfdbfe'], d: ['#123524', '#22c55e', '#bbf7d0'],
  x: ['#450a0a', '#ef4444', '#fecaca'], m: ['#101116', '#23252e', '#5d6574'],
}
const BASE = ['#1b1d25', '#3b404d', '#d5dae3']
const MEANS = { a: 'amber is happening now', s: 'blue is being looked at', d: 'green is settled', x: 'red is rejected' }
const PAD = 12

function mix(from, to, t) {
  if (from === to || t >= 1) return to
  const a = parseInt(from.slice(1), 16), b = parseInt(to.slice(1), 16)
  return '#' + [16, 8, 0].map((s) => Math.round(lerp((a >> s) & 255, (b >> s) & 255, t)).toString(16).padStart(2, '0')).join('')
}
const look = (cls) => (typeof cls === 'number' ? [mix(INK.bg, HUES[cls % HUES.length], 0.28), HUES[cls % HUES.length], INK.white] : CLS[cls] ?? BASE)
const tint = (was, now, u) => { const a = look(was), b = look(now); return b.map((c, i) => mix(a[i], c, u)) }
const ink = (c) => (typeof c === 'string' && c[0] === '#' ? c : c === 'm' ? '#565d6b' : look(c)[1])
const len = (v) => String(v ?? '').length

/** Text that turns over when its value changes. */
function flip(p, was, now, x, y, u, style) {
  if (was === undefined || was === null || String(was) === String(now) || u >= 1) return p.text(now, x, y, style)
  p.text(was, x, y - 9 * u, { ...style, op: 1 - u })
  p.text(now, x, y + 9 * (1 - u), { ...style, op: u })
}

/** When a list is only reordered: the old index of every item. Otherwise null. */
function origins(prev, cur) {
  if (!prev || prev.length !== cur.length) return null
  const same = cur.map((v, i) => String(prev[i]) === String(v))
  if (same.every(Boolean)) return null
  const pool = prev.map((v, i) => (same[i] ? null : String(v)))
  const from = cur.map((v, i) => {
    if (same[i]) return i
    const k = pool.indexOf(String(v))
    if (k >= 0) pool[k] = null
    return k
  })
  return from.includes(-1) ? null : from
}

/** Pointer names below a list; one that was already there slides to its new place. */
function pointers(p, ptr = {}, was = {}, at, u) {
  for (const [j, name] of Object.entries(ptr)) {
    if (name === '' || name === undefined) continue
    const old = Object.keys(was).find((k) => was[k] === name)
    const [x, y] = at(+j), [ox, oy] = old === undefined ? [x, y] : at(+old)
    const px = lerp(ox, x, u), py = lerp(oy, y, u), op = old === undefined ? u : 1
    p.path(`M${px - 4},${py + 5}L${px + 4},${py + 5}L${px},${py - 1}Z`, { fill: INK.warn, op })
    p.text(name, px, py + 15, { size: 10, mono: true, weight: 700, fill: INK.warn, op })
  }
}

// ─── vars: named values above the picture ───────────────────────────────────────────────────────────
const varText = ([k, v]) => `${k} ${v}`
const varWidth = (v) => textWidth(varText(v), 11.5, true) + 20
const vars = {
  plan(frames, { W }) {
    const lines = frames.map((f) => {
      let x = 0, n = f.vars?.length ? 1 : 0
      for (const v of f.vars ?? []) { const w = varWidth(v); if (x && x + w > W - PAD * 2) { n++; x = 0 } x += w + 8 }
      return n
    })
    return { h: Math.max(...lines) * 30 }
  },
  draw(p, cur, old, { W, y, u }) {
    let x = PAD, row = 0
    for (const v of cur) {
      const w = Math.min(varWidth(v), W - PAD * 2), was = old?.find((o) => o[0] === v[0])?.[1], fresh = was !== undefined && String(was) !== String(v[1])
      if (x > PAD && x + w > W - PAD) { x = PAD; row++ }
      const top = y + row * 30
      p.rect(x, top, w, 24, { r: 7, fill: fresh ? mix('#43290a', INK.panel, u) : INK.panel, stroke: fresh ? mix(INK.warn, INK.wire, u * 0.6) : INK.line })
      p.text(v[0], x + 10, top + 16, { size: 11.5, mono: true, anchor: 'start', fill: INK.sub })
      flip(p, was, v[1], x + 10 + (len(v[0]) + 1) * 6.9, top + 16, u, { size: 11.5, mono: true, weight: 700, anchor: 'start', fill: INK.warn, max: w - 18 - (len(v[0]) + 1) * 6.9 })
      x += w + 8
    }
  },
}

// ─── graph: nodes on a 100 x 60 sheet ───────────────────────────────────────────────────────────────
const graph = {
  plan: (frames, { narrow, alone }) => ({ h: Math.max(alone ? (narrow ? 260 : 310) : narrow ? 215 : 240, ...frames.map((f) => f.graph?.h ?? 0)) }),
  draw(p, cur, old, { W, y, h, u, t, narrow, alone }) {
    const size = narrow ? 10.5 : alone ? 14 : 12.5, round = cur.round
    const place = (n) => [lerp(narrow ? 4 : 10, W - (narrow ? 4 : 10), n.x / 100), y + (n.y / 60) * h]
    const before = Object.fromEntries((old?.nodes ?? []).map((n) => [n.id, n]))
    const box = (n) => (round ? [narrow ? 26 : 34, narrow ? 26 : 34] : [Math.max(narrow ? 24 : 30, textWidth(n.label, size, true) + (narrow ? 10 : 18)), narrow ? 23 : alone ? 32 : 28])
    const at = {}
    for (const n of cur.nodes) {
      const to = place(n), from = before[n.id] ? place(before[n.id]) : to
      at[n.id] = [lerp(from[0], to[0], u), lerp(from[1], to[1], u), ...box(n)]
    }
    const pairs = new Set(cur.edges.map((e) => `${e.u}-${e.v}`))
    const wire = (e, spots) => {
      const [ax, ay, aw, ah] = spots[e.u], [bx, by, bw, bh] = spots[e.v]
      const bend = e.bend ?? (cur.directed && pairs.has(`${e.v}-${e.u}`) ? 9 : 0)
      const mid = curve(ax, ay, bx, by, bend).at(0.5)
      return curve(...boxEdge(ax, ay, aw, ah, ...mid), ...boxEdge(bx, by, bw, bh, ...mid, cur.directed ? 3 : 0), bend)
    }
    // Links and nodes that are gone fade out where they stood
    if (old && u < 1) {
      const now = new Set(cur.nodes.map((n) => n.id)), spots = Object.fromEntries(old.nodes.map((n) => [n.id, [...place(n), ...box(n)]]))
      p.fade(1 - u, () => {
        old.edges.filter((e) => spots[e.u] && spots[e.v] && !cur.edges.some((c) => c.u === e.u && c.v === e.v)).forEach((e) => p.path(`M${spots[e.u][0]},${spots[e.u][1]}L${spots[e.v][0]},${spots[e.v][1]}`, { stroke: ink(e.cls), sw: 1.5 }))
        old.nodes.filter((n) => !now.has(n.id)).forEach((n) => { const [x, ny, w, bh] = spots[n.id]; p.rect(x - w / 2, ny - bh / 2, w, bh, { r: round ? w / 2 : 8, fill: look(n.cls)[0], stroke: look(n.cls)[1] }) })
      })
    }
    // A caption goes below its node, unless a link or another node is in the way there
    const home = Object.fromEntries(cur.nodes.map((n) => [n.id, [...place(n), ...box(n)]])), capSize = narrow ? 9.5 : 10.5
    const taken = cur.nodes.some((n) => n.cap !== undefined && n.cap !== '') ? cur.edges.filter((e) => home[e.u] && home[e.v]).flatMap((e) => { const c = wire(e, home); return [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1].map(c.at) }) : []
    const capAt = (n) => {
      const [x, ny, w, bh] = home[n.id], cw = textWidth(n.cap, capSize, true)
      const spots = [[0, bh / 2 + 13, 'middle'], [w / 2 + 5, 4, 'start'], [-w / 2 - 5, 4, 'end'], [0, -bh / 2 - 6, 'middle']]
      const free = ([dx, dy, anchor]) => {
        const l = x + dx - (anchor === 'middle' ? cw / 2 : anchor === 'end' ? cw : 0) - 2, r = l + cw + 4, top = ny + dy - 10, foot = top + 13
        return l > 0 && r < W && !taken.some(([px, py]) => px > l && px < r && py > top && py < foot) && !Object.entries(home).some(([id, [ox, oy, ow, oh]]) => id !== String(n.id) && ox + ow / 2 > l && ox - ow / 2 < r && oy + oh / 2 > top && oy - oh / 2 < foot)
      }
      return spots.find(free) ?? spots[0]
    }
    const labels = []
    cur.edges.forEach((e) => {
      if (!at[e.u] || !at[e.v]) return
      const was = old?.edges.find((o) => o.u === e.u && o.v === e.v), c = wire(e, at)
      const strong = e.cls && e.cls !== 'm', color = strong ? ink(e.cls) : e.cls === 'm' ? INK.line : INK.wire
      const grown = was || !old ? 1 : u, sw = e.size ?? (strong ? 3 : 1.6)
      if (strong && was?.cls !== e.cls && old) p.path(c.d, { stroke: INK.wire, sw: Math.min(sw, 1.6) })
      p.path(strong && was?.cls !== e.cls && old ? c.upTo(u) : c.upTo(grown), { stroke: color, sw, dash: e.cls === 'x' ? '5 4' : undefined, op: e.op ?? 1 })
      if (cur.directed) p.arrowHead(...c.at(1), c.angle, strong ? 9 : 7, color)
      if (e.cls === 'a') p.flow(c, { fill: INK.white, r: 2.6, n: 2, dur: 1.3 })
      if (e.w !== undefined && e.w !== '') labels.push([e, was, c.at(0.5), strong])
    })
    labels.forEach(([e, was, [x, ly], strong]) => {
      const w = textWidth(e.w, 11, true) + 8
      p.rect(x - w / 2, ly - 8, w, 16, { r: 5, fill: INK.bg, op: 0.9 })
      flip(p, was?.w, e.w, x, ly + 4, u, { size: 11, mono: true, weight: 700, fill: strong ? look(e.cls)[2] : INK.sub })
    })
    cur.nodes.forEach((n) => {
      const was = before[n.id], [x, ny, w, bh] = at[n.id], [bg, border, text] = tint(was ? was.cls : n.cls, n.cls, u)
      p.fade(was || !old ? 1 : u, () => {
        const r = round ? w / 2 : 9
        if (n.cls === 'a') {
          p.glow(x - w / 2, ny - bh / 2, w, bh, border, r)
          if (was?.cls !== 'a' && t < 1) p.rect(x - w / 2 - 16 * t, ny - bh / 2 - 16 * t, w + 32 * t, bh + 32 * t, { r: r + 16 * t, stroke: border, sw: 2, op: 1 - t })
        }
        p.rect(x - w / 2, ny - bh / 2, w, bh, { r, fill: bg, stroke: border, sw: n.cls && n.cls !== 'm' ? 2 : 1.4 })
        flip(p, was?.label, n.label, x, ny + size * 0.35, u, { size: round ? Math.min(size, (w - 6) / (Math.max(1, len(n.label)) * 0.6)) : size, mono: true, weight: 700, fill: text })
        if (n.cap === undefined || n.cap === '') return
        const fresh = was && String(was.cap) !== String(n.cap)
        const [dx, dy, anchor] = capAt(n)
        p.text(n.cap, x + dx, ny + dy, { size: capSize + (fresh ? 4 * (1 - u) : 0), anchor, mono: true, weight: 600, fill: fresh ? mix(INK.white, INK.warn, u) : INK.warn, halo: INK.bg })
      })
    })
  },
}

// ─── bars ───────────────────────────────────────────────────────────────────────────────────────────
const bars = {
  plan: (frames, { alone, narrow }) => {
    const all = frames.flatMap((f) => f.bars?.vals ?? []), tags = frames.some((f) => f.bars?.ptr)
    return { h: (alone ? (narrow ? 230 : 240) : 150) + (tags ? 18 : 0), tags, hi: Math.max(0, ...all, ...frames.map((f) => f.bars?.goal?.v ?? 0)), lo: Math.min(0, ...all) }
  },
  draw(p, { vals, labels, hl, ptr, text, goal }, old, { W, y, h, u, t, tags, hi, lo }) {
    const n = vals.length, w = Math.min(96, (W - PAD * 2) / n), x0 = (W - w * n) / 2, foot = y + h - 20 - (tags ? 18 : 0) - (lo < 0 ? 14 : 0)
    const k = (foot - y - 20) / (hi - lo || 1), zero = foot + lo * k, gap = Math.min(10, w * 0.16), size = Math.min(12, (w - 2) / (Math.max(...vals.map((v, i) => len(text?.[i] ?? v)), 1) * 0.6))
    p.line(x0, zero, x0 + w * n, zero, { stroke: INK.wire, sw: 1.2 })
    const from = origins(old?.vals, vals)
    vals.forEach((v, i) => {
      const j = from ? from[i] : i, was = from ? v : old?.vals[i] ?? 0, val = lerp(old ? was : 0, v, u)
      const x = lerp(x0 + j * w, x0 + i * w, u), lift = j !== i ? Math.sin(Math.PI * clamp(t)) * (j < i ? 10 : -10) : 0
      const [bg, border] = tint(old?.hl?.[j] ?? 's', hl?.[i] ?? 's', u), bh = Math.max(2, Math.abs(val) * k), top = (val >= 0 ? zero - bh : zero) + lift
      if (hl?.[i] === 'a') p.glow(x + gap / 2, top, w - gap, bh, border, 5)
      p.rect(x + gap / 2, top, w - gap, bh, { r: 5, fill: mix(bg, border, 0.45), stroke: border, sw: 1.4 })
      p.text(text?.[i] ?? v, x + w / 2, val >= 0 ? top - 6 : top + bh + 13, { size, mono: true, weight: 700, fill: hl?.[i] && hl[i] !== 'm' ? look(hl[i])[2] : INK.sub })
    })
    vals.forEach((_, i) => p.text(labels?.[i] ?? i, x0 + (i + 0.5) * w, foot + (lo < 0 ? 28 : 14), { size: 10.5, mono: true, fill: INK.faint, max: w - 2 }))
    if (goal) {
      p.line(x0, zero - goal.v * k, x0 + w * n, zero - goal.v * k, { stroke: INK.warn, sw: 1.4, dash: '5 4' })
      p.text(goal.label, x0, zero - goal.v * k - 5, { size: 10.5, weight: 700, anchor: 'start', fill: INK.warn, halo: INK.bg })
    }
    if (ptr) pointers(p, ptr, old?.ptr, (i) => [x0 + (i + 0.5) * w, foot + 20], u)
  },
}

// ─── table ──────────────────────────────────────────────────────────────────────────────────────────
const table = {
  plan(frames, { W, narrow }) {
    const all = frames.map((f) => f.table).filter(Boolean), n = Math.max(...all.map((x) => x.cols.length)), rows = Math.max(...all.map((x) => x.rows.length))
    const cols = Array.from({ length: n }, (_, c) => Math.max(...all.flatMap((x) => [len(x.cols[c]), ...x.data.map((r) => len(r[c]))])))
    const head = Math.max(...all.flatMap((x) => [len(x.corner), ...x.rows.map(len)]))
    const room = W - PAD * 2, min = narrow ? 22 : 34
    let size = 12.5, widths, label
    for (; ; size -= 0.5) {
      widths = cols.map((l) => Math.max(min, l * size * 0.6 + 10)); label = head * Math.min(size, 11.5) * 0.6 + 10
      if (label + widths.reduce((a, b) => a + b, 0) <= room || size <= 8.5) break
    }
    const sum = widths.reduce((a, b) => a + b, 0), k = Math.min(1, (room - label) / sum), spare = Math.max(0, Math.min((room - label - sum) / n, 26))
    widths = widths.map((w) => w * k + spare)
    const rh = Math.min(30, 330 / (rows + 1))
    return { h: (rows + 1) * rh, rh, widths, label, size }
  },
  draw(p, { cols, rows, data, hl = {}, corner, heat, arrows = true }, old, { W, y, u, rh, widths, label, size, accent }) {
    const total = label + cols.reduce((s, _, c) => s + widths[c], 0), x0 = (W - total) / 2
    const X = cols.map((_, c) => x0 + label + widths.slice(0, c).reduce((a, b) => a + b, 0)), base = y + rh
    const head = { size: Math.min(size, 11.5), mono: true, fill: INK.sub }
    p.text(corner, x0 + label - 8, y + rh * 0.65, { ...head, anchor: 'end', fill: INK.faint, max: label - 8 })
    cols.forEach((c, k) => p.text(c, X[k] + widths[k] / 2, y + rh * 0.65, { ...head, max: widths[k] - 2 }))
    const at = {}
    rows.forEach((name, r) => {
      p.text(name, x0 + label - 8, base + r * rh + rh * 0.63, { ...head, anchor: 'end', max: label - 8 })
      cols.forEach((_, c) => {
        const cls = hl[`${r},${c}`], v = data[r][c], was = old && !old.data[r]?.[c]?.toString ? '' : old?.data[r]?.[c]
        let [bg, border, text] = tint(old ? old.hl?.[`${r},${c}`] : cls, cls, u)
        const hot = heat && Number.isFinite(+v) && v !== '' ? clamp((Math.abs(+v) - heat[0]) / (heat[1] - heat[0])) : null
        if (hot !== null) { bg = mix(INK.panel, accent, hot * 0.85); text = INK.white; if (!cls) border = mix(INK.line, accent, hot) }
        const [x, cy, w] = [X[c] + 1.5, base + r * rh + 1.5, widths[c] - 3]
        ;(at[cls] ??= []).push([x + w / 2, cy + rh / 2 - 1.5, w])
        if (cls === 'a') p.glow(x, cy, w, rh - 3, border, 6)
        p.rect(x, cy, w, rh - 3, { r: 6, fill: bg, stroke: border, sw: cls && cls !== 'm' ? 1.8 : 1 })
        const left = data.some((d) => /^ |.{13}/.test(d[c]))
        flip(p, was, v, left ? x + 7 : x + w / 2, base + r * rh + rh * 0.5 + size * 0.36, u, { size, mono: true, weight: 700, fill: text, anchor: left ? 'start' : 'middle', max: w - 4 })
      })
    })
    // Where the new value came from
    if (arrows && at.a?.length === 1 && at.s?.length <= 3) {
      const [bx, by, bw] = at.a[0]
      at.s.forEach(([ax, ay, aw]) => {
        const a = Math.atan2(by - ay, bx - ax)
        if (Math.abs(by - ay) <= rh + 1 && Math.abs(bx - ax) <= bw + 4) return void p.arrowHead((ax + bx) / 2 + 5 * Math.cos(a), (ay + by) / 2 + 5 * Math.sin(a), a, 10, INK.warn) // neighbours: just a tip between them
        const c = curve(...boxEdge(ax, ay, aw * 0.66, rh * 0.6, bx, by, 0), ...boxEdge(bx, by, bw * 0.66, rh * 0.6, ax, ay, 0), 4)
        p.path(c.upTo(u), { stroke: INK.warn, sw: 2, op: 0.85 })
        p.arrowHead(...c.at(u), c.angle, 8, INK.warn)
      })
    }
  },
}

// ─── rows: labelled lists of cells ──────────────────────────────────────────────────────────────────
const rows = {
  plan(frames, { W, narrow, alone }) {
    const all = frames.map((f) => f.rows).filter(Boolean), n = Math.max(...all.map((r) => r.length))
    const key = (row, r) => `${r} ${row.label ?? ''}`
    const label = narrow ? 0 : Math.min(130, Math.max(0, ...all.flatMap((r) => r.map((x) => (x.label ? textWidth(x.label, 11, true) + 14 : 0)))))
    const room = W - PAD * 2 - label, big = alone && n <= 2 ? 42 : 32
    // Every row keeps the size of its fullest step, so the ones below it stay put
    const lines = Object.fromEntries([...new Set(all.flatMap((x) => x.map(key)))].map((id) => {
      const list = all.map((x) => x.find((row, r) => key(row, r) === id)).filter(Boolean), count = Math.max(1, ...list.map((x) => x.cells.length)), long = Math.max(1, ...list.flatMap((x) => x.cells.map(len)))
      const size = Math.min(13, (room - 16) / (long * 0.6)), least = Math.max(narrow ? 28 : 32, long * size * 0.6 + 14)
      const per = Math.max(1, Math.min(count, Math.floor((room + 4) / (least + 4)))), w = Math.min(Math.max(least, Math.min(big + 6, room / per - 4)), room)
      const tags = list.some((x) => Object.values(x.ptr ?? {}).some((v) => v !== '')), title = narrow && list.some((x) => x.label) ? 16 : 0
      const lh = big + 5 + (tags ? 17 : 0)
      return [id, { size, per, w, lh, title, h: title + Math.ceil(count / per) * lh + 5 }]
    }))
    const lineOf = (row, r) => lines[key(row, r)]
    return { lineOf, label, big, h: Math.max(...all.map((x) => x.reduce((s, row, r) => s + lineOf(row, r).h, 0))) }
  },
  draw(p, cur, old, { W, y, u, t, lineOf, label, big, alone, narrow }) {
    // A lone, short list sits in the middle
    const used = Math.max(...cur.map((r, i) => Math.min(r.cells.length, lineOf(r, i).per) * (lineOf(r, i).w + 4)))
    const shift = alone ? Math.max(0, (W - PAD * 2 - label - used) / 2) : 0
    let top = y
    cur.forEach((row, r) => {
      const { size, per, w, lh, title, h } = lineOf(row, r), x0 = PAD + label + shift, y0 = top + title, was = old?.[r]?.label === row.label ? old[r] : undefined
      p.text(row.label, narrow ? x0 : x0 - 10, narrow ? top + 11 : y0 + big / 2 + 4, { size: 11, mono: true, weight: 600, anchor: narrow ? 'start' : 'end', fill: INK.sub, max: narrow ? W - PAD * 2 : label - 6 })
      const spot = (j) => [x0 + (j % per) * (w + 4), y0 + Math.floor(j / per) * lh], from = origins(was?.cells, row.cells)
      row.cells.forEach((v, j) => {
        const k = from ? from[j] : j, [ax, ay] = spot(k), [bx, by] = spot(j), had = was && j < was.cells.length
        const lift = k !== j ? Math.sin(Math.PI * clamp(t)) * (k < j ? -14 : 14) : 0, cls = row.hl?.[j]
        const [bg, border, text] = tint(had ? was.hl?.[k] : cls, cls, u), x = lerp(ax, bx, u), cy = lerp(ay, by, u) + lift
        p.fade(had || !was ? 1 : u, () => {
          if (cls === 'a') p.glow(x, cy, w, big, border, 8)
          p.rect(x, cy, w, big, { r: 8, fill: bg, stroke: border, sw: cls && cls !== 'm' ? 2 : 1.2 })
          flip(p, had && !from ? was.cells[j] : undefined, v, x + w / 2, cy + big / 2 + size * 0.36, u, { size, mono: true, weight: 700, fill: text, max: w - 6 })
        })
      })
      pointers(p, row.ptr, was?.ptr, (j) => { const [x, cy] = spot(j); return [x + w / 2, cy + big + 5] }, u)
      top += h
    })
  },
}

/** Round numbers between a and b, about four of them. */
function ticks(a, b) {
  const raw = (b - a) / 4, ten = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 2.5, 5, 10].find((k) => k * ten >= raw * 0.99) * ten, out = []
  for (let v = Math.ceil(a / step - 1e-9) * step; v <= b + step * 1e-6; v += step) out.push(+v.toPrecision(6) || 0)
  return out
}

// ─── plot: curves, points, lines and rings on a pair of axes ────────────────────────────────────────
const plot = {
  plan: (frames, { narrow, alone }) => ({ h: alone ? (narrow ? 300 : 330) : narrow ? 230 : 250 }),
  draw(p, m, old, { W, y, h, u, t, narrow }) {
    let [x0, x1] = [m.ticks ? 40 : 16, W - 16], [y0, y1] = [y + (m.yl || m.key ? 20 : 6), y + h - (m.ticks && m.xl ? 34 : m.xl || m.ticks ? 22 : 6)]
    if (m.equal) { // one unit is as long across as it is up, so distances look right
      const dx = m.x[1] - m.x[0], dy = m.y[1] - m.y[0], k = Math.min((x1 - x0) / dx, (y1 - y0) / dy), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2
      ;[x0, x1, y0, y1] = [cx - (k * dx) / 2, cx + (k * dx) / 2, cy - (k * dy) / 2, cy + (k * dy) / 2]
    }
    const scale = ([a, b], lo, hi) => (v) => lerp(lo, hi, (v - a) / (b - a))
    const X = scale(m.x, x0, x1), Y = scale(m.y, y1, y0), low = (v) => clamp(Y(v), y0 - 2, y1 + 2)
    p.rect(x0, y0, x1 - x0, y1 - y0, { r: 8, fill: '#101117', stroke: INK.line })
    if (m.ticks) {
      ticks(...m.y).forEach((v) => { p.line(x0, Y(v), x1, Y(v), { stroke: INK.line, dash: '2 6' }); p.text(v, x0 - 6, Y(v) + 3.5, { size: 9.5, mono: true, anchor: 'end', fill: INK.faint }) })
      ticks(...m.x).forEach((v) => p.text(v, clamp(X(v), x0 + 8, x1 - 10), y1 + 13, { size: 9.5, mono: true, fill: INK.faint }))
    }
    p.text(m.yl, x0, y0 - 7, { size: 10.5, weight: 600, anchor: 'start', fill: INK.sub })
    p.text(m.xl, m.ticks ? (x0 + x1) / 2 : x1, m.ticks ? y1 + 28 : y1 + 15, { size: 10.5, weight: 600, anchor: m.ticks ? 'middle' : 'end', fill: INK.sub, halo: INK.bg })
    let kx = x1
    ;[...(m.key ?? [])].reverse().forEach(([c, name]) => {
      p.text(name, kx, y0 - 7, { size: 10.5, anchor: 'end', fill: INK.sub }); kx -= textWidth(name, 10.5) + 14
      p.rect(kx, y0 - 15, 9, 9, { r: 3, fill: ink(c) }); kx -= 12
    })
    const twin = (kind, item, k) => old?.[kind]?.find((o, j) => (item.id !== undefined ? o.id === item.id : j === k && o.id === undefined))
    const line = (pts) => `M${pts.map(([px, py]) => `${X(px).toFixed(1)},${low(py).toFixed(1)}`).join('L')}`
    /** The same line, but it leaves the plot at the edge instead of running along it. */
    const cut = (pts) => {
      let d = '', pen = false
      for (let i = 1; i < pts.length; i++) {
        const [a, b] = [pts[i - 1], pts[i]].map(([px, py]) => [X(px), Y(py)]), t = [0, 1]
        for (const [edge, dir] of [[y0, 1], [y1, -1]]) { const p = (a[1] - edge) * dir, q = (b[1] - edge) * dir; if (p < 0 && q < 0) t[1] = -1; else if (p < 0) t[0] = Math.max(t[0], p / (p - q)); else if (q < 0) t[1] = Math.min(t[1], p / (p - q)) }
        if (t[1] < t[0]) { pen = false; continue }
        const at = (k) => `${lerp(a[0], b[0], k).toFixed(1)},${lerp(a[1], b[1], k).toFixed(1)}`
        if (!pen || t[0] > 0) d += `M${at(t[0])}`
        d += `L${at(t[1])}`; pen = t[1] === 1
      }
      return d
    }
    ;(m.areas ?? []).forEach((a) => p.path(`${line(a.pts)}Z`, { fill: alpha(ink(a.c), a.op ?? 0.12) }))
    ;(m.mesh ?? []).forEach((s) => p.path(s.segs.map(([ax, ay, bx, by]) => `M${X(ax).toFixed(1)},${Y(ay).toFixed(1)}L${X(bx).toFixed(1)},${Y(by).toFixed(1)}`).join(''), { stroke: ink(s.c), sw: s.w ?? 1.2, op: s.op ?? 0.6, dash: s.dash }))
    ;(m.rings ?? []).forEach((r, k) => {
      const w = twin('rings', r, k) ?? { ...r, rx: 0, ry: 0 }, g = (key) => lerp(w[key] ?? r[key], r[key], u), a = lerp(w.rot ?? r.rot ?? 0, r.rot ?? 0, u)
      const pts = Array.from({ length: 48 }, (_, i) => { const q = (i / 48) * Math.PI * 2, cx = Math.cos(q) * g('rx'), cy = Math.sin(q) * (r.ry === undefined ? g('rx') : g('ry')); return [g('x') + cx * Math.cos(a) - cy * Math.sin(a), g('y') + cx * Math.sin(a) + cy * Math.cos(a)] })
      p.path(`M${pts.map(([px, py]) => `${X(px).toFixed(1)},${Y(py).toFixed(1)}`).join('L')}Z`, { stroke: ink(r.c), sw: r.w ?? 1.6, dash: r.dash, fill: r.fill ? alpha(ink(r.c), r.fill) : undefined, op: r.op })
    })
    ;(m.curves ?? []).forEach((c, k) => {
      const w = twin('curves', c, k)
      let { pts } = c
      if (w?.pts.length === pts.length) pts = u < 1 ? pts.map((q, i) => [lerp(w.pts[i][0], q[0], u), lerp(w.pts[i][1], q[1], u)]) : pts
      else if (old && u < 1) { // it grew: draw the new part as a pen would
        const start = Math.min(w?.pts.length ?? 1, pts.length), n = lerp(start, pts.length, u), i = Math.max(1, Math.floor(n)), next = pts[i]
        pts = pts.slice(0, i)
        if (next) pts.push([lerp(pts[i - 1][0], next[0], n - i), lerp(pts[i - 1][1], next[1], n - i)])
      }
      if (pts.length < 2) return
      if (c.fill) p.path(`${line(pts)}L${X(pts.at(-1)[0]).toFixed(1)},${low(Math.max(0, m.y[0])).toFixed(1)}L${X(pts[0][0]).toFixed(1)},${low(Math.max(0, m.y[0])).toFixed(1)}Z`, { fill: alpha(ink(c.c), 0.14) })
      p.path(cut(pts), { stroke: ink(c.c), sw: c.w ?? 2.4, dash: c.dash, op: c.op })
      if (c.name) p.text(c.name, X(pts.at(-1)[0]) - 4, low(pts.at(-1)[1]) - 8, { size: 11, weight: 700, anchor: 'end', fill: ink(c.c), halo: INK.bg })
    })
    ;(m.segs ?? []).forEach((s, k) => {
      const w = twin('segs', s, k), g = (key, start) => lerp(w ? w[key] : old ? s[start] : s[key], s[key], u)
      const [ax, ay, bx, by] = [X(g('x1', 'x1')), Y(g('y1', 'y1')), X(g('x2', 'x1')), Y(g('y2', 'y1'))]
      p.line(ax, ay, bx, by, { stroke: ink(s.c), sw: s.w ?? 1.6, dash: s.dash, op: s.op })
      if (s.arrow && Math.hypot(bx - ax, by - ay) > 4) p.arrowHead(bx, by, Math.atan2(by - ay, bx - ax), 9, ink(s.c))
      p.text(s.name, (ax + bx) / 2, (ay + by) / 2 - 6, { size: 11, weight: 700, fill: ink(s.c), halo: INK.bg })
    })
    ;(old?.dots ?? []).filter((o) => u < 1 && o.id !== undefined && !m.dots?.some((d) => d.id === o.id)).forEach((o) => p.circle(X(o.x), Y(o.y), (o.r ?? 5) * (1 - u), { fill: ink(o.c), op: 1 - u }))
    ;(m.dots ?? []).forEach((d, k) => {
      const w = twin('dots', d, k), cx = X(lerp(w?.x ?? d.x, d.x, u)), cy = Y(lerp(w?.y ?? d.y, d.y, u)), full = d.r ?? 5
      const r = lerp(w ? w.r ?? 5 : old ? 0 : full, full, u) * (narrow ? 0.85 : 1), c = mix(ink(w ? w.c : d.c), ink(d.c), u)
      if (d.hot) { p.circle(cx, cy, r + 9, { fill: alpha(c, 0.12) }); p.circle(cx, cy, r + 4 + 8 * t, { stroke: c, sw: 1.5, op: Math.max(0.35, 1 - t) }) }
      if (d.shape === 'x') { p.line(cx - r, cy - r, cx + r, cy + r, { stroke: c, sw: 2.6 }); p.line(cx - r, cy + r, cx + r, cy - r, { stroke: c, sw: 2.6 }) }
      else if (d.shape === 'star') p.path(`M${Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5 - Math.PI / 2, q = r * (i % 2 ? 0.8 : 1.9); return `${(cx + Math.cos(a) * q).toFixed(1)},${(cy + Math.sin(a) * q).toFixed(1)}` }).join('L')}Z`, { fill: c, stroke: INK.white, sw: 1.4 })
      else p.circle(cx, cy, r, { fill: d.shape === 'ring' ? INK.bg : c, stroke: d.shape === 'ring' ? c : d.edge ? INK.white : INK.bg, sw: d.shape === 'ring' || d.edge ? 2 : 1 })
      p.text(d.name, cx, cy + (d.below ? r + 13 : -r - 6), { size: 11, weight: 700, fill: d.hot ? INK.white : c, halo: INK.bg })
    })
    ;(m.texts ?? []).forEach((s) => p.text(s.s, X(s.x), Y(s.y), { size: s.size ?? 11.5, weight: 700, fill: ink(s.c), halo: INK.bg, mono: s.mono, anchor: s.anchor }))
  },
}

const PARTS = { vars, plot, graph, bars, table, rows }
const GAP = 14

/** Fixed places for every part, so nothing jumps between steps. */
function layout(frames, narrow) {
  const W = narrow ? 360 : 560, has = (f) => Object.keys(PARTS).filter((k) => (k === 'vars' ? f.vars?.length : f[k]))
  // Steps that show different kinds of picture each get their own arrangement; a step that only leaves something out keeps the full one
  const sets = [...new Set(frames.map((f) => has(f).join()))].map((s) => s.split(',')).filter((s, i, all) => !all.some((o) => o.length > s.length && s.every((k) => o.includes(k))))
  const plans = sets.map((set) => {
    const alone = set.filter((k) => k !== 'vars').length === 1, own = frames.filter((f) => has(f).every((k) => set.includes(k)))
    let y = PAD
    const parts = set.map((k) => { const part = { k, y, W, narrow, alone, ...PARTS[k].plan(own, { W, narrow, alone }) }; y += part.h + GAP; return part })
    return { set, parts, need: y - GAP + PAD }
  })
  const H = Math.max(200, ...plans.map((q) => q.need))
  plans.forEach((q) => q.parts.forEach((part) => { part.y += (H - q.need) / 2 }))
  return { size: { W, H }, parts: frames.map((f) => plans.find((q) => has(f).every((k) => q.set.includes(k))).parts) }
}

function hintFor(frames) {
  const seen = new Set(frames.flatMap(({ rows: r = [], table: tb, bars: b, graph: g }) => [
    ...r.flatMap((x) => Object.values(x.hl ?? {})), ...Object.values(tb?.hl ?? {}), ...Object.values(b?.hl ?? {}), ...[...(g?.nodes ?? []), ...(g?.edges ?? [])].map((x) => x.cls),
  ]))
  const names = Object.keys(MEANS).filter((k) => seen.has(k)).map((k) => MEANS[k]).join(', ')
  return names && `${names[0].toUpperCase()}${names.slice(1)}.`
}

/** The scene for a concept with `config.frames`. */
export function framesScene(config) {
  const frames = getFrames(config), plans = {}
  const plan = (narrow) => (plans[narrow] ??= layout(frames, narrow))
  return {
    kind: 'frames', hint: frames[0].hint ?? hintFor(frames), enter: 520, pace: [1500, 30],
    steps: frames.map((f) => ({ label: f.title ?? '', sub: '', note: f.note })),
    size: (narrow) => plan(narrow).size,
    draw(p, { narrow, i, t, accent }) {
      const u = ease(t)
      for (const part of plan(narrow).parts[i]) if (frames[i][part.k]) PARTS[part.k].draw(p, frames[i][part.k], frames[i - 1]?.[part.k], { ...part, u: i ? u : 1, t: i ? t : 1, accent })
    },
  }
}
