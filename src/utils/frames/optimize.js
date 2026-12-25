import { f, row, graph, mark, span, table, rng, normal, fmt, sum, mean, softmax, sigmoid, curveOf, contour } from './helpers.js'

/** Training: how weights go downhill, what the loss measures, and learning from rewards. Every number is computed. */

const first = (out, hint) => { out[0].hint = hint; return out }
const STAR = { shape: 'star', r: 6, c: 'd' }

// ─── Going downhill ────────────────────────────────────────────────────────
function gradientDescent() {
  const L = (w) => 0.55 * (w - 5) ** 2 + 0.6, g = (w) => 1.1 * (w - 5), out = [], curves = [{ id: 'loss', pts: curveOf(L, 0, 10), c: 0 }]
  let trail = []
  const show = (note, w, lr) => { out.push(f(note, { plot: { x: [0, 10], y: [0, 15], xl: 'weight', yl: 'loss', curves,
    segs: [{ id: 'slope', x1: w - 0.8, y1: L(w) - 0.8 * g(w), x2: w + 0.8, y2: L(w) + 0.8 * g(w), c: 'x', w: 2.4 }],
    dots: [...trail.map((x, id) => ({ id: `t${id}`, x, y: L(x), c: 0, r: 3 })), { id: 'w', x: w, y: L(w), c: 'a', r: 7, hot: true }] }, vars: [['weight', fmt(w)], ['slope', fmt(g(w))], ['rate', lr]] })) }
  let w = 0.8
  show('The curve is the loss for every possible weight. We cannot see it, but we can measure the slope where we stand.', w, 0.25)
  for (let i = 1; i <= 4; i++) { trail.push(w); const step = -0.25 * g(w); w += step; show(`Step ${i}: weight −= rate × slope moves it ${fmt(Math.abs(step))} ${step > 0 ? 'right' : 'left'}, downhill. ${i === 1 ? 'Steep slope, big step.' : i === 4 ? 'The slope flattens, so the steps shrink by themselves.' : ''}`, w, 0.25) }
  for (let i = 0; i < 20; i++) { trail.push(w); w -= 0.25 * g(w) }
  show('20 steps later the slope is almost 0: we are at the bottom.', w, 0.25)
  trail = []; w = 2.2
  show('Same start idea, but a rate that is far too high.', w, 1.9)
  for (let i = 0; i < 3; i++) { trail.push(w); w -= 1.9 * g(w); show(['It jumps right over the valley…', '…and back, a bit higher each time.', 'The loss goes up instead of down. If you see that in training, lower the rate.'][i], w, 1.9) }
  trail = []; w = 0.8
  for (let i = 0; i < 20; i++) { trail.push(w); w -= 0.01 * g(w) }
  show('And a rate that is far too small: 20 steps and barely any progress.', w, 0.01)
  return first(out, 'The ball is the current weight, the red line is the slope there. Learning is repeatedly stepping against the slope.')
}

const PULLS = [[3.4, 1.4], [8.4, 1.8], [4.2, 4.8], [8.8, 4.6], [6.6, 0.9], [5.8, 5.3]]
function sgd() {
  const best = [mean(PULLS.map((p) => p[0])), mean(PULLS.map((p) => p[1]))], rand = rng(11), out = [], start = [0.7, 5.3]
  const axes = { x: [0, 10], y: [0, 6], rings: [0.9, 1.8, 2.7].map((r) => ({ x: best[0], y: best[1], rx: r * 1.2, ry: r * 0.9, c: 'm' })) }
  const pts = (hot) => [...PULLS.map(([x, y], id) => ({ id, x, y, c: 0, hot: id === hot })), { id: 'best', x: best[0], y: best[1], ...STAR }]
  const show = (note, path, at, hot, extra = {}) => out.push(f(note, { plot: { ...axes, curves: [{ id: 'path', pts: path, c: 'a', w: 2 }], dots: [...pts(hot), { id: 'w', x: at[0], y: at[1], c: 'a', r: 7 }], segs: hot === undefined ? [] : [{ id: 'pull', x1: at[0], y1: at[1], x2: PULLS[hot][0], y2: PULLS[hot][1], c: 0, dash: '4 4' }], ...extra.plot }, vars: extra.vars }))
  show('Two weights, six training examples. Each blue dot is where the weights would suit that one example best. The star suits all six.', [start], start)
  let w = [...start]; const full = [w]
  for (let i = 0; i < 8; i++) { w = w.map((v, k) => v + 0.4 * (best[k] - v)); full.push(w) }
  show('Ordinary gradient descent asks all six before every step. The path is straight, but each step costs six examples.', full, w, undefined, { vars: [['steps', 8], ['examples used', 48]] })
  w = [...start]; const path = [w]
  const step = (rate) => { const i = Math.floor(rand() * 6); w = w.map((v, k) => v + rate * (PULLS[i][k] - v)); path.push(w); return i }
  for (let n = 1; n <= 4; n++) { const i = step(0.3); show(['Stochastic: pick one example at random and step towards what it wants. Cheap, and already a big move.', 'Pick another. This one pulls somewhere else.', 'And another. Each step is a bit off, but right on average.', 'The path wobbles towards the middle, at one example per step.'][n - 1], [...path], w, i, { vars: [['steps', n], ['examples used', n]] }) }
  for (let n = 0; n < 40; n++) step(0.3)
  show('44 steps: it got close long ago, but it never sits still. Every single example keeps pulling it away.', path.slice(-26), w, undefined, { vars: [['steps', 44], ['examples used', 44]] })
  for (let n = 0; n < 120; n++) step(0.3 / (1 + n / 6))
  show('Shrink the step size over time and the wobble dies out. That is why SGD goes with a learning-rate schedule.', path.slice(-60), w, undefined, { vars: [['steps', 164], ['examples used', 164]] })
  return first(out, 'Orange is the path of the weights. It is pulled towards one example at a time.')
}

function miniBatch() {
  const rand = rng(4), data = Array.from({ length: 12 }, () => fmt(5 + 1.8 * normal(rand), 1)), goal = mean(data), out = [], rate = 0.5
  const shuffle = (v) => { const a = [...v]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
  const axes = { x: [0, 24], y: [0, 7.5], xl: 'examples seen', yl: 'weight', segs: [{ id: 'goal', x1: 0, y1: goal, x2: 24, y2: goal, c: 'd', dash: '5 4' }] }
  let w = 0, seen = 0, order = data; const path = [[0, 0]]
  const show = (note, hl = {}, vars) => out.push(f(note, { plot: { ...axes, curves: [{ id: 'w', pts: [...path], c: 'a' }], dots: [{ id: 'w', x: seen, y: w, c: 'a', r: 6, hot: true }] }, rows: [row('data', order, hl)], vars }))
  show(`Find the weight that suits all 12 examples (here: their average, ${fmt(goal)}). Use them in small groups of 4.`)
  for (let e = 0; e < 2; e++) {
    if (e) { order = shuffle(data); show('One epoch done: every example was used once. Shuffle, so the next groups are different.') }
    for (let b = 0; b < 3; b++) {
      const part = order.slice(b * 4, b * 4 + 4), m = mean(part), was = w; w += rate * (m - w); seen += 4; path.push([seen, w])
      show(`Batch ${b + 1}: these 4 say ${fmt(m)}. Move halfway there: ${fmt(was)} → ${fmt(w)}.`, { ...mark(span(0, b * 4 - 1), 'm'), ...mark(span(b * 4, b * 4 + 3), 'a') }, [['epoch', e + 1], ['batch says', fmt(m)], ['weight', fmt(w)]])
    }
  }
  const run = (size) => { let v = 0; const p = [[0, 0]]; for (let s = 0; s < 24; s += size) { v += rate * (mean([...data, ...order].slice(s, s + size)) - v); p.push([s + size, v]) } return p }
  out.push(f('The same 24 examples, three ways. One at a time is fast but jumpy. All 12 at once is smooth, but makes only two moves. Groups of 4 get the best of both, and a GPU handles a group in one go.',
    { plot: { ...axes, key: [[4, '1 at a time'], ['a', '4'], [0, 'all 12']], curves: [{ id: 'one', pts: run(1), c: 4, w: 1.8 }, { id: 'w', pts: path, c: 'a' }, { id: 'all', pts: run(12), c: 0 }] }, rows: [row('data', order)] }))
  return first(out, 'Amber cells are the batch in use. The green line is the answer all examples together would give.')
}

const valley = (x, y) => 0.5 * (0.03 * x * x + 2.2 * y * y), slope = ([x, y]) => [0.03 * x, 2.2 * y]
function adam() {
  const start = [-8, 2.3], gd = [start], ad = [start], log = []
  let m = [0, 0], v = [0, 0]
  for (let t = 1; t <= 40; t++) {
    const p = gd.at(-1), g = slope(p); gd.push(p.map((x, k) => x - 0.8 * g[k]))
    const q = ad.at(-1), h = slope(q); m = m.map((x, k) => 0.9 * x + 0.1 * h[k]); v = v.map((x, k) => 0.99 * x + 0.01 * h[k] ** 2)
    const mh = m.map((x) => x / (1 - 0.9 ** t)), vh = v.map((x) => Math.sqrt(x / (1 - 0.99 ** t))), step = mh.map((x, k) => (-0.5 * x) / vh[k])
    log.push({ g: h, m: mh, v: vh, step }); ad.push(q.map((x, k) => x + step[k]))
  }
  const mesh = [0.08, 0.35, 0.9, 1.9, 3.4, 5.5].map((l) => ({ segs: contour(valley, [-9, 3], [-3, 3], l), c: 0, op: 0.35 })), pair = (a) => a.map((x) => fmt(x)).join(', ')
  const show = (note, a, b, vars) => f(note, { plot: { x: [-9, 3], y: [-3, 3], mesh, key: [['x', 'plain descent'], ['a', 'Adam']], curves: [...(a ? [{ id: 'gd', pts: gd.slice(0, a + 1), c: 'x', w: 1.8 }] : []), ...(b ? [{ id: 'ad', pts: ad.slice(0, b + 1), c: 'a', w: 2.6 }] : [])],
    dots: [{ id: 'best', x: 0, y: 0, ...STAR }, { id: 'g', x: gd[a][0], y: gd[a][1], c: 'x', r: 5 }, { id: 'a', x: ad[b][0], y: ad[b][1], c: 'a', r: 7, hot: b > 0 }] }, vars })
  const L = log[0], M = log[3]
  return first([
    show('A long, narrow valley: very steep across, almost flat along. The star is the lowest point.', 0, 0),
    show('Plain gradient descent spends its effort bouncing between the steep walls and creeps along the valley.', 12, 0, [['slope (along, across)', pair(slope(gd[12]))]]),
    show(`Adam, step 1. The slopes are very different (${pair(L.g)}), but each one is divided by its own size, so both directions move equally: ${pair(L.step)}.`, 12, 1, [['slope', pair(L.g)], ['size', pair(L.v)], ['step', pair(L.step)]]),
    show('It also remembers. The momentum is a running average of past slopes: what keeps flipping cancels out, what stays the same adds up.', 12, 4, [['momentum', pair(M.m)], ['size', pair(M.v)], ['step', pair(M.step)]]),
    show('The walls no longer matter much, so it runs straight along the valley.', 20, 12, [['steps', 12]]),
    show(`After 40 steps Adam is ${fmt(Math.hypot(...ad[40]))} from the bottom, plain descent ${fmt(Math.hypot(...gd[40]))}. Momentum + a rate per weight is why Adam is the usual first choice.`, 40, 40, [['steps', 40]]),
  ], 'The rings are lines of equal loss, like on a hiking map. Both runs start at the same point.')
}

function adagrad() {
  const words = ['the', 'good', 'sublime'], texts = [['the', 'good'], ['the'], ['the', 'good'], ['the', 'sublime'], ['the', 'good'], ['the']], G = [0, 0, 0], rate = 0.5, r = () => G.map((g) => fmt(g ? rate / Math.sqrt(g) : rate)), out = []
  const show = (note, seen = []) => out.push(f(note, { bars: { vals: r(), labels: words, hl: Object.fromEntries(words.map((w, i) => [i, seen.includes(w) ? 'a' : 's'])) }, table: table(['times seen', 'sum of slope²', 'own rate'], words, words.map((_, i) => [G[i], G[i], r()[i]]), Object.fromEntries(words.flatMap((w, i) => (seen.includes(w) ? [[`${i},1`, 's'], [`${i},2`, 'a']] : [])))) }))
  show('A model reads reviews. Every word has its own weight, and here also its own learning rate. All start at 0.5.')
  texts.forEach((t, i) => { t.forEach((w) => G[words.indexOf(w)]++); show(`Review ${i + 1} contains ${t.map((w) => `"${w}"`).join(' and ')}. Add slope² to ${t.length > 1 ? 'their sums' : 'its sum'}; rate = 0.5 ÷ √sum.`, t) })
  show('"the" is everywhere, so its steps are small by now. "sublime" was seen once and still takes a big step: rare words learn from the few chances they get.')
  G.splice(0, 3, 1000, 500, 160)
  show('The weak spot: the sums only ever grow. After 1,000 reviews every rate is close to 0 and learning stalls. RMSProp fixes that by forgetting old slopes.', words)
  return first(out, 'The bars are the learning rate of each word. More slope collected means smaller steps.')
}

function rmsprop() {
  const g = (t) => (t <= 15 ? 3 : 0.3), lr = 0.1, A = [], R = []
  let s = 0, e = 0
  for (let t = 1; t <= 50; t++) { s += g(t) ** 2; e = 0.9 * e + 0.1 * g(t) ** 2; A.push([t, lr / Math.sqrt(s)]); R.push([t, lr / Math.sqrt(e)]) }
  const show = (note, n) => f(note, { plot: { x: [0, 50], y: [0, 0.36], xl: 'training step', yl: 'effective rate', ticks: true, key: [['x', 'AdaGrad'], ['a', 'RMSProp']], curves: [{ id: 'a', pts: A.slice(0, n), c: 'x' }, { id: 'r', pts: R.slice(0, n), c: 'a' }], segs: n > 15 ? [{ id: 'c', x1: 15, y1: 0, x2: 15, y2: 0.36, c: 'm', dash: '4 4' }] : [], texts: [{ s: 'steep', x: 7.5, y: 0.33, c: 'm' }, ...(n > 15 ? [{ s: 'flat', x: 32, y: 0.33, c: 'm' }] : [])] }, vars: [['step', n], ['slope', g(n)], ['AdaGrad', fmt(A[n - 1][1], 3)], ['RMSProp', fmt(R[n - 1][1], 3)]] })
  return first([
    show('Both methods divide the learning rate by the size of past slopes. The difference is how far back they look.', 2),
    show('On steep ground both take small, careful steps. So far, so good.', 15),
    show('Now the ground gets flat. AdaGrad adds up every slope it ever saw, so its rate stays tiny. RMSProp keeps a running average (90% old, 10% new) and starts to forget the steep part.', 25),
    show(`At step 50 RMSProp steps ${Math.round(R[49][1] / A[49][1])}× further. It adapts to the ground under its feet, not to its whole history.`, 50),
    show('average = 0.9 × average + 0.1 × slope², then step = rate × slope ÷ √average. Add momentum to this and you get Adam.', 50),
  ], 'Higher means bigger steps. The dotted line is where the ground changes from steep to flat.')
}

function schedules() {
  const N = 60, top = 0.4, plans = {
    constant: () => top, 'step decay': (t) => top * 0.3 ** Math.floor(t / 20), cosine: (t) => (top / 2) * (1 + Math.cos((Math.PI * t) / N)), 'warm-up + cosine': (t) => (t < 8 ? (top * (t + 1)) / 8 : (top / 2) * (1 + Math.cos((Math.PI * (t - 8)) / (N - 8)))) }
  const names = Object.keys(plans), end = names.map((n) => { const rand = rng(3); return mean(Array.from({ length: 200 }, () => { let w = 8; for (let t = 0; t < N; t++) w -= plans[n](t) * (w + 2 * normal(rand)); return w * w })) })
  const notes = [
    'Keep the rate at 0.4 the whole time. It gets near the bottom fast, then keeps bouncing around it.',
    'Step decay: cut the rate to a third every 20 steps. Big moves first, small ones to settle.',
    'Cosine: the same idea without sudden drops. The rate glides down to 0.',
    'Warm-up: start tiny and climb for a few steps first. Fresh weights give wild slopes, and this keeps a transformer from blowing up at the start.',
  ]
  const show = (note, k, last) => f(note, { plot: { x: [0, N], y: [0, 0.46], xl: 'training step', yl: 'learning rate', ticks: true, curves: names.slice(0, k + 1).map((n, i) => ({ id: n, pts: curveOf(plans[n], 0, N - 1, N - 1), c: last || i === k ? [4, 0, 3, 'a'][i] : 'm', w: i === k || last ? 3 : 1.8 })) },
    bars: { vals: end.map((v, i) => (i <= k ? fmt(v) : 0)), text: end.map((v, i) => (i <= k ? fmt(v) : '')), labels: ['constant', 'step', 'cosine', 'warm-up'], hl: { ...mark(span(0, 3), 's'), ...(last ? { [end.indexOf(Math.min(...end))]: 'd' } : { [k]: 'a' }) } } })
  return first([...notes.map((n, k) => show(n, k)), show('Bars: the loss left after 60 noisy steps, averaged over 200 runs. Every schedule that ends small beats the constant rate.', 3, true)], 'Top: the learning rate over time. Bottom: the loss that is left at the end, lower is better.')
}

const walk = (g, x, rate, n) => { const p = [x]; for (let i = 0; i < n; i++) p.push(p.at(-1) - rate * g(p.at(-1))); return p }
function convex() {
  const C = (x) => 0.22 * (x - 5) ** 2 + 0.8, N = (x) => 0.13 * (x - 6) ** 2 + 1.25 * Math.sin(1.9 * x + 0.4) + 2.1, d = (fn) => (x) => (fn(x + 1e-4) - fn(x - 1e-4)) / 2e-4, axes = { x: [0, 10], y: [0, 7.5], yl: 'loss' }
  const show = (note, fn, runs, chord) => f(note, { plot: { ...axes, curves: [{ id: 'c', pts: curveOf(fn, 0, 10, 80), c: 0 }], segs: chord ? [{ id: 'chord', x1: chord[0], y1: fn(chord[0]), x2: chord[1], y2: fn(chord[1]), c: chord[2], w: 2.4 }] : [],
    dots: runs.flatMap(([p, c, id]) => [...p.slice(0, -1).map((x, i) => ({ id: `${id}${i}`, x, y: fn(x), c, r: 3 })), { id, x: p.at(-1), y: fn(p.at(-1)), c, r: 7, hot: true }]) } })
  const g = d(N), left = walk(g, 0.6, 0.12, 40), right = walk(g, 7.2, 0.12, 40), low = left.at(-1), deep = right.at(-1)
  return first([
    show('Convex means shaped like one bowl. Test: draw a line between any two points of the curve, and it never dips below the curve.', C, [], [1, 8.6, 'd']),
    show('Start anywhere on the left…', C, [[walk(d(C), 0.8, 0.8, 8), 'a', 'l']]),
    show('…or on the right: you always end at the same lowest point. Linear and logistic regression are like this.', C, [[walk(d(C), 0.8, 0.8, 8), 'a', 'l'], [walk(d(C), 9.4, 0.8, 8), 4, 'r']]),
    show('A neural network\'s loss is bumpy. The same line now cuts through a hill: not convex.', N, [], [low, deep, 'x']),
    show(`From the left it rolls into the nearest dip and stops at a loss of ${fmt(N(low))}. The slope is 0, so it cannot tell that a deeper one exists.`, N, [[left, 'a', 'l']]),
    show(`From the right it reaches ${fmt(N(deep))}. Now the starting point matters. Random starts, noise from mini-batches and momentum all help to get out of poor dips.`, N, [[left, 'a', 'l'], [right, 4, 'r']]),
  ], 'Each ball only feels the slope under it, never the whole curve.')
}

function saddle() {
  const F = (x, y) => 0.5 * x * x - 0.5 * y * y + 0.05 * y ** 4, G = ([x, y]) => [x, -y + 0.2 * y ** 3], xr = [-4, 4], yr = [-3.2, 3.2], path = [[-3.4, 0.02]]
  for (let i = 0; i < 40; i++) { const p = path.at(-1), g = G(p); path.push(p.map((v, k) => v - 0.2 * g[k])) }
  const mesh = [-1.1, -0.8, -0.45, -0.15, 0, 0.4, 1, 2, 3.5, 5.5].map((l) => ({ segs: contour(F, xr, yr, l), c: l < 0 ? 3 : l === 0 ? 'x' : 0, op: l === 0 ? 0.8 : 0.4 }))
  const show = (note, n) => f(note, { plot: { x: xr, y: yr, mesh, curves: [{ id: 'p', pts: path.slice(0, n + 1), c: 'a' }], dots: [{ id: 's', x: 0, y: 0, c: 'x', shape: 'ring', r: 6, name: 'saddle' }, { id: 'u', x: 0, y: Math.sqrt(5), ...STAR }, { id: 'd', x: 0, y: -Math.sqrt(5), ...STAR }, { id: 'w', x: path[n][0], y: path[n][1], c: 'a', r: 7, hot: true }] }, vars: [['step', n], ['loss', fmt(F(...path[n]))], ['slope', fmt(Math.hypot(...G(path[n])))]] })
  return first([
    show('Seen from above, like a map. Blue lines are high ground, green lines are low. In the middle is a mountain pass: a saddle point.', 0),
    show('Going left to right the pass is the lowest point, so gradient descent runs straight towards it.', 6),
    show('Here the slope is nearly 0. It looks like the end of training: the loss stops falling.', 14),
    show('But up and down the ground falls away. The tiny offset it started with grows a little every step.', 21),
    show('Out of the pass and gone. The loss suddenly drops again.', 27),
    show('It ends in a real minimum. With millions of weights, saddles are far more common than bad dips, and the noise of mini-batches helps to leave them quickly.', 40),
  ], 'Stars are minima. Watch the slope: small does not always mean finished.')
}

// ─── What the loss measures ────────────────────────────────────────────────
function losses() {
  const S = (e) => e * e, A = Math.abs, H = (e) => (A(e) <= 1 ? 0.5 * e * e : A(e) - 0.5), CE = (p) => -Math.log(p)
  const reg = (note, set, e, vars) => f(note, { plot: { x: [-3.4, 3.4], y: [0, 9.6], xl: 'error (guess − truth)', yl: 'loss', ticks: true, key: [[4, 'squared'], [0, 'absolute'], [3, 'Huber']].slice(0, set.length), curves: set.map(([id, fn, c]) => ({ id, pts: curveOf(fn, -3.4, 3.4), c })), dots: set.map(([id, fn, c]) => ({ id, x: e, y: fn(e), c, r: 6, hot: id === set.at(-1)[0] })) }, vars })
  const sq = ['sq', S, 4], ab = ['ab', A, 0], hu = ['hu', H, 3]
  const cls = (note, p) => f(note, { plot: { x: [0, 1], y: [0, 5], xl: 'probability given to the right answer', yl: 'loss', ticks: true, curves: [{ id: 'ce', pts: curveOf(CE, 0.007, 1, 90), c: 'a' }], dots: [{ id: 'p', x: p, y: CE(p), c: 'a', r: 7, hot: true }] }, vars: [['probability', p], ['cross-entropy', fmt(CE(p))]] })
  return first([
    reg('A loss turns "how wrong?" into one number. Squared error: an error of 1 costs 1.', [sq], 1, [['error', 1], ['squared', 1]]),
    reg('But an error of 3 costs 9. A single wild value in the data can dominate everything.', [sq], 3, [['error', 3], ['squared', 9]]),
    reg('Absolute error grows evenly: 3 costs 3. Calm about outliers, but it has a sharp corner at 0.', [sq, ab], 3, [['error', 3], ['squared', 9], ['absolute', 3]]),
    reg('Huber joins the two: round near 0, straight further out.', [sq, ab, hu], 3, [['error', 3], ['squared', 9], ['absolute', 3], ['Huber', H(3)]]),
    cls('For picking a class, use cross-entropy: how surprised are we by the right answer? 90% sure and right costs very little.', 0.9),
    cls('50:50 costs more.', 0.5),
    cls('Sure of the wrong answer (only 2% on the right one) costs a lot. That is what teaches a classifier not to be overconfident.', 0.02),
  ], 'The curve is the price of a mistake. Its slope is how hard the model gets pushed to fix it.')
}

function regularization() {
  const c = [2.7, 0.8], R = 1.5, l2 = c.map((v) => (v * R) / Math.hypot(...c)), l1 = [R, 0], far = (p) => Math.hypot(c[0] - p[0], c[1] - p[1])
  const plane = (note, shape, p) => f(note, { plot: { x: [-2.4, 4.4], y: [-2, 2.4], equal: true, xl: 'weight 1', yl: 'weight 2', rings: [...[0.35, 0.8].map((r) => ({ x: c[0], y: c[1], rx: r, c: 0, op: 0.6 })), ...(p ? [{ id: 'touch', x: c[0], y: c[1], rx: far(p), c: 'a', w: 2 }] : []), ...(shape === 2 ? [{ id: 'l2', x: 0, y: 0, rx: R, c: 3, fill: 0.15 }] : [])],
    areas: shape === 1 ? [{ pts: [[R, 0], [0, R], [-R, 0], [0, -R]], c: 4, op: 0.18 }] : [], curves: shape === 1 ? [{ id: 'l1', pts: [[R, 0], [0, R], [-R, 0], [0, -R], [R, 0]], c: 4 }] : [], segs: [{ id: 'x', x1: -2.4, y1: 0, x2: 4.4, y2: 0, c: 'm', w: 1 }, { id: 'y', x1: 0, y1: -2, x2: 0, y2: 2.4, c: 'm', w: 1 }],
    dots: [{ id: 'best', x: c[0], y: c[1], ...STAR, c: 0 }, ...(p ? [{ id: 'p', x: p[0], y: p[1], c: 'a', r: 6, hot: true }] : [])] }, vars: [['weights', (p ?? c).map((v) => fmt(v)).join(', ')]] })
  const w = [3.1, -0.4, 1.6, 0.3, -2.2, 0.15], bar = (note, v, hl = {}) => f(note, { bars: { vals: v.map((x) => fmt(x)), labels: span(1, 6).map((i) => `w${i}`), hl }, vars: [['zeros', v.filter((x) => !x).length], ['sum of sizes', fmt(sum(v.map(Math.abs)), 1)]] })
  const soft = w.map((x) => Math.sign(x) * Math.max(0, Math.abs(x) - 0.5))
  return first([
    plane('The star is where the training error is lowest. Rings around it are a bit worse. Nothing stops the weights from being large.', 0),
    plane('L2 keeps the weights inside a circle. The best allowed point is where a ring first touches it: both weights are smaller, neither is 0.', 2, l2),
    plane('L1 keeps them inside a diamond. A ring usually hits a corner first, and a corner lies on an axis: weight 2 becomes exactly 0.', 1, l1),
    bar('Now six weights without any rule. Two are large, a few are tiny.', w),
    bar('L2 shrinks all of them by the same share. The tiny ones survive.', w.map((x) => x / 1.5), mark(span(0, 5), 3)),
    bar('L1 takes the same amount off each. The tiny ones hit 0 and drop out, so L1 also picks which inputs matter.', soft, Object.fromEntries(soft.map((x, i) => [i, x ? 4 : 'x']))),
  ], 'Both add a price for large weights, so the model cannot lean on noise. The shape of the rule decides what happens to small weights.')
}

/** Least-squares polynomial through points, by Gaussian elimination. */
function polyfit(pts, deg) {
  const n = deg + 1, M = Array.from({ length: n }, (_, i) => [...Array.from({ length: n }, (_, j) => sum(pts.map(([x]) => x ** (i + j))) + (i === j ? 1e-9 : 0)), sum(pts.map(([x, y]) => y * x ** i))])
  for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r; [M[i], M[p]] = [M[p], M[i]]; for (let r = 0; r < n; r++) if (r !== i) { const k = M[r][i] / M[i][i]; for (let q = i; q <= n; q++) M[r][q] -= k * M[i][q] } }
  const c = M.map((r, i) => r[n] / r[i]); return (x) => c.reduceRight((s, v) => s * x + v, 0)
}
function biasVariance() {
  const truth = (x) => 1.1 * Math.sin(2.6 * x) + 0.5 * x, rand = rng(21), sample = () => Array.from({ length: 11 }, (_, i) => { const x = -1 + i / 5; return [x, truth(x) + 0.32 * normal(rand)] }), sets = Array.from({ length: 5 }, sample), xr = [-1.05, 1.05]
  const err = (deg) => { const r = rng(9), all = Array.from({ length: 40 }, () => { const s = Array.from({ length: 11 }, (_, i) => { const x = -1 + i / 5; return [x, truth(x) + 0.32 * normal(r)] }), p = polyfit(s, deg); return [mean(s.map(([x, y]) => (y - p(x)) ** 2)), mean(curveOf(truth, -0.97, 0.97, 30).map(([x, y]) => (y + 0.32 * normal(r) - p(x)) ** 2))] }); return [mean(all.map((a) => a[0])), mean(all.map((a) => a[1]))] }
  const real = { id: 'truth', pts: curveOf(truth, ...xr), c: 'd', w: 1.8, dash: '5 4' }, plot = (note, deg, n) => f(note, { plot: { x: xr, y: [-2.2, 2.2], key: [['d', 'the real pattern'], ...(deg ? [['a', 'what was learned']] : [])], curves: [real, ...(deg ? sets.slice(0, n).map((s, i) => ({ id: `f${i}`, pts: curveOf(polyfit(s, deg), ...xr, 80), c: i ? 4 : 'a', w: i ? 1.4 : 2.6, op: i ? 0.7 : 1 })) : [])], dots: sets[0].map(([x, y], id) => ({ id, x, y, c: 0 })) } })
  const E = span(1, 8).map((d) => [d, ...err(d)]), best = [...E].sort((a, b) => a[2] - b[2])[0]
  return first([
    plot('The dashed line is the real pattern. We only get to see 11 noisy measurements of it.', 0),
    plot('A straight line is too simple. It misses the bend.', 1, 1),
    plot('Repeat with four other samples: the lines hardly differ, and all are wrong in the same way. That is bias (underfitting).', 1, 5),
    plot('A degree-9 curve has enough freedom to chase every dot, noise included.', 9, 1),
    plot('With other samples it draws something completely different each time. That is variance (overfitting).', 9, 5),
    plot('In between: a cubic follows the pattern and ignores most of the noise.', 3, 5),
    f(`More complexity always lowers the error on data it has seen (blue). On new data (amber) it falls, then rises. The best spot here is degree ${best[0]}.`, { plot: { x: [1, 8], y: [0, 0.75], xl: 'complexity (degree)', yl: 'error', ticks: true, key: [[0, 'seen data'], ['a', 'new data']], curves: [{ id: 'tr', pts: E.map((e) => [e[0], e[1]]), c: 0 }, { id: 'te', pts: E.map((e) => [e[0], e[2]]), c: 'a' }], dots: [{ id: 'best', x: best[0], y: best[2], ...STAR }] } }),
  ], 'Bias: wrong in the same way every time. Variance: different every time.')
}

// ─── Learning from rewards ─────────────────────────────────────────────────
const RATES = [0.3, 0.5, 0.7], ARMS = ['A', 'B', 'C']
function bandit() {
  const rand = rng(2), n = [0, 0, 0], win = [0, 0, 0], out = [], q = () => n.map((k, i) => (k ? win[i] / k : 0))
  let got = 0
  const pull = () => { const t = sum(n), explore = t < 3 || rand() < 0.1, a = t < 3 ? t : explore ? Math.floor(rand() * 3) : q().indexOf(Math.max(...q())), r = rand() < RATES[a] ? 1 : 0; n[a]++; win[a] += r; got += r; return [a, r, explore] }
  const show = (note, a, hide = true) => out.push(f(note, { bars: { vals: q().map((v) => fmt(v * 100, 0)), text: q().map((v, i) => (n[i] ? `${Math.round(v * 100)}%` : '?')), labels: ARMS.map((x, i) => `${x}: ${n[i]} plays`), hl: { ...mark([0, 1, 2], 's'), ...(a === undefined ? {} : { [a]: 'a' }) }, goal: hide ? undefined : { v: 70, label: 'C really pays 70%' } }, vars: [['plays', sum(n)], ['wins', got]] }))
  show('Three slot machines pay out at different rates, and nobody tells you which is best. Every play on a bad one is wasted.')
  for (let i = 0; i < 3; i++) { const [a, r] = pull(); show(`Try ${ARMS[a]} once: ${r ? 'a win' : 'nothing'}. One play says very little.`, a) }
  for (const goal of [12, 40, 120, 400]) {
    while (sum(n) < goal) pull()
    const top = q().indexOf(Math.max(...q()))
    show(goal === 12 ? `Rule: 90% of the time play the best so far (exploit), 10% of the time a random one (explore). After 12 plays ${ARMS[top]} looks best.` : goal === 400 ? `After 400 plays, ${n[2]} went to C. The estimates are close to the truth, and very few plays were wasted.` : `After ${goal} plays ${ARMS[top]} leads. ${top === 2 ? 'The random tries paid off: C was found.' : 'The random tries keep checking the others.'}`, top, goal !== 400)
  }
  return first(out, 'Bars show the win rate seen so far. The number of plays is under each bar.')
}

function thompson() {
  const rand = rng(8), S = [1, 1, 1], F = [1, 1, 1], out = [], gam = (k) => { let s = 0; for (let i = 0; i < k; i++) s -= Math.log(rand() || 1e-9); return s }, draw = (i) => { const a = gam(S[i]), b = gam(F[i]); return a / (a + b) }
  const pdf = (i) => { const raw = curveOf((x) => (S[i] - 1) * Math.log(x || 1e-12) + (F[i] - 1) * Math.log(1 - x || 1e-12), 0, 1, 90), top = Math.max(...raw.map((p) => p[1])), e = raw.map(([x, y]) => [x, Math.exp(y - top)]), area = mean(e.map((p) => p[1])); return e.map(([x, y]) => [x, y / area]) }
  const show = (note, d, a) => { const C = ARMS.map((_, i) => pdf(i)), top = Math.max(2, ...C.flat().map((p) => p[1])) * 1.12; out.push(f(note, { plot: { x: [0, 1], y: [0, top], xl: 'win rate', key: ARMS.map((n, i) => [[4, 0, 3][i], n]), curves: C.map((pts, i) => ({ id: i, pts, c: [4, 0, 3][i], fill: true, w: a === i ? 3.2 : 2 })), segs: (d ?? []).map((x, i) => ({ id: i, x1: x, y1: 0, x2: x, y2: top * 0.82, c: [4, 0, 3][i], dash: '3 4', w: 1.4 })), dots: (d ?? []).map((x, i) => ({ id: i, x, y: top * 0.84, c: [4, 0, 3][i], r: 6, hot: i === a, name: ARMS[i] })) }, vars: ARMS.map((n, i) => [n, `${S[i] - 1} of ${S[i] + F[i] - 2}`]) })) }
  const round = () => { const d = ARMS.map((_, i) => draw(i)), a = d.indexOf(Math.max(...d)), r = rand() < RATES[a]; return [d, a, r] }, learn = (a, r) => (r ? S[a]++ : F[a]++)
  show('Three machines, unknown win rates. A curve shows what we believe about each one. No plays yet, so every rate is equally likely.')
  for (let i = 0; i < 2; i++) { const [d, a, r] = round(); show(`Draw one random guess from each curve. ${ARMS[a]} drew the highest (${fmt(d[a])}), so play ${ARMS[a]}.`, d, a); learn(a, r); show(`${r ? 'It won: its curve leans right.' : 'It lost: its curve leans left.'}`, undefined, a) }
  for (const n of [12, 50, 300]) { while (sum(S) + sum(F) - 6 < n) { const [, a, r] = round(); learn(a, r) } const [d, a] = round(); show(n === 12 ? '12 plays: the curves get narrower. A wide curve still has a chance to draw a high guess, so unsure machines get tried.' : n === 50 ? '50 plays: bad machines rarely draw the winner any more, so they are hardly played.' : `300 plays: ${S[2] + F[2] - 2} of them on C, which really pays 70%. No explore setting to tune: being unsure is what makes it explore.`, d, a) }
  return first(out, 'Narrow and tall means sure, wide and flat means unsure. The dots are the random draws, and the highest one gets played.')
}

function policyGradient() {
  const acts = ['stop', 'walk', 'jump'], rand = rng(40), th = [0.4, 0.8, 0], out = []
  let base = 0
  const show = (note, hl = {}, vars) => out.push(f(note, { bars: { vals: softmax(th).map((p) => fmt(p * 100, 0)), text: softmax(th).map((p) => `${Math.round(p * 100)}%`), labels: acts, hl: { ...mark([0, 1, 2], 's'), ...hl } }, vars }))
  const play = () => { const p = softmax(th), u = rand(), a = u < p[0] ? 0 : u < p[0] + p[1] ? 1 : 2, R = [0, -1, 1][a], adv = R - base; th.forEach((_, k) => (th[k] += 0.9 * adv * ((k === a ? 1 : 0) - p[k]))); base += 0.15 * (R - base); return [a, R, adv] }
  show('A game character stands in front of a gap. The policy is just this: a probability for each action.')
  for (let i = 1; i <= 5; i++) { const [a, R, adv] = play(); show(`Try ${i}: it happens to ${acts[a]}, reward ${R > 0 ? '+1' : R}. ${adv > 0 ? `Better than expected, so make "${acts[a]}" more likely.` : adv < 0 ? `Worse than expected, so make "${acts[a]}" less likely.` : 'As expected, so nothing changes.'}`, { [a]: adv > 0 ? 'd' : adv < 0 ? 'x' : 'a' }, [['reward', R], ['better than expected by', fmt(adv)]]) }
  for (let i = 0; i < 60; i++) play()
  show('After 65 tries it nearly always jumps. Nobody told it the right action, only how well each try went.', { 2: 'd' })
  show('This works for any action you can sample, but it needs many tries, and one lucky run can push it the wrong way. PPO and actor-critic make it steadier.', { 2: 'd' })
  return first(out, 'Bars are the chance of each action. Good outcomes push a bar up, bad ones push it down, and the others make room.')
}

function ppo() {
  const e = 0.2, clip = (r) => Math.min(1 + e, Math.max(1 - e, r)), xr = [0, 2], good = (r) => Math.min(r, clip(r)), bad = (r) => Math.min(-r, -clip(r)), band = { pts: [[1 - e, -2], [1 + e, -2], [1 + e, 2], [1 - e, 2]], c: 'd', op: 0.1 }
  const show = (note, r, neg, clipped = true) => { const L = !clipped ? (x) => (neg ? -x : x) : neg ? bad : good; return f(note, { plot: { x: xr, y: neg ? [-2, 0.3] : [0, 2.1], xl: 'new chance ÷ old chance', yl: 'gain', ticks: true, key: clipped ? [['m', 'without clipping'], ['a', 'PPO']] : [], areas: clipped ? [{ ...band, pts: band.pts.map(([x, y]) => [x, neg ? (y > 0 ? 0.3 : -2) : y > 0 ? 2.1 : 0]) }] : [],
    curves: [...(clipped ? [{ id: 'raw', pts: curveOf((x) => (neg ? -x : x), 0, 2, 40), c: 'm', dash: '5 4' }] : []), { id: 'L', pts: curveOf(L, 0, 2, 40), c: 'a', w: 3 }], dots: [{ id: 'r', x: r, y: L(r), c: 'a', r: 7, hot: true }] }, vars: [['ratio', r], ['slope', clipped && (neg ? r < 1 - e : r > 1 + e) ? 0 : neg ? -1 : 1]] }) }
  return first([
    show('This action went better than expected. How much more likely should it become? Ratio 1 means nothing has changed yet.', 1, false, false),
    show('Without a limit, the more it is pushed the more it seems to gain. One lucky batch can wreck a good policy.', 1.8, false, false),
    show('PPO goes flat past 1.2. Inside the green zone it learns as usual…', 1.1),
    show('…but beyond it there is nothing more to gain. The slope is 0, so the push stops by itself.', 1.5),
    show('An action that went badly: make it less likely. Below 0.8 the curve is flat, so that push stops too.', 0.6, true),
    show('But if a bad action became more likely by accident, the slope is still there to bring it back.', 1.5, true),
    show('Small, safe updates mean the same batch can be reused several times. That simple clip is why PPO became the standard, also for tuning chatbots.', 1.2),
  ], 'The green zone (0.8 to 1.2) is how far one update may move an action\'s chance.')
}

function actorCritic() {
  const V = [0, 0, 0, 0, 0], th = [0, 0, 0, 0, 0], rand = rng(12), out = [], P = (s) => sigmoid(th[s]), names = ['1', '2', '3', '4', 'goal']
  const show = (note, at, from, vars) => out.push(f(note, { rows: [row('hallway', names, { 4: 'd', ...(at !== undefined ? { [at]: 'a' } : {}) }, at !== undefined ? { [at]: 'agent' } : {}), row('critic: worth', V.slice(0, 4).map((v) => fmt(v)), from !== undefined ? { [from]: 'a' } : {}), row('actor: go right', [0, 1, 2, 3].map((s) => `${Math.round(P(s) * 100)}%`), from !== undefined ? { [from]: 'a' } : {})], vars }))
  const move = (s) => { const right = rand() < P(s), n = right ? s + 1 : Math.max(0, s - 1), r = n === 4 ? 1 : 0, d = r + 0.9 * (n === 4 ? 0 : V[n]) - V[s]; const was = V[s]; V[s] += 0.5 * d; th[s] += 1.5 * d * ((right ? 1 : 0) - P(s)); return { n, r, d, right, was } }
  show('A hallway with a reward at the end. The actor picks a direction. The critic learns how promising each spot is.', 0)
  const wanted = [[3, 1], [2, 2], [3, 2], [1, 3], [2, 3]]
  let shown = 0
  for (let ep = 1; ep <= 60; ep++) {
    let s = 0
    for (let k = 0; k < 200 && s !== 4; k++) {
      const { n, r, d, right, was } = move(s)
      if (shown < wanted.length && wanted[shown][0] === s && ep >= wanted[shown][1] && right && d > 0.02) {
        show(r ? `Walk ${ep}: from ${s + 1} it reaches the goal, +1. The critic expected ${fmt(was)}, so the surprise is +${fmt(d)}. Both learn from that one number.` : `Walk ${ep}: from ${s + 1} to ${n + 1}. No reward yet, but the critic says ${n + 1} is worth ${fmt(V[n])}. Better than expected (+${fmt(d)}), so going right becomes more likely.`, n, s, [['reward', r], ['surprise', `+${fmt(d)}`]])
        shown++
      }
      s = n
    }
  }
  show('After 60 walks the worth rises towards the goal, and the actor nearly always goes right. It learned at every step, without waiting for the end of the walk.')
  return first(out, 'Surprise = reward + 0.9 × worth of the new spot − worth of the old one. It corrects the critic and steers the actor.')
}

function dqn() {
  const pos = { s: [10, 30, 'screen'], on: [40, 16, 'network'], tg: [40, 46, 'frozen copy'], l: [78, 8, 'left 1.2'], r: [78, 24, 'right 2.0'], nx: [78, 46, 'best next 2.0'] }, E = [['s', 'on'], ['on', 'l'], ['on', 'r'], ['s', 'tg'], ['tg', 'nx']]
  const show = (note, cls, act, mem, hl, vars, label = {}) => { const g = graph(Object.fromEntries(Object.entries(pos).map(([k, [x, y, t]]) => [k, [x, y, label[k] ?? t]])), E, true)(cls, act); return f(note, { graph: g, rows: [row('memory', mem, hl)], vars }) }
  const mem = ['right +1', 'left 0', 'right −1', 'right +1', 'left +1']
  return first([
    show('A game has far too many screens for a table of values. A network looks at the screen and estimates how good each button is.', { s: 'a', on: 'a', tg: 'm', nx: 'm' }, { 's-on': 'a', 's-tg': 'm', 'tg-nx': 'm' }, ['–'], { 0: 'm' }),
    show('It presses the button with the higher value (and sometimes a random one, to explore).', { r: 'a', on: 's', tg: 'm', nx: 'm' }, { 'on-r': 'a', 's-tg': 'm', 'tg-nx': 'm' }, ['right +1'], { 0: 'a' }, [['reward', '+1']]),
    show('Every move goes into a memory: what it saw, what it did, what it got.', { tg: 'm', nx: 'm' }, { 's-tg': 'm', 'tg-nx': 'm' }, mem, { 4: 'a' }),
    show('To learn, draw random memories. Moves right after each other look alike; mixing old and new ones keeps the training steady.', { tg: 'm', nx: 'm' }, { 's-tg': 'm', 'tg-nx': 'm' }, mem, { 0: 'a', 2: 'a', 3: 'a' }),
    show('What should "right" have been worth? Reward + 0.9 × the best value on the next screen: 1 + 0.9 × 2.0 = 2.8. A frozen copy of the network provides that value.', { tg: 'a', nx: 'a' }, { 's-tg': 'a', 'tg-nx': 'a' }, mem, { 0: 'a' }, [['target', 2.8]]),
    show('The network said 2.0, the target says 2.8. Nudge it halfway: 2.4.', { on: 'a', r: 'a' }, { 'on-r': 'a' }, mem, { 0: 'a' }, [['target', 2.8], ['error', 0.8]], { r: 'right 2.4' }),
    show('Why frozen? If the target moved with every nudge, the network would chase its own tail. So the copy is only refreshed every few thousand steps.', { on: 's', tg: 'd' }, {}, mem, {}, [], { r: 'right 2.4', nx: 'best next 2.4' }),
  ], 'Top: the network that plays and learns. Bottom: its frozen copy, which only provides targets.')
}

export default {
  'gradient-descent': gradientDescent, 'stochastic-gradient-descent': sgd, 'mini-batch-gradient-descent': miniBatch, 'adam-optimizer': adam, adagrad, rmsprop,
  'learning-rate-scheduling': schedules, 'convex-vs-nonconvex': convex, 'saddle-points': saddle, 'loss-functions': losses, 'l1-l2-regularization': regularization, 'bias-variance-tradeoff': biasVariance,
  'multi-armed-bandit': bandit, 'thompson-sampling': thompson, 'policy-gradient': policyGradient, ppo, 'actor-critic': actorCritic, 'deep-q-network': dqn,
}
