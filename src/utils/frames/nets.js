import { f, row, graph, mark, span, table, rng, normal, fmt, sum, mean, std, softmax, sigmoid, dot, curveOf, half, lineIn } from './helpers.js'

/** Neural networks, transformers and what is done to them. Hand-picked small numbers, real arithmetic. */

const first = (out, hint) => { out[0].hint = hint; return out }
const round = (g, more = {}) => ({ ...g, round: true, ...more })
const pct = (v) => Math.round(v * 100)

// ─── Neurons and layers ────────────────────────────────────────────────────
const CORNERS = [[0, 0], [0, 1], [1, 0], [1, 1]], RANGE = [-0.5, 1.6]
const gate = (note, want, w, hot, vars) => f(note, { plot: { x: RANGE, y: RANGE, equal: true, xl: 'input 1', yl: 'input 2', key: [['d', 'should fire'], [4, 'should not']],
  areas: w && (w[0] || w[1]) ? [{ pts: half(w, RANGE, RANGE), c: 'd', op: 0.14 }] : [], segs: w && (w[0] || w[1]) ? [lineIn(w, RANGE, RANGE, { id: 'line', c: 'a', w: 2.6 })].filter(Boolean) : [],
  dots: CORNERS.map(([x, y], id) => ({ id, x, y, c: want[id] ? 'd' : 4, r: 8, hot: id === hot })) }, vars })
function perceptron() {
  const want = [0, 0, 0, 1], w = [0, 0, 0], out = [], say = () => [['w1', fmt(w[0])], ['w2', fmt(w[1])], ['bias', fmt(w[2])]]
  out.push(gate('One neuron must learn AND: fire only when both inputs are 1. It adds up w1·x1 + w2·x2 + bias and fires if that is above 0.', want, null, undefined, say()))
  let clean = 0
  for (let i = 0; clean < 4 && i < 60; i++) {
    const [x, y] = CORNERS[i % 4], s = w[0] * x + w[1] * y + w[2], got = s > 0 ? 1 : 0, e = want[i % 4] - got
    if (!e) { clean++; continue }
    clean = 0; w[0] += e * x; w[1] += e * y; w[2] += e
    out.push(gate(`(${x}, ${y}) should ${e > 0 ? 'fire but does not: add its inputs to the weights' : 'stay quiet but fires: subtract its inputs from the weights'}.`, want, [...w], i % 4, say()))
  }
  out.push(gate('All four are right, so nothing changes any more. If a dividing line exists, this rule always finds one.', want, w, undefined, say()))
  out.push(gate('But for XOR (fire if exactly one input is 1) no single straight line works. That needs a second layer.', [0, 1, 1, 0], [1, 1, -0.5]))
  return first(out, 'The orange line is where the sum is exactly 0. The neuron fires on the green side.')
}

function mlp() {
  const pos = { x1: [9, 14, 'x1'], x2: [9, 46, 'x2'], h1: [48, 14, 'h1'], h2: [48, 46, 'h2'], y: [88, 30, 'y'] }, E = [['x1', 'h1', 1], ['x1', 'h2', 1], ['x2', 'h1', 1], ['x2', 'h2', 1], ['h1', 'y', 1], ['h2', 'y', -2]]
  const net = (note, val, cls = {}, act = {}, caps = {}) => { const g = graph(Object.fromEntries(Object.entries(pos).map(([k, [x, y, l]]) => [k, [x, y, val[k] ?? l]])), E.map((e) => [e[0], e[1]]), true)(cls, act, caps, Object.fromEntries(E.map(([a, b, w]) => [`${a}-${b}`, w]))); return f(note, { graph: round(g) }) }
  const bias = { h1: 'at least one?', h2: 'both? (−1)', y: 'exactly one?' }, on = (ks) => Object.fromEntries(ks.map((k) => [k, 'a']))
  const run = ([a, b]) => { const h1 = Math.max(0, a + b), h2 = Math.max(0, a + b - 1); return { x1: a, x2: b, h1, h2, y: h1 - 2 * h2 } }
  const A = run([0, 1]), B = run([1, 1]), hid = CORNERS.map((c) => run(c)), sp = [-0.4, 2.6], sq = [-0.6, 1.6]
  return first([
    gate('XOR: fire if exactly one input is 1. No single straight line can separate these, so one neuron is not enough.', [0, 1, 1, 0], [1, 1, -0.5]),
    net('Put two neurons in between. Each asks its own question about the inputs. The numbers on the links are weights.', {}, {}, {}, bias),
    net('Try (0, 1). Hidden neurons add up their inputs; anything below 0 becomes 0 (ReLU). h1 = 1, h2 = 0.', { x1: 0, x2: 1, h1: A.h1, h2: A.h2 }, { x1: 's', x2: 's', h1: 'a', h2: 'a' }, on(['x2-h1', 'x2-h2']), bias),
    net('Output: 1 × 1 + 0 × −2 = 1. It fires. Correct.', A, { h1: 's', h2: 's', y: 'd' }, on(['h1-y']), bias),
    net(`Try (1, 1). Now h1 = ${B.h1} and h2 = ${B.h2}: "both" is true.`, { x1: 1, x2: 1, h1: B.h1, h2: B.h2 }, { x1: 's', x2: 's', h1: 'a', h2: 'a' }, on(['x1-h1', 'x1-h2', 'x2-h1', 'x2-h2']), bias),
    net('Output: 2 × 1 + 1 × −2 = 0. h2 cancels it. Correct again.', B, { h1: 's', h2: 's', y: 'x' }, on(['h1-y', 'h2-y']), bias),
    f('Why it works: seen through h1 and h2, the four points have moved, and now one straight line does separate them. Layers bend the space until the problem is easy.', { plot: { x: sp, y: sq, xl: 'h1', yl: 'h2', key: [['d', 'should fire'], [4, 'should not']], areas: [{ pts: half([1, -2, -0.5], sp, sq), c: 'd', op: 0.14 }], segs: [lineIn([1, -2, -0.5], sp, sq, { id: 'line', c: 'a', w: 2.6 })], dots: hid.map((v, id) => ({ id, x: v.h1 + (id === 2 ? 0.07 : 0), y: v.h2, c: v.y ? 'd' : 4, r: 8 })) } }),
  ], 'Values flow from left to right. Each circle adds up what comes in, times the weights on the links.')
}

function dropout() {
  const L = [3, 5, 5, 2], pos = {}, E = [], rand = rng(14)
  L.forEach((n, l) => span(0, n - 1).forEach((i) => { pos[`${l}${i}`] = [9 + l * 27.3, n === 5 ? 6 + i * 12 : n === 3 ? 14 + i * 16 : 20 + i * 20, ''] }))
  L.slice(1).forEach((n, l) => span(0, L[l] - 1).forEach((a) => span(0, n - 1).forEach((b) => E.push([`${l}${a}`, `${l + 1}${b}`]))))
  const show = (note, off = [], cls, vars, label) => { const g = graph(Object.fromEntries(Object.entries(pos).map(([k, [x, y]]) => [k, [x, y, off.includes(k) ? '×' : label && '12'.includes(k[0]) ? label : '']])), E)(Object.fromEntries(Object.keys(pos).map((k) => [k, off.includes(k) ? 'm' : cls]))); g.edges.forEach((e) => { if (off.includes(e.u) || off.includes(e.v)) Object.assign(e, { op: 0 }); else Object.assign(e, { cls: vars ? 's' : undefined, size: 1.3 }) }); return f(note, { graph: round(g), vars }) }
  const pick = () => { const o = [1, 2].flatMap((l) => { const all = [0, 1, 2, 3, 4].map((i) => [rand(), `${l}${i}`]).sort((a, b) => a[0] - b[0]); return all.slice(0, 2).map((x) => x[1]) }); return o }
  return first([
    show('A big network can learn its training data by heart. Neurons start to lean on each other: one makes a mistake, another corrects just that.'),
    show('Training step 1: switch off 40% of the hidden neurons at random. The rest must manage alone.', pick(), 's', [['dropped', '40%'], ['step', 1]]),
    show('Step 2: a different random set. No neuron can count on a particular neighbour, so each has to learn something useful by itself.', pick(), 's', [['dropped', '40%'], ['step', 2]]),
    show('Step 3: different again. In effect you train thousands of smaller networks that share their weights.', pick(), 's', [['dropped', '40%'], ['step', 3]]),
    show('With 40% gone, less signal gets through. So the remaining neurons are turned up by 1 ÷ 0.6 = 1.67 to keep the total the same.', pick(), 's', [['keep', '60%'], ['scale', '×1.67']], '1.7'),
    show('When the model is used for real, everything is on and nothing is scaled. It answers like the average of all those small networks.', [], 'd', [['dropped', '0%'], ['scale', '×1']]),
  ], 'Grey neurons with × are switched off for this one step only.')
}

function transfer() {
  const names = ['photo', 'edges', 'textures', 'parts'], pos = Object.fromEntries(names.map((n, i) => [n, [8 + i * 21, 30, n]]))
  const show = (note, heads, cls, caps, act = {}, vars) => { const p = { ...pos }, E = names.slice(1).map((n, i) => [names[i], n]); heads.forEach(([id, y, l]) => { p[id] = [92, y, l]; E.push(['parts', id]) }); return f(note, { graph: graph(p, E, true)(cls, act, caps), vars }) }
  const all = (c) => ({ edges: c, textures: c, parts: c }), old = [['cat', 8, 'cat'], ['car', 23, 'car'], ['cup', 38, 'cup'], ['etc', 53, '+997']], mine = [['ok', 20, 'healthy'], ['ill', 40, 'sick']]
  return first([
    show('A network was trained on over a million photos to name 1,000 things. Its first layers learned to see edges and textures, the later ones parts of objects.', old, all('d'), { edges: 'trained', textures: 'trained', parts: 'trained' }),
    show('Now you want to spot sick plants, with only 200 photos. Far too few to learn to see from scratch.', old, { ...all('d'), cat: 'x', car: 'x', cup: 'x', etc: 'x' }, {}),
    show('But edges and textures are the same in plants. Keep those layers, throw away the old answers and put a new output on top.', mine, { ...all('d'), ok: 'a', ill: 'a' }, { ok: 'new', ill: 'new' }, { 'parts-ok': 'a', 'parts-ill': 'a' }),
    show('Freeze the old layers and train only the new part. There are few weights to learn, so 200 photos are enough.', mine, { ...all('s'), ok: 'a', ill: 'a' }, { edges: 'frozen', textures: 'frozen', parts: 'frozen', ok: 'learning', ill: 'learning' }, { 'parts-ok': 'a', 'parts-ill': 'a' }, [['training', 'new part only'], ['rate', 0.001]]),
    show('Then, if it helps, unfreeze the last old layer too and continue with a tiny learning rate, so it adapts without forgetting. That is fine-tuning.', mine, { edges: 's', textures: 's', parts: 'a', ok: 'a', ill: 'a' }, { edges: 'frozen', textures: 'frozen', parts: 'adjusting', ok: 'learning', ill: 'learning' }, { 'textures-parts': 'a', 'parts-ok': 'a', 'parts-ill': 'a' }, [['training', 'last layers'], ['rate', 0.00001]]),
  ], 'Left layers see simple things that are useful for any picture. The further right, the more specific to one task.')
}

function activations() {
  const gelu = (x) => x * 0.5 * (1 + Math.tanh(0.7979 * (x + 0.044715 * x ** 3)))
  const list = [
    ['no activation', (x) => x, 'Without one, a layer only multiplies and adds. Ten such layers in a row can be written as one: still just a straight line.'],
    ['sigmoid', sigmoid, 'Sigmoid squeezes everything into 0 to 1. Good for a yes/no output. But far from 0 its slope is almost 0, so deep layers stop learning.'],
    ['tanh', Math.tanh, 'Tanh is the same shape from −1 to 1, centred on 0, which helps a little. It flattens out just the same.'],
    ['ReLU', (x) => Math.max(0, x), 'ReLU: negative becomes 0, positive stays as it is. The slope is a full 1, it costs almost nothing, and it made deep networks trainable.'],
    ['leaky ReLU', (x) => (x > 0 ? x : 0.1 * x), 'A neuron stuck below 0 gets slope 0 and can never recover. Leaky ReLU leaves a small slope there.'],
    ['GELU', gelu, 'GELU is a smooth version of ReLU that lets small negatives through. Transformers mostly use this or close relatives.'],
  ]
  return first(list.map(([name, fn, note]) => { const d = (x) => (fn(x + 1e-4) - fn(x - 1e-4)) / 2e-4; return f(note, { plot: { x: [-4, 4], y: [-1.5, 3], xl: 'input', yl: name, ticks: true, key: [['a', 'output'], [0, 'slope']], curves: [{ id: 'd', pts: curveOf(d, -4, 4, 160), c: 0, w: 1.8, dash: '5 4' }, { id: 'f', pts: curveOf(fn, -4, 4, 160), c: 'a', w: 3 }], dots: [{ id: 'p', x: 2.5, y: Math.min(fn(2.5), 3), c: 'a', r: 6 }, { id: 'n', x: -2.5, y: Math.max(fn(-2.5), -1.5), c: 'a', r: 6 }] }, vars: [['f(2.5)', fmt(fn(2.5))], ['slope there', fmt(d(2.5))], ['f(−2.5)', fmt(fn(-2.5))], ['slope', fmt(d(-2.5))]] }) }), 'Orange is what comes out, dashed blue is the slope. The slope is what learning runs on: no slope, no learning.')
}

function batchNorm() {
  const raw = [9, 4, 7, 2, 8, 6], m = mean(raw), s = std(raw), c = raw.map((v) => v - m), z = c.map((v) => v / s), g = 1.5, b = 2, labels = raw.map((_, i) => `photo ${i + 1}`), show = (note, v, hl, vars) => f(note, { bars: { vals: v.map((x) => fmt(x)), labels, hl: hl ?? mark(span(0, 5), 's') }, vars })
  return first([
    show('One neuron, six photos in the batch, six outputs. Next batch they may sit somewhere else entirely, so the layer after it keeps chasing a moving target.', raw),
    show(`Measure the batch: average ${fmt(m)}, spread ${fmt(s)}.`, raw, undefined, [['average', fmt(m)], ['spread', fmt(s)]]),
    show('Subtract the average. The values now sit around 0.', c, mark(span(0, 5), 'a'), [['average', 0], ['spread', fmt(s)]]),
    show('Divide by the spread. Now the spread is 1. Every neuron in every batch gets this same calm range.', z, mark(span(0, 5), 'a'), [['average', 0], ['spread', 1]]),
    show('But maybe the network wants another range. So it may learn a scale and a shift of its own, here ×1.5 and +2.', z.map((v) => v * g + b), mark(span(0, 5), 'd'), [['scale', g], ['shift', b]]),
    show('In real use there may be just one photo, with no batch to measure. Then it uses the running average collected during training. Result: faster, steadier training with higher learning rates.', z.map((v) => v * g + b), mark(span(0, 5), 'd'), [['average from training', fmt(m)], ['spread from training', fmt(s)]]),
  ], 'Each bar is the output of the same neuron for one photo.')
}

function weightInit() {
  const N = 64, layers = 5, run = (scale) => { const rand = rng(7); let X = Array.from({ length: 12 }, () => Array.from({ length: N }, () => normal(rand))); return span(1, layers).map(() => { const W = Array.from({ length: N }, () => Array.from({ length: N }, () => normal(rand) * scale)); X = X.map((x) => W.map((w) => Math.tanh(dot(w, x)))); return X.flat() }) }
  const dens = (v) => { const bins = Array(25).fill(0); v.forEach((x) => bins[Math.min(24, Math.floor(((x + 1) / 2) * 25))]++); return bins.map((b, i) => [-1 + (i + 0.5) * 0.08, Math.sqrt(b / v.length)]) }
  const show = (note, scale, n, vars) => { const L = run(scale); return f(note, { plot: { x: [-1, 1], y: [0, 1.05], xl: 'what the neurons put out', yl: 'how many', key: span(1, n).map((i) => [[0, 5, 3, 7, 4][i - 1], `layer ${i}`]).filter((_, i) => i === 0 || i === n - 1), curves: L.slice(0, n).map((v, i) => ({ id: i, pts: dens(v), c: [0, 5, 3, 7, 4][i], w: i === n - 1 ? 3 : 1.8, fill: i === n - 1 })) }, vars: [['weights ±', scale === 'x' ? '' : fmt(scale, 3)], ['spread in layer 1', fmt(std(L[0]))], [`spread in layer ${n}`, fmt(std(L[n - 1]))], ...(vars ?? [])] }) }
  const good = 1 / Math.sqrt(N)
  return first([
    show('Before training, weights are random. How large should they be? Send random input through five tanh layers and watch what comes out. Tiny weights first.', 0.03, 1),
    show('With tiny weights the signal shrinks in every layer. By layer 5 every neuron says about 0. There is nothing left to learn from.', 0.03, 5),
    show('Large weights: every neuron is pushed to −1 or +1, where the curve is flat. The slope is 0, so learning stalls as well.', 1, 5),
    show(`Xavier: make the weights about 1 ÷ √(number of inputs), here 1 ÷ √64 = ${fmt(good, 3)}. Now the spread survives through all five layers.`, good, 5),
    show('For ReLU layers use √2 times that (He initialisation), since ReLU throws away half of the signal. And never start with all zeros: then every neuron learns the same thing.', good, 5),
  ], 'One curve per layer: how the outputs of 64 neurons are spread between −1 and 1.')
}

function vanishing() {
  const L = 8, show = (note, factor, cls, vars) => { const g = span(1, L).map((l) => factor ** (L - l)), top = Math.max(...g); return f(note, { bars: { vals: g.map((v) => Math.max(0.06, (v / top) * 10)), text: g.map((v) => (v < 0.001 ? v.toExponential(0).replace('e-', 'e−') : fmt(v, v < 0.1 ? 3 : 1))), labels: g.map((_, i) => `layer ${i + 1}`), hl: Object.fromEntries(g.map((v, i) => [i, cls ?? (v < 0.05 ? 'x' : 's')])) }, vars }) }
  return first([
    show('Learning runs backwards: the error starts at the last layer and is passed on to the first. At every layer it gets multiplied by something.', 0.8, 's', [['× per layer', 0.8]]),
    show('With sigmoid that factor is at most 0.25. After 7 layers only 0.00006 is left. The first layers, which see the raw input, hardly learn at all.', 0.25, undefined, [['× per layer', 0.25], ['at layer 1', '0.25⁷']]),
    show('The opposite: a factor of 2 grows to 128. Updates become huge, the loss jumps around and finally overflows.', 2, 'a', [['× per layer', 2], ['at layer 1', '2⁷']]),
    show('Quick fix for exploding: clipping. If the whole gradient is larger than a limit, shrink it to the limit and keep its direction.', 1.15, 's', [['limit', 'on']]),
    show('Fix for vanishing: ReLU (slope 1), good starting weights, normalisation, and above all shortcuts around layers (residual connections), so the error can flow back unchanged.', 1, 'd', [['× per layer', 1]]),
  ], 'Bars are the size of the learning signal at each layer. It travels from right to left.')
}

// ─── Transformers ──────────────────────────────────────────────────────────
function attentionLines() {
  const W = ['The', 'cat', 'slept', 'as', 'it', 'was', 'tired'], n = W.length, y = (i) => 4 + i * 8.7, sIt = [0.1, 3.2, 0.9, 0, 0.8, 0.2, 1.7], sTired = [0, 2.6, 1.9, 0.2, 2.2, 1.1, 0.9]
  const pos = { ...Object.fromEntries(W.map((w, i) => [`q${i}`, [22, y(i), w]])), ...Object.fromEntries(W.map((w, i) => [`k${i}`, [74, y(i), w]])) }
  const show = (note, sets, { caps = {}, cls = {}, vars } = {}) => { const E = sets.flatMap(({ q }) => span(0, n - 1).map((k) => [`q${q}`, `k${k}`])), g = graph(pos, E)(cls, {}, caps); let e = 0; sets.forEach(({ w, c }) => w.forEach((v) => Object.assign(g.edges[e++], { cls: c, size: 1 + v * 9, op: 0.12 + Math.min(0.88, v * 1.6) }))); return f(note, { graph: { ...g, h: 330 }, vars }) }
  const A = softmax(sIt), B = softmax(sTired), top = (w) => Object.fromEntries(w.map((v, i) => [`k${i}`, v > 0.12 ? 's' : undefined])), sc = (v, u = '') => Object.fromEntries(v.map((x, i) => [`k${i}`, `${x}${u}`]))
  return first([
    show('"The cat slept as it was tired." What does "it" mean? A model has to look at the other words to know.', [], { cls: { q4: 'a' } }),
    show('"it" sends out a query: what am I looking for? Every word offers a key: what do I have? The better they match, the higher the score.', [{ q: 4, w: Array(n).fill(0.05), c: 's' }], { cls: { q4: 'a' }, caps: sc(sIt), vars: [['score', 'query · key ÷ √size']] }),
    show(`Softmax turns the scores into shares of 100%. ${pct(A[1])}% of the attention goes to "cat".`, [{ q: 4, w: A, c: 'a' }], { cls: { q4: 'a', ...top(A) }, caps: sc(A.map(pct), '%') }),
    show('Now blend: each word has a value, and "it" takes that share of each. After this step the numbers for "it" contain a lot of "cat".', [{ q: 4, w: A, c: 'a' }], { cls: { q4: 'd', ...top(A) }, caps: sc(A.map(pct), '%'), vars: [['new "it"', `${pct(A[1])}% cat + ${pct(A[6])}% tired + …`]] }),
    show('A second head has its own queries and keys and looks for something else. Here "tired" looks for who is tired.', [{ q: 4, w: A, c: 'a' }, { q: 6, w: B, c: 3 }], { cls: { q4: 'a', q6: 3 }, vars: [['heads', 2]] }),
    show('In reality every word does this at the same time, so there are 7 × 7 links. Twice as much text means four times as many links.', W.map((_, q) => ({ q, w: q === 4 ? A : q === 6 ? B : softmax(W.map((__, k) => (k === q ? 1.6 : 1.2 / (1 + Math.abs(k - q))))), c: q === 4 ? 'a' : q === 6 ? 3 : 's' })), { vars: [['links', '7 × 7 = 49']] }),
  ], 'Left: the word that is looking. Right: the words it looks at. A thicker line means more attention.')
}

function encoder() {
  const names = ['river', 'bank', 'flooded'], money = ['money', 'bank', 'closed'], dims = ['water', 'money', 'action'], emb = { river: [2.2, 0, 0.2], bank: [0.9, 0.9, 0.1], flooded: [1.6, 0, 1.6], money: [0, 2.3, 0.2], closed: [0, 0.7, 1.8] }
  const att = (X) => X.map((q) => softmax(X.map((k) => dot(q, k) / Math.sqrt(3)))), mix = (A, X) => A.map((a) => dims.map((_, d) => sum(a.map((v, i) => v * X[i][d])))), norm = (v) => { const m = mean(v), s = std(v) || 1; return v.map((x) => (x - m) / s) }
  const X = names.map((n) => emb[n]), A = att(X), M = mix(A, X), R = X.map((x, i) => norm(x.map((v, d) => v + M[i][d]))), F = R.map((r) => norm(r.map((v) => v + Math.max(0, v) * 0.8)))
  const Xm = money.map((n) => emb[n]), Mm = mix(att(Xm), Xm), Rm = Xm.map((x, i) => norm(x.map((v, d) => v + Mm[i][d])))
  const steps = ['look up', 'attend', 'add', 'think', 'repeat'], show = (note, k, words, V, hl, heat) => f(note, { rows: [row('stage', steps, { ...mark(span(0, k - 1), 'd'), [k]: 'a' })], table: { ...table(heat ? words : dims, words, V.map((r) => r.map((v) => fmt(v, heat ? 2 : 1))), hl ?? {}, heat ? 'looks at' : 'word'), ...(heat ? { heat: [0, 0.8] } : {}) } })
  return first([
    show('Each word becomes a list of numbers. "bank" on its own is undecided: half water, half money.', 0, names, X, { '1,0': 'a', '1,1': 'a' }),
    show(`Self-attention: every word looks at every other word, in both directions. "bank" gives ${pct(A[1][0])}% of its attention to "river".`, 1, names, A, { '1,0': 'a' }, true),
    show(`Each word becomes a blend of what it looked at. "bank" is now ${fmt(M[1][0], 1)} water and only ${fmt(M[1][1], 1)} money.`, 1, names, M, { '1,0': 'a', '1,1': 's' }),
    show('Add the original back, so nothing gets lost, and bring every row to the same scale.', 2, names, R, mark(['0,0', '0,1', '0,2', '1,0', '1,1', '1,2', '2,0', '2,1', '2,2'], 's')),
    show('Then a small network works on each word separately. This is where most of the weights are.', 3, names, F, { '1,0': 'a', '1,1': 'a', '1,2': 'a' }),
    show('Same shape in as out, so the block can be stacked, 12 times in BERT. Each round adds more context.', 4, names, F, {}),
    show('And in "money bank closed" the very same start for "bank" ends up on the money side. Meaning comes from the neighbours.', 2, money, Rm, { '1,1': 'a', '1,0': 's' }),
  ], 'Follow the row "bank". Its numbers change as it learns from the words around it.')
}

function decoder() {
  const words = ['The', 'cat', 'sat', 'on', 'the', 'mat'], score = (q, k) => [2, 1.6, 1.2, 0.9, 0.4, 0.6][Math.abs(q - k)] + (words[k] === 'cat' || words[k] === 'sat' ? 0.5 : 0)
  const heat = (n, mask = 'm') => { const S = words.slice(0, n); return { ...table(S, S, S.map((_, q) => { const w = softmax(S.slice(0, q + 1).map((__, k) => score(q, k))); return S.map((__, k) => (k > q ? (mask ? '✕' : '') : fmt(w[k]))) }), { ...Object.fromEntries(S.flatMap((_, q) => S.flatMap((__, k) => (k > q ? [[`${q},${k}`, mask || 'm']] : [])))), ...Object.fromEntries(S.map((_, k) => [`${n - 1},${k}`, k === n - 1 ? 'a' : 's'])) }, 'looks at'), heat: [0, 1] } }
  const next = (opts, hot) => { const p = softmax(opts.map((o) => o[1])); return { vals: p.map(pct), text: p.map((v) => `${pct(v)}%`), labels: opts.map((o) => o[0]), hl: { ...mark(span(0, 3), 's'), ...(hot ? { 0: 'a' } : {}) } } }
  const on = [['on', 3.1], ['down', 1.9], ['still', 1.2], ['the', 0]], the = [['the', 3.4], ['a', 2.1], ['my', 1.1], ['it', 0.2]], mat = [['mat', 2.4], ['sofa', 2], ['floor', 1.6], ['cat', 0]], end = [['.', 3], ['and', 1.7], ['while', 0.8], ['the', 0]]
  return first([
    f('A decoder writes one word at a time. So far: "The cat sat". Which word comes next?', { table: heat(3, ''), bars: next(on) }),
    f('Each word may only look back, never ahead. The crossed cells are blocked, otherwise training would let it peek at the answer.', { table: heat(3, 'x'), bars: next(on) }),
    f('The last row decides. It blends "The", "cat" and "sat" and gives every word in the vocabulary a chance. "on" is most likely.', { table: heat(3), bars: next(on, true) }),
    f('"on" is added to the text and the whole thing runs again. The table grows by one row.', { table: heat(4), bars: next(the, true) }),
    f('Again: "the". Now "mat", "sofa" and "floor" are close. Always taking the top one is called greedy; picking by chance makes the text more varied.', { table: heat(5), bars: next(mat, true) }),
    f('The older rows never change, so their results are kept (the KV cache). Only the new row has to be computed. ChatGPT-style models are stacks of exactly this.', { table: heat(6), bars: next(end, true) }),
  ], 'Table: how much each word (row) looks at earlier words. Bars: the chance of each next word. The numbers are a small example.')
}

function moe() {
  const ex = ['code', 'places', 'numbers', 'chat'], y = [6, 22, 38, 54], cases = [['"def"', [3.1, 0, 1.2, 0.6]], ['"Paris"', [0, 3, 0.4, 1.9]], ['"17"', [1.4, 0.2, 2.9, 0]]], load = [0, 0, 0, 0], out = []
  const show = (note, tok, w, vars) => { const pos = { t: [8, 30, tok], r: [33, 30, 'router'], ...Object.fromEntries(ex.map((e, i) => [`e${i}`, [64, y[i], e]])), o: [92, 30, 'sum'] }, E = [['t', 'r'], ...ex.flatMap((_, i) => [['r', `e${i}`], [`e${i}`, 'o']])], act = { 't-r': w ? 's' : undefined }, lab = {}, cls = { r: w ? 's' : undefined }
    ex.forEach((_, i) => { const on = w?.[i]; act[`r-e${i}`] = w ? (on ? 'a' : 'm') : undefined; act[`e${i}-o`] = w ? (on ? 'a' : 'm') : undefined; cls[`e${i}`] = w ? (on ? 'a' : 'm') : undefined; if (on) lab[`r-e${i}`] = `${pct(on)}%` })
    out.push(f(note, { graph: graph(pos, E, true)(cls, act, {}, lab), vars })) }
  show('A huge model is slow because every word goes through every weight. Idea: split a layer into experts and use only a few of them per word.', 'word')
  cases.forEach(([tok, s], c) => { const p = softmax(s), top = p.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).slice(0, 2), all = top[0][0] + top[1][0], w = Object.fromEntries(top.map(([v, i]) => [i, v / all])); top.forEach(([, i]) => load[i]++)
    show([`A small router scores the experts for ${tok}. The best two are "${ex[top[0][1]]}" and "${ex[top[1][1]]}". The others do nothing.`, `${tok} goes to other experts. Their answers are added up, weighted by the router's scores.`, `And ${tok} again to others. Nobody told them what to specialise in, that comes out of training. Real experts are rarely this tidy.`][c], tok, w, [['weights used', '2 of 4 experts']]) })
  show(`Used so far: ${ex.map((e, i) => `${e} ${load[i]}×`).join(', ')}. Without care the router sends everything to a favourite, so training adds a penalty for uneven use. You get a big model's knowledge at a small model's cost per word.`, 'word', undefined, [['weights stored', '4 experts'], ['used per word', '2 experts']])
  return first(out, 'Orange experts work on this word, grey ones are skipped. The percentages say how much each answer counts.')
}

// ─── Making models smaller, better behaved or cheaper to steer ─────────────
function pruning() {
  const rand = rng(33), R = 5, C = 7, W = Array.from({ length: R }, () => Array.from({ length: C }, () => fmt(normal(rand) * (rand() < 0.45 ? 0.9 : 0.25)) || 0.01)), flat = W.flat().map(Math.abs).sort((a, b) => a - b), names = span(1, C).map((i) => `in ${i}`), outs = span(1, R).map((i) => `out ${i}`)
  const cut = (share) => flat[Math.round(share * R * C) - 1] ?? -1, size = (M) => Math.hypot(...M.flat()), off = (M) => Math.round((size(M.map((r, i) => r.map((v, c) => v - W[i][c]))) / size(W)) * 100)
  const show = (note, share, dead = []) => { const t = cut(share), M = W.map((r) => r.map((v, c) => (Math.abs(v) <= t || dead.includes(c) ? 0 : v))), n = M.flat().filter((v) => !v).length; return f(note, { table: { ...table(names, outs, M.map((r) => r.map((v) => v || '')), Object.fromEntries(M.flatMap((r, i) => r.flatMap((v, c) => (v ? [] : [[`${i},${c}`, dead.includes(c) ? 'x' : 'm']])))), 'weights'), heat: [0, 1.6] }, vars: [['removed', `${pct(n / (R * C))}%`], ['output changed by', `${off(M)}%`]] }) }
  const weak = span(0, C - 1).sort((a, b) => sum(W.map((r) => Math.abs(r[a]))) - sum(W.map((r) => Math.abs(r[b])))).slice(0, 2)
  return first([
    show('The weights of one layer. Bright means large. Many are close to 0 and do very little.', 0),
    show('Remove the smallest 30% (set them to 0). The output hardly notices.', 0.3),
    show('60% gone. The output starts to drift, so train a bit more: the remaining weights take over the work. Then prune again.', 0.6),
    show('80% gone in one go is too much here. Small rounds of pruning and retraining get further than one big cut.', 0.8),
    show('Scattered holes save space, but a normal GPU still multiplies the zeros. Removing whole columns makes the layer really smaller, and faster.', 0, weak),
  ], '"Output changed by" is the typical change over many random inputs, before any retraining.')
}

function distillation() {
  const cols = ['cat', 'dog', 'fox', 'car'], T = [8, 5.6, 4.6, 0], S = [0.4, 0.9, 0, 0.7], soft = softmax(T, 4), hard = [1, 0, 0, 0], start = softmax(S, 4), rowOf = (p) => p.map((v) => fmt(v * 100, 1))
  const stu = [...S], learn = (n) => { for (let i = 0; i < n; i++) { const p = softmax(stu, 4); stu.forEach((_, k) => (stu[k] += 2 * (soft[k] - p[k]))) } return softmax(stu, 4) }
  const show = (note, list, vars) => f(note, { table: { ...table(cols, list.map((r) => r[0]), list.map((r) => rowOf(r[1])), Object.fromEntries(list.flatMap((r, i) => (r[2] ? cols.map((_, c) => [`${i},${c}`, r[2]]) : []))), '% sure'), heat: [0, 100] }, vars })
  const h = ['the label', hard], t1 = ['teacher', softmax(T)], t4 = ['teacher, soft', soft], few = learn(4), many = learn(60)
  return first([
    show('A photo of a cat. The label only says: 100% cat, 0% anything else.', [[...h, 'a']]),
    show('A large trained model (the teacher) knows more: almost surely a cat, a bit like a dog, not at all like a car.', [h, [...t1, 'a']]),
    show('Those hints are tiny, so soften them: divide the scores by a temperature of 4 first. Now "a cat looks more like a fox than like a car" is easy to see.', [h, t1, [...t4, 'a']], [['temperature', 4]]),
    show('A small model (the student) starts with no idea.', [[...t4, 's'], ['student', start, 'a']], [['temperature', 4]]),
    show('Train it to copy the teacher\'s soft answers, not just the label. After 4 steps:', [[...t4, 's'], ['student', few, 'a']], [['steps', 4]]),
    show('After 64 steps it matches. Every example taught it about four classes at once. That is how small models get close to large ones and still run on a phone.', [[...t4, 's'], ['student', many, 'd']], [['steps', 64]]),
  ], 'Brighter cells are higher percentages. Compare the soft teacher row with the student row.')
}

function fewShot() {
  const lab = ['positive', 'negative', 'other text'], show = (note, lines, p, vars) => f(note, { rows: lines.map(([l, t, c], i) => row(l, [t], c ? { 0: c } : i === lines.length - 1 ? { 0: 'a' } : {})), bars: { vals: p, text: p.map((v) => `${v}%`), labels: lab, hl: { ...mark([0, 1, 2], 's'), [p.indexOf(Math.max(...p))]: p[0] === Math.max(...p) ? 'd' : 'x' } }, vars })
  const task = ['task', 'Is this review positive or negative?'], q = ['input', 'This beat is sick!'], e = [['example 1', 'Total garbage. → negative', 's'], ['example 2', 'This song slaps! → positive', 's'], ['example 3', 'So bad it hurts. → negative', 's']]
  return first([
    show('Zero-shot: only describe the task. The model has to guess what you mean and how to answer.', [task, q], [34, 41, 25], [['examples', 0]]),
    show('One-shot: a single example shows the format. It now answers with one word instead of a story.', [task, e[0], q], [42, 53, 5], [['examples', 1]]),
    show('Few-shot: a handful of examples also shows the style of language. "Slaps" is good, so "sick" is probably good as well.', [task, ...e, q], [88, 11, 1], [['examples', 3]]),
    show('Nothing was trained: the weights are the same, only the prompt changed. The examples do cost tokens in every single request.', [task, ...e, q], [88, 11, 1], [['examples', 3], ['weights changed', 0]]),
  ], 'Top: what is sent to the model. Bottom: how likely each answer is. The percentages are made up to show the idea.')
}

function rlhf() {
  const A = ['rude', 'wrong', 'vague', 'helpful'], r = [0, 0, 0, 0], base = [0.3, 0.25, 0.3, 0.15], out = [], better = [[3, 0], [2, 1], [3, 2], [2, 0], [3, 1], [1, 0]]
  const scores = (note, hl, vars) => out.push(f(note, { bars: { vals: r.map((v) => fmt(v)), labels: A, hl: hl ?? mark(span(0, 3), 's') }, vars })), chance = (note, p, vars) => out.push(f(note, { bars: { vals: p.map((v) => v * 5), text: p.map((v) => `${pct(v)}%`), labels: A, hl: { ...mark(span(0, 3), 's'), 3: 'd' } }, vars }))
  chance('After reading the internet, a model can write any kind of answer. It just does not know which kind people want.', base, [['bars', 'chance of each answer']])
  const judge = ([w, l]) => { const p = sigmoid(r[w] - r[l]); r[w] += 1.2 * (1 - p); r[l] -= 1.2 * (1 - p); return p }
  better.slice(0, 3).forEach((c, i) => { judge(c); scores(`${i ? 'Next pair' : 'Show people two answers and ask which is better'}: "${A[c[0]]}" beats "${A[c[1]]}". ${i ? 'One score goes up, the other goes down.' : 'A reward model learns to give the winner a higher score.'}`, { ...mark(span(0, 3), 's'), [c[0]]: 'd', [c[1]]: 'x' }, [['bars', 'reward score']]) })
  for (let k = 0; k < 12; k++) better.forEach(judge)
  scores('After many comparisons it can score answers nobody has judged. Choosing the better of two is much easier for people than giving a grade.', undefined, [['bars', 'reward score']])
  const tilt = (b) => { const w = base.map((p, i) => p * Math.exp(r[i] / b)), s = sum(w); return w.map((v) => v / s) }
  chance('Now let the model write, score each answer, and make high-scoring kinds more likely (usually with PPO).', tilt(4), [['bars', 'chance of each answer']])
  chance('Push on and it becomes helpful. A brake keeps it close to the original model, because otherwise it learns to please the scorer with nonsense.', tilt(1.6), [['bars', 'chance of each answer'], ['brake', 'on']])
  return first(out, 'First people compare, then a second model learns their taste, then the main model is trained on that taste.')
}

function crossVal() {
  const rand = rng(19), pts = Array.from({ length: 20 }, (_, i) => [i % 5, 0.5 * i + 2 + 1.6 * normal(rand), i]), K = 5, names = span(1, K).map((k) => `part ${k}`), err = []
  const errOf = (k) => { const tr = pts.filter((p) => p[0] !== k), te = pts.filter((p) => p[0] === k), mx = mean(tr.map((p) => p[2])), my = mean(tr.map((p) => p[1])), b = sum(tr.map((p) => (p[2] - mx) * (p[1] - my))) / sum(tr.map((p) => (p[2] - mx) ** 2)); return mean(te.map((p) => Math.abs(p[1] - (my + b * (p[2] - mx))))) }
  const show = (note, n, vars) => f(note, { table: table([...names, 'error'], span(1, K).map((k) => `round ${k}`), span(0, K - 1).map((r) => [...span(0, K - 1).map((c) => (r >= n ? '' : r === c ? 'test' : 'train')), err[r] === undefined || r >= n ? '' : fmt(err[r])]), Object.fromEntries(span(0, n - 1).flatMap((r) => [...span(0, K - 1).map((c) => [`${r},${c}`, r === c ? (r === n - 1 ? 'a' : 'd') : r === n - 1 ? 's' : undefined]), [`${r},5`, r === n - 1 ? 'a' : undefined]]).filter((x) => x[1]))), vars })
  const out = [show('Test a model once and you may just be lucky with the test set. So cut the data into 5 parts and let each one be the test once.', 0)]
  span(0, K - 1).forEach((k) => { err.push(errOf(k)); out.push(show(k === 0 ? `Round 1: train on parts 2 to 5, test on part 1, which the model has never seen. Average error ${fmt(err[0])}.` : `Round ${k + 1}: a new model, now part ${k + 1} is the test. Error ${fmt(err[k])}.`, k + 1)) })
  out.push(show(`Average ${fmt(mean(err))}, give or take ${fmt(std(err))}. One single test could have said anything from ${fmt(Math.min(...err))} to ${fmt(Math.max(...err))}. All data was used for both, at the price of training 5 times.`, K, [['error', `${fmt(mean(err))} ± ${fmt(std(err))}`]]))
  return first(out, 'Each row is one round. A part is never used for training and testing in the same round.')
}

function naiveBayes() {
  const words = ['win', 'money', 'meeting'], count = { spam: [6, 7, 1], normal: [1, 2, 9] }, tot = { spam: 20, normal: 30 }, prior = { spam: 0.4, normal: 0.6 }, V = 10, like = (c) => count[c].map((n) => (n + 1) / (tot[c] + V)), out = [], lp = { ...prior }
  const T = (hl) => table(words, ['spam', 'normal'], ['spam', 'normal'].map((c) => like(c).map((v) => fmt(v, 3))), hl, 'chance of word')
  const show = (note, hl, vars) => { const s = lp.spam + lp.normal, p = [lp.spam / s, lp.normal / s]; out.push(f(note, { table: T(hl), bars: { vals: p.map((v) => fmt(v * 100, 1)), text: p.map((v) => `${pct(v)}%`), labels: ['spam', 'normal'], hl: { 0: p[0] > p[1] ? 'x' : 's', 1: p[1] >= p[0] ? 'd' : 's' } }, vars })) }
  show('Is a new mail spam? Start with what is usual: 40% of past mail was spam.', {})
  ;['win', 'money'].forEach((w) => { const j = words.indexOf(w), a = like('spam')[j], b = like('normal')[j]; lp.spam *= a; lp.normal *= b; show(`It contains "${w}", which is ${fmt(a / b, 1)}× as common in spam. Multiply that in.`, { [`0,${j}`]: 'a', [`1,${j}`]: 'a' }, [['factor', `${fmt(a, 3)} vs ${fmt(b, 3)}`]]) })
  const a = like('spam')[2], b = like('normal')[2]
  lp.spam *= a; lp.normal *= b
  show(`Now add "meeting", ${fmt(b / a, 1)}× as common in normal mail. The verdict swings back.`, { '0,2': 'a', '1,2': 'a' }, [['factor', `${fmt(a, 3)} vs ${fmt(b, 3)}`]])
  show('"Naive" because it treats words as independent, which they are not. It still works well, and training is nothing but counting. Every count starts at 1, so an unseen word never makes the whole product 0.', {})
  return first(out, 'Table: how often a word appears in each kind of mail. Bars: the verdict after the words seen so far.')
}

function aria() {
  const show = (note, code, cells, hl, says, cls) => f(note, { table: table(['role', 'name', 'state'], ['what it knows'], [cells], hl), rows: [row('code', [code]), row('reader says', [says], { 0: cls })] })
  return first([
    show('A <div> that looks like a mute button. Sighted people see an icon. A screen reader sees a box without a meaning.', '<div class="btn">🔇</div>', ['', '', ''], { '0,0': 'x', '0,1': 'x', '0,2': 'x' }, '(nothing useful)', 'x'),
    show('role tells what it is. Now it is announced as a button, but which one?', '<div role="button">', ['button', '', ''], { '0,0': 'a', '0,1': 'x', '0,2': 'x' }, '"button"', 's'),
    show('aria-label gives it a name.', '<div role="button" aria-label="Mute">', ['button', 'Mute', ''], { '0,0': 'd', '0,1': 'a', '0,2': 'x' }, '"Mute, button"', 's'),
    show('aria-pressed gives its state. Your script must change it on every click, ARIA does not do that by itself.', '… aria-pressed="true">', ['button', 'Mute', 'pressed'], { '0,0': 'd', '0,1': 'd', '0,2': 'a' }, '"Mute, toggle button, pressed"', 'd'),
    show('But ARIA only changes what is announced. The <div> still cannot be reached with Tab or pressed with Enter. You would have to build that too.', '+ tabindex="0" + key handling', ['button', 'Mute', 'pressed'], mark(['0,0', '0,1', '0,2'], 'd'), 'focus and keys: your job', 'a'),
    show('A real <button> comes with the role, the focus and the keys. First rule of ARIA: do not use it if an HTML element already does the job.', '<button aria-pressed="true">Mute</button>', ['button', 'Mute', 'pressed'], mark(['0,0', '0,1', '0,2'], 'd'), '"Mute, toggle button, pressed"', 'd'),
  ], 'A screen reader needs three things about every control: what it is, what it is called and what state it is in. Wording differs a little per reader.')
}

export default {
  perceptron, mlp, dropout, 'transfer-learning': transfer, 'activation-functions': activations, 'batch-normalization': batchNorm, 'weight-initialization': weightInit, 'vanishing-exploding-gradients': vanishing,
  'transformer-attention': attentionLines, 'transformer-encoder': encoder, 'transformer-decoder': decoder, 'mixture-of-experts': moe,
  pruning, 'knowledge-distillation': distillation, 'few-shot-vs-zero-shot': fewShot, rlhf, 'cross-validation': crossVal, 'naive-bayes': naiveBayes, 'aria-roles': aria,
}
