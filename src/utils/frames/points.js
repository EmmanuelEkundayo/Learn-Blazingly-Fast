import { f, row, graph, mark, span, table, rng, normal, fmt, sum, mean, std, sigmoid, dist, dot, curveOf, contour, half, lineIn } from './helpers.js'

/** Points on a plane: grouping, classifying, fitting lines and searching by meaning. The methods really run on the data shown. */

const first = (out, hint) => { out[0].hint = hint; return out }
const blob = (rand, cx, cy, s, n) => Array.from({ length: n }, () => [cx + s * normal(rand), cy + s * normal(rand)])
const BOX = { x: [0, 16], y: [0, 10], equal: true }, near = (p, q) => dist(p, q)
const nearest = (pts, q) => pts.map((p, i) => [near(p, q), i]).sort((a, b) => a[0] - b[0])
const STAR = { shape: 'star', r: 6 }

// ─── Grouping ──────────────────────────────────────────────────────────────
function kMeans() {
  const rand = rng(4), pts = [...blob(rand, 4, 7, 1.25, 11), ...blob(rand, 11.6, 7, 1.25, 11), ...blob(rand, 7.8, 2.8, 1.15, 11)], hue = [0, 4, 3], out = []
  let C = [[7, 5], [8, 6], [9, 5]], own = pts.map(() => -1)
  const cost = () => fmt(sum(pts.map((p, i) => near(p, C[own[i]]) ** 2)), 1)
  const show = (note, vars, links) => out.push(f(note, { plot: { ...BOX, segs: links ? pts.map((p, i) => ({ id: i, x1: p[0], y1: p[1], x2: C[own[i]][0], y2: C[own[i]][1], c: hue[own[i]], w: 1, op: 0.45 })) : [], dots: [...pts.map(([x, y], id) => ({ id, x, y, c: own[id] < 0 ? '#8b93a3' : hue[own[id]] })), ...C.map(([x, y], i) => ({ id: `c${i}`, x, y, c: hue[i], ...STAR, r: 8 }))] }, vars }))
  show('33 points, and we want 3 groups. Drop 3 centres (stars) anywhere to begin with.', [['k', 3]])
  for (let r = 1; r < 12; r++) {
    const next = pts.map((p) => nearest(C, p)[0][1]), moved = next.filter((v, i) => v !== own[i]).length
    own = next
    if (!moved) { show('No point changes group any more: finished. It always stops, but a bad start can give a bad result, so run it a few times and keep the lowest cost.', [['round', r], ['cost', cost()]], true); break }
    show(`Round ${r}, assign: every point joins the centre closest to it.${r > 1 ? ` ${moved} point${moved > 1 ? 's' : ''} changed group.` : ''}`, [['round', r], ['changed', moved], ['cost', cost()]], true)
    C = C.map((c, k) => { const m = pts.filter((_, i) => own[i] === k); return m.length ? [mean(m.map((p) => p[0])), mean(m.map((p) => p[1]))] : c })
    show(`Round ${r}, move: every centre moves to the middle of its group.`, [['round', r], ['cost', cost()]], true)
  }
  return first(out, 'Colour shows the group. The cost is the sum of squared distances to the centres, and it never goes up.')
}

export function knnData() {
  const rand = rng(7), A = blob(rand, 5, 6.6, 1.5, 18), B = blob(rand, 10.6, 3.6, 1.5, 18), q = [7.8, 5]
  return { q, points: [...A.map((p) => [...p, 0]), ...B.map((p) => [...p, 1])] }
}
function knn() {
  const { q, points } = knnData(), order = nearest(points.map((p) => p.slice(0, 2)), q), hue = [0, 4], names = ['blue', 'pink']
  const show = (note, k, vote = k > 0) => { const ids = order.slice(0, k).map((o) => o[1]), n = [0, 1].map((c) => ids.filter((i) => points[i][2] === c).length), win = n[1] > n[0] ? 1 : 0
    return f(note, { plot: { ...BOX, rings: [{ id: 'r', x: q[0], y: q[1], rx: k ? order[k - 1][0] + 0.12 : 0.01, c: 'a', fill: 0.08, dash: '5 4' }], segs: ids.map((i) => ({ id: i, x1: q[0], y1: q[1], x2: points[i][0], y2: points[i][1], c: hue[points[i][2]], w: 1.8 })), dots: [...points.map(([x, y, c], id) => ({ id, x, y, c: hue[c], r: ids.includes(id) ? 7 : 5, edge: ids.includes(id) })), { id: 'q', x: q[0], y: q[1], c: vote ? hue[win] : '#ffffff', ...STAR, r: 7 }] },
      vars: vote ? [['k', k], ['blue votes', n[0]], ['pink votes', n[1]], ['answer', names[win]]] : [['k', '?']] }) }
  const say = (k) => { const n = order.slice(0, k).filter((o) => points[o[1]][2] === 1).length; return `${n} pink, ${k - n} blue` }
  return first([
    show('A new point arrives (the star). Is it blue or pink? There is no training: the data itself is the model.', 0),
    show('k = 1: copy the single nearest point. That one is blue. But one odd point is enough to get it wrong.', 1),
    show(`k = 3: draw a circle until 3 points are inside, then vote: ${say(3)}.`, 3),
    show(`k = 5: ${say(5)}. More voters, a steadier answer.`, 5),
    show(`k = 25: ${say(25)}. Far too many: points from far away vote as well, and the answer flips.`, 25),
    show('Pick k by testing a few values on held-out data, usually an odd number. Every question has to measure the distance to all points, so big data needs an index.', 5),
  ], 'The circle grows until it holds k points. Those are the ones that vote.')
}

function dbscan() {
  const rand = rng(16), arc = Array.from({ length: 24 }, (_, i) => { const a = Math.PI * (0.05 + (i / 23) * 0.9); return [5.6 + 3.9 * Math.cos(a) + 0.18 * normal(rand), 4.6 + 3.7 * Math.sin(a) + 0.18 * normal(rand)] }), pts = [...arc, ...blob(rand, 11.8, 3.2, 0.75, 13), [14.6, 8.6], [1, 1.2], [5.7, 4.2]], eps = 1.35, min = 4, near2 = (i) => pts.flatMap((p, j) => (near(p, pts[i]) <= eps ? [j] : [])), label = pts.map(() => null), hue = [0, 3], out = []
  const show = (note, at, vars) => out.push(f(note, { plot: { ...BOX, rings: at === undefined ? [] : [{ id: 'e', x: pts[at][0], y: pts[at][1], rx: eps, c: 'a', fill: 0.1 }], dots: pts.map(([x, y], id) => ({ id, x, y, c: label[id] === null ? '#8b93a3' : label[id] < 0 ? 'x' : hue[label[id]], shape: label[id] === -1 ? 'x' : undefined, r: label[id] === -1 ? 4 : 5, hot: id === at })) }, vars: [['radius', eps], ['needed inside', min], ...(vars ?? [])] }))
  show('How many groups are there? DBSCAN does not ask. It only needs a radius and a minimum number of points inside it.')
  let c = -1
  pts.forEach((_, i) => {
    if (label[i] !== null) return
    const n = near2(i)
    if (n.length < min) { label[i] = -1; return }
    c++; let wave = [i]; label[i] = c
    show(`Pick a point. ${n.length} points are within the radius, enough to start group ${c + 1}.`, i, [['inside', n.length]])
    for (let step = 0; wave.length; step++) {
      const core = wave.filter((k) => near2(k).length >= min), next = [...new Set(core.flatMap(near2))].filter((k) => label[k] === null || label[k] === -1)
      next.forEach((k) => (label[k] = c)); wave = next
      if (next.length && c === 0 && (step === 1 || step === 4)) show(step === 1 ? 'Do the same around every new member. Whoever is within reach joins too.' : 'The group spreads from neighbour to neighbour, along any shape.', next.at(-1), [['group size', label.filter((l) => l === c).length]])
    }
    show(`Nobody new within reach: group ${c + 1} is complete with ${label.filter((l) => l === c).length} points.`, undefined, [['groups', c + 1]])
  })
  const noise = label.filter((l) => l === -1).length
  show(`${noise} points belong to nobody: they are marked as noise (×). k-means would have forced them into a group, and cut the arc in pieces.`, undefined, [['groups', c + 1], ['noise', noise]])
  return first(out, 'The orange circle is the radius around the point being checked. Groups grow wherever points are dense.')
}

const mixHex = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('')
function gmm() {
  const rand = rng(5), tilt = (cx, cy, a, b, rot, n) => Array.from({ length: n }, () => { const u = a * normal(rand), v = b * normal(rand); return [cx + u * Math.cos(rot) - v * Math.sin(rot), cy + u * Math.sin(rot) + v * Math.cos(rot)] }), pts = [...tilt(6.4, 5.4, 2.1, 0.7, 0.65, 26), ...tilt(9.4, 5, 2, 0.7, -0.65, 26)]
  let G = [{ m: [3.5, 3], s: [[2, 0], [0, 2]], w: 0.5 }, { m: [12.5, 7], s: [[2, 0], [0, 2]], w: 0.5 }], R = null, last = -Infinity
  const pdf = (g, p) => { const [[a, b], [, d]] = g.s, det = a * d - b * b, x = p[0] - g.m[0], y = p[1] - g.m[1]; return Math.exp(-0.5 * ((d * x * x - 2 * b * x * y + a * y * y) / det)) / (2 * Math.PI * Math.sqrt(det)) }
  const E = () => { R = pts.map((p) => { const v = G.map((g) => g.w * pdf(g, p)), s = sum(v) || 1e-300; return v[1] / s }); return mean(pts.map((p) => Math.log(sum(G.map((g) => g.w * pdf(g, p))) + 1e-300))) }
  const M = () => { G = [0, 1].map((k) => { const r = R.map((v) => (k ? v : 1 - v)), n = sum(r), m = [0, 1].map((d) => sum(pts.map((p, i) => r[i] * p[d])) / n), cov = (a, b) => sum(pts.map((p, i) => r[i] * (p[a] - m[a]) * (p[b] - m[b]))) / n + (a === b ? 0.02 : 0); return { m, s: [[cov(0, 0), cov(0, 1)], [cov(0, 1), cov(1, 1)]], w: n / pts.length } }) }
  const rings = () => G.flatMap((g, k) => { const [[a, b], [, d]] = g.s, t = (a + d) / 2, q = Math.sqrt(((a - d) / 2) ** 2 + b * b), rot = 0.5 * Math.atan2(2 * b, a - d); return [1, 2].map((z) => ({ id: `${k}${z}`, x: g.m[0], y: g.m[1], rx: z * Math.sqrt(t + q), ry: z * Math.sqrt(Math.max(0.01, t - q)), rot, c: k ? 4 : 0, fill: 0.07 })) })
  const show = (note, vars) => f(note, { plot: { ...BOX, rings: rings(), dots: pts.map(([x, y], id) => ({ id, x, y, c: R ? mixHex('#60a5fa', '#f472b6', R[id]) : '#8b93a3' })) }, vars })
  const out = [show('Two groups that overlap in the middle. Instead of circles, fit two clouds (Gaussians) that can stretch and tilt. Start with a guess.')]
  for (let i = 1; i <= 60; i++) {
    const fit = E()
    if (i <= 2) out.push(show(i === 1 ? 'E-step: for each point, how likely is it that each cloud made it? The colour is a mix, not a hard choice.' : 'E-step again, with the better clouds. Points in the middle are purple: they belong a bit to both.', [['round', i], ['fit', fmt(fit)]]))
    M()
    if (i <= 2 || i === 6) out.push(show(i === 1 ? 'M-step: move, stretch and tilt each cloud so it fits the points it is responsible for.' : i === 2 ? 'M-step: the clouds pull further apart and start to tilt.' : 'Repeat. The fit gets better every round, never worse.', [['round', i], ['fit', fmt(fit)]]))
    if (Math.abs(fit - last) < 1e-6) break
    last = fit
  }
  const fit = E(), half2 = R.filter((r) => r > 0.1 && r < 0.9).length
  out.push(show(`Settled. ${half2} points stay undecided, and you get their odds instead of a forced answer. k-means is the special case with round clouds and hard choices.`, [['fit', fmt(fit)], ['undecided', half2]]))
  return first(out, 'Blue and pink are the two clouds. The more mixed the colour of a point, the less sure we are.')
}

function hierarchical() {
  const P = { A: [2.2, 7.4], B: [3.4, 8], C: [4.2, 5.4], D: [11.2, 3], E: [12.6, 3.4], F: [13.4, 6] }, ids = Object.keys(P), hue = [0, 3, 5, 2, 4]
  let groups = ids.map((k) => ({ id: k, mem: [k], h: 0 })), merges = []
  const top = 9.5, X = Object.fromEntries(ids.map((k, i) => [k, 10 + i * 16])), out = []
  const tree = (hot) => { const pos = Object.fromEntries(ids.map((k) => [k, [X[k], 54, k]])), E = [], cls = {}; merges.forEach((m, i) => { pos[m.id] = [m.x, 48 - (m.h / top) * 42, fmt(m.h, 1)]; E.push([m.id, m.a], [m.id, m.b]); cls[m.id] = i === hot ? 'a' : hue[i] }); return graph(pos, E)(cls, hot === undefined ? {} : { [`${merges[hot]?.id}-${merges[hot]?.a}`]: 'a', [`${merges[hot]?.id}-${merges[hot]?.b}`]: 'a' }) }
  const link = (a, b) => Math.max(...a.mem.flatMap((x) => b.mem.map((y) => near(P[x], P[y]))))
  const show = (note, hot, cut) => out.push(f(note, { plot: { ...BOX, rings: merges.slice(0, cut ?? merges.length).map((m, i) => { const c = [0, 1].map((d) => mean(m.mem.map((k) => P[k][d]))); return { id: m.id, x: c[0], y: c[1], rx: Math.max(...m.mem.map((k) => near(P[k], c))) + 0.45 + i * 0.05, c: i === hot ? 'a' : hue[i], fill: 0.05 } }), dots: ids.map((k) => ({ id: k, x: P[k][0], y: P[k][1], c: 0, r: 6, name: k })) }, graph: tree(hot) }))
  show('Six towns. Start with every town as its own group, then keep joining the two closest groups.')
  while (groups.length > 1) {
    let best = null
    groups.forEach((a, i) => groups.slice(i + 1).forEach((b) => { const d = link(a, b); if (!best || d < best.d) best = { a, b, d } }))
    const m = { id: best.a.id + best.b.id, a: best.a.id, b: best.b.id, mem: [...best.a.mem, ...best.b.mem], h: best.d }
    m.x = mean(m.mem.map((k) => X[k])); merges.push(m); groups = [...groups.filter((g) => g !== best.a && g !== best.b), m]
    show(groups.length === 1 ? `Last, the two big groups, ${fmt(best.d, 1)} apart. That is a long way: a sign they do not really belong together.` : `Closest pair: ${best.a.mem.join('')} and ${best.b.mem.join('')}, ${fmt(best.d, 1)} apart. Join them. The tree records at which distance that happened.`, merges.length - 1)
  }
  show('Cut the tree at any height to get groups: below the last join there are 2. No need to choose the number beforehand, but comparing all pairs is slow for big data.', undefined, merges.length - 1)
  return first(out, 'The higher two branches meet, the further apart the groups were. Distance between groups here is that of their furthest members.')
}

function isolation() {
  const rand = rng(23), pts = [...blob(rand, 5.4, 4.8, 1.25, 26), [13.6, 8.4]], odd = 26, inn = nearest(pts.slice(0, 26), [5.4, 4.8])[0][1], whole = [0, 16, 0, 10], out = []
  const split = (box, target, r) => { const inside = pts.filter((p) => p[0] >= box[0] && p[0] <= box[1] && p[1] >= box[2] && p[1] <= box[3]); if (inside.length <= 1) return null; const d = r() < 0.5 ? 0 : 1, v = inside.map((p) => p[d]), lo = Math.min(...v), hi = Math.max(...v), at = lo + r() * (hi - lo), b = [...box]; b[pts[target][d] < at ? d * 2 + 1 : d * 2] = at; return { box: b, seg: d ? { x1: box[0], x2: box[1], y1: at, y2: at } : { x1: at, x2: at, y1: box[2], y2: box[3] } } }
  const depth = (target, r) => { let b = whole, n = 0; for (let s; n < 12 && (s = split(b, target, r)); n++) b = s.box; return n }
  const show = (note, target, box, segs, vars) => out.push(f(note, { plot: { ...BOX, areas: box ? [{ pts: [[box[0], box[2]], [box[1], box[2]], [box[1], box[3]], [box[0], box[3]]], c: 'a', op: 0.16 }] : [], segs: segs.map((s, id) => ({ id: `${target}${id}`, ...s, c: id === segs.length - 1 ? 'a' : 's', w: 1.8 })), dots: pts.map(([x, y], id) => ({ id, x, y, c: id === target ? 'a' : 0, r: id === target ? 7 : 5, hot: id === target })) }, vars }))
  const run = (target, seed) => { const r = rng(seed); let b = whole; const segs = [], boxes = []; for (let s; (s = split(b, target, r)) && segs.length < 12;) { segs.push(s.seg); b = s.box; boxes.push(b) } return { segs, boxes } }
  show('Which point is strange? Idea: a strange point is easy to separate from the rest.', undefined, null, [])
  let so = 1; while (run(odd, so).segs.length !== 2) so++
  let si = 1; while (run(inn, si).segs.length !== 8) si++
  const A = run(odd, so), B = run(inn, si)
  show('Cut at a random place, and keep the side with the orange point.', odd, A.boxes[0], A.segs.slice(0, 1), [['cuts', 1]])
  show('After 2 random cuts it is already alone.', odd, A.boxes[1], A.segs, [['cuts', 2]])
  show('Now an ordinary point in the crowd. Three cuts, and it still has plenty of company.', inn, B.boxes[2], B.segs.slice(0, 3), [['cuts', 3]])
  show('It takes 8 cuts to get it alone.', inn, B.boxes[7], B.segs, [['cuts', 8]])
  const r = rng(1), avg = (t) => mean(Array.from({ length: 200 }, () => depth(t, r))), a = pts.map((_, i) => avg(i)), norm = 2 * (Math.log(pts.length - 1) + 0.5772) - (2 * (pts.length - 1)) / pts.length, score = a.map((v) => 2 ** (-v / norm))
  out.push(f(`One tree is luck, so grow 200 and average. The odd point needs ${fmt(a[odd], 1)} cuts, the ordinary one ${fmt(a[inn], 1)}. Few cuts give a high score. It never measures a distance, so it is fast on big data.`, { plot: { ...BOX, dots: pts.map(([x, y], id) => ({ id, x, y, c: mixHex('#60a5fa', '#ef4444', Math.min(1, Math.max(0, (score[id] - 0.42) / 0.3))), r: 4 + Math.max(0, score[id] - 0.4) * 16, name: id === odd || id === inn ? fmt(score[id]) : undefined })) }, vars: [['trees', 200], ['score, odd point', fmt(score[odd])], ['score, ordinary', fmt(score[inn])]] }))
  return first(out, 'The shaded box is what is left around the point after each random cut.')
}

function scaling() {
  const people = [['you', 30, 50000], ['Ann', 58, 50400], ['Bo', 31, 52500], ['Cleo', 44, 61000], ['Dan', 25, 39000]], names = people.map((p) => p[0]), ages = people.map((p) => p[1]), pay = people.map((p) => p[2]), z = (v) => v.map((x) => (x - mean(v)) / std(v)), za = z(ages), zp = z(pay), max = 13000
  const raw = people.map((p) => Math.hypot(p[1] - 30, p[2] - 50000)), sc = people.map((_, i) => Math.hypot(za[i] - za[0], zp[i] - zp[0])), best = (d) => d.slice(1).indexOf(Math.min(...d.slice(1))) + 1
  const show = (note, xy, d, hot, xl, yl, tb) => f(note, { plot: { x: [-2.2, 2.2], y: [-1.9, 1.9], equal: true, xl, yl, segs: hot ? [{ id: 'n', x1: xy[0][0], y1: xy[0][1], x2: xy[hot][0], y2: xy[hot][1], c: 'a', w: 2.2 }] : [], dots: xy.map(([x, y], id) => ({ id, x, y, c: id === 0 ? 'a' : id === hot ? 'd' : 0, r: 7, name: names[id], below: id === 3 || (!tb && id === 1) })) }, table: table(['age', 'salary', 'distance to you'], names, people.map((p, i) => [tb ? fmt(za[i]) : p[1], tb ? fmt(zp[i]) : p[2], d ? (i ? fmt(d[i], tb ? 2 : 0) : '–') : '']), hot ? { [`${hot},2`]: 'a' } : {}) })
  const flat = people.map((p) => [(p[2] - mean(pay)) / (max / 2.2), (p[1] - mean(ages)) / (max / 2.2)]), good = people.map((_, i) => [zp[i], za[i]])
  return first([
    show('Who is most like you? Compare age and salary. In these units salary runs into the tens of thousands, age only up to 58.', flat, null, 0, 'salary', 'age'),
    show(`Drawn to the same scale, age vanishes: everybody lies on one line. The nearest is ${names[best(raw)]}, who is 28 years older. The salary decided everything.`, flat, raw, best(raw), 'salary', 'age'),
    show('Standardise: subtract the average and divide by the spread, for each column. Now both run from about −2 to 2.', good, null, 0, 'salary (scaled)', 'age (scaled)', true),
    show(`Now ${names[best(sc)]} is the closest: almost the same age, almost the same salary. That is what we meant.`, good, sc, best(sc), 'salary (scaled)', 'age (scaled)', true),
    show('k-NN, k-means, SVMs, PCA and neural networks all need this. Decision trees do not, they look at one column at a time. Compute average and spread on the training data only.', good, sc, best(sc), 'salary (scaled)', 'age (scaled)', true),
  ], 'The same five people, before and after scaling. Watch who ends up next to you.')
}

// ─── Lines and borders ─────────────────────────────────────────────────────
function linear() {
  const rand = rng(8), pts = Array.from({ length: 12 }, (_, i) => { const x = 1 + i * 0.75; return [x, 1.6 + 0.72 * x + 0.75 * normal(rand)] }), mx = mean(pts.map((p) => p[0])), my = mean(pts.map((p) => p[1])), b = sum(pts.map(([x, y]) => (x - mx) * (y - my))) / sum(pts.map(([x]) => (x - mx) ** 2)), a = my - b * mx, mse = (A, B) => mean(pts.map(([x, y]) => (y - A - B * x) ** 2))
  const show = (note, A, B, res = true, extra = []) => f(note, { plot: { x: [0, 10.5], y: [0, 10.5], xl: 'size of the flat', yl: 'price', segs: A === undefined ? [] : [...(res ? pts.map(([x, y], id) => ({ id, x1: x, y1: A + B * x, x2: x, y2: y, c: 'x' })) : []), { id: 'line', x1: 0, y1: A, x2: 10.5, y2: A + B * 10.5, c: 'a', w: 3 }, ...extra], dots: [...pts.map(([x, y], id) => ({ id: `p${id}`, x, y, c: 0, r: 6 })), ...(extra.length ? [{ id: 'q', x: 7, y: A + B * 7, ...STAR, c: 'd', r: 7 }] : [])] }, vars: A === undefined ? undefined : [['slope', fmt(B)], ['start', fmt(A)], ['average squared error', fmt(mse(A, B))]] })
  let A = 2.5, B = 0; const path = [[A, B]]
  for (let i = 0; i < 400; i++) { const e = pts.map(([x, y]) => A + B * x - y); A -= 0.02 * 2 * mean(e); B -= 0.02 * 2 * mean(e.map((v, k) => v * pts[k][0])); path.push([A, B]) }
  return first([
    show('Bigger flats cost more. Which straight line describes that best, so we can estimate a price we have not seen?'),
    show('Any line makes a mistake at every point: the red bars. Square them and take the average. This guess is poor.', ...path[0]),
    show('Turn and shift the line in the direction that makes the error smaller. The first steps mostly turn it.', ...path[2]),
    show('Keep going. The steps get smaller, and slope and height settle together.', ...path[60]),
    show('This is the best line. Any change would make the squares bigger. For one or two inputs a formula finds it directly.', a, b),
    show(`Use it: a flat of size 7 should cost about ${fmt(a + b * 7, 1)}. Outside the range of the data the line is only a guess.`, a, b, false, [{ id: 'q1', x1: 7, y1: 0, x2: 7, y2: a + b * 7, c: 'd', dash: '5 4' }, { id: 'q2', x1: 7, y1: a + b * 7, x2: 0, y2: a + b * 7, c: 'd', dash: '5 4' }]),
  ], 'Red bars are the mistakes. The best line makes the sum of their squares as small as possible.')
}

function logistic() {
  const data = [[0.8, 0], [1.4, 0], [2, 0], [2.7, 0], [3.3, 1], [3.6, 0], [4.4, 0], [4.8, 1], [5.6, 1], [6.3, 1], [7.1, 1], [8, 1]], loss = (a, b) => mean(data.map(([x, y]) => -Math.log(y ? sigmoid(a + b * x) : 1 - sigmoid(a + b * x)))), path = [[0, 0]]
  for (let i = 0; i < 4000; i++) { const [a, b] = path.at(-1), e = data.map(([x, y]) => sigmoid(a + b * x) - y); path.push([a - 0.3 * mean(e), b - 0.3 * mean(e.map((v, k) => v * data[k][0]))]) }
  const show = (note, fn, vars, more = {}) => f(note, { plot: { x: [0, 9], y: [-0.25, 1.25], xl: 'hours of study', yl: 'chance to pass', key: [['d', 'passed'], ['x', 'failed']], curves: fn ? [{ id: 'c', pts: curveOf(fn, 0, 9, 80), c: 'a', w: 3 }] : [], segs: [{ id: 'one', x1: 0, y1: 1, x2: 9, y2: 1, c: 'm', dash: '3 5', w: 1 }, { id: 'zero', x1: 0, y1: 0, x2: 9, y2: 0, c: 'm', dash: '3 5', w: 1 }, ...(more.segs ?? [])], dots: [...data.map(([x, y], id) => ({ id, x, y, c: y ? 'd' : 'x', r: 6 })), ...(more.dots ?? [])] }, vars })
  const [a, b] = path.at(-1), cut = -a / b, mx = mean(data.map((d) => d[0])), sl = sum(data.map(([x, y]) => (x - mx) * (y - mean(data.map((d) => d[1]))))) / sum(data.map(([x]) => (x - mx) ** 2)), ic = mean(data.map((d) => d[1])) - sl * mx, S = ([p, q]) => (x) => sigmoid(p + q * x)
  return first([
    show('12 students: 1 means passed, 0 means failed. We want the chance to pass for any number of hours.'),
    show('A straight line does not fit: it goes below 0% and above 100%.', (x) => ic + sl * x),
    show('Bend the line with the sigmoid, which squeezes any number into 0 to 1. Untrained it says 50% for everyone.', S(path[0]), [['log loss', fmt(loss(...path[0]))]]),
    show('Training turns the curve towards the data. Being confidently wrong costs the most.', S(path[25]), [['log loss', fmt(loss(...path[25]))]]),
    show('Done. In the middle, where passes and fails overlap, the curve is honest about not being sure.', S([a, b]), [['log loss', fmt(loss(a, b))]]),
    show(`Where the curve crosses 50% is the border: ${fmt(cut, 1)} hours. Is missing someone worse than a false alarm? Then move the border, the curve stays the same.`, S([a, b]), [['border', `${fmt(cut, 1)} h`]], { segs: [{ id: 'cut', x1: cut, y1: -0.25, x2: cut, y2: 1.25, c: 'a', dash: '6 4' }], dots: [{ id: 'cut', x: cut, y: 0.5, c: 'a', r: 6, hot: true }] }),
  ], 'The curve is the predicted chance. Despite its name, logistic regression is used to pick between classes.')
}

function svmLinear() {
  const A = [[2.4, 7.2], [3.6, 8.4], [4.2, 6.1], [2, 5], [5.4, 7.6], [3.2, 3.9]], B = [[9.4, 3], [10.8, 5.2], [12.4, 2.2], [8.6, 1.2], [13, 4.6], [11, 1]], xr = BOX.x, yr = BOX.y
  let best = { m: -1 }
  for (let i = 0; i < 3600; i++) { const t = (i / 3600) * Math.PI * 2, n = [Math.cos(t), Math.sin(t)], lo = Math.max(...A.map((p) => dot(p, n))), hi = Math.min(...B.map((p) => dot(p, n))); if (hi - lo > best.m) best = { m: hi - lo, n, c: -(hi + lo) / 2 } }
  const { n, c, m } = best, gap = (p) => Math.abs(dot(p, n) + c), W = [...n, c], sup = (p) => gap(p) < m / 2 + 0.02
  const show = (note, { lines = [], margin, ring, far = 0, extra = [] }, vars) => f(note, { plot: { ...BOX, areas: margin ? [{ c: 0, op: 0.1, pts: half([-n[0], -n[1], -c], xr, yr) }, { c: 4, op: 0.1, pts: half(W, xr, yr) }] : [], segs: [...lines, ...(margin ? [lineIn(W, xr, yr, { id: 'w', c: 'a', w: 3 }), lineIn([...n, c + m / 2], xr, yr, { id: 'm1', c: 'a', dash: '5 4' }), lineIn([...n, c - m / 2], xr, yr, { id: 'm2', c: 'a', dash: '5 4' })] : [])],
    dots: [...A.map((p, i) => [...p, 0, `a${i}`]), ...B.map((p, i) => [...p, 4, `b${i}`])].map(([x, y, k, id]) => { const s = ring && sup([x, y]); return { id, x: !sup([x, y]) && far ? x + (k ? far : -far * 0.6) : x, y, c: k, r: 6, edge: s, hot: s } }).concat(extra) }, vars })
  const any = [[[1, 0.15, -7.4], 'l1'], [[1, -0.9, -2.2], 'l2'], [[0.75, -1, 0.9], 'l3']].map(([w, id]) => lineIn(w, xr, yr, { id, c: 's', w: 1.8 }))
  return first([
    show('Two groups, and many lines that separate them. All make no mistake here, but some pass very close to a point. A new point could easily end up on the wrong side.', { lines: any }),
    show('The SVM picks the line with the widest empty street around it.', { margin: true }, [['street width', fmt(m)]]),
    show(`Only the ${[...A, ...B].filter(sup).length} points on the kerb decide where the street runs. They are the support vectors.`, { margin: true, ring: true }, [['street width', fmt(m)], ['support vectors', [...A, ...B].filter(sup).length]]),
    show('Move the other points further away: nothing changes. The line depends on the difficult cases alone.', { margin: true, ring: true, far: 1.2 }, [['street width', fmt(m)]]),
    show('Real data overlaps. Then a few points may stand in the street, at a price. The setting C is that price: high C means a narrow, strict street, low C a wide, tolerant one.', { margin: true, ring: true, extra: [{ id: 'bad', x: 8, y: 5.4, c: 0, r: 6 }] }, [['C', 'price of a mistake']]),
  ], 'The solid line decides, the dashed lines are the edges of the street.')
}

function svmKernel() {
  const inn = [-1.1, -0.6, -0.1, 0.4, 0.9], outer = [-2.7, -2.2, -1.8, 1.7, 2.1, 2.6], cut = (1.1 ** 2 + 1.7 ** 2) / 2, r = Math.sqrt(cut)
  const show = (note, lift, line, back) => f(note, { plot: { x: [-3.2, 3.2], y: [-1, 8], xl: 'x', yl: lift ? 'x²' : '', curves: lift ? [{ id: 'c', pts: curveOf((x) => x * x, -2.82, 2.82), c: 'm', w: 1.4, dash: '4 4' }] : [], areas: line ? [{ pts: [[-3.2, -1], [3.2, -1], [3.2, cut], [-3.2, cut]], c: 3, op: 0.1 }] : back ? [{ pts: [[-r, -1], [r, -1], [r, 8], [-r, 8]], c: 3, op: 0.12 }] : [], segs: [{ id: 'ax', x1: -3.2, y1: 0, x2: 3.2, y2: 0, c: 'm', w: 1 }, ...(line ? [{ id: 'cut', x1: -3.2, y1: cut, x2: 3.2, y2: cut, c: 'a', w: 3 }] : []), ...(back ? [-r, r].map((x, i) => ({ id: `b${i}`, x1: x, y1: -1, x2: x, y2: 8, c: 'a', w: 2.4 })) : [])], dots: [...inn.map((x) => [x, 3]), ...outer.map((x) => [x, 4])].map(([x, c], id) => ({ id, x, y: lift ? x * x : 0, c, r: 7 })) } })
  const rand = rng(6), ring = Array.from({ length: 26 }, (_, i) => { const a = i * 0.77, d = i % 2 ? 0.75 * Math.sqrt(rand()) : 1.75 + 0.35 * rand(); return [d * Math.cos(a), d * Math.sin(a), i % 2] }), K = (p, q) => Math.exp(-0.9 * near(p, q) ** 2), al = ring.map(() => 0)
  for (let t = 0; t < 300; t++) ring.forEach((p, i) => { const y = p[2] ? 1 : -1, s = sum(ring.map((q, j) => al[j] * (q[2] ? 1 : -1) * (K(p, q) + 1))); al[i] = Math.min(10, Math.max(0, al[i] + (1 - y * s) / 2)) })
  const F = (x, y) => sum(ring.map((q, j) => (al[j] ? al[j] * (q[2] ? 1 : -1) * (K([x, y], q) + 1) : 0)))
  return first([
    show('Green in the middle, pink on both sides. On this line no single cut separates them.'),
    show('Give every point a second number: x². The outer ones go up more than the inner ones.', true),
    show('Now one straight line does it.', true, true),
    show('Back in the original view that straight line has become two borders.', false, false, true),
    f('The kernel trick: an SVM only ever needs to know how similar two points are, and a kernel gives that number directly, without computing the extra dimensions. This border uses the RBF kernel, which stands for infinitely many.', { plot: { x: [-3.2, 3.2], y: [-2.4, 2.4], equal: true, mesh: [{ segs: contour(F, [-3.2, 3.2], [-2.4, 2.4], 0, 60), c: 'a', w: 3, op: 1 }], dots: ring.map(([x, y, c], id) => ({ id: `r${id}`, x, y, c: c ? 3 : 4, r: 6, edge: al[id] > 1e-3 })) }, vars: [['support vectors', al.filter((a) => a > 1e-3).length], ['of', ring.length]] }),
  ], 'If a straight line cannot do it, look at the points in a space where it can.')
}

function oneClass() {
  const rand = rng(4), pts = [...blob(rand, 5.2, 5.6, 0.95, 20), ...blob(rand, 9.2, 4.4, 0.9, 20)], n = pts.length
  const solve = (nu, g) => { const K = pts.map((p) => pts.map((q) => Math.exp(-g * near(p, q) ** 2))), C = 1 / (nu * n), m = Math.ceil(nu * n), a = pts.map((_, i) => (i < m ? 1 / m : 0)), G = K.map((r) => dot(r, a)); for (let t = 0; t < 4000; t++) { let i = -1, j = -1; a.forEach((v, k) => { if (v < C - 1e-9 && (i < 0 || G[k] < G[i])) i = k; if (v > 1e-9 && (j < 0 || G[k] > G[j])) j = k }); if (G[j] - G[i] < 1e-5) break; const d = Math.min(C - a[i], a[j], (G[j] - G[i]) / (K[i][i] + K[j][j] - 2 * K[i][j])); a[i] += d; a[j] -= d; G.forEach((_, k) => (G[k] += d * (K[i][k] - K[j][k]))) } const free = a.flatMap((v, k) => (v > 1e-6 && v < C - 1e-6 ? [G[k]] : [])), rho = free.length ? mean(free) : Math.max(...G.filter((_, k) => a[k] > 1e-9)); return { F: (x, y) => sum(a.map((v, k) => (v > 1e-9 ? v * Math.exp(-g * near(pts[k], [x, y]) ** 2) : 0))) - rho, out: G.filter((v) => v < rho - 1e-4).length } }
  const good = solve(0.2, 0.2), tight = solve(0.2, 2.2), test = [[6.6, 5.2], [13, 7.6], [2, 1.6]]
  const show = (note, m, news = [], vars, mark) => f(note, { plot: { ...BOX, mesh: m ? [{ segs: contour(m.F, BOX.x, BOX.y, 0, 64), c: 'd', w: 2.6, op: 1 }] : [], dots: [...pts.map(([x, y], id) => ({ id, x, y, c: m && m.F(x, y) < -1e-4 ? 'a' : 0, hot: mark && m.F(x, y) < -1e-4 })), ...news.map(([x, y], i) => ({ id: `n${i}`, x, y, ...STAR, r: 7, c: m.F(x, y) > 0 ? 'd' : 'x', hot: true, name: m.F(x, y) > 0 ? 'normal' : 'unusual' }))] }, vars })
  return first([
    show('Readings from a healthy machine. We have no examples of a broken one, because it never broke yet.'),
    show('So learn only what normal looks like: draw a border around the data that is as tight as possible.', good, [], [['ν', 0.2], ['left outside', good.out]]),
    show('ν = 0.2 lets at most 20% of the readings stay outside (orange). That way a few odd readings cannot stretch the border.', good, [], [['ν', 0.2], ['left outside', good.out]], true),
    show('New readings come in. Inside means normal, outside raises an alarm.', good, test, [['checked', 3]]),
    show('If the kernel is too narrow, the border breaks up into islands around single readings. Then nearly everything new is an alarm.', tight, test, [['kernel', 'too narrow']]),
  ], 'The green line is the learned border of "normal".')
}

function vc() {
  const three = [[4.5, 3], [11.5, 3.4], [7.6, 7.6]], four = [[4, 2.6], [12, 7.6], [12, 2.6], [4, 7.6]], out = []
  const sep = (P, lab) => { let best = null; for (let i = 0; i < 360; i++) { const t = (i / 180) * Math.PI, n = [Math.cos(t), Math.sin(t)], lo = Math.max(-1e9, ...P.filter((_, k) => !lab[k]).map((p) => dot(p, n))), hi = Math.min(1e9, ...P.filter((_, k) => lab[k]).map((p) => dot(p, n))); if (hi - lo > 0 && (!best || hi - lo > best.g)) best = { g: hi - lo, w: [...n, -(hi > 1e8 ? lo + 1.4 : lo < -1e8 ? hi - 1.4 : (hi + lo) / 2)] } } return best?.w }
  const show = (note, P, lab, done, total) => { const w = sep(P, lab), name = (l) => l.map((v) => (v ? '●' : '○')).join(''); out.push(f(note, { plot: { ...BOX, areas: w ? [{ pts: half(w, BOX.x, BOX.y), c: 'd', op: 0.12 }] : [], segs: w ? [lineIn(w, BOX.x, BOX.y, { id: 'l', c: 'a', w: 3 })].filter(Boolean) : [], dots: P.map(([x, y], id) => ({ id, x, y, c: lab[id] ? 'd' : 4, r: 9 })) }, rows: [row('ways to colour', done.map(name), Object.fromEntries(done.map((l, i) => [i, sep(P, l) ? (i === done.length - 1 ? 'a' : 'd') : 'x'])))], vars: [['points', P.length], ['done', `${done.filter((l) => sep(P, l)).length} of ${total}`]] })) }
  const all = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [1, 0, 1], [0, 1, 1], [1, 1, 1]]
  show('How complex can a model get? Test for a straight line: three points, coloured green or pink in any way. Can a line always separate the colours?', three, all[1], all.slice(0, 2), 8)
  show('Another colouring, and the line just turns.', three, all[4], all.slice(0, 5), 8)
  show('All 8 colourings work. We say the line shatters 3 points.', three, all[6], all, 8)
  show('Four points: most colourings still work…', four, [1, 0, 1, 0], [[1, 0, 0, 0], [1, 0, 1, 0]], 16)
  show('…but not this one, with equal colours on opposite corners. No position of 4 points gets all 16. So the VC dimension of a line in the plane is 3.', four, [1, 1, 0, 0], [[1, 0, 0, 0], [1, 0, 1, 0], [1, 1, 0, 0]], 16)
  out.push(f('Why care? A model that can fit any colouring has learned nothing by fitting yours. The higher the VC dimension, the more data you need before a good training score means something.', { bars: { vals: [2, 3, 4, 11], labels: ['1 input', '2 inputs', '3 inputs', '10 inputs'], hl: { 0: 's', 1: 'a', 2: 's', 3: 's' } }, vars: [['bars', 'VC dimension of a straight cut']] }))
  return first(out, 'Each cell is one way to colour the points. Green cells could be separated by a line.')
}

function curse() {
  const rand = rng(2), P = Array.from({ length: 20 }, () => [rand(), rand(), rand()]), cover = (d) => new Set(P.map((p) => p.slice(0, d).map((v) => Math.floor(v * 10)).join())).size, lines = (d) => span(1, 9).flatMap((i) => [[i / 10, 0, i / 10, d > 1 ? 1 : 0.12], ...(d > 1 ? [[0, i / 10, 1, i / 10]] : [])])
  const grid = (note, d) => f(note, { plot: { x: [0, 1], y: [0, 1], equal: true, mesh: [{ segs: lines(d), c: 'm', op: 0.5 }], dots: P.map(([x, y], id) => ({ id, x, y: d > 1 ? y : 0.06, c: 0, r: 5 })) }, vars: [['inputs', d], ['boxes', 10 ** d], ['boxes with a point', cover(d)], ['covered', `${fmt((cover(d) / 10 ** d) * 100, 1)}%`]] })
  const D = [1, 2, 5, 10, 30, 100, 1000], ratio = D.map((d) => { const r = rng(d), Q = Array.from({ length: 100 }, () => Array.from({ length: d }, () => r())); return mean(span(0, 7).map((k) => { const v = Q.filter((_, i) => i !== k).map((q) => dist(q, Q[k])); return Math.min(...v) / Math.max(...v) })) })
  const bars = (note, hl) => f(note, { bars: { vals: ratio.map((v) => fmt(v * 100, 1)), text: ratio.map((v) => `${Math.round(v * 100)}%`), labels: D, hl, goal: { v: 100, label: 'nearest = furthest' } }, vars: [['bars', 'nearest ÷ furthest distance'], ['below', 'number of inputs']] })
  return first([
    grid('20 points described by a single number. Cut the line into 10 boxes: most of them contain a point.', 1),
    grid('Add a second number. The same 20 points now have to fill 100 boxes. Mostly empty.', 2),
    f(`A third: 1,000 boxes, ${fmt((cover(3) / 1000) * 100, 1)}% covered. For 10 inputs it would be 10 billion boxes. Data can never keep up.`, { bars: { vals: [1, 2, 3].map((d) => fmt((cover(d) / 10 ** d) * 100, 1)), text: [1, 2, 3].map((d) => `${fmt((cover(d) / 10 ** d) * 100, 1)}%`), labels: ['1 input', '2 inputs', '3 inputs'], hl: { 0: 'd', 1: 's', 2: 'x' } }, vars: [['points', 20], ['bars', 'share of boxes with a point']] }),
    bars('It also breaks "near" and "far". Take 100 random points and compare the nearest with the furthest. With few inputs the nearest is really near.', { ...mark(span(0, 6), 'm'), 0: 'd', 1: 'd', 2: 'd' }),
    bars('With 1,000 random inputs, the nearest is almost as far away as the furthest. Methods built on distance, like k-NN, stop working.', { ...mark(span(0, 6), 's'), 5: 'x', 6: 'x' }),
    bars('What helps: drop useless inputs, or squeeze them into fewer (PCA, embeddings). Real data is less extreme than random numbers, because its inputs depend on each other.', mark(span(0, 6), 's')),
  ], 'More inputs means more empty space, not more knowledge.')
}

// ─── Searching by meaning ──────────────────────────────────────────────────
function rag() {
  const docs = [['refund within 30 days', 3.6, 6.9, 0], ['refund needs receipt', 4.9, 7.8, 0], ['gift cards: no refund', 5.6, 5.8, 0], ['shipping takes 3 days', 11.6, 7.4, 3], ['free shipping from €50', 13, 6, 3], ['open 9 to 5', 9.8, 1.8, 4], ['parking behind shop', 12, 1.4, 4]], q = [4.7, 6.6], order = nearest(docs.map((d) => [d[1], d[2]]), q), top = order.slice(0, 3).map((o) => o[1])
  const show = (note, { star, links, reject }, list, vars) => f(note, { plot: { ...BOX, segs: links ? top.map((i) => ({ id: i, x1: q[0], y1: q[1], x2: docs[i][1], y2: docs[i][2], c: 'a', w: 2 })) : [], dots: [...docs.map(([, x, y, c], id) => ({ id, x, y, c, r: links && top.includes(id) ? 8 : 6, edge: links && top.includes(id) })), ...(star ? [{ id: 'q', x: q[0], y: q[1], ...STAR, c: 'a', r: 7, hot: true }] : [])], texts: [{ s: 'refunds', x: 2.2, y: 8.6, c: 0 }, { s: 'shipping', x: 13.6, y: 8.6, c: 3 }, { s: 'shop', x: 8.2, y: 0.9, c: 4 }] }, rows: list.map(([l, c, k]) => row(l, c, k ? Object.fromEntries(c.map((_, i) => [i, k])) : {})), vars: vars ?? (reject ? [['from', 'memory']] : undefined) })
  const Q = ['question', ['Can I return my shoes?'], 'a'], got = ['found', top.map((i) => docs[i][0]), 's']
  return first([
    show('Ask a chatbot about your shop. It never read your rules, so it makes something up that sounds right.', { reject: true }, [Q, ['answer', ['Sure, within 60 days!'], 'x']]),
    show('Beforehand, cut your own documents into pieces and turn each into a point (an embedding). Similar meaning lies close together.', {}, [['pieces', docs.slice(0, 4).map((d) => d[0])]]),
    show('The question becomes a point too. "Return my shoes" lands near the refund pieces, although the word "refund" is not in it.', { star: true }, [Q]),
    show('Take the 3 nearest pieces.', { star: true, links: true }, [Q, got], [['k', 3]]),
    show('Put them in the prompt, in front of the question, and tell the model to answer from these only.', { star: true, links: true }, [['prompt', ['Use only these notes:', ...top.map((i) => docs[i][0]), 'Can I return my shoes?'], 's']]),
    show('Now the answer is right and can name its source. New rule? Change the document, not the model. If the search finds the wrong pieces, though, the answer will be wrong too.', { star: true, links: true }, [Q, ['answer', ['Yes, within 30 days, with a receipt.'], 'd']], [['source', 'refund rules']]),
  ], 'Every dot is a piece of your documents. The star is the question.')
}

function umap() {
  const rand = rng(31), centre = [0, 1, 2].map(() => Array.from({ length: 6 }, () => normal(rand) * 3)), hi = centre.flatMap((c, k) => Array.from({ length: 12 }, () => ({ k, v: c.map((x) => x + 0.8 * normal(rand)) }))), n = hi.length, links = new Set()
  hi.forEach((a, i) => nearest(hi.map((h) => h.v), a.v).slice(1, 5).forEach(([, j]) => links.add([Math.min(i, j), Math.max(i, j)].join())))
  const E = [...links].map((l) => l.split(',').map(Number)); let Y = hi.map(() => [3 + rand() * 10, 1 + rand() * 8])
  const step = (heat) => { const F = Y.map(() => [0, 0]); E.forEach(([i, j]) => { const d = [0, 1].map((k) => Y[j][k] - Y[i][k]), l = Math.hypot(...d) || 1, p = (l - 0.7) * 0.12; [0, 1].forEach((k) => { F[i][k] += (p * d[k]) / l; F[j][k] -= (p * d[k]) / l }) }); for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const d = [0, 1].map((k) => Y[j][k] - Y[i][k]), l2 = d[0] ** 2 + d[1] ** 2 + 0.05, p = 0.3 / (1 + l2) ** 1.5; [0, 1].forEach((k) => { const v = Math.max(-0.6, Math.min(0.6, p * d[k])); F[i][k] -= v; F[j][k] += v }) } Y = Y.map((y, i) => y.map((v, k) => Math.max(0.6, Math.min(k ? 9.4 : 15.4, v + heat * (F[i][k] + 0.02 * ((k ? 5 : 8) - v)))))) }
  const show = (note, lines, it) => f(note, { plot: { ...BOX, segs: lines ? E.map(([i, j]) => ({ id: `${i}-${j}`, x1: Y[i][0], y1: Y[i][1], x2: Y[j][0], y2: Y[j][1], c: 'm', w: 1, op: 0.8 })) : [], dots: Y.map(([x, y], id) => ({ id, x, y, c: [0, 4, 3][hi[id].k], r: 6 })) }, vars: [['inputs per point', '6 → 2'], ...(it === undefined ? [] : [['round', it]])] })
  const out = [show('36 things, each described by 6 numbers. We cannot see 6 dimensions, so let us draw a flat map. At first the points are just scattered.'), show('In the full 6 dimensions, link every point to its 4 nearest neighbours. These links are what the map must respect.', true)]
  let done = 0
  for (const [it, note] of [[4, 'Now pull: links work like springs, and points without a link push each other away.'], [15, 'Neighbours find each other. The knot starts to come apart.'], [60, 'Three islands appear. The colours were never used in the layout, they are only shown to check it.'], [250, 'Settled. Who is next to whom is reliable. How far apart the islands are and how big they look is not, so do not read too much into that.']]) { while (done < it) { step(0.9); done++ } out.push(show(note, true, it)) }
  return first(out, 'Lines join points that are close in the original data. Watch them pull the islands together.')
}

function vectorDb() {
  const rand = rng(30), pts = Array.from({ length: 72 }, () => [0.6 + rand() * 14.8, 0.6 + rand() * 8.8]), q = [13.4, 7.6], n = pts.length, adj = pts.map(() => new Set())
  pts.forEach((p, i) => nearest(pts, p).slice(1, 4).forEach(([, j]) => { adj[i].add(j); adj[j].add(i) }))
  const far = span(0, n - 1).filter((i) => i % 9 === 0); far.forEach((i) => nearest(far.map((k) => pts[k]), pts[i]).slice(1, 3).forEach(([, j]) => { adj[i].add(far[j]); adj[far[j]].add(i) }))
  const E = adj.flatMap((s, i) => [...s].filter((j) => j > i).map((j) => [i, j])), start = far[nearest(far.map((i) => pts[i]), [1, 1.5])[0][1]], truth = nearest(pts, q)[0][1]
  // Greedy search: hop to the best neighbour until none is better
  const seen = new Set([start]), path = [start]; let best = start
  for (;;) { adj[best].forEach((j) => seen.add(j)); const next = [...adj[best]].sort((a, b) => near(pts[a], q) - near(pts[b], q))[0]; if (near(pts[next], q) >= near(pts[best], q)) break; best = next; path.push(best) }
  const show = (note, { links, k = 0, end, all }, vars) => f(note, { plot: { ...BOX, mesh: links ? [{ segs: E.map(([i, j]) => [...pts[i], ...pts[j]]), c: 'm', op: 0.55, w: 1 }] : [], curves: k ? [{ id: 'path', pts: path.slice(0, k).map((i) => pts[i]), c: 'a', w: 3 }] : [], segs: all ? pts.map((p, id) => ({ id, x1: q[0], y1: q[1], x2: p[0], y2: p[1], c: 'x', w: 0.8, op: 0.5 })) : [], dots: [...pts.map(([x, y], id) => ({ id, x, y, c: end && id === best ? 'd' : path.slice(0, k).includes(id) ? 'a' : 0, r: end && id === best ? 8 : 5, hot: end && id === best })), { id: 'q', x: q[0], y: q[1], ...STAR, c: '#ffffff', r: 6 }] }, vars })
  const mid = Math.max(2, Math.ceil(path.length / 2))
  return first([
    show('Pictures, texts or songs stored as points: similar things are close together. Which one is nearest to the star?', {}, [['stored', n]]),
    show(`Checking them all always works, but costs ${n} comparisons here, and 100 million if you store 100 million.`, { all: true }, [['compared', n]]),
    show('So build an index. HNSW links every point to a few neighbours, plus some long-distance links, like motorways.', { links: true }, [['links', E.length]]),
    show('Search: start at a fixed point, look at its neighbours and hop to the one closest to the star.', { links: true, k: mid }, [['hops', mid - 1]]),
    show(`No neighbour is closer: done. It looked at ${seen.size} of ${n} points${best === truth ? ' and found the true nearest' : ' and found a very close one'}. With millions of points the saving is enormous.`, { links: true, k: path.length, end: true }, [['hops', path.length - 1], ['compared', seen.size]]),
    show('It is approximate: now and then it misses the very best match. A vector database adds what you need around this: storing, updating, and filters such as "only in stock".', { links: true, k: path.length, end: true }, [['compared', seen.size]]),
  ], 'The star is what you search for. The orange path hops from neighbour to neighbour.')
}

function faiss() {
  const rand = rng(9), pts = Array.from({ length: 60 }, () => [0.6 + rand() * 14.8, 0.5 + rand() * 9]); let C = pts.slice(0, 6).map((p) => [...p])
  for (let t = 0; t < 25; t++) { const o = pts.map((p) => nearest(C, p)[0][1]); C = C.map((c, k) => { const m = pts.filter((_, i) => o[i] === k); return m.length ? [mean(m.map((p) => p[0])), mean(m.map((p) => p[1]))] : c }) }
  const own = pts.map((p) => nearest(C, p)[0][1]), hue = [0, 4, 3, 2, 5, 6], F = (x, y) => { const d = nearest(C, [x, y]); return d[1][0] - d[0][0] }
  // A question whose true nearest point lives in the cell next door
  let q = null; const rq = rng(77); while (!q) { const t = [2 + rq() * 12, 2 + rq() * 6], cells = nearest(C, t).map((c) => c[1]), best = nearest(pts, t)[0]; if (own[best[1]] === cells[1] && best[0] > 0.5 && nearest(pts.filter((_, i) => own[i] === cells[0]), t)[0][0] > best[0] * 1.5) q = t }
  const cells = nearest(C, q).map((c) => c[1]), find = (k) => { const ids = pts.map((_, i) => i).filter((i) => cells.slice(0, k).includes(own[i])); return [ids.map((i) => [near(pts[i], q), i]).sort((a, b) => a[0] - b[0])[0], ids.length] }
  const walls = span(0, 5).flatMap((a) => span(a + 1, 5).map((b) => { const G = (x, y) => near(C[a], [x, y]) - near(C[b], [x, y]); return contour(G, BOX.x, BOX.y, 0, 48).filter(([x1, y1, x2, y2]) => { const m = [(x1 + x2) / 2, (y1 + y2) / 2], o = nearest(C, m); return F(...m) < 0.25 && [o[0][1], o[1][1]].sort().join() === [a, b].sort().join() }) })).flat()
  const show = (note, k, { cell = true, star = true } = {}, vars) => { const r = k ? find(k) : null; return f(note, { plot: { ...BOX, mesh: cell ? [{ segs: walls, c: 'm', w: 1.6, op: 0.9 }] : [], segs: r ? [{ id: 'hit', x1: q[0], y1: q[1], x2: pts[r[0][1]][0], y2: pts[r[0][1]][1], c: 'a', w: 2.6 }] : [], dots: [...pts.map(([x, y], id) => ({ id, x, y, c: !cell ? '#8b93a3' : k && !cells.slice(0, k).includes(own[id]) ? 'm' : hue[own[id]], r: r?.[0][1] === id ? 8 : 5, hot: r?.[0][1] === id })), ...(cell ? C.map(([x, y], i) => ({ id: `c${i}`, x, y, c: hue[i], shape: 'x', r: 5 })) : []), ...(star ? [{ id: 'q', x: q[0], y: q[1], ...STAR, c: '#ffffff', r: 6 }] : [])] }, vars }) }
  const one = find(1), two = find(2)
  return first([
    show('An embedding model turns texts into points. FAISS is a library that finds the nearest ones fast, among millions.', 0, { cell: false, star: false }, [['points', 60]]),
    show('Train the index first: find 6 centres (×) with k-means. Every point is filed under its nearest centre, like houses under a postcode.', 0, { star: false }, [['cells', 6]]),
    show(`A question arrives. Find its cell and search only there: ${one[1]} points instead of 60. Nearest: ${fmt(one[0][0])} away.`, 1, {}, [['cells searched', 1], ['compared', 6 + one[1]], ['distance', fmt(one[0][0])]]),
    show(`But the star sits close to a border, and the true nearest point lives next door. Search 2 cells: ${fmt(two[0][0])} away.`, 2, {}, [['cells searched', 2], ['compared', 6 + two[1]], ['distance', fmt(two[0][0])]]),
    show('This number of cells (nprobe) is the dial between speed and accuracy. To save memory too, FAISS can also store a compressed version of every point.', 2, {}, [['nprobe', 2]]),
  ], 'Grey points are skipped. Fewer cells searched means faster, but the best match may be in a cell you did not open.')
}

function word2vec() {
  const S = ['the', 'king', 'rules', 'his', 'land'], win = (note, at, bars, vars) => f(note, { rows: [row('text', S, Object.fromEntries(S.map((_, i) => [i, i === at ? 'a' : Math.abs(i - at) <= 1 ? 's' : 'm'])))], bars, vars }), G = (v, hot) => ({ vals: v, text: v.map((x) => `${x}%`), labels: ['king', 'rules', 'land', 'his'], hl: { ...mark(span(0, 3), 's'), ...(hot === undefined ? {} : { [hot]: 'd' }) } })
  const V = { man: [4, 2.4], woman: [4.6, 5.2], king: [10, 3.2], queen: [10.7, 6.1], cat: [1.6, 8.6], dog: [2.6, 8.1] }
  const map = (note, arrows = [], show = Object.keys(V), extra = []) => f(note, { plot: { ...BOX, segs: arrows.map(([id, a, b, c]) => ({ id, x1: a[0], y1: a[1], x2: b[0], y2: b[1], c, w: 2.6, arrow: true })), dots: [...show.map((w) => ({ id: w, x: V[w][0], y: V[w][1], c: w === 'cat' || w === 'dog' ? 3 : 0, r: 6, name: w })), ...extra] } }), goal = [0, 1].map((d) => V.king[d] - V.man[d] + V.woman[d])
  return first([
    win('To a computer "king" is just a code. Word2Vec gives every word a list of numbers, learned from one simple game: guess the missing word.', 1, G([25, 25, 25, 25])),
    win('CBOW: hide the middle word and look at its neighbours, "the" and "rules". Average their numbers and guess what fits.', 1, G([25, 25, 25, 25]), [['inputs', 'the + rules']]),
    win('Wrong or unsure? Change the numbers of these words a little, so "king" gets a better chance next time.', 1, G([46, 14, 23, 17], 0), [['inputs', 'the + rules'], ['answer', 'king']]),
    win('Slide the window on and repeat, for billions of words. (Skip-gram plays it the other way round: from the middle word it guesses the neighbours.)', 2, G([12, 58, 17, 13], 1), [['inputs', 'king + his'], ['answer', 'rules']]),
    map('Words that appear between the same neighbours end up close together. Nobody told it that cats and dogs are both pets.'),
    map('Directions get a meaning too. The step from "man" to "woman"…', [['mw', V.man, V.woman, 4]]),
    map('…taken from "king" lands next to "queen". king − man + woman ≈ queen.', [['mw', V.man, V.woman, 4], ['kq', V.king, goal, 'a']], undefined, [{ id: 'g', x: goal[0], y: goal[1], c: 'a', shape: 'ring', r: 5 }]),
  ], 'Each word becomes a point whose position is learned from its neighbours. Real ones have 100 to 300 numbers; this map is a simplified drawing.')
}

export default {
  'k-means': kMeans, knn, dbscan, 'gmm-em': gmm, 'hierarchical-clustering': hierarchical, 'isolation-forest': isolation, 'feature-scaling': scaling,
  'linear-regression': linear, 'logistic-regression': logistic, 'svm-linear': svmLinear, 'svm-kernel': svmKernel, 'one-class-svm': oneClass, 'vc-dimension': vc, 'curse-of-dimensionality': curse,
  'rag-retrieval-augmented-generation': rag, umap, 'vector-databases': vectorDb, 'vector-embeddings-faiss': faiss, 'word2vec-cbow': word2vec,
}
