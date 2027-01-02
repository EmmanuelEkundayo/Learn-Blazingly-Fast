/** Scenes about who talks to whom and what happens next: sequence, net, racks, loop, road, fsm. */
import { HUES, INK, alpha, arcPath, boxEdge, clamp, curve, ease, guessIcon, lerp, parseNode, polar, stagger, textWidth } from './kit.js'

/** `_` stands for a space inside a token, `__` for a real underscore. */
const words = (s) => s.replace(/_(_?)/g, (_, second) => (second ? '_' : ' '))

function dots(p, W, H, gap = 28) {
  for (let y = gap / 2; y < H; y += gap) for (let x = gap / 2; x < W; x += gap) p.circle(x, y, 0.8, { fill: INK.line })
}


// ─── sequence: `actors`, and per step `0>1 text | 1~0 reply | 2!0 blocked | 1>1 own work` ─────────
const sequence = {
  hint: 'Each column is one party. Time runs downward; dashed lines are replies.',
  parse({ actors, play }) {
    const msgs = play.flatMap((line, step) => line.split(' | ').map((m) => {
      const [, a, how, b, text] = m.trim().match(/^(\d+)([>~!])(\d+)\s*(.*)$/)
      return { step, a: +a, b: +b, how, text }
    }))
    return { actors: actors.map(parseNode), msgs }
  },
  draw(p, { W, H, narrow, i, t, m, accent }) {
    const { actors, msgs } = m
    const edge = narrow ? 42 : 64
    const xs = actors.map((_, k) => lerp(edge, W - edge, actors.length > 1 ? k / (actors.length - 1) : 0.5))
    const busy = new Set(msgs.filter((x) => x.step === i).flatMap((x) => [x.a, x.b]))
    const top = 88
    const row = Math.min(44, (H - top - 8) / msgs.length)

    actors.forEach((a, k) => {
      p.line(xs[k], 74, xs[k], H - 6, { stroke: INK.wire, dash: '3 5' })
      p.tile(a.icon, xs[k], 26, { size: 36, label: a.label, color: HUES[k % HUES.length], hot: busy.has(k), max: (W - 20) / actors.length })
    })
    msgs.forEach((x, k) => {
      if (x.step > i) return
      const now = x.step === i
      const same = msgs.filter((y) => y.step === i)
      const u = now ? stagger(t, same.indexOf(x), same.length) : 1
      const y = top + (k + 0.62) * row
      const color = x.how === '!' ? INK.bad : now ? accent : INK.faint
      const ink = now ? INK.text : INK.faint
      const [xa, xb] = [xs[x.a], xs[x.b]]
      if (now) p.rect(6, y - row * 0.66, W - 12, row * 0.94, { r: 6, fill: alpha(accent, 0.06) })
      if (x.a === x.b) {
        const dir = xa > W * 0.6 ? -1 : 1
        p.rect(xa - 5, y - row * 0.42, 10, row * 0.7, { r: 3, fill: now ? accent : INK.raised, stroke: color })
        p.text(x.text, xa + dir * 14, y + 2, { size: 11, mono: true, fill: ink, anchor: dir > 0 ? 'start' : 'end', max: dir > 0 ? W - xa - 22 : xa - 22, op: u, halo: INK.bg })
        return
      }
      const dir = Math.sign(xb - xa)
      const c = curve(xa + dir * 4, y, xb - dir * 5, y)
      const end = x.how === '!' ? u * 0.55 : u
      p.path(c.upTo(end), { stroke: color, sw: now ? 2 : 1.2, dash: x.how === '~' ? '5 4' : undefined })
      const [hx, hy] = c.at(end)
      if (x.how === '!') {
        p.circle(hx, hy, 8, { fill: INK.bg, stroke: INK.bad, sw: 1.5 })
        p.icon('x', hx, hy, 10, { stroke: INK.bad, sw: 3 })
      } else {
        p.arrowHead(hx, hy, dir > 0 ? 0 : Math.PI, 8, color)
        if (now && u >= 1) p.flow(c, { fill: INK.white, r: 2.4, dur: 1.4 })
      }
      // Every message has a row to itself, so its text may be wider than its arrow
      const tw = Math.min(textWidth(x.text, 11, true), W - 16)
      p.text(x.text, clamp((xa + xb) / 2, tw / 2 + 8, W - tw / 2 - 8), y - 6, { size: 11, mono: true, fill: ink, max: W - 16, halo: INK.bg })
    })
  },
}

// ─── net: `nodes` as icon:Label|sub@x,y, optional `zones` as Label@x0,y0,x1,y1, and per step
//     `0>1 1~0=reply 1!2 *3 +4 -5 ?6 #7 2=badge_text` (hop, reply, blocked, hot, ok, bad, warn, dim, badge) ─────────
const net = {
  hint: 'Dots are requests in motion. Dashed is a reply, red is refused or down.',
  // More than four columns become more than four rows on a phone, which need more height to keep their labels apart
  size({ nodes }, narrow) {
    const columns = Math.max(...nodes.map((n) => n.x)) - Math.min(...nodes.map((n) => n.x))
    return narrow && columns > 3 ? { W: 360, H: 400 + Math.round((columns - 3) * 120) } : null
  },
  parse({ nodes, zones = [], links = [], play }) {
    const steps = play.map((line) => {
      const s = { hops: [], state: {}, badge: {} }
      for (const tok of line.split(/\s+/).filter(Boolean)) {
        let q
        if ((q = tok.match(/^(\d+)([>~!])(\d+)(?:=(.+))?$/))) s.hops.push({ a: +q[1], how: q[2], b: +q[3], text: q[4] && words(q[4]) })
        else if ((q = tok.match(/^([*+\-?#])(\d+)$/))) s.state[q[2]] = { '*': 'hot', '+': 'ok', '-': 'bad', '?': 'warn', '#': 'off' }[q[1]]
        else if ((q = tok.match(/^(\d+)=(.+)$/))) s.badge[q[1]] = words(q[2])
        else throw new Error(`net: cannot read "${tok}"`)
      }
      return s
    })
    const wires = new Map()
    for (const h of [...links.map((l) => { const [a, b] = l.split('-').map(Number); return { a, b } }), ...steps.flatMap((s) => s.hops)]) {
      if (h.a !== h.b) wires.set([h.a, h.b].sort((x, y) => x - y).join('-'), [h.a, h.b])
    }
    return {
      nodes: nodes.map(parseNode), steps, wires: [...wires.values()],
      zones: zones.map((z) => { const [label, box] = z.split('@'); return { label, box: box.split(',').map(Number) } }),
    }
  },
  draw(p, { W, H, narrow, i, t, m, accent }) {
    const { nodes, steps, wires, zones } = m
    const { hops, state, badge } = steps[i]
    dots(p, W, H)
    const range = (axis) => { const v = nodes.map((n) => n[axis]); return [Math.min(...v), Math.max(...v)] }
    const [xs, ys] = [range('x'), range('y')], mx = xs[1] - xs[0]
    const part = (v, [lo, hi]) => (hi > lo ? (v - lo) / (hi - lo) : 0.5)
    // Phones read top to bottom, so the picture turns with them
    const place = (x, y) => {
      const [u, v] = narrow ? [part(y, ys), part(x, xs)] : [part(x, xs), part(y, ys)]
      return [lerp(56, W - 56, u), lerp(44, H - 58, v)]
    }
    const at = nodes.map((n) => place(n.x, n.y))
    const size = narrow && mx > 3 ? 34 : 42
    const hotIds = new Set(hops.flatMap((h) => [h.a, h.b]))

    zones.forEach(({ label, box: [x0, y0, x1, y1] }, k) => {
      const [ax, ay] = place(x0, y0), [bx, by] = place(x1, y1)
      const c = HUES[(k + 2) % HUES.length]
      const pad = [Math.min(46, ax - 3, W - bx - 3), 36]
      p.rect(ax - pad[0], ay - pad[1], bx - ax + pad[0] * 2, by - ay + pad[1] + 52, { r: 14, fill: alpha(c, 0.05), stroke: alpha(c, 0.45), dash: '5 5' })
      p.text(label, (ax + bx) / 2, (ay + by) / 2 + 24, { size: 10, weight: 700, fill: c, max: Math.max(bx - ax, 14) + pad[0] * 2 - 12 })
    })
    const cut = (a, b, bend) => {
      const [x1, y1] = at[a], [x2, y2] = at[b]
      const len = Math.hypot(x2 - x1, y2 - y1) || 1
      const [ux, uy] = [(x2 - x1) / len, (y2 - y1) / len]
      const gap = (d) => size / 2 + 5 + (d > 0.5 ? 26 * d : 0) // leave room for the label under a tile
      return curve(x1 + ux * gap(uy), y1 + uy * gap(uy), x2 - ux * gap(-uy), y2 - uy * gap(-uy), bend)
    }
    for (const [a, b] of wires) p.path(cut(a, b, 0).d, { stroke: INK.wire, sw: 1.2 })
    hops.forEach((h, k) => {
      const u = stagger(t, k, hops.length, 0.6)
      const both = hops.some((o) => o.a === h.b && o.b === h.a)
      const bend = both ? 9 : 0, c = cut(h.a, h.b, bend)
      const color = h.how === '!' ? INK.bad : h.how === '~' ? INK.ok : accent
      const end = h.how === '!' ? u * 0.5 : u
      p.path(c.upTo(end), { stroke: color, sw: 2.2, dash: h.how === '~' ? '6 5' : undefined })
      const [hx, hy] = c.at(end)
      if (h.how === '!') {
        p.circle(hx, hy, 9, { fill: INK.bg, stroke: INK.bad, sw: 1.5 })
        p.icon('x', hx, hy, 11, { stroke: INK.bad, sw: 3 })
      } else {
        p.arrowHead(hx, hy, u < 1 ? Math.atan2(at[h.b][1] - at[h.a][1], at[h.b][0] - at[h.a][0]) : c.angle, 9, color)
        if (u >= 1) p.flow(c, { fill: INK.white, r: 2.8, n: 2, dur: 1.8 })
      }
      if (h.text) {
        let [lx, ly] = c.at(0.5)
        const max = narrow ? 156 : 176, cw = Math.min(max, textWidth(h.text, 10, true) + 14) / 2 + 4
        if (both) { // two labels on one road: each keeps to its own side
          const [dx, dy] = [at[h.b][0] - at[h.a][0], at[h.b][1] - at[h.a][1]], len = Math.hypot(dx, dy) || 1
          const aside = Math.abs(dy / len) > 0.5 ? cw : 6
          lx -= (dy / len) * aside
          ly += (dx / len) * aside
        }
        p.chip(h.text, clamp(lx, cw, W - cw), ly - (h.how === '!' ? 20 : 0), { color, size: 10, op: u, max })
      }
    })
    nodes.forEach((n, k) => {
      const s = state[k]
      const color = { ok: INK.ok, bad: INK.bad, warn: INK.warn }[s] ?? accent
      const lit = s ? s !== 'off' : hotIds.has(k)
      p.tile(n.icon, ...at[k], { size, color, hot: lit, round: n.icon === 'user' || n.icon === 'users', label: n.label, sub: n.sub, max: narrow ? 92 : Math.min(118, (W - 60) / (mx || 1)), op: s === 'off' ? 0.35 : 1 })
      if (s === 'ok' || s === 'bad') {
        p.circle(at[k][0] + size / 2 - 2, at[k][1] - size / 2 + 2, 8, { fill: color })
        p.icon(s === 'ok' ? 'check' : 'x', at[k][0] + size / 2 - 2, at[k][1] - size / 2 + 2, 11, { stroke: INK.bg, sw: 3.5 })
      }
    })
    for (const [k, text] of Object.entries(badge)) {
      const w = textWidth(text, 10.5, true) + 14
      const x = clamp(at[k][0], w / 2 + 4, W - w / 2 - 4)
      p.chip(text, x, at[k][1] - size / 2 - 11 + (1 - ease(t)) * 6, { color: INK.warn, size: 10.5, op: ease(t), max: W - 10 })
    }
  },
}

// ─── racks: the default for architecture concepts that only list `layers` ─────────
const racks = {
  hint: 'Work moves tier by tier. The lit tier is doing the work right now.',
  parse: (_, { layers, steps }) => ({
    layers: layers.map((l) => ({ label: l.label, icon: guessIcon(l.label), items: l.items ?? [] })),
    active: steps.map((s) => s.active_layer ?? -1),
  }),
  draw(p, { W, H, narrow, i, t, m, accent }) {
    const { layers, active } = m
    const n = layers.length, on = active[i]
    dots(p, W, H)
    const box = layers.map((_, k) => narrow
      ? { x: 14, y: 8 + (k * (H - 8)) / n, w: W - 28, h: (H - 8) / n - 12 }
      : { x: 12 + (k * (W - 24)) / n + 7, y: 36, w: (W - 24) / n - 14, h: H - 72 })
    layers.forEach((l, k) => {
      const b = box[k], hot = on === k || on === -1, c = HUES[k % HUES.length]
      if (on === k) p.glow(b.x, b.y, b.w, b.h, c, 12)
      p.rect(b.x, b.y, b.w, b.h, { r: 12, fill: INK.panel, stroke: on === k ? c : INK.wire, sw: on === k ? 2 : 1.2 })
      const [ix, iy] = narrow ? [b.x + 24, b.y + b.h / 2] : [b.x + b.w / 2, b.y + 28]
      p.icon(l.icon, ix, iy, 24, { stroke: hot ? c : INK.faint })
      if (narrow) p.text(l.label, b.x + 44, b.y + b.h / 2 + 4, { size: 12, weight: 700, anchor: 'start', max: 96, fill: hot ? INK.white : INK.sub })
      else p.text(l.label, ix, b.y + 58, { size: 12, weight: 700, max: b.w - 8, fill: hot ? INK.white : INK.sub })
      l.items.forEach((item, j) => {
        const lit = on === k ? stagger(t, j, l.items.length) : 0
        const [x, y, w] = narrow
          ? [b.x + 146 + (j % 2) * ((b.w - 152) / 2), b.y + 8 + Math.floor(j / 2) * 24, (b.w - 152) / 2 - 4]
          : [b.x + 7, b.y + 72 + j * 32, b.w - 14]
        p.rect(x, y, w, narrow ? 20 : 26, { r: 5, fill: lit ? alpha(c, 0.18 * lit) : INK.raised, stroke: lit ? alpha(c, lit) : INK.line })
        p.text(item, x + w / 2, y + (narrow ? 14 : 17), { size: 10, mono: true, max: w - 6, fill: lit > 0.5 ? INK.white : INK.sub })
      })
      if (k < n - 1) {
        const b2 = box[k + 1]
        const c1 = narrow ? curve(W / 2, b.y + b.h, W / 2, b2.y) : curve(b.x + b.w, b.y + b.h / 2, b2.x, b2.y + b2.h / 2)
        const live = on === k + 1 || on === -1
        p.path(c1.d, { stroke: live ? accent : INK.wire, sw: live ? 2.4 : 1.4 })
        if (live) p.flow(c1, { fill: INK.white, r: 3, dur: 0.9 })
      }
    })
  },
}

// ─── loop: steps on a wheel; `icons`, and per step an example shown in the middle ─────────
const loop = {
  hint: 'Each lap repeats the same stages. The comet marks where you are.',
  parse: ({ icons = [], play = [] }) => ({ icons, play }),
  draw(p, { W, H, narrow, i, t, n, steps, m, accent }) {
    const cx = W / 2, cy = H / 2, R = narrow ? 128 : Math.min(118, H * 0.36)
    const angle = (k) => -90 + (360 * k) / n
    for (let d = 0; d < 360; d += 6) {
      const [x1, y1] = polar(cx, cy, R - 34, d), [x2, y2] = polar(cx, cy, R - (d % 30 ? 38 : 43), d)
      p.line(x1, y1, x2, y2, { stroke: INK.line })
    }
    p.circle(cx, cy, R, { stroke: INK.wire, sw: 2 })
    const from = i ? angle(i - 1) : angle(0) - 40
    const head = lerp(from, angle(i), ease(t))
    if (i) p.path(arcPath(cx, cy, R, angle(0), Math.min(from, 269)), { stroke: alpha(accent, 0.35), sw: 3 })
    for (let k = 0; k < 10; k++) {
      const a1 = head - k * 4, a0 = a1 - 4
      if (a1 > from - 30) p.path(arcPath(cx, cy, R, a0, a1), { stroke: accent, sw: 5 - k * 0.4, op: 1 - k * 0.1 })
    }
    const next = arcPath(cx, cy, R, angle(i) + 14, angle(i + 1) - 14)
    p.flow({ d: next, at: (u) => polar(cx, cy, R, lerp(angle(i) + 14, angle(i + 1) - 14, u)) }, { fill: accent, r: 2.4, n: 2, dur: 1.8 })
    steps.forEach((s, k) => {
      const [x, y] = polar(cx, cy, R, angle(k)), now = k === i, c = now ? accent : k < i ? alpha(accent, 0.6) : INK.wire
      if (now) p.circle(x, y, 29, { fill: alpha(accent, 0.16) })
      p.circle(x, y, 22, { fill: INK.panel, stroke: c, sw: now ? 2.5 : 1.4 })
      p.icon(m.icons[k] ?? guessIcon(s.label), x, y, 20, { stroke: now ? INK.white : k < i ? INK.sub : INK.faint })
      if (narrow) return
      const [lx, ly] = polar(cx, cy, R + 32, angle(k)), side = Math.cos((angle(k) * Math.PI) / 180)
      const [anchor, max] = Math.abs(side) < 0.15 ? ['middle', 170] : side > 0 ? ['start', W - lx - 6] : ['end', lx - 6]
      const dy = Math.abs(side) < 0.15 ? (Math.sin((angle(k) * Math.PI) / 180) < 0 ? 2 : 8) : 0
      p.text(s.label, lx, ly + dy, { size: 12.5, weight: 700, anchor, max, fill: now ? INK.white : INK.sub })
      if (Math.abs(side) >= 0.15) p.text(s.sub, lx, ly + dy + 15, { size: 10, mono: true, anchor, max, fill: now ? accent : INK.faint })
    })
    const room = (R - 44) * 1.8
    p.text(`${i + 1}/${n}`, cx, cy - 32, { size: 11, mono: true, fill: accent, weight: 700 })
    p.block(steps[i].label, cx, cy - 12, { size: 15, weight: 700, max: room, lines: 2, fill: INK.white })
    p.block(m.play[i] || steps[i].sub, cx, cy + 16, { size: 10.5, mono: true, max: room, lines: 4, fill: INK.sub, op: ease(t) })
  },
}

// ─── road: the default for plain processes; `icons` per stop ─────────
const road = {
  hint: 'Follow the path. Lit stops are behind you, the big one is now.',
  parse: ({ icons = [] }) => ({ icons }),
  draw(p, { W, H, narrow, i, t, n, steps, m, accent }) {
    const at = steps.map((_, k) => narrow
      ? [W / 2 + (k % 2 ? 1 : -1) * 78, lerp(34, H - 54, n > 1 ? k / (n - 1) : 0.5)]
      : [lerp(58, W - 58, n > 1 ? k / (n - 1) : 0.5), H / 2 + (k % 2 ? 1 : -1) * 46])
    const seg = (a, b, u = 1) => {
      const [x1, y1] = at[a], [x2, y2] = at[b]
      const c = narrow ? [x1, (y1 + y2) / 2, x2, (y1 + y2) / 2] : [(x1 + x2) / 2, y1, (x1 + x2) / 2, y2]
      const pt = (s) => { const v = 1 - s; const f = (p0, p1, p2, p3) => v * v * v * p0 + 3 * v * v * s * p1 + 3 * v * s * s * p2 + s * s * s * p3; return [f(x1, c[0], c[2], x2), f(y1, c[1], c[3], y2)] }
      let d = `M${x1},${y1}`
      for (let s = 1; s <= 16; s++) { const [x, y] = pt((s / 16) * u); d += `L${x.toFixed(1)},${y.toFixed(1)}` }
      return { d, at: pt }
    }
    for (let k = 1; k < n; k++) {
      p.path(seg(k - 1, k).d, { stroke: INK.raised, sw: 16 })
      p.path(seg(k - 1, k).d, { stroke: INK.wire, sw: 1.4, dash: '6 8' })
    }
    for (let k = 1; k <= i; k++) p.path(seg(k - 1, k, k === i ? ease(t) : 1).d, { stroke: alpha(accent, 0.85), sw: 4 })
    if (i < n - 1) p.flow(seg(i, i + 1), { fill: accent, r: 2.6, n: 2, dur: 2 })
    steps.forEach((s, k) => {
      const [x, y] = at[k], now = k === i, done = k < i, u = now ? ease(t) : 1
      const size = now ? lerp(38, 54, u) : 36
      const c = now ? accent : done ? alpha(accent, 0.7) : INK.wire
      if (now) p.glow(x - size / 2, y - size / 2, size, size, accent, size / 2)
      p.circle(x, y, size / 2, { fill: INK.panel, stroke: c, sw: now ? 2.5 : 1.4 })
      p.icon(m.icons[k] ?? guessIcon(`${s.label} ${s.sub}`), x, y, size * 0.46, { stroke: now ? INK.white : done ? INK.sub : INK.faint })
      const up = narrow ? null : k % 2 === 0
      const ink = now ? INK.white : done ? INK.sub : INK.faint
      if (narrow) {
        const right = k % 2 === 0
        p.text(s.label, x + (right ? 36 : -36), y, { size: 12.5, weight: 700, anchor: right ? 'start' : 'end', max: 170, fill: ink })
        p.text(s.sub, x + (right ? 36 : -36), y + 15, { size: 10, mono: true, anchor: right ? 'start' : 'end', max: 170, fill: now ? accent : INK.faint })
      } else {
        const max = Math.min(190, (2 * (W - 40)) / n)
        const lx = clamp(x, max / 2 + 4, W - max / 2 - 4)
        const ly = up ? y - 52 : y + 46
        p.text(s.label, Math.abs(lx - x) > 20 && textWidth(s.label, 12.5, false, 700) < 100 ? x : lx, ly, { size: 12.5, weight: 700, max, fill: ink })
        p.text(s.sub, Math.abs(lx - x) > 20 && textWidth(s.sub, 10, true) < 100 ? x : lx, ly + 15, { size: 10, mono: true, max, fill: now ? accent : INK.faint })
      }
    })
  },
}

// ─── fsm: `states`, `transitions` and `steps` from the config ─────────
const fsm = {
  hint: 'The system is in exactly one state at a time. Arrows are the only legal moves.',
  parse: ({ icons = [] }, { states, transitions = [], steps }) => ({ states, transitions, icons, active: steps.map((s) => states.findIndex((x) => x.id === s.active_state)), via: steps.map((s) => s.active_transition) }),
  draw(p, { W, H, narrow, i, t, m, accent }) {
    const { states, transitions, active, via, icons } = m
    const n = states.length, bw = narrow ? 128 : 150, bh = 50
    dots(p, W, H)
    const at = states.map((_, k) => {
      const a = n === 3 ? [-90, 30, 150][k] : n === 2 ? k * 180 + 180 : -135 + (360 * k) / n
      return [W / 2 + Math.cos((a * Math.PI) / 180) * (W / 2 - bw / 2 - 8) * (n === 4 ? 1.3 : 1.05), H / 2 + (n === 3 ? 20 : 0) + Math.sin((a * Math.PI) / 180) * (H / 2 - bh / 2 - (n === 3 ? 28 : 14)) * (n === 4 ? 1.25 : 1)]
        .map((v, axis) => clamp(v, axis ? bh / 2 + 14 : bw / 2 + 6, axis ? H - bh / 2 - 14 : W - bw / 2 - 6))
    })
    const idx = Object.fromEntries(states.map((s, k) => [s.id, k]))
    const cur = active[i], prev = i ? active[i - 1] : cur
    const link = (a, b) => {
      const back = transitions.some((o) => idx[o.from] === b && idx[o.to] === a)
      const bend = back ? 16 : 5
      const [ax, ay] = at[a], [bx, by] = at[b]
      const mid = curve(ax, ay, bx, by, bend).at(0.5)
      const e1 = boxEdge(ax, ay, bw, bh, mid[0], mid[1]), e2 = boxEdge(bx, by, bw, bh, mid[0], mid[1], 6)
      return curve(...e1, ...e2, bend)
    }
    const labels = []
    transitions.forEach((tr) => {
      const a = idx[tr.from], b = idx[tr.to]
      if (a === undefined || b === undefined) return
      const live = via[i] ? via[i].from === tr.from && via[i].to === tr.to : a === prev && b === cur && prev !== cur
      const color = live ? accent : INK.wire
      if (a === b) {
        const [x, y] = at[a]
        p.path(`M${x - 14},${y - bh / 2}C${x - 34},${y - bh} ${x + 34},${y - bh} ${x + 14},${y - bh / 2}`, { stroke: color, sw: live ? 2.4 : 1.4 })
        labels.push([tr.label, x, y - bh / 2 - 24, live])
        return
      }
      const c = link(a, b)
      p.path(c.d, { stroke: color, sw: live ? 2.6 : 1.4 })
      p.arrowHead(...c.at(1), c.angle, live ? 10 : 8, color)
      if (live) p.flow(c, { fill: INK.white, r: 3, n: 2, dur: 1.6 })
      labels.push([tr.label, ...c.at(0.42), live])
    })
    states.forEach((s, k) => {
      const [x, y] = at[k], now = k === cur, c = HUES[k % HUES.length]
      if (now) p.glow(x - bw / 2, y - bh / 2, bw, bh, c, 25)
      p.rect(x - bw / 2, y - bh / 2, bw, bh, { r: 25, fill: now ? alpha(c, 0.2) : INK.panel, stroke: now ? c : INK.wire, sw: now ? 2.4 : 1.4 })
      if (now) p.rect(x - bw / 2 - 5, y - bh / 2 - 5, bw + 10, bh + 10, { r: 30, stroke: alpha(c, 0.5 * ease(t)), dash: '3 5' })
      p.icon(icons[k] ?? guessIcon(`${s.label} ${s.sub ?? ''}`), x - bw / 2 + 22, y, 18, { stroke: now ? c : INK.faint })
      const two = textWidth(s.sub ?? '', 9.5, true) > bw - 46
      p.text(s.label, x - bw / 2 + 38, y + (two ? -7 : s.sub ? -2 : 4), { size: 12.5, weight: 700, anchor: 'start', max: bw - 46, fill: now ? INK.white : INK.sub })
      if (s.sub) p.block(s.sub, x - bw / 2 + 38, y + (two ? 6 : 13), { size: 9.5, lh: 1.2, lines: 2, mono: true, anchor: 'start', max: bw - 46, fill: now ? c : INK.faint })
    })
    labels.forEach(([s, x, y, live]) => s && p.chip(s, clamp(x, 50, W - 50), y, { color: live ? accent : INK.faint, size: 10, max: narrow ? 100 : 150, fill: INK.bg }))
    if (prev !== cur && t < 1) {
      const [x, y] = link(prev, cur).at(ease(t))
      p.circle(x, y, 9, { fill: accent })
      p.circle(x, y, 15, { fill: alpha(accent, 0.25) })
    }
  },
}

export default { sequence, net, racks, loop, road, fsm }
