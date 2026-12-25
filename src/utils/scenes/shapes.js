/** Scenes with a shape of their own: git, onion, slabs, gantt, versus, quorum, plot, stairs, pyramid, page, ring, conv, noise. */
import { INK, HUES, TONES, alpha, arcPath, clamp, curve, ease, fields, guessIcon, lerp, parseNode, polar, rowsOf, stagger, textWidth, wrap } from './kit.js'

const list = (s) => (s ?? '').split(/\s+/).filter(Boolean)

// ─── git: `lanes`, `commits` as id:note@col,lane<parent+parent; per step `ids (*new ~faded) ; tag=id … ; command` ─────────
const git = {
  hint: 'Circles are commits, lines point back to parents. Tags are branch names.',
  parse: ({ lanes, commits, play }) => ({
    lanes,
    commits: commits.map((s) => {
      const [, id, note, x, y, up] = s.match(/^([^:@]+)(?::([^@]*))?@([\d.]+),(\d+)(?:<(.+))?$/)
      return { id, note, x: +x, y: +y, parents: up ? up.split('+') : [] }
    }),
    rows: play.map((s) => {
      const [ids, tags = '', cmd = ''] = fields(s)
      return {
        show: Object.fromEntries(list(ids).map((x) => (/^[*~]/.test(x) ? [x.slice(1), x[0] === '*' ? 'new' : 'old'] : [x, 'on']))),
        tags: list(tags).map((x) => x.split('=')), cmd,
      }
    }),
  }),
  draw(p, { W, H, i, t, m, accent }) {
    const { lanes, commits, rows } = m, cur = rows[i], old = rows[i - 1], u = ease(t)
    const mx = Math.max(...commits.map((c) => c.x))
    const y0 = 86, dy = lanes.length > 1 ? (H - y0 - 96) / (lanes.length - 1) : 0
    const at = (c) => [lerp(84, W - 40, mx ? c.x / mx : 0), y0 + c.y * dy]
    const byId = Object.fromEntries(commits.map((c) => [c.id, c]))
    lanes.forEach((name, k) => {
      const y = y0 + k * dy
      p.line(70, y, W - 14, y, { stroke: INK.line, dash: '2 7' })
      p.text(name, 12, y + 4, { size: 11, mono: true, weight: 700, anchor: 'start', fill: HUES[k], max: 60 })
    })
    commits.forEach((c) => {
      const how = cur.show[c.id]
      if (!how) return
      c.parents.forEach((q) => {
        if (!cur.show[q]) return
        const [x1, y1] = at(byId[q]), [x2, y2] = at(c)
        const link = curve(x1, y1, x2, y2, y1 === y2 ? 0 : (y2 > y1 ? -1 : 1) * 10)
        p.path(link.upTo(how === 'new' ? u : 1), { stroke: how === 'old' ? INK.wire : HUES[Math.max(c.y, byId[q].y)], sw: 3, dash: how === 'old' ? '4 5' : undefined })
      })
    })
    commits.forEach((c) => {
      const how = cur.show[c.id]
      if (!how) return
      const [x, y] = at(c), color = HUES[c.y], r = how === 'new' ? lerp(4, 17, u) : 15
      p.fade(how === 'old' ? 0.4 : 1, () => {
        if (how === 'new') p.circle(x, y, r + 7, { fill: alpha(color, 0.2) })
        p.circle(x, y, r, { fill: how === 'new' ? color : INK.panel, stroke: color, sw: 2.4, dash: how === 'old' ? '3 3' : undefined })
        p.text(c.id, x, y + 4, { size: 11, mono: true, weight: 700, max: 27, fill: how === 'new' ? INK.bg : INK.text })
        p.text(c.note, x, y + 32, { size: 10, fill: how === 'new' ? INK.text : INK.faint, max: Math.min(110, (W - 124) / (mx || 1) + 14), halo: INK.bg })
      })
    })
    const stack = {}
    cur.tags.forEach(([name, id]) => {
      const c = byId[id]
      if (!c) return
      const was = old?.tags.find((x) => x[0] === name)?.[1]
      const [x1, y1] = at(byId[was] ?? c), [x2, y2] = at(c)
      const lvl = (stack[id] = (stack[id] ?? -1) + 1)
      p.chip(name, lerp(x1, x2, u), lerp(y1, y2, u) - 34 - lvl * 23, { color: name === 'HEAD' ? INK.warn : HUES[Math.max(0, lanes.indexOf(name))], size: 10.5 })
    })
    if (cur.cmd) {
      p.rect(12, H - 42, W - 24, 32, { r: 8, fill: '#08090c', stroke: INK.line })
      p.text('$', 26, H - 22, { size: 12, mono: true, weight: 700, fill: accent })
      p.text(cur.cmd.slice(0, Math.ceil(cur.cmd.length * clamp(t * 1.5))), 38, H - 22, { size: 12, mono: true, anchor: 'start', max: W - 60, fill: INK.text })
    }
  },
}

// ─── onion: `rings` from the inside out as icon:Label|items; per step `ring in|out|stay` or `-1` ─────────
const onion = {
  hint: 'The centre is protected. Outer rings may know about inner ones, never the reverse.',
  parse: ({ rings, play }) => ({ rings: rings.map(parseNode), rows: play.map((s) => { const [k, dir] = s.split(' '); return { k: +k, dir } }) }),
  draw(p, { W, H, narrow, i, t, m, accent }) {
    const { rings, rows } = m, { k: on, dir } = rows[i], n = rings.length, u = ease(t)
    const R = narrow ? 118 : H / 2 - 10, cx = narrow ? W / 2 : R + 16, cy = narrow ? R + 8 : H / 2
    const r = (k) => (R * (k + 1.25)) / (n + 0.25)
    for (let k = n - 1; k >= 0; k--) {
      const hot = k === on, c = HUES[k % HUES.length], grow = hot ? 3 * u : 0
      p.circle(cx, cy, r(k) + grow, { fill: INK.bg })
      p.circle(cx, cy, r(k) + grow, { fill: alpha(c, hot ? 0.3 : 0.07), stroke: hot ? c : alpha(c, 0.45), sw: hot ? 2.6 : 1.3 })
      const y = k ? cy - (r(k) + r(k - 1)) / 2 : cy
      p.icon(rings[k].icon, cx, k ? y : y - 3, k ? Math.min(17, (r(k) - r(k - 1)) * 0.6) : 28, { stroke: hot ? INK.white : alpha(c, 0.85) })
    }
    if (on >= 0 && dir !== 'stay') {
      const a = 35, far = polar(cx, cy, R + 4, a), near = polar(cx, cy, on ? (r(on) + r(on - 1)) / 2 : r(0) * 0.55, a)
      const c = dir === 'out' ? curve(...near, ...far, 0) : curve(...far, ...near, 0)
      p.path(c.upTo(u), { stroke: accent, sw: 2.6 })
      p.arrowHead(...c.at(u), c.angle, 10, accent)
      if (u >= 1) p.flow(c, { fill: INK.white, r: 3, dur: 1.4 })
    }
    const x0 = narrow ? 10 : cx + R + 22, w = W - x0 - 10, top = narrow ? cy + R + 14 : 12
    const h = (H - top - 8) / n
    rings.forEach((ring, idx) => {
      const k = n - 1 - idx // outermost first, like peeling
      const q = rings[k], hot = k === on, c = HUES[k % HUES.length], y = top + idx * h
      p.rect(x0, y, w, h - 7, { r: 9, fill: hot ? alpha(c, 0.18) : INK.panel, stroke: hot ? c : INK.line, sw: hot ? 1.8 : 1 })
      p.rect(x0, y, 4, h - 7, { r: 2, fill: c })
      const tall = h > 42
      p.text(q.label, x0 + 14, y + (tall ? h * 0.38 : h / 2 + 1), { size: 12.5, weight: 700, anchor: 'start', max: tall ? w - 20 : w * 0.45, fill: hot ? INK.white : INK.sub })
      p.text(q.sub, tall ? x0 + 14 : x0 + w - 8, y + (tall ? h * 0.38 + 16 : h / 2 + 1), { size: 10, mono: true, anchor: tall ? 'start' : 'end', max: tall ? w - 20 : w * 0.5, fill: hot ? c : INK.faint })
    })
  },
}

// ─── slabs: stacked plates, bottom first, as icon:Label|sub; per step the lit plates. `build` adds them as you go ─────────
const slabs = {
  hint: 'Plates stack from the bottom up. The lifted one is what this step is about.',
  parse: ({ slabs: s, build, play }) => ({ plates: s.map(parseNode), build, rows: play.map((x) => list(x).map(Number)) }),
  draw(p, { W, H, narrow, i, t, m }) {
    const { plates, build, rows } = m, hot = rows[i], n = plates.length, u = ease(t)
    const seen = build ? Math.max(-1, ...rows.slice(0, i + 1).flat()) : n - 1
    const before = build && i ? Math.max(-1, ...rows.slice(0, i).flat()) : build ? -1 : n - 1
    const hw = narrow ? 88 : 128, hh = hw * 0.36, cx = narrow ? 98 : 150
    const gap = Math.min(52, (H - hh * 2 - 44) / Math.max(1, n - 1)), th = 9, base = H - hh - 18
    const at = (k) => base - k * gap
    p.path(`M${cx - hw - 12},${base + th + 6}L${cx},${base + hh + th + 12}L${cx + hw + 12},${base + th + 6}`, { stroke: INK.line, sw: 1.2, dash: '4 5' })
    plates.forEach((q, k) => {
      if (k > seen) return
      const lit = hot.includes(k), fresh = k > before, c = HUES[k % HUES.length]
      const y = at(k) - (lit ? 7 * u : 0) - (fresh ? (1 - u) * 60 : 0)
      p.fade(fresh ? u : lit || !hot.length ? 1 : 0.55, () => {
        p.path(`M${cx - hw},${y}L${cx},${y + hh}L${cx},${y + hh + th}L${cx - hw},${y + th}Z`, { fill: INK.bg })
        p.path(`M${cx - hw},${y}L${cx},${y + hh}L${cx},${y + hh + th}L${cx - hw},${y + th}Z`, { fill: alpha(c, lit ? 0.75 : 0.32) })
        p.path(`M${cx + hw},${y}L${cx},${y + hh}L${cx},${y + hh + th}L${cx + hw},${y + th}Z`, { fill: INK.bg })
        p.path(`M${cx + hw},${y}L${cx},${y + hh}L${cx},${y + hh + th}L${cx + hw},${y + th}Z`, { fill: alpha(c, lit ? 0.5 : 0.2) })
        p.path(`M${cx},${y - hh}L${cx + hw},${y}L${cx},${y + hh}L${cx - hw},${y}Z`, { fill: INK.panel, stroke: lit ? c : alpha(c, 0.6), sw: lit ? 2.2 : 1.2 })
        p.path(`M${cx},${y - hh}L${cx + hw},${y}L${cx},${y + hh}L${cx - hw},${y}Z`, { fill: alpha(c, lit ? 0.35 : 0.1) })
        if (k === seen || lit) p.icon(q.icon, cx, y, 24, { stroke: lit ? INK.white : c })
      })
      const lx = cx + hw + (narrow ? 14 : 34), max = W - lx - 10, ly = at(k) + 2
      p.line(cx + hw + 3, y + 2, lx - 6, ly - 2, { stroke: lit ? c : INK.line, sw: lit ? 1.8 : 1 })
      p.fade(fresh ? u : 1, () => {
        if (lit) p.rect(lx - 6, ly - 19, max + 12, q.sub ? 38 : 26, { r: 8, fill: alpha(c, 0.13), stroke: alpha(c, 0.7) })
        p.text(q.label, lx + 3, ly - (q.sub ? 3 : -1), { size: 12.5, weight: 700, anchor: 'start', max: max - 6, fill: lit ? INK.white : INK.sub })
        p.text(q.sub, lx + 3, ly + 12, { size: 10, mono: true, anchor: 'start', max: max - 6, fill: lit ? c : INK.faint })
      })
    })
  },
}

// ─── gantt: `lanes`, `span`, `unit`, `bars` as lane,start,end,label,step[,tone]; per step `time ; note` ─────────
const gantt = {
  hint: 'Time runs left to right. The line is now; longer bars took longer.',
  parse: ({ lanes, span, unit = 'ms', bars, play }) => ({
    lanes, span, unit,
    bars: bars.map((s) => { const [lane, a, b, label, step, tone] = s.split(',').map((x) => x.trim()); return { lane: +lane, a: +a, b: +b, label, step: +step, tone } }),
    rows: play.map((s) => { const [now, note = ''] = fields(s); return { now: +now, note } }),
  }),
  draw(p, { W, H, narrow, i, t, m, accent }) {
    const { lanes, span, unit, bars, rows } = m, cur = rows[i], u = ease(t)
    const x0 = narrow ? 90 : 108, x1 = W - 16, X = (v) => lerp(x0, x1, v / span)
    const top = 40, bottom = H - (rows.some((r) => r.note) ? 50 : 14), lh = (bottom - top) / lanes.length
    const tick = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000].find((s) => span / s <= (narrow ? 5 : 9)) ?? span / 5
    for (let v = 0; v <= span + 1e-9; v += tick) {
      p.line(X(v), top - 6, X(v), bottom, { stroke: INK.line, dash: '2 5' })
      p.text(v ? v : `0 ${unit}`, X(v), top - 13, { size: 9.5, mono: true, fill: INK.faint })
    }
    lanes.forEach((name, k) => {
      const y = top + k * lh
      p.rect(6, y + 3, W - 12, lh - 6, { r: 9, fill: k % 2 ? '#101117' : INK.panel })
      p.rect(6, y + 3, 4, lh - 6, { r: 2, fill: HUES[k % HUES.length] })
      p.block(name, 17, y + lh / 2 + 4 - (textWidth(name, 11.5, false, 700) > x0 - 24 ? 7 : 0), { size: 11.5, weight: 700, anchor: 'start', max: x0 - 24, lines: 2, fill: INK.sub })
    })
    bars.forEach((b) => {
      if (b.step > i) return
      const fresh = b.step === i, c = TONES[b.tone] ?? HUES[b.lane % HUES.length]
      const y = top + b.lane * lh + 9, h = lh - 18, w = Math.max(5, (X(b.b) - X(b.a)) * (fresh ? u : 1))
      if (fresh) p.glow(X(b.a), y, w, h, c, 7)
      p.rect(X(b.a), y, w, h, { r: 7, fill: alpha(c, fresh ? 0.85 : 0.35), stroke: c, sw: 1.2 })
    })
    // Labels go on last, newest first: inside the bar, else beside it wherever nothing else is drawn
    const seen = bars.filter((b) => b.step <= i).sort((a, b) => b.step - a.step), taken = []
    seen.forEach((b) => {
      const fresh = b.step === i, [ax, bx] = [X(b.a), X(b.b)], y = top + b.lane * lh + lh / 2 + 4
      const wide = (s, size = 11) => textWidth(s, size, false, 700)
      const others = seen.filter((o) => o !== b && o.lane === b.lane).map((o) => [X(o.a), X(o.b)])
      const free = (from, to) => from >= x0 - 4 && to <= W - 2 && ![...others, ...taken.filter((s) => s[2] === b.lane)].some((o) => o[1] > from && o[0] < to)
      const look = { weight: 700, op: fresh ? u : 0.8 }, room = bx - ax - 5
      const half = Math.min(wide(b.label), room) / 2, hidden = others.some((o) => o[1] > (ax + bx) / 2 - half && o[0] < (ax + bx) / 2 + half)
      const lines = wrap(b.label, room, 10.5, false, 9)
      const fits = !hidden && (wide(b.label, 10) <= room ? 1 : lines.length * 13 < lh - 20 && lines.every((l) => wide(l, 10.5) <= room) ? lines.length : 0)
      if (fits) return p.block(b.label, (ax + bx) / 2, y - (fits - 1) * 6.5, { ...look, size: fits > 1 ? 10.5 : Math.min(11, (11 * room) / wide(b.label)), max: fits > 1 ? room : undefined, lines: fits, fill: fresh ? INK.bg : INK.text })
      const need = wide(b.label) + 8
      const spot = [[bx + 6, 1], [ax - 6, -1]].find(([x, d]) => (d > 0 ? free(x - 2, x + need) : free(x - need, x + 2)))
      if (!spot && !fresh) return
      const [x, d] = spot ?? [clamp((ax + bx) / 2, x0 + need / 2, W - 8 - need / 2), 0]
      const [from, to] = d > 0 ? [x, x + need] : d ? [x - need, x] : [x - need / 2, x + need / 2]
      taken.push([from, to, b.lane])
      if (!d) p.rect(from, y - 12, need, 17, { r: 5, fill: INK.bg, op: 0.85 * u })
      p.text(b.label, x, y, { ...look, size: 11, anchor: d > 0 ? 'start' : d ? 'end' : 'middle', fill: INK.text, halo: INK.bg })
    })
    const nx = X(lerp(i ? rows[i - 1].now : 0, cur.now, u))
    p.line(nx, top - 8, nx, bottom, { stroke: accent, sw: 2.2 })
    p.path(`M${nx - 6},${top - 12}L${nx + 6},${top - 12}L${nx},${top - 3}Z`, { fill: accent })
    if (cur.note) p.chip(cur.note, W / 2, H - 24, { color: accent, size: 11.5, max: W - 24, op: u })
  },
}

// ─── versus: `sides` as icon:Title|tagline, `rows` as `Metric: 8 text | 2 text` (0–10 bar); per step `side,side ; rows shown ; verdict` ─────────
const versus = {
  hint: 'Same question, different answers. Longer bars mean more of that thing.',
  parse: ({ sides, rows, play }) => ({
    sides: sides.map(parseNode),
    rows: rows.map((s) => {
      const k = s.indexOf(': ')
      return { name: s.slice(0, k), cells: s.slice(k + 2).split(' | ').map((c) => { const [, v, text, tone] = c.match(/^(\d+)\s*(.*?)([+!]?)$/); return { v: +v, text, tone } }) }
    }),
    steps: play.map((s) => { const [on, n, note = ''] = fields(s); return { on: on.split(',').map(Number), n: +n, note } }),
  }),
  draw(p, { W, H, narrow, i, t, m, accent }) {
    const { sides, rows, steps } = m, { on, n, note } = steps[i], before = i ? steps[i - 1].n : 0, u = ease(t)
    const S = sides.length, gap = 10, cw = (W - 16 - gap * (S - 1)) / S, foot = steps.some((s) => s.note) ? 40 : 6
    const head = narrow ? 66 : 62, rh = (H - 16 - head - foot) / rows.length
    sides.forEach((side, k) => {
      const x = 8 + k * (cw + gap), lit = on.includes(k), c = HUES[k % HUES.length]
      if (lit) p.glow(x, 8, cw, H - 16 - foot, c, 14)
      p.rect(x, 8, cw, H - 12 - foot, { r: 14, fill: INK.panel, stroke: lit ? c : INK.line, sw: lit ? 2 : 1 })
      const ix = narrow || S > 3 ? x + cw / 2 : x + 26, mid = narrow || S > 3
      p.icon(side.icon, ix, mid ? 26 : 38, mid ? 20 : 26, { stroke: lit ? c : INK.faint })
      p.text(side.label, mid ? ix : x + 48, mid ? 50 : side.sub ? 35 : 43, { size: mid ? 12 : 14, weight: 700, anchor: mid ? 'middle' : 'start', max: mid ? cw - 10 : cw - 56, fill: lit ? INK.white : INK.sub })
      if (side.sub) p.text(side.sub, mid ? ix : x + 48, mid ? 63 : 50, { size: 10, mono: true, anchor: mid ? 'middle' : 'start', max: mid ? cw - 10 : cw - 56, fill: lit ? c : INK.faint })
      p.line(x + 10, 8 + head, x + cw - 10, 8 + head, { stroke: INK.line })
      rows.forEach((row, r) => {
        const cell = row.cells[k], y = 8 + head + r * rh, fresh = r >= before && r < n
        if (!cell) return
        if (r >= n) { // still to come: show the question, not the answer
          p.text(row.name, x + 12, y + rh * 0.34, { size: 10, anchor: 'start', fill: INK.faint, max: cw - 22, op: 0.6 })
          p.rect(x + 12, y + rh * 0.34 + 6, cw - 24, 5, { r: 2.5, fill: INK.raised, op: 0.6 })
          return
        }
        const s = fresh ? stagger(t, r - before, n - before) : 1, color = cell.tone === '!' ? INK.bad : cell.tone === '+' ? INK.ok : c
        p.text(row.name, x + 12, y + rh * 0.34, { size: 10, anchor: 'start', fill: INK.faint, max: cw - 22, op: s })
        p.rect(x + 12, y + rh * 0.34 + 6, cw - 24, 5, { r: 2.5, fill: INK.raised })
        p.rect(x + 12, y + rh * 0.34 + 6, Math.max(4, ((cw - 24) * cell.v * s) / 10), 5, { r: 2.5, fill: color, op: lit ? 1 : 0.5 })
        p.block(cell.text, x + (cw < 100 ? 8 : 12), y + rh * 0.34 + 25, { size: cw < 100 ? 10 : 11, weight: 600, anchor: 'start', fill: lit ? INK.text : INK.sub, max: cw - (cw < 100 ? 12 : 22), lines: Math.max(1, Math.floor((rh * 0.66 - 20) / 13)), op: s })
      })
    })
    if (note) p.chip(note, W / 2, H - 19, { color: accent, size: 11.5, max: W - 24, op: u })
  },
}

// ─── quorum: `nodes` names, `need`; per step `A A _ B x ; verdict` (_ silent, x down) ─────────
const quorum = {
  hint: 'Every node gets one vote. Nothing counts until the bar reaches the line.',
  parse: ({ nodes, need, play }) => ({ nodes, need, rows: play.map((s) => { const [v, verdict = ''] = fields(s); return { votes: list(v), verdict } }) }),
  draw(p, { W, H, i, t, m, accent }) {
    const { nodes, need, rows } = m, { votes, verdict } = rows[i], old = rows[i - 1], n = nodes.length
    const values = [...new Set(rows.flatMap((r) => r.votes))].filter((v) => !/^[_x]$/.test(v))
    const hue = (v) => HUES[values.indexOf(v) % HUES.length]
    const at = nodes.map((_, k) => [lerp(50, W - 50, n > 1 ? k / (n - 1) : 0.5), 52 + Math.abs(k - (n - 1) / 2) * 14])
    const top = 186, rh = Math.min(44, (H - top - 40) / values.length), x0 = 74, w = W - x0 - 24
    const lineX = x0 + (w * need) / n
    votes.forEach((v, k) => {
      const [x, y] = at[k], down = v === 'x', quiet = v === '_', c = down ? INK.bad : quiet ? INK.wire : hue(v)
      const fresh = !old || old.votes[k] !== v, u = fresh ? stagger(t, k, n) : 1
      p.tile('server', x, y, { size: 40, color: c, hot: !quiet, label: nodes[k], max: W / n - 6 })
      if (down) p.icon('x', x + 17, y - 17, 15, { stroke: INK.bad, sw: 3.4 })
      if (down || quiet) return
      const rank = votes.slice(0, k).filter((o) => o === v).length
      const c1 = curve(x, y + 42, x0 + (w * (rank + 0.5)) / n, top + values.indexOf(v) * rh + 4, 0)
      p.path(c1.d, { stroke: alpha(c, 0.3), sw: 1.3 })
      const [bx, by] = c1.at(u)
      if (u < 1) p.circle(bx, by, 8, { fill: c })
    })
    values.forEach((v, r) => {
      const y = top + r * rh, count = votes.filter((o) => o === v).length, win = count >= need
      p.text(v, x0 - 12, y + rh * 0.55, { size: 14, mono: true, weight: 700, anchor: 'end', fill: hue(v), max: 58 })
      p.rect(x0, y + 4, w, rh - 12, { r: 7, fill: INK.panel, stroke: INK.line })
      for (let k = 0; k < count; k++) p.rect(x0 + (w * k) / n + 3, y + 7, w / n - 6, rh - 18, { r: 5, fill: hue(v), op: stagger(t, k, count) * (win ? 1 : 0.55) })
      p.text(count, x0 + w - 10, y + rh * 0.55, { size: 12, mono: true, weight: 700, anchor: 'end', fill: win ? INK.white : INK.sub, halo: INK.panel })
    })
    p.line(lineX, top - 10, lineX, top + values.length * rh, { stroke: INK.warn, sw: 2, dash: '5 4' })
    p.text(`need ${need}`, lineX, top - 15, { size: 10.5, weight: 700, mono: true, fill: INK.warn, halo: INK.bg })
    if (verdict) p.chip(verdict, W / 2, H - 18, { color: /no |refus|unsafe|lost|fail/i.test(verdict) ? INK.bad : accent, size: 12, max: W - 24, op: ease(t) })
  },
}

// ─── plot: `x`, `y` labels, `ymax`, `series` as `Name: 1 2 3`, `line` as Label@value; per step `points shown ; note` ─────────
const plot = {
  hint: 'The curve is drawn as the story unfolds. The dashed line is the limit to watch.',
  parse: ({ x, y, ymax, series, line, play }) => ({
    x, y, ymax, line: line && { label: line.split('@')[0], v: +line.split('@')[1] },
    series: series.map((s) => { const [name, pts] = s.split(': '); return { name, pts: list(pts).map((v) => (v === '_' ? null : +v)) } }),
    rows: play.map((s) => { const [n, note = ''] = fields(s); return { n: +n, note } }),
  }),
  draw(p, { W, H, i, t, m, accent }) {
    const { x: xl, y: yl, ymax, line, series, rows } = m, cur = rows[i], u = ease(t)
    const foot = rows.some((r) => r.note) ? 44 : 8, x0 = 48, x1 = W - 20, y0 = H - foot - 28, y1 = 34
    const N = Math.max(...series.map((s) => s.pts.length)) - 1
    const X = (k) => lerp(x0, x1, k / N), Y = (v) => lerp(y0, y1, v / ymax)
    for (let k = 0; k <= 4; k++) {
      p.line(x0, lerp(y0, y1, k / 4), x1, lerp(y0, y1, k / 4), { stroke: INK.line, dash: k ? '2 6' : undefined })
      p.text(+((ymax * k) / 4).toFixed(ymax < 4 ? 2 : 0), x0 - 8, lerp(y0, y1, k / 4) + 3, { size: 9.5, mono: true, anchor: 'end', fill: INK.faint })
    }
    p.text(yl, x0 - 34, 16, { size: 10.5, weight: 600, anchor: 'start', fill: INK.sub })
    p.text(xl, x1, y0 + 18, { size: 10.5, weight: 600, anchor: 'end', fill: INK.sub })
    const upto = lerp(i ? rows[i - 1].n : 0, cur.n, u)
    series.forEach((s, k) => {
      const c = series.length === 1 ? accent : HUES[k % HUES.length]
      const at = (q) => { const a = Math.floor(q), b = Math.min(a + 1, s.pts.length - 1); return s.pts[a] === null || s.pts[b] === null ? s.pts[a] : lerp(s.pts[a], s.pts[b], q - a) }
      p.path('M' + s.pts.map((v, j) => (v === null ? null : `${X(j)},${Y(v)}`)).filter(Boolean).join('L'), { stroke: alpha(c, 0.22), sw: 1.4, dash: '3 5' })
      const first = s.pts.findIndex((v) => v !== null)
      if (upto > first) {
        const pts = []
        for (let j = first; j <= Math.floor(upto) && j < s.pts.length; j++) if (s.pts[j] !== null) pts.push([X(j), Y(s.pts[j])])
        const end = Math.min(upto, s.pts.length - 1)
        if (at(end) !== null) pts.push([X(end), Y(at(end))])
        const d = pts.map((q) => q.map((v) => v.toFixed(1)).join(',')).join('L')
        p.path(`M${pts[0][0]},${y0}L${d}L${pts.at(-1)[0]},${y0}Z`, { fill: alpha(c, 0.1) })
        p.path(`M${d}`, { stroke: c, sw: 2.8 })
        const [hx, hy] = pts.at(-1)
        p.circle(hx, hy, 10, { fill: alpha(c, 0.25) })
        p.circle(hx, hy, 5, { fill: c, stroke: INK.white, sw: 1.5 })
      }
      if (series.length > 1) {
        const lx = x0 - 18 + textWidth(yl, 10.5, false, 600) + k * 124
        p.rect(lx, 7, 10, 10, { r: 3, fill: c })
        p.text(s.name, lx + 15, 16, { size: 10.5, anchor: 'start', fill: INK.sub, max: 108 })
      }
    })
    if (line) {
      p.line(x0, Y(line.v), x1, Y(line.v), { stroke: INK.bad, sw: 1.8, dash: '7 5' })
      p.text(line.label, x0 + 8, Y(line.v) - 6, { size: 10.5, weight: 700, anchor: 'start', fill: INK.bad, halo: INK.bg })
    }
    if (cur.note) p.chip(cur.note, W / 2, H - 20, { color: accent, size: 11.5, max: W - 24, op: u })
  },
}

// ─── stairs: each step is a stair, higher is more; `icons`, per step a note that appears on it ─────────
const stairs = {
  hint: 'Each stair up adds more of the same thing.',
  parse: ({ icons = [], play = [], low, high }) => ({ icons, play, low, high }),
  draw(p, { W, H, narrow, i, t, n, steps, m, accent }) {
    const u = ease(t), sw = (W - 20) / n, y = (k) => lerp(H - 66, narrow ? 120 : 104, n > 1 ? k / (n - 1) : 0)
    steps.forEach((s, k) => {
      const x = 10 + k * sw, now = k === i, c = HUES[k % HUES.length], top = y(k)
      if (now) p.glow(x + 2, top, sw - 4, H - top - 8, c, 8)
      p.rect(x + 2, top, sw - 4, H - top - 8, { r: 8, fill: k <= i ? alpha(c, now ? 0.35 : 0.16) : INK.panel, stroke: now ? c : INK.line, sw: now ? 2 : 1 })
      p.block(s.label, x + sw / 2, top + 19, { size: 11.5, weight: 700, max: sw - 10, lines: 2, fill: now ? INK.white : k < i ? INK.sub : INK.faint })
      if (H - top > 72) p.block(s.sub, x + sw / 2, top + (textWidth(s.label, 11.5) > sw - 10 ? 50 : 36), { size: 9.5, mono: true, max: sw - 10, lines: 2, fill: now ? c : INK.faint })
      if (!now) p.icon(m.icons[k] ?? guessIcon(`${s.label} ${s.sub}`), x + sw / 2, top - 15, 16, { stroke: k < i ? INK.sub : INK.wire })
    })
    const cx = (k) => 10 + (k + 0.5) * sw, from = i ? i - 1 : 0
    const px = lerp(cx(from), cx(i), u), py = lerp(y(from), y(i), u) - 24 - Math.sin(u * Math.PI) * 26
    p.circle(px, py, 27, { fill: alpha(accent, 0.18) })
    p.circle(px, py, 20, { fill: INK.bg, stroke: accent, sw: 2.4 })
    p.icon(m.icons[i] ?? guessIcon(`${steps[i].label} ${steps[i].sub}`), px, py, 20, { stroke: INK.white })
    p.text(m.low, 14, 22, { size: 10.5, anchor: 'start', weight: 600, fill: INK.faint })
    if (m.play[i]) p.chip(m.play[i], W / 2, 22, { color: accent, size: 11.5, max: W - 130, op: u })
    p.text(m.high, W - 14, 22, { size: 10.5, anchor: 'end', weight: 600, fill: INK.faint })
  },
}

// ─── pyramid: `levels` bottom first as icon:Label|sub|speed%; per step `lit level ; note`, -1 for all ─────────
const pyramid = {
  hint: 'Wide layers are many and cheap. The narrow top is few and slow.',
  parse: ({ levels, play }) => ({ levels: levels.map((s) => { const [a, sub, cost] = s.split('|'); return { ...parseNode(a), sub, cost: +cost } }), rows: play.map((s) => { const [k, note] = fields(s); return { on: +k, note } }) }),
  draw(p, { W, H, narrow, i, t, m, accent }) {
    const { levels, rows } = m, { on, note } = rows[i], n = levels.length, u = ease(t)
    const cx = narrow ? 112 : 178, half = narrow ? 104 : 168, top = 16, h = (H - 32) / n
    p.block(note ?? '', 10, 26, { size: 11.5, weight: 600, anchor: 'start', max: narrow ? 74 : 118, lines: 4, fill: accent, op: u })
    levels.forEach((q, k) => {
      const lit = on === k || on === -1, c = HUES[k % HUES.length], y1 = H - 16 - k * h, y0 = y1 - h + 6
      const w = (y) => (half * (y - top)) / (H - 32) + 6, grow = on === k ? 5 * u : 0
      const d = `M${cx - w(y0) - grow},${y0}L${cx + w(y0) + grow},${y0}L${cx + w(y1) + grow},${y1}L${cx - w(y1) - grow},${y1}Z`
      p.path(d, { fill: alpha(c, lit ? 0.42 : 0.1), stroke: lit ? c : alpha(c, 0.5), sw: lit ? 2.2 : 1.2 })
      p.icon(q.icon, cx, (y0 + y1) / 2 + (k === n - 1 ? 8 : 0), Math.min(26, h * 0.45), { stroke: lit ? INK.white : INK.faint })
      const x = narrow ? 226 : 366, mw = W - x - 12, y = (y0 + y1) / 2
      p.line(cx + w((y0 + y1) / 2) + 6, y, x - 8, y, { stroke: lit ? c : INK.line, dash: '3 4' })
      p.text(q.label, x, y - 8, { size: 13, weight: 700, anchor: 'start', max: mw, fill: lit ? INK.white : INK.sub })
      p.text(q.sub, x, y + 7, { size: 10, mono: true, anchor: 'start', max: mw, fill: lit ? c : INK.faint })
      p.rect(x, y + 14, mw, 5, { r: 2.5, fill: INK.raised })
      p.rect(x, y + 14, mw * (q.cost / 100) * (lit ? u : 1), 5, { r: 2.5, fill: lit ? accent : INK.wire })
    })
  },
}

// ─── page: a browser window. Per step `@60 nav / img? txt / btn*:Buy ; caption`. Suffix: * lit, ? loading, ! wrong, + right, ~ faint ─────────
const TALL = { nav: 1, h1: 1.1, txt: 1.3, img: 2.8, btn: 1, card: 2.3, side: 3.4, spin: 2.3, input: 1, code: 2, gap: 0.6, box: 1.6, modal: 2.8, foot: 0.9, toast: 0.9 }
const page = {
  hint: 'This is what the user sees in the browser at each moment.',
  parse: ({ play, url = 'shop.example' }) => ({
    url,
    rows: play.map((s) => {
      const [body, note = ''] = fields(s)
      const [, w = 100, rest] = body.match(/^(?:@(\d+)\s+)?(.*)$/)
      const grid = rest.split(' / ').map((r) => list(r).map((b) => {
        const [, kind, before, span, after, label] = b.match(/^([a-z]+1?)([*?!+~]?)(?:x([\d.]+))?([*?!+~]?)(?::(.+))?$/)
        return { kind, span: +(span ?? 1), state: before || after, label: label?.replace(/_/g, ' ') }
      }))
      return { w: +w, grid, note }
    }),
  }),
  draw(p, { W, H, i, t, m, accent }) {
    const { url, rows } = m, cur = rows[i], u = ease(t)
    const foot = rows.some((r) => r.note) ? 40 : 4
    const full = W - 16, w = lerp((full * (rows[i - 1]?.w ?? cur.w)) / 100, (full * cur.w) / 100, u), x = (W - w) / 2, h = H - 8 - foot
    p.rect(x, 6, w, h, { r: 12, fill: '#101117', stroke: INK.wire, sw: 1.4 })
    p.rect(x, 6, w, 28, { r: 12, fill: INK.raised })
    ;['#f87171', '#fbbf24', '#34d399'].forEach((c, k) => p.circle(x + 16 + k * 13, 20, 3.8, { fill: c, op: 0.8 }))
    p.rect(x + 62, 12, w - 76, 16, { r: 8, fill: '#101117' })
    p.text(url, x + 74, 23.5, { size: 10, mono: true, anchor: 'start', fill: INK.faint, max: w - 100 })
    const area = { x: x + 12, y: 44, w: w - 24, h: h - 50 }
    const total = cur.grid.reduce((s, r) => s + Math.max(...r.map((b) => TALL[b.kind] ?? 1.6)), 0)
    const unit = Math.min(66, (area.h - (cur.grid.length - 1) * 8) / total)
    let y = area.y
    cur.grid.forEach((row) => {
      const rh = Math.max(...row.map((b) => TALL[b.kind] ?? 1.6)) * unit
      const spans = row.reduce((s, b) => s + b.span, 0)
      let bx = area.x
      row.forEach((b) => {
        const bw = ((area.w - (row.length - 1) * 8) * b.span) / spans
        block(p, b, bx, y, bw, rh, accent, u)
        bx += bw + 8
      })
      y += rh + 8
    })
    if (cur.note) p.chip(cur.note, W / 2, H - 18, { color: accent, size: 11.5, max: W - 24, op: u })
  },
}
function block(p, { kind, state, label }, x, y, w, h, accent, u) {
  if (kind === 'gap') return
  const c = { '*': accent, '!': INK.bad, '+': INK.ok }[state]
  const load = state === '?'
  if (c) p.glow(x, y, w, h, c, 7)
  p.fade(state === '~' ? 0.35 : 1, () => {
    const line = (lx, ly, lw, lh = 5, fill = INK.wire) => p.rect(lx, ly, lw, lh, { r: lh / 2, fill })
    if (kind === 'txt' && !label) {
      const n = Math.max(2, Math.floor(h / 13))
      for (let k = 0; k < n; k++) line(x + 2, y + 4 + k * 13, (w - 4) * (k === n - 1 ? 0.6 : 1), 6, c ?? (load ? INK.raised : INK.wire))
      return
    }
    p.rect(x, y, w, h, { r: kind === 'btn' || kind === 'input' ? 9 : 8, fill: kind === 'btn' ? alpha(c ?? '#60a5fa', c ? 0.55 : 0.28) : c ? alpha(c, 0.14) : load ? '#17181e' : INK.panel, stroke: c ?? (load ? INK.line : INK.wire), sw: c ? 2 : 1.1, dash: load ? '4 4' : undefined })
    const cx = x + w / 2, cy = y + h / 2, ink = c ? INK.white : INK.sub
    if (kind === 'spin' || (load && kind !== 'nav')) {
      p.circle(cx, cy - (label ? 6 : 0), Math.min(10, h * 0.26), { stroke: INK.wire, sw: 2.4 })
      p.path(arcPath(cx, cy - (label ? 6 : 0), Math.min(10, h * 0.26), u * 200 - 90, u * 200), { stroke: accent, sw: 2.6 })
      if (label) p.text(label, cx, y + h - 7, { size: 10, mono: true, fill: INK.faint, max: w - 8 })
      return
    }
    if (kind === 'img') {
      p.icon('image', cx, cy - (label ? 7 : 0), Math.min(26, h * 0.42), { stroke: c ?? INK.faint })
      if (label) p.text(label, cx, y + h - 8, { size: 10.5, mono: true, fill: ink, max: w - 8 })
    } else if (kind === 'nav') {
      p.circle(x + 14, cy, 5, { fill: c ?? INK.faint })
      if (label) p.text(label, x + 26, cy + 4, { size: 10.5, weight: 700, anchor: 'start', fill: ink, max: w - 90 })
      for (let k = 0; k < 3; k++) line(x + w - 24 - k * 24, cy - 2, 16)
    } else if (kind === 'card' && !label) {
      line(x + 9, y + 11, w * 0.5, 7, c ?? INK.faint)
      line(x + 9, y + 25, w - 18)
      if (h > 48) line(x + 9, y + 36, (w - 18) * 0.7)
    } else {
      const lines = rowsOf(label ?? kind)
      const size = kind === 'h1' ? 15 : 11
      lines.forEach((s, k) => p.text(s, cx, cy + 4 + (k - (lines.length - 1) / 2) * 15, { size, weight: kind === 'h1' || kind === 'btn' ? 700 : 600, mono: kind === 'code' || kind === 'input', fill: ink, max: w - 10 }))
    }
  })
}

// ─── ring: a hash ring 0..max. Per step `A@10 B@20 ; k1@5>A …` ─────────
const ring = {
  hint: 'A key belongs to the first server you meet going clockwise.',
  parse: ({ max, play }) => ({
    max,
    rows: play.map((s) => {
      const [nodes, keys = '', note = ''] = fields(s)
      return {
        nodes: list(nodes).map((x) => { const [id, v] = x.replace('*', '').split('@'); return { id, v: +v, hot: x[0] === '*' } }), note,
        keys: list(keys).map((x) => { const [, id, v, to] = x.match(/^(.+)@(\d+)>(.+)$/); return { id, v: +v, to } }),
      }
    }),
  }),
  draw(p, { W, H, i, t, m, accent }) {
    const { max, rows } = m, cur = rows[i], old = rows[i - 1], u = ease(t)
    const cx = W / 2, cy = H / 2 - 8, R = Math.min(H * 0.33, W * 0.3), A = (v) => -90 + (360 * v) / max
    const owners = [...new Set(rows.flatMap((r) => r.nodes.map((n) => n.id)))], hue = (id) => HUES[owners.indexOf(id) % HUES.length]
    p.circle(cx, cy, R, { stroke: INK.raised, sw: 20 })
    const sorted = [...cur.nodes].sort((a, b) => a.v - b.v)
    sorted.forEach((n, k) => {
      const prev = sorted[(k - 1 + sorted.length) % sorted.length]
      let a0 = A(prev.v), a1 = A(n.v)
      if (a1 <= a0) a1 += 360
      p.path(arcPath(cx, cy, R, a0 + 4, Math.max(a0 + 5, a1 - 4)), { stroke: alpha(hue(n.id), 0.55), sw: 8 })
    })
    for (let k = 0; k < 4; k++) { const [x, y] = polar(cx, cy, R - 24, A((max * k) / 4)); p.text(Math.round((max * k) / 4), x, y + 3, { size: 9.5, mono: true, fill: INK.faint }) }
    cur.keys.forEach((key) => {
      const n = cur.nodes.find((q) => q.id === key.to), fresh = !old?.keys.some((o) => o.id === key.id && o.to === key.to)
      const a0 = A(key.v)
      let a1 = A(n.v)
      if (a1 < a0) a1 += 360
      const c = hue(key.to), s = fresh ? u : 1
      if (fresh) {
        p.path(arcPath(cx, cy, R - 40, a0, lerp(a0 + 1, a1, s)), { stroke: c, sw: 2.6 })
        const [ax, ay] = polar(cx, cy, R - 40, lerp(a0, a1, s))
        p.arrowHead(ax, ay, ((lerp(a0, a1, s) + 90) * Math.PI) / 180, 9, c)
      }
      const [x, y] = polar(cx, cy, R, a0)
      p.circle(x, y, 6, { fill: INK.white, stroke: c, sw: 3 })
      const [lx, ly] = polar(cx, cy, R - 62, a0)
      p.text(key.id, lx, ly + 4, { size: 11, mono: true, weight: 700, fill: c, halo: INK.bg })
    })
    cur.nodes.forEach((n) => {
      const fresh = !old || !old.nodes.some((o) => o.id === n.id), [x, y] = polar(cx, cy, R, A(n.v)), s = fresh ? u : 1
      if (n.hot || (fresh && i)) p.circle(x, y, 27, { fill: alpha(hue(n.id), 0.25) })
      p.circle(x, y, 18 * s, { fill: INK.panel, stroke: hue(n.id), sw: 2.6 })
      p.text(n.id, x, y + 4, { size: 12, mono: true, weight: 700, fill: INK.white, op: s, max: 30 })
      const [lx, ly] = polar(cx, cy, R + 31 + Math.abs(Math.cos((A(n.v) * Math.PI) / 180)) * 8, A(n.v))
      p.text(`@${n.v}`, lx, ly + 3, { size: 10, mono: true, fill: hue(n.id) })
    })
    if (cur.note) p.chip(cur.note, W / 2, H - 16, { color: accent, size: 11.5, max: W - 24, op: u })
  },
}

// ─── conv: a 3x3 filter (or a 2x2 max window) over a small image; `mode` conv|pool, per step the last window computed ─────────
const IMAGE = ['001100', '011110', '110011', '110011', '011110', '001100'].map((r) => [...r].map(Number))
const KERNEL = [[1, 0, -1], [1, 0, -1], [1, 0, -1]]
const FEATURES = [[1, 3, 2, 1], [4, 6, 5, 0], [3, 1, 1, 2], [0, 2, 8, 4]]
const conv = {
  hint: 'The window slides over the input. Each stop produces one number on the right.',
  enter: 1800,
  parse: ({ mode, play }) => ({ mode, stops: play.map(Number) }),
  draw(p, { W, H, narrow, i, t, m, accent }) {
    const pool = m.mode === 'pool', src = pool ? FEATURES : IMAGE, k = pool ? 2 : 3, stride = pool ? 2 : 1
    const n = src.length, out = (n - k) / stride + 1, relu = m.stops[i] > out * out
    const val = (r, c) => {
      const win = src.slice(r * stride, r * stride + k).flatMap((row) => row.slice(c * stride, c * stride + k))
      const v = pool ? Math.max(...win) : win.reduce((s, q, j) => s + q * KERNEL[Math.floor(j / 3)][j % 3], 0)
      return relu ? Math.max(0, v) : v
    }
    const last = Math.min(m.stops[i], out * out), prev = i ? Math.min(m.stops[i - 1], out * out) : 0
    const done = Math.round(lerp(prev, last, clamp(t)))
    const s1 = narrow ? 176 / n : 232 / n, s2 = narrow ? (pool ? 40 : 30) : pool ? 56 : 42
    const x1 = narrow ? (W - s1 * n) / 2 : 22, y1 = narrow ? 22 : (H - s1 * n) / 2 + 4
    const x2 = narrow ? (W - s2 * out) / 2 : W - 24 - s2 * out, y2 = narrow ? H - s2 * out - 14 : (H - s2 * out) / 2 + 4
    const at = Math.max(0, done - 1), wr = Math.floor(at / out), wc = at % out, show = done > 0
    p.text(pool ? 'feature map 4×4' : 'image 6×6', x1 + (s1 * n) / 2, y1 - 9, { size: 11, weight: 700, fill: INK.sub })
    p.text(pool ? 'pooled 2×2' : relu ? 'after ReLU 4×4' : 'edge map 4×4', x2 + (s2 * out) / 2, y2 - 9, { size: 11, weight: 700, fill: INK.sub })
    const peak = pool ? 8 : 1
    src.forEach((row, r) => row.forEach((v, c) => {
      const inside = show && r >= wr * stride && r < wr * stride + k && c >= wc * stride && c < wc * stride + k
      const best = pool && inside && v === val(wr, wc)
      p.rect(x1 + c * s1 + 1.5, y1 + r * s1 + 1.5, s1 - 3, s1 - 3, { r: 5, fill: best ? INK.ok : alpha('#60a5fa', 0.08 + (0.6 * v) / peak), stroke: INK.line })
      p.text(v, x1 + (c + 0.5) * s1, y1 + (r + 0.5) * s1 + 5, { size: 13, mono: true, weight: 700, fill: best ? INK.bg : v ? INK.white : INK.faint })
      if (!pool && inside) p.text(`×${KERNEL[r - wr][c - wc]}`, x1 + (c + 1) * s1 - 5, y1 + (r + 1) * s1 - 5, { size: 8.5, mono: true, anchor: 'end', fill: INK.warn })
    }))
    if (show) {
      p.rect(x1 + wc * stride * s1, y1 + wr * stride * s1, k * s1, k * s1, { r: 8, stroke: accent, sw: 3 })
      const c = curve(x1 + (wc * stride + k) * s1, y1 + (wr * stride + k / 2) * s1, x2 + (wc + 0.5) * s2, y2 + (wr + 0.5) * s2, narrow ? 0 : -14)
      p.path(c.d, { stroke: accent, sw: 1.8, dash: '5 4' })
      p.flow(c, { fill: accent, r: 3, n: 2, dur: 1.2 })
    }
    for (let r = 0; r < out; r++) for (let c = 0; c < out; c++) {
      const idx = r * out + c, on = idx < done, v = val(r, c)
      const hue = v < 0 ? INK.bad : INK.ok
      p.rect(x2 + c * s2 + 2, y2 + r * s2 + 2, s2 - 4, s2 - 4, { r: 7, fill: on ? alpha(hue, 0.1 + 0.18 * Math.min(4, Math.abs(v))) : INK.panel, stroke: on && idx === done - 1 ? accent : INK.line, sw: on && idx === done - 1 ? 2.4 : 1 })
      if (on) p.text(v, x2 + (c + 0.5) * s2, y2 + (r + 0.5) * s2 + 5, { size: 14, mono: true, weight: 700, fill: INK.white })
    }
  },
}

// ─── noise: an image dissolving into static and back; per step the share of noise 0..1 ; note ─────────
const FACE = ['000111111000', '001111111100', '011111111110', '111011110111', '111011110111', '111111111111', '111111111111', '110111111011', '111011110111', '011100001110', '001111111100', '000111111000'].map((r) => [...r].map(Number))
const rand = (k) => { const v = Math.sin(k * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v) }
const noise = {
  hint: 'Left: the picture at this step. Right: how much of it is noise.',
  parse: ({ play }) => ({ rows: play.map((s) => { const [a, note = ''] = fields(s); return { a: +a, note } }) }),
  draw(p, { W, narrow, i, t, m, accent }) {
    const { rows } = m, a = lerp(rows[i - 1]?.a ?? 0, rows[i].a, ease(t))
    const size = narrow ? 210 : 256, s = size / 12, x0 = narrow ? (W - size) / 2 : 22, y0 = narrow ? 12 : 16
    FACE.forEach((row, r) => row.forEach((v, c) => {
      const mix = clamp(Math.sqrt(1 - a) * v + Math.sqrt(a) * rand(r * 12 + c + Math.round(t * 5) * (a > 0 && t < 1 ? 7 : 0)))
      p.rect(x0 + c * s, y0 + r * s, s - 1, s - 1, { r: 2, fill: `rgb(${Math.round(lerp(22, 251, mix))},${Math.round(lerp(24, 191, mix))},${Math.round(lerp(33, 90, mix))})` })
    }))
    const gx = narrow ? 24 : x0 + size + 34, gw = W - gx - 24, gy = narrow ? y0 + size + 34 : 40, gh = narrow ? 60 : 150
    p.text('noise', gx, gy - 12, { size: 11, weight: 700, anchor: 'start', fill: INK.sub })
    p.text(`${Math.round(a * 100)}%`, gx + gw, gy - 12, { size: 16, mono: true, weight: 700, anchor: 'end', fill: accent })
    p.rect(gx, gy, gw, gh, { r: 10, fill: INK.panel, stroke: INK.line })
    const X = (k) => lerp(gx + 16, gx + gw - 16, k / (rows.length - 1)), Y = (v) => lerp(gy + gh - 14, gy + 14, v)
    p.path('M' + rows.map((r, k) => `${X(k)},${Y(r.a)}`).join('L'), { stroke: INK.wire, sw: 2, dash: '4 5' })
    p.path('M' + [...rows.slice(0, i).map((r, k) => `${X(k)},${Y(r.a)}`), `${lerp(X(Math.max(0, i - 1)), X(i), ease(t))},${Y(a)}`].join('L'), { stroke: accent, sw: 3 })
    rows.forEach((r, k) => p.circle(X(k), Y(r.a), k === i ? 6 : 4, { fill: k <= i ? accent : INK.wire }))
    if (rows[i].note) p.block(rows[i].note, narrow ? W / 2 : gx + gw / 2, gy + gh + 26, { size: 12, mono: true, weight: 600, max: gw, lines: 3, fill: INK.text, op: ease(t) })
  },
}

export default { git, onion, slabs, gantt, versus, quorum, plot, stairs, pyramid, page, ring, conv, noise }
