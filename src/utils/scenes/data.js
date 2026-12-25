/** Scenes about data taking shape: belt, code, tape, links, log, slots, chat, dist, tank. */
import { INK, HUES, alpha, clamp, curve, ease, fields, guessIcon, lerp, parseNode, rowsOf, stagger, textWidth, wrap } from './kit.js'

const TOKEN = /(\/\/.*|#\s.*|--\s.*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`[^`]*`)|\b(\d+(?:\.\d+)?)\b|\b(const|let|var|function|return|async|await|if|else|for|while|new|class|def|import|from|export|default|yield|try|except|catch|throw|raise|in|of|not|and|or|is|None|null|undefined|true|false|True|False|self|this|SELECT|FROM|WHERE|INSERT|INTO|UPDATE|BEGIN|COMMIT|ROLLBACK|CREATE|INDEX|ON|AND|OR|SET|VALUES)\b/g
const TINT = ['#6b7487', '#86d9a3', '#f5a97f', '#c4a7ff']

/** One line of code with light syntax colouring. */
function codeLine(p, line, x, y, size, op = 1) {
  const cw = size * 0.6
  let last = 0
  const put = (s, col, fill) => { if (s.trim()) p.text(s, x + col * cw, y, { size, mono: true, anchor: 'start', fill, op }) }
  for (const m of line.matchAll(TOKEN)) {
    put(line.slice(last, m.index), last, INK.text)
    put(m[0], m.index, TINT[m.slice(1).findIndex((g) => g !== undefined)])
    last = m.index + m[0].length
  }
  put(line.slice(last), last, INK.text)
}

function artCard(p, x, y, w, h, text, { color = INK.wire, hot = false, title, op = 1, icon } = {}) {
  p.fade(op, () => {
    if (hot) p.glow(x, y, w, h, color)
    p.rect(x, y, w, h, { r: 10, fill: INK.panel, stroke: hot ? color : INK.wire, sw: hot ? 1.8 : 1.2 })
    p.rect(x, y, w, 24, { r: 10, fill: hot ? alpha(color, 0.16) : INK.raised })
    if (icon) p.icon(icon, x + 15, y + 12, 13, { stroke: hot ? color : INK.faint })
    p.text(title, x + (icon ? 27 : 11), y + 16, { size: 10.5, weight: 700, anchor: 'start', fill: hot ? color : INK.faint, max: w - 38 })
    const lines = rowsOf(text)
    const longest = Math.max(...lines.map((l) => l.length), 1)
    let size = clamp((w - 22) / (longest * 0.6), 9.5, 13)
    let rows = lines
    if (longest * 0.6 * size > w - 20) rows = lines.flatMap((l) => wrap(l, w - 20, size, true, 4))
    const lh = Math.min(size * 1.55, (h - 34) / rows.length)
    size = Math.min(size, lh / 1.15)
    const y0 = y + 24 + (h - 24 - rows.length * lh) / 2 + lh * 0.72
    rows.forEach((l, k) => codeLine(p, l, x + 11, y0 + k * lh, size))
  })
}

// ─── belt: what goes in, the machine, what comes out. `input`, `icons`, and the product after each step ─────────
const belt = {
  hint: 'Left is what went in, right is what this stage turned it into.',
  parse: ({ input, icons = [], play }) => ({ input, icons, play }),
  draw(p, { W, H, narrow, i, t, n, steps, m, accent }) {
    const name = (k) => m.icons[k] ?? guessIcon(`${steps[k].label} ${steps[k].sub}`)
    const y = 27, xs = steps.map((_, k) => lerp(34, W - 34, n > 1 ? k / (n - 1) : 0.5))
    p.line(xs[0], y, xs[n - 1], y, { stroke: INK.raised, sw: 9 })
    if (n > 1) p.line(xs[0], y, i ? lerp(xs[i - 1], xs[i], ease(t)) : xs[0], y, { stroke: accent, sw: 3 })
    steps.forEach((_, k) => {
      const now = k === i
      p.circle(xs[k], y, now ? 18 : 14, { fill: now ? accent : INK.panel, stroke: k <= i ? accent : INK.wire, sw: 1.5 })
      p.icon(name(k), xs[k], y, now ? 19 : 14, { stroke: now ? INK.bg : k < i ? INK.sub : INK.faint, sw: now ? 2.2 : 1.8 })
    })
    const u = ease(t), before = i ? m.play[i - 1] : m.input
    const [bx, by, cw, ch] = narrow ? [10, 58, W - 20, (H - 58 - 62) / 2] : [8, 66, (W - 16 - 104) / 2, H - 78]
    const gx = narrow ? W / 2 : W / 2, gy = narrow ? by + ch + 27 : by + ch / 2
    if (before) artCard(p, bx, by, cw, ch, before, { title: i ? steps[i - 1].label : 'Input', op: 0.75 })
    const [ox, oy] = narrow ? [bx, by + ch + 54] : [W - 8 - cw, by]
    const wire = narrow ? curve(gx, by + ch, gx, oy) : curve(bx + cw, gy, ox, gy)
    p.path(wire.d, { stroke: INK.wire, sw: 2 })
    p.flow(wire, { fill: accent, r: 3, n: 3, dur: 1.5 })
    artCard(p, ox, oy, cw, ch, m.play[i], { title: steps[i].label, color: accent, hot: true, op: u })
    p.circle(gx, gy, 23, { fill: INK.bg, stroke: accent, sw: 2 })
    for (let k = 0; k < 8; k++) {
      const a = ((k * 45 + t * 90) * Math.PI) / 180
      p.line(gx + Math.cos(a) * 23, gy + Math.sin(a) * 23, gx + Math.cos(a) * 28, gy + Math.sin(a) * 28, { stroke: accent, sw: 3 })
    }
    p.icon(name(i), gx, gy, 21, { stroke: INK.white })
    if (!narrow) p.block(steps[i].sub, gx, gy + 48, { size: 10, mono: true, max: 98, lines: 4, fill: INK.sub, halo: INK.bg })
  },
}

// ─── code: `code` lines; per step `lines ; name=value, name=value ; console output` ─────────
const code = {
  hint: 'The bar is the line running now. Values that just changed light up.',
  parse({ code: src, play }) {
    const rows = play.map((s) => {
      const [at, vars = '', out = ''] = fields(s)
      const [a, b = a] = at.split('-').map(Number)
      return { a, b, vars: vars ? vars.split(', ').map((v) => { const k = v.indexOf('='); return k < 0 ? [v, ''] : [v.slice(0, k), v.slice(k + 1)] }) : [], out }
    })
    return { src, rows, hasOut: rows.some((r) => r.out), hasVars: rows.some((r) => r.vars.length) }
  },
  draw(p, { W, H, narrow, i, t, m, accent }) {
    const { src, rows, hasOut, hasVars } = m
    const cur = rows[i], old = rows[i - 1]
    const outH = hasOut ? 34 : 0
    const side = hasVars && !narrow ? 172 : 0
    const below = hasVars && narrow ? 96 : 0
    const cw = W - 16 - (side ? side + 10 : 0), ch = H - 16 - outH - (outH ? 8 : 0) - (below ? below + 8 : 0)
    p.rect(8, 8, cw, ch, { r: 10, fill: '#101117', stroke: INK.line })
    ;['#f87171', '#fbbf24', '#34d399'].forEach((c, k) => p.circle(22 + k * 13, 21, 3.6, { fill: c, op: 0.75 }))
    const longest = Math.max(...src.map((l) => l.length))
    const lh = Math.min(23, (ch - 40) / src.length)
    const size = Math.min(12.5, lh * 0.72, (cw - 44) / (longest * 0.6))
    const top = 36 + Math.max(0, (ch - 40 - lh * src.length) / 2.6)
    const u = ease(t)
    if (cur.a > 0) {
      const from = old?.a > 0 ? old : cur
      const ya = lerp(from.a, cur.a, u), yb = lerp(from.b, cur.b, u)
      p.rect(9, top + (ya - 1) * lh, cw - 2, (yb - ya + 1) * lh, { r: 4, fill: alpha(accent, 0.16) })
      p.rect(9, top + (ya - 1) * lh, 3, (yb - ya + 1) * lh, { r: 1.5, fill: accent })
    }
    src.forEach((l, k) => {
      const lit = k + 1 >= cur.a && k + 1 <= cur.b
      const y = top + k * lh + lh * 0.68
      p.text(k + 1, 28, y, { size: size * 0.82, mono: true, anchor: 'end', fill: lit ? accent : INK.wire })
      codeLine(p, l, 38, y, size, lit ? 1 : 0.55)
    })
    if (hasVars) {
      const [sx, sy, sw, sh] = narrow ? [8, 8 + ch + 8, W - 16, below] : [W - 8 - side, 8, side, ch]
      p.rect(sx, sy, sw, sh, { r: 10, fill: INK.panel, stroke: INK.line })
      p.text('STATE', sx + 11, sy + 17, { size: 9.5, weight: 700, anchor: 'start', fill: INK.faint })
      const cols = narrow ? 2 : 1, vh = narrow ? 34 : Math.min(48, (sh - 28) / Math.max(cur.vars.length, 1))
      cur.vars.forEach(([k, v], j) => {
        const was = old?.vars.find((o) => o[0] === k)
        const fresh = i > 0 && was?.[1] !== v
        const w = (sw - 14) / cols - 4, x = sx + 8 + (j % cols) * (w + 6), y = sy + 25 + Math.floor(j / cols) * vh
        p.rect(x, y, w, vh - 6, { r: 6, fill: fresh ? alpha(accent, 0.1 + 0.3 * (1 - u)) : INK.raised, stroke: fresh ? accent : INK.line, sw: fresh ? 1.5 : 1 })
        const [ky, vy] = vh > 40 ? [y + 14, y + 31] : [y + vh / 2 + 1, y + vh / 2 + 1]
        p.text(k, x + 8, ky, { size: 10, mono: true, anchor: 'start', fill: INK.faint, max: vh > 40 ? w - 14 : w * 0.45 })
        if (vh > 40) p.text(v, x + 8, vy, { size: 12, mono: true, weight: 700, anchor: 'start', max: w - 14, fill: fresh ? INK.white : INK.sub })
        else p.text(v, x + w - 8, vy, { size: 11, mono: true, weight: 700, anchor: 'end', max: w * 0.55, fill: fresh ? INK.white : INK.sub })
      })
    }
    if (hasOut) {
      const y = H - 8 - outH
      p.rect(8, y, W - 16, outH, { r: 8, fill: '#08090c', stroke: INK.line })
      p.icon('terminal', 24, y + outH / 2, 14, { stroke: INK.faint })
      const typed = cur.out.slice(0, Math.ceil(cur.out.length * clamp(t * 1.4)))
      p.text(typed || '…', 40, y + outH / 2 + 4, { size: 11.5, mono: true, anchor: 'start', max: W - 64, fill: /error|✗|denied|fail|refus/i.test(cur.out) ? INK.bad : typed ? INK.ok : INK.faint })
    }
  },
}

// ─── tape: `text` cells; per step `win=2-4 ok=0-1 bad=4 at=2:abab ; caption`. at= lays a second string under the first ─────────
const span = (s) => { const [a, b = a] = s.split('-').map(Number); return [a, b] }
const tape = {
  hint: 'The frame is the part being looked at. Green matches, red does not.',
  parse: ({ text, play }) => ({
    cells: Array.isArray(text) ? text : [...text],
    rows: play.map((s) => {
      const [marks, note = ''] = fields(s)
      const o = { note, ok: [], bad: [] }
      for (const tok of marks.split(/\s+/).filter(Boolean)) {
        const [k, v] = [tok.slice(0, tok.indexOf('=')), tok.slice(tok.indexOf('=') + 1)]
        if (k === 'win') o.win = span(v)
        else if (k === 'at') { const [x, ...w] = v.split(':'); o.pat = { x: +x, s: [...w.join(':')] } } else o[k].push(span(v))
      }
      return o
    }),
  }),
  draw(p, { W, H, i, t, m, accent }) {
    const { cells, rows } = m, cur = rows[i], old = rows[i - 1] ?? cur, u = ease(t)
    const n = cells.length, s = Math.min(46, (W - 40) / n), x0 = (W - s * n) / 2, y = 70
    const within = (list, k) => list.some(([a, b]) => k >= a && k <= b)
    const cell = (ch, x, cy, color, lit) => {
      p.rect(x + 2, cy, s - 4, s - 4, { r: 7, fill: lit ? alpha(color, 0.2) : INK.panel, stroke: lit ? color : INK.wire, sw: lit ? 1.8 : 1.2 })
      p.text(ch, x + s / 2, cy + s / 2 + 3, { size: Math.min(18, s * 0.42), mono: true, weight: 700, max: s - 6, fill: lit ? INK.white : INK.sub })
    }
    cells.forEach((ch, k) => {
      const bad = within(cur.bad, k), ok = within(cur.ok, k)
      cell(ch, x0 + k * s, y, bad ? INK.bad : INK.ok, bad || ok)
      p.text(k, x0 + k * s + s / 2, y - 26, { size: 9.5, mono: true, fill: INK.faint })
    })
    if (cur.win) {
      const w0 = old.win ?? cur.win
      const a = lerp(w0[0], cur.win[0], u), b = lerp(w0[1], cur.win[1], u)
      p.glow(x0 + a * s - 2, y - 6, (b - a + 1) * s + 4, s + 8, accent, 11)
      p.rect(x0 + a * s - 2, y - 6, (b - a + 1) * s + 4, s + 8, { r: 11, stroke: accent, sw: 2.5 })
    }
    if (cur.pat) {
      const px = lerp(old.pat?.x ?? cur.pat.x, cur.pat.x, u)
      cur.pat.s.forEach((ch, k) => {
        const g = cur.pat.x + k, bad = within(cur.bad, g), ok = within(cur.ok, g)
        cell(ch, x0 + (px + k) * s, y + s + 20, bad ? INK.bad : INK.ok, bad || ok)
        if (bad || ok) p.line(x0 + (px + k) * s + s / 2, y + s + 3, x0 + (px + k) * s + s / 2, y + s + 16, { stroke: bad ? INK.bad : INK.ok, sw: 2 })
      })
    }
    const ny = y + s * (rows.some((r) => r.pat) ? 2 : 1) + 46
    const lines = rowsOf(cur.note)
    const longest = Math.max(...lines.map((l) => l.length), 1)
    const size = clamp((W - 60) / (longest * 0.6), 10, 17)
    const h = Math.min(lines.length * size * 1.6 + 26, H - ny - 8)
    p.rect(20, ny, W - 40, h, { r: 12, fill: INK.panel, stroke: INK.line })
    lines.forEach((l, k) => p.text(l, W / 2, ny + 13 + (k + 0.72) * size * 1.6, { size, mono: true, weight: 600, max: W - 56, fill: k ? INK.sub : INK.white, op: stagger(t, k, lines.length) }))
  },
}

// ─── links: list nodes at fixed places, pointers that move. `nodes` as label@x,row; per step `0>1 1>null *2 ; prev=0 cur=1 ; note` ─────────
const links = {
  hint: 'Boxes stay put. Only the arrows (pointers) are rewritten.',
  parse: ({ nodes, play }) => ({
    nodes: nodes.map((s) => { const [label, xy] = s.split('@'); const [x, y] = xy.split(',').map(Number); return { label, x, y } }),
    rows: play.map((s) => {
      const [edges, ptr = '', note = ''] = fields(s)
      const toks = edges.split(/\s+/).filter(Boolean)
      return {
        edges: toks.filter((e) => e.includes('>')).map((e) => { const [a, b] = e.split('>'); return { a: +a, b: b === 'null' ? null : +b } }),
        hot: toks.filter((e) => e[0] === '*').map((e) => +e.slice(1)),
        ghost: toks.filter((e) => e[0] === '#').map((e) => +e.slice(1)),
        ptr: ptr.split(/\s+/).filter(Boolean).map((e) => e.split('=')),
        note,
      }
    }),
  }),
  draw(p, { W, H, narrow, i, t, m, accent }) {
    const { nodes, rows } = m, cur = rows[i], old = rows[i - 1], u = ease(t)
    const mx = Math.max(...nodes.map((n) => n.x), 1), my = Math.max(...nodes.map((n) => n.y))
    const bw = narrow ? 44 : 62, bh = 42
    const at = nodes.map((n) => [lerp(bw / 2 + 38, W - bw / 2 - 38, n.x / mx), my ? lerp(88, H - 92, n.y / my) : H / 2])
    const had = (e) => !old || old.edges.some((o) => o.a === e.a && o.b === e.b)
    old?.edges.filter((o) => !cur.edges.some((e) => e.a === o.a && e.b === o.b)).forEach((o) => {
      if (o.b !== null) p.path(curve(...at[o.a], ...at[o.b], 0).d, { stroke: INK.bad, sw: 1.4, dash: '3 6', op: 0.55 })
    })
    cur.edges.forEach((e) => {
      const fresh = !had(e), color = fresh ? accent : INK.sub
      const [ax, ay] = at[e.a]
      if (e.b === null) {
        const dir = cur.edges.some((o) => o.b !== null && o.a !== e.a && at[o.b][0] >= ax && at[o.a][0] > ax && o.b === e.a) && ax < W / 2 ? -1 : 1
        const x = ax + dir * (bw / 2 + 20)
        p.line(ax + (dir * bw) / 2, ay, x - dir * 6, ay, { stroke: color, sw: 2 })
        p.text('∅', x, ay + 5, { size: 14, mono: true, fill: color })
        return
      }
      const [bx, by] = at[e.b], back = bx < ax, far = Math.abs(bx - ax) > ((W - 60) / mx) * 1.4
      const flat = ay === by && !back && !far
      let c
      if (flat) c = curve(ax + bw / 2 + 2, ay - 4, bx - bw / 2 - 6, by - 4)
      else if (ay !== by) c = curve(ax, ay + Math.sign(by - ay) * (bh / 2 + 2), bx, by - Math.sign(by - ay) * (bh / 2 + 6), 6)
      else c = curve(ax - (back ? 8 : -8), ay + (back ? 1 : -1) * (bh / 2 + 2), bx + (back ? 8 : -8), by + (back ? 1 : -1) * (bh / 2 + 6), -14 - Math.abs(bx - ax) * 0.06)
      p.path(c.upTo(fresh ? u : 1), { stroke: color, sw: fresh ? 2.6 : 1.8 })
      p.arrowHead(...c.at(fresh ? u : 1), c.angle, 9, color)
      if (fresh) p.flow(c, { fill: INK.white, r: 2.4, dur: 1.4 })
    })
    nodes.forEach((n, k) => {
      const [x, y] = at[k], hot = cur.hot.includes(k)
      p.fade(cur.ghost.includes(k) ? 0.25 : 1, () => {
        if (hot) p.glow(x - bw / 2, y - bh / 2, bw, bh, accent, 9)
        p.rect(x - bw / 2, y - bh / 2, bw, bh, { r: 9, fill: hot ? alpha(accent, 0.2) : INK.panel, stroke: hot ? accent : INK.wire, sw: hot ? 2.2 : 1.4 })
        p.line(x + bw / 2 - 14, y - bh / 2, x + bw / 2 - 14, y + bh / 2, { stroke: hot ? accent : INK.wire })
        p.circle(x + bw / 2 - 7, y, 2.6, { fill: hot ? accent : INK.faint })
        p.text(n.label, x - 7, y + 5, { size: 15, mono: true, weight: 700, max: bw - 20, fill: hot ? INK.white : INK.sub })
      })
    })
    // The note sits at the foot, or at the top when a pointer that holds nothing is parked there
    if (cur.note) p.chip(cur.note, W / 2, rows.some((r) => r.ptr.some((q) => q[1] === 'null')) ? 18 : H - 20, { color: accent, size: 11.5, max: W - 20, op: u })
    const stack = {}
    cur.ptr.forEach(([name, where], k) => {
      const c = HUES[(k + 1) % HUES.length]
      if (where === 'null') { p.chip(`${name} = ∅`, 46 + k * 92, H - 20, { color: c, size: 10.5 }); return }
      const from = old?.ptr.find((o) => o[0] === name)?.[1]
      const x = lerp(from && from !== 'null' ? at[+from][0] : at[+where][0], at[+where][0], u)
      const lvl = (stack[where] = (stack[where] ?? -1) + 1), y = at[+where][1] - bh / 2 - 26 - lvl * 23
      p.chip(name, x, y, { color: c, size: 10.5 })
      if (!lvl) p.arrowHead(x, y + 19, Math.PI / 2, 8, c)
    })
  },
}

// ─── log: an append-only tape and the value folded from it. `events` as icon:Label|sub; per step `count ; state ; replay from-to` ─────────
const log = {
  hint: 'Entries are only ever added. The value below is worked out from them.',
  parse: ({ events, play, value = 'state' }) => ({
    events: events.map(parseNode), value,
    rows: play.map((s) => { const [n, v = '', scan] = fields(s); return { n: +n, v, scan: scan ? span(scan) : null } }),
  }),
  draw(p, { W, H, narrow, i, t, m, accent }) {
    const { events, rows, value } = m, cur = rows[i], old = rows[i - 1] ?? { n: 0, v: '' }, u = ease(t)
    const cols = narrow ? 3 : Math.max(events.length, 4), cw = (W - 32) / cols, gap = 10, bh = events.length > cols ? 74 : 96
    const pos = (k) => [16 + (k % cols) * cw, 34 + Math.floor(k / cols) * (bh + 22)]
    p.text('LOG', 18, 20, { size: 10, weight: 700, anchor: 'start', fill: INK.faint })
    p.text('append only', W - 18, 20, { size: 10, mono: true, anchor: 'end', fill: INK.faint })
    const rowsUsed = Math.ceil(events.length / cols)
    for (let r = 0; r < rowsUsed; r++) p.rect(8, 30 + r * (bh + 22), W - 16, bh + 8, { r: 10, fill: '#101117', stroke: INK.line })
    events.forEach((e, k) => {
      const [x, y] = pos(k), c = HUES[k % HUES.length]
      if (k >= cur.n) { p.rect(x + 2, y, cw - gap, bh, { r: 8, stroke: INK.line, dash: '3 4' }); return }
      const fresh = k >= old.n, s = fresh ? stagger(t, k - old.n, cur.n - old.n) : 1
      const scanned = cur.scan && k >= cur.scan[0] && k <= cur.scan[1]
      const color = scanned ? accent : fresh ? c : INK.wire
      p.fade(s, () => {
        if (scanned) p.glow(x + 2, y, cw - gap, bh, accent, 8)
        p.rect(x + 2 + (1 - s) * 30, y, cw - gap, bh, { r: 8, fill: scanned ? alpha(accent, 0.15) : INK.panel, stroke: color, sw: fresh || scanned ? 2 : 1.2 })
        p.text(k, x + 9 + (1 - s) * 30, y + 13, { size: 9, mono: true, anchor: 'start', fill: INK.faint })
        p.icon(e.icon, x + 2 + (cw - gap) / 2 + (1 - s) * 30, y + bh * 0.32, bh > 80 ? 24 : 17, { stroke: fresh || scanned ? INK.white : INK.sub })
        p.text(e.label, x + 2 + (cw - gap) / 2 + (1 - s) * 30, y + bh * 0.66, { size: bh > 80 ? 12 : 11, weight: 700, max: cw - gap - 8, fill: fresh || scanned ? INK.white : INK.sub })
        p.text(e.sub, x + 2 + (cw - gap) / 2 + (1 - s) * 30, y + bh * 0.86, { size: bh > 80 ? 10.5 : 9.5, mono: true, max: cw - gap - 8, fill: scanned || fresh ? INK.text : INK.faint })
      })
    })
    const vy = 34 + rowsUsed * (bh + 22) + 26, vh = Math.min(H - vy - 10, 150)
    const changed = cur.v !== old.v
    const src = cur.scan ?? [0, Math.max(0, cur.n - 1)]
    if (cur.n) {
      for (let k = src[0]; k <= src[1]; k++) {
        const [x, y] = pos(k)
        const c = curve(x + cw / 2, y + bh + 4, W / 2, vy - 3)
        p.path(c.d, { stroke: changed || cur.scan ? alpha(accent, 0.55) : INK.line, sw: 1.4 })
        if (changed || cur.scan) p.flow(c, { fill: accent, r: 2.2, dur: 1.5 })
      }
    }
    p.rect(W / 2 - 150, vy, 300, vh, { r: 14, fill: changed ? alpha(accent, 0.12) : INK.panel, stroke: changed ? accent : INK.line, sw: 1.6 })
    p.text(value, W / 2, vy + 20, { size: 10.5, mono: true, fill: INK.faint, max: 280 })
    const big = cur.v || '—'
    p.text(big, W / 2, vy + vh / 2 + 18, { size: clamp(260 / (big.length * 0.62), 12, 34), mono: true, weight: 700, max: 280, fill: INK.white, op: changed ? 0.3 + 0.7 * u : 1 })
  },
}

// ─── slots: a line, a fixed number of places, an exit and a bin. `cap`, `names`; per step `waiting / inside / out / dropped` ─────────
const slots = {
  hint: 'The boxes in the middle are the limit. Anything past it waits, is reused, or is dropped.',
  parse: ({ cap, names = ['Waiting', 'In use', 'Done', 'Dropped'], play }) => ({
    cap, names,
    rows: play.map((s) => { const parts = s.split('/').map((x) => x.trim()); return [0, 1, 2, 3].map((k) => (parts[k] ? parts[k].split(/\s+/) : [])) }),
  }),
  draw(p, { W, H, narrow, i, t, m, accent }) {
    const { cap, names, rows } = m, cur = rows[i], old = rows[i - 1], u = ease(t)
    const showBin = rows.some((x) => x[3].length)
    const r = narrow ? 17 : 21, midX = W / 2, midY = H * (showBin ? 0.42 : 0.52)
    const gridCols = cap > 4 ? Math.ceil(cap / 2) : 1, gridRows = Math.ceil(cap / gridCols)
    const cell = Math.min(narrow ? 52 : 60, (H * 0.62) / gridRows)
    const slot = (k) => [midX + ((k % gridCols) - (gridCols - 1) / 2) * cell, midY + (Math.floor(k / gridCols) - (gridRows - 1) / 2) * cell]
    const left = midX - (gridCols * cell) / 2 - 22, right = midX + (gridCols * cell) / 2 + 22
    const step = r * 2 + 6
    const place = (zone, k) => {
      if (zone === 0) { const per = Math.max(1, Math.floor((left - 24) / step)); return [left - r - 14 - (k % per) * step, midY + Math.floor(k / per) * step] }
      if (zone === 1) return slot(k)
      if (zone === 2) { const per = Math.max(1, Math.floor((W - right - 24) / step)); return [right + r + 14 + (k % per) * step, midY + Math.floor(k / per) * step] }
      return [midX + 6 + (k - (cur[3].length - 1) / 2) * step, H - 32]
    }
    const title = (s, x, n, c) => { p.text(s, x, 20, { size: 11, weight: 700, fill: c, max: 130 }); p.text(n, x, 35, { size: 10, mono: true, fill: INK.faint }) }
    title(names[0], left / 2, cur[0].length, INK.sub)
    title(names[1], midX, `${cur[1].length}/${cap}`, cur[1].length >= cap ? INK.warn : INK.ok)
    if (names[2]) title(names[2], (right + W) / 2, cur[2].length, INK.sub)
    const full = cur[1].length >= cap
    const [, y0] = slot(0), box = [midX - (gridCols * cell) / 2 - 6, y0 - cell / 2 - 6, gridCols * cell + 12, gridRows * cell + 12]
    p.rect(...box, { r: 14, fill: '#101117', stroke: full ? INK.warn : INK.wire, sw: 2 })
    for (let k = 0; k < cap; k++) { const [x, y] = slot(k); p.rect(x - cell / 2 + 4, y - cell / 2 + 4, cell - 8, cell - 8, { r: 9, stroke: INK.line, dash: '3 4' }) }
    p.line(12, midY, left, midY, { stroke: INK.raised, sw: r * 2 + 10 })
    if (names[2]) p.line(right, midY, W - 12, midY, { stroke: INK.raised, sw: r * 2 + 10 })
    const into = curve(left, midY, box[0], midY), outof = curve(box[0] + box[2], midY, right + 2, midY)
    p.path(into.d, { stroke: full ? INK.warn : INK.wire, sw: 2 })
    if (names[2]) p.path(outof.d, { stroke: INK.wire, sw: 2 })
    if (showBin) {
      p.rect(midX - 96, H - 60, 192, 54, { r: 12, stroke: cur[3].length ? INK.bad : INK.line, dash: '5 5', fill: cur[3].length ? alpha(INK.bad, 0.07) : 'none' })
      p.text(names[3], midX - 102, H - 28, { size: 10.5, weight: 700, anchor: 'end', fill: cur[3].length ? INK.bad : INK.faint, max: midX - 116 })
      if (!cur[3].length) p.icon('trash-2', midX, H - 33, 17, { stroke: INK.wire })
    }
    const find = (id) => { for (let z = 0; z < 4; z++) { const k = old?.[z].indexOf(id) ?? -1; if (k >= 0) return place(z, k) } return null }
    cur.forEach((ids, zone) => ids.forEach((id, k) => {
      const to = place(zone, k), from = find(id), start = from ?? (zone === 1 && !old ? to : [-24, midY])
      const x = lerp(start[0], to[0], u), y = lerp(start[1], to[1], u) - Math.sin(u * Math.PI) * (from && from[0] !== to[0] ? 16 : 0)
      const moved = !from || from[0] !== to[0] || from[1] !== to[1]
      const c = zone === 3 ? INK.bad : zone === 1 ? accent : zone === 2 ? INK.ok : HUES[1]
      if (x < -r || x > W + r) return
      if (moved) p.circle(x, y, r + 5, { fill: alpha(c, 0.18) })
      p.circle(x, y, r, { fill: alpha(c, 0.22), stroke: c, sw: 2 })
      p.text(id, x, y + 4, { size: 11.5, mono: true, weight: 700, max: r * 2 - 5, fill: INK.white })
    }))
  },
}

// ─── chat: a transcript. Per step lines split by ` | `: `u:` you, `a:` agent, `t:` tool, `s:` system, `!:` problem, `=` clears first ─────────
const WHO = {
  u: { name: 'You', icon: 'user', color: '#60a5fa', right: true }, a: { name: 'Agent', icon: 'bot', color: '#22d3ee' },
  t: { name: 'Tool', icon: 'terminal', color: '#a3e635', mono: true }, s: { name: 'System', icon: 'scroll-text', color: '#a78bfa', mono: true },
  '!': { name: 'Problem', icon: 'triangle-alert', color: '#f87171' },
}
const chat = {
  hint: 'A real exchange, one step at a time. New messages arrive at the bottom.',
  parse: ({ play }) => {
    let shown = []
    return {
      rows: play.map((s) => {
        const clear = s.startsWith('=')
        const fresh = s.replace(/^=\s*/, '').split(' | ').filter(Boolean).map((l) => ({ who: l[0], text: l.slice(2).trim() }))
        const old = clear ? [] : shown
        shown = [...old, ...fresh]
        return { old, fresh, clear }
      }),
    }
  },
  draw(p, { W, H, narrow, i, t, m, accent }) {
    const { old, fresh, clear } = m.rows[i]
    const max = narrow ? W - 84 : 410
    const measure = (msg) => {
      const w = WHO[msg.who], size = (w.mono ? 11 : 12.5) + (narrow ? 0 : 1)
      const lines = rowsOf(msg.text).flatMap((l) => wrap(l, max - 24, size, w.mono, 4))
      return { ...msg, w, size, lines, h: lines.length * size * 1.4 + 16, bw: Math.max(...lines.map((l) => textWidth(l, size, w.mono))) + 26 }
    }
    const all = [...old, ...fresh].map(measure)
    const total = all.reduce((s, x) => s + x.h + 12, 0)
    let y = Math.min(16, H - 10 - total)
    p.rect(4, 4, W - 8, H - 8, { r: 14, fill: '#101117', stroke: INK.line })
    if (clear && i) {
      p.line(16, 14, W - 16, 14, { stroke: INK.warn, dash: '4 5' })
      p.chip('context cleared', W / 2, 14, { color: INK.warn, size: 10 })
      y = Math.max(y, 32)
    }
    all.forEach((msg, k) => {
      const isNew = k >= old.length
      const u = isNew ? stagger(t, k - old.length, fresh.length, 0.4) : 1
      const { w } = msg
      const x = w.right ? W - 44 - msg.bw : 44
      if (y + msg.h > 6 && y > 4) {
        p.fade(isNew ? u : 0.45, () => {
          const dy = (1 - u) * 12
          p.circle(w.right ? W - 26 : 26, y + 15 + dy, 12, { fill: alpha(w.color, 0.18), stroke: w.color, sw: 1.3 })
          p.icon(w.icon, w.right ? W - 26 : 26, y + 15 + dy, 13, { stroke: w.color })
          p.rect(x, y + dy, msg.bw, msg.h, { r: 11, fill: w.right ? alpha(w.color, 0.18) : w.mono ? '#0a0b0e' : INK.raised, stroke: isNew ? alpha(msg.who === 'a' ? accent : w.color, 0.8) : INK.line, sw: isNew ? 1.6 : 1 })
          msg.lines.forEach((l, j) => p.text(l, x + 13, y + dy + 10 + (j + 0.78) * msg.size * 1.4, { size: msg.size, mono: w.mono, anchor: 'start', fill: w.mono ? w.color : INK.text, max: max - 18 }))
        })
      }
      y += msg.h + 12
    })
  },
}

// ─── dist: what comes next. Per step `text so far ; word 62, word 20, … ; *word` ─────────
const dist = {
  hint: 'Bars are how likely each next word is. The model picks one, then does it all again.',
  parse: ({ play }) => ({
    rows: play.map((s) => {
      const [ctx, bars = '', note = ''] = fields(s)
      return { ctx, note, bars: bars ? bars.split(', ').map((b) => { const pick = b[0] === '*', w = b.replace('*', ''); const k = w.lastIndexOf(' '); return { word: w.slice(0, k), v: +w.slice(k + 1), pick } }) : [] }
    }),
  }),
  draw(p, { W, H, i, t, m, accent }) {
    const cur = m.rows[i], u = ease(t)
    p.rect(10, 10, W - 20, 62, { r: 12, fill: '#101117', stroke: INK.line })
    p.text('CONTEXT', 22, 26, { size: 9, weight: 700, anchor: 'start', fill: INK.faint })
    const toks = cur.ctx.split(/(?<=\s)/)
    let x = 22, y = 48
    toks.forEach((tok, k) => {
      const w = textWidth(tok.trim(), 12.5, true) + 10
      if (x + w > W - 22) { x = 22; y += 0 }
      const hue = HUES[k % HUES.length]
      p.rect(x, y - 13, w, 20, { r: 5, fill: alpha(hue, 0.16) })
      p.text(tok.trim(), x + w / 2, y + 2, { size: 12.5, mono: true, fill: INK.white, max: w })
      x += w + 4
    })
    if (x < W - 24) p.rect(x + 2, y - 12, 7, 17, { r: 2, fill: accent, op: 0.9 })
    if (cur.bars.length) {
      const top = 90, rh = Math.min(40, (H - top - (cur.note ? 40 : 10)) / cur.bars.length)
      const label = Math.min(150, Math.max(...cur.bars.map((b) => textWidth(b.word, 13, true))) + 14)
      const room = W - label - 92
      cur.bars.forEach((b, k) => {
        const by = top + k * rh, s = stagger(t, k, cur.bars.length, 0.7), c = b.pick ? accent : HUES[0]
        p.text(b.word, 18 + label, by + rh * 0.58, { size: 13, mono: true, weight: 700, anchor: 'end', max: label, fill: b.pick ? INK.white : INK.sub })
        p.rect(28 + label, by + rh * 0.18, room, rh * 0.62, { r: 6, fill: INK.panel })
        const w = Math.max(3, (room * b.v * s) / 100)
        if (b.pick) p.glow(28 + label, by + rh * 0.18, w, rh * 0.62, accent, 6)
        p.rect(28 + label, by + rh * 0.18, w, rh * 0.62, { r: 6, fill: b.pick ? accent : alpha(c, 0.4) })
        p.text(`${Math.round(b.v * s)}%`, 38 + label + w, by + rh * 0.6, { size: 11.5, mono: true, weight: 700, anchor: 'start', fill: b.pick ? INK.white : INK.sub })
      })
    }
    if (cur.note) p.chip(cur.note, W / 2, cur.bars.length ? H - 18 : H / 2 + 20, { color: accent, size: 11.5, max: W - 24, op: u })
  },
}

// ─── tank: a token budget as memory cells. `segs` names, `cap`, `marks` as Label@share; per step `10,30,40 ; status` in the units of cap ─────────
const tank = {
  hint: 'Every cell is a slice of the window. Colours show what is spending it.',
  parse: ({ segs, cap, unit = 'K tokens', marks = [], play }) => ({
    segs, cap, unit, marks: marks.map((s) => { const [label, at] = s.split('@'); return { label, at: +at } }),
    rows: play.map((s) => { const [v, note = ''] = fields(s); return { v: v.split(',').map(Number), note } }),
  }),
  draw(p, { W, H, narrow, i, t, m, accent }) {
    const { segs, cap, unit, marks, rows } = m, cur = rows[i], old = rows[i - 1] ?? { v: segs.map(() => 0) }, u = ease(t)
    const cols = narrow ? 20 : 32, rws = narrow ? 12 : 10, s = (W - 28) / cols, y0 = 72, n = cols * rws
    const now = segs.map((_, k) => lerp(old.v[k] ?? 0, cur.v[k] ?? 0, u))
    const used = now.reduce((a, b) => a + b, 0), pct = used / cap
    const heat = pct > 0.95 ? INK.bad : pct > 0.7 ? INK.warn : INK.ok
    p.text(`${Math.round(used)}`, 16, 42, { size: 30, weight: 700, mono: true, anchor: 'start', fill: INK.white })
    p.text(`/ ${cap} ${unit}`, 22 + textWidth(String(Math.round(used)), 30, true), 42, { size: 12, mono: true, anchor: 'start', fill: INK.faint })
    p.text(`${Math.round(pct * 100)}% full`, W - 16, 28, { size: 12, weight: 700, mono: true, anchor: 'end', fill: heat })
    p.rect(W - 136, 38, 120, 7, { r: 3.5, fill: INK.raised })
    p.rect(W - 136, 38, 120 * clamp(pct), 7, { r: 3.5, fill: heat })
    // Cells fill column by column, so a mark at 70% is a vertical line at 70%
    let k = 0
    now.forEach((v, seg) => {
      const oldEnd = (old.v[seg] ?? 0), count = Math.round((v / cap) * n)
      for (let c = 0; c < count && k < n; c++, k++) {
        const fresh = (c / n) * cap >= oldEnd
        p.rect(14 + Math.floor(k / rws) * s + 1.2, y0 + (k % rws) * s + 1.2, s - 2.4, s - 2.4, { r: 3, fill: HUES[seg % HUES.length], op: fresh ? 0.98 : 0.62 })
      }
    })
    for (; k < n; k++) p.rect(14 + Math.floor(k / rws) * s + 1.2, y0 + (k % rws) * s + 1.2, s - 2.4, s - 2.4, { r: 3, fill: INK.raised })
    marks.forEach(({ label, at }) => {
      const x = 14 + at * (W - 28)
      p.line(x, y0 - 8, x, y0 + rws * s + 4, { stroke: INK.warn, sw: 1.8, dash: '4 4' })
      p.text(label, x - 5, y0 - 5, { size: 10, weight: 700, anchor: 'end', fill: INK.warn, max: x - 20, halo: INK.bg })
    })
    let lx = 16
    const ly = y0 + rws * s + 22
    let row = 0
    segs.forEach((name, seg) => {
      const w = textWidth(name, 11) + 58
      if (lx + w > W - 8) { lx = 16; row++ }
      p.rect(lx, ly - 9 + row * 20, 11, 11, { r: 3, fill: HUES[seg % HUES.length] })
      p.text(name, lx + 17, ly + row * 20, { size: 11, anchor: 'start', fill: INK.sub })
      p.text(Math.round(now[seg]), lx + 22 + textWidth(name, 11), ly + row * 20, { size: 11, mono: true, weight: 700, anchor: 'start', fill: INK.white })
      lx += w
    })
    if (cur.note) p.chip(cur.note, W / 2, Math.min(H - 16, ly + row * 20 + 28), { color: accent, size: 11.5, max: W - 24, op: u })
  },
}

export default { belt, code, tape, links, log, slots, chat, dist, tank }
