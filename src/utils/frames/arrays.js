import { f, row, mark, span, inf, graph } from './helpers.js'

function coinChange() {
  const coins = [1, 3, 4], N = 6, dp = [0, ...Array(N).fill(Infinity)]
  const out = [f('dp[a] = fewest coins that make amount a. Coins are 1, 3 and 4. dp[0] = 0.', { rows: [row('dp', dp.map(inf), { 0: 'd' })] })]
  for (let a = 1; a <= N; a++) {
    const opts = coins.filter((c) => c <= a)
    const best = opts.reduce((b, c) => (dp[a - c] < dp[b == null ? 0 : a - b] || b == null ? c : b), null)
    dp[a] = dp[a - best] + 1
    out.push(f(`dp[${a}] = 1 + min(${opts.map((c) => `dp[${a - c}]=${dp[a - c]}`).join(', ')}) = ${dp[a]}, using coin ${best}.`,
      { rows: [row('dp', dp.map(inf), { ...mark(opts.map((c) => a - c), 's'), [a]: 'a' })] }))
  }
  out.push(f('dp[6] = 2 (3 + 3). Greedy would take 4 + 1 + 1 = 3 coins, which is why DP is needed.', { rows: [row('dp', dp, { 6: 'd' })] }))
  return out
}

function bucketSort() {
  const arr = [78, 17, 39, 26, 72, 94, 21, 12], B = 5, b = Array.from({ length: B }, () => [])
  const rows = () => b.map((x, i) => row(`${i * 20}–${i * 20 + 19}`, x.length ? x : ['']))
  const out = [f('Spread values over 5 buckets of width 20, sort each bucket, then concatenate.', { rows: [row('input', arr), ...rows()] })]
  arr.forEach((v, i) => {
    const k = Math.floor(v / 20); b[k].push(v)
    const r = rows(); r[k].hl = { [b[k].length - 1]: 'a' }
    out.push(f(`${v} goes to bucket ⌊${v}/20⌋ = ${k}.`, { rows: [row('input', arr, { [i]: 'a' }), ...r] }))
  })
  b.forEach((x) => x.sort((p, q) => p - q))
  out.push(f('Each bucket is small, so insertion sort inside it is cheap.', { rows: rows().map((r) => ({ ...r, hl: mark(span(0, r.cells.length - 1), 's') })) }))
  out.push(f('Concatenate the buckets in order. O(n + k) on average when values are evenly spread.', { rows: [row('sorted', b.flat(), mark(span(0, 7), 'd'))] }))
  return out
}

function chaining() {
  const M = 5, t = Array.from({ length: M }, () => [])
  const rows = (k, j) => t.map((c, i) => row(`[${i}]`, c.length ? c : ['∅'], i === k ? { [j]: 'a' } : {}))
  const out = [f('Hash h(k) = k mod 5. Every slot holds a linked list of the keys that land there.', { rows: rows() })]
  for (const k of [23, 17, 45, 12, 67, 33]) {
    const h = k % M; t[h].push(k)
    out.push(f(`Insert ${k}: ${k} mod 5 = ${h}. ${t[h].length > 1 ? `Collision — append to the chain (length ${t[h].length}).` : 'Slot is empty.'}`, { rows: rows(h, t[h].length - 1) }))
  }
  out.push(f('Lookup 67: hash to slot 2, then walk the chain 17 → 12 → 67. Cost is O(1 + load factor).', { rows: rows(2, 2), vars: [['load factor', '6/5 = 1.2']] }))
  return out
}

function openAddressing() {
  const M = 7, t = Array(M).fill(''), out = [f('Open addressing keeps every key in the table itself. h(k) = k mod 7, with linear probing.', { rows: [row('table', t)] })]
  for (const k of [10, 24, 17, 5, 31]) {
    let i = k % M; const probed = []
    while (t[i] !== '') { probed.push(i); i = (i + 1) % M }
    t[i] = k
    out.push(f(`Insert ${k}: home slot ${k % M}. ${probed.length ? `Slot${probed.length > 1 ? 's' : ''} ${probed.join(', ')} taken → probe on to ${i}.` : 'Free, store it.'}`,
      { rows: [row('table', t, { ...mark(probed, 'x'), [i]: 'a' })], vars: [['probes', probed.length + 1]] }))
  }
  out.push(f('Slots 3–6 and 0 now form a cluster. Runs like this are why the load factor should stay below about 0.7.', { rows: [row('table', t, mark([3, 4, 5, 6, 0], 's'))], vars: [['load factor', '5/7']] }))
  return out
}

function hashTable() {
  const M = 8, keys = [['cat', 312], ['dog', 314], ['owl', 338], ['bee', 300]], t = Array(M).fill('')
  const out = [f('A hash table turns a key into an array index: index = hash(key) mod capacity.', { rows: [row('buckets', t)] })]
  for (const [k, h] of keys) {
    let i = h % M; const start = i
    while (t[i]) i = (i + 1) % M
    t[i] = k
    out.push(f(`hash("${k}") = ${h}, ${h} mod 8 = ${start}.${i !== start ? ` Taken, so it moves to ${i}.` : ''}`, { rows: [row('buckets', t, i !== start ? { [start]: 'x', [i]: 'a' } : { [i]: 'a' })], vars: [['key', k], ['load', `${t.filter(Boolean).length}/8`]] }))
  }
  out.push(f('get("owl"): hash again and jump to index 2. That key is "dog", so step to 3 and match. O(1) on average.', { rows: [row('buckets', t, { 2: 's', 3: 'd' })] }))
  out.push(f('When load passes ~0.75 the table doubles and every key is re-hashed. That one insert is O(n), but O(1) amortized.', { rows: [row('buckets', t, mark(span(0, 7), 's'))] }))
  return out
}

const heapRows = (h, hl) => [row('heap', h, hl)]
/** Both views of a heap: the array, and the tree it stands for. */
const heap = (h, hl) => ({ graph: heapTree(h, hl), rows: heapRows(h, hl) })
/** The same heap as a tree: the children of index i sit at 2i+1 and 2i+2. Nodes are keyed by value, so a swap is seen as one. */
const heapTree = (h, hl = {}) => {
  const depth = (i) => Math.floor(Math.log2(i + 1)), deepest = Math.max(1, depth(Math.max(0, h.length - 1)))
  const spot = (i) => { const d = depth(i); return [((i + 1 - 2 ** d + 0.5) / 2 ** d) * 88 + 6, 8 + (d / deepest) * 42] }
  return graph(Object.fromEntries(h.map((v, i) => [`n${v}`, [...spot(i), v]])), h.slice(1).map((v, i) => [`n${h[Math.floor(i / 2)]}`, `n${v}`]))(Object.fromEntries(Object.entries(hl).map(([i, c]) => [`n${h[i]}`, c])))
}
function siftDown(h, i, n, cmp, out, label) {
  for (;;) {
    let b = i; const l = 2 * i + 1, r = l + 1
    if (l < n && cmp(h[l], h[b])) b = l
    if (r < n && cmp(h[r], h[b])) b = r
    if (b === i) { out.push(f(`${h[i]} at index ${i} beats its children, so it stays.`, { ...heap(h, { [i]: 'd' }), ...label() })); return }
    out.push(f(`Compare ${h[i]} (index ${i}) with its children. ${h[b]} wins → swap.`, { ...heap(h, { [i]: 'a', [b]: 'x' }), ...label() }))
    ;[h[i], h[b]] = [h[b], h[i]]; i = b
  }
}
function siftUp(h, out, cmp) {
  let i = h.length - 1
  out.push(f(`Push ${h[i]} at the end (index ${i}).`, { ...heap(h, { [i]: 'a' }) }))
  while (i > 0) {
    const p = (i - 1) >> 1
    if (!cmp(h[i], h[p])) { out.push(f(`Parent ${h[p]} already wins. Heap property holds.`, { ...heap(h, { [i]: 'd', [p]: 's' }) })); return }
    out.push(f(`${h[i]} beats its parent ${h[p]} at index ${p} → swap up.`, { ...heap(h, { [i]: 'a', [p]: 'x' }) }))
    ;[h[i], h[p]] = [h[p], h[i]]; i = p
  }
  out.push(f(`${h[0]} is the new root.`, { ...heap(h, { 0: 'd' }) }))
}
function heapify() {
  const h = [4, 10, 3, 5, 1, 8, 7], out = [f('Turn an arbitrary array into a max-heap. Children of i live at 2i+1 and 2i+2.', { ...heap(h, {}) })]
  for (let i = 2; i >= 0; i--) {
    out.push(f(`Sift down index ${i} (last non-leaf first, moving towards the root).`, { ...heap(h, { [i]: 'a' }) }))
    siftDown(h, i, h.length, (a, b) => a > b, out, () => ({}))
  }
  out.push(f('Max-heap built in O(n), not O(n log n), because most nodes are near the bottom and sift only a little.', { ...heap(h, mark(span(0, 6), 'd')) }))
  return out
}
function heapOps() {
  const h = [2, 5, 3, 9, 6], cmp = (a, b) => a < b, out = [f('Min-heap in an array: every parent ≤ its children. Parent of i is ⌊(i−1)/2⌋.', { ...heap(h, { 0: 'd' }) })]
  h.push(1); siftUp(h, out, cmp)
  const top = h[0]; h[0] = h.pop()
  out.push(f(`Pop returns the root ${top}. The last element ${h[0]} moves to the root.`, { ...heap(h, { 0: 'a' }), vars: [['popped', top]] }))
  siftDown(h, 0, h.length, cmp, out, () => ({ vars: [['popped', top]] }))
  return out
}
function decreaseKey() {
  const h = [1, 4, 3, 9, 7, 8], cmp = (a, b) => a < b, out = [f('Beyond push and pop: change a priority in place, or delete any element. A side map gives each key its index.', { ...heap(h, {}) })]
  h[3] = 2; let i = 3
  out.push(f('decrease-key: the 9 at index 3 becomes 2. It may now be smaller than its parent.', { ...heap(h, { 3: 'a' }) }))
  while (i && cmp(h[i], h[(i - 1) >> 1])) {
    const p = (i - 1) >> 1; out.push(f(`${h[i]} < parent ${h[p]} → swap up.`, { ...heap(h, { [i]: 'a', [p]: 'x' }) }));[h[i], h[p]] = [h[p], h[i]]; i = p
  }
  out.push(f('2 is not smaller than the root 1, so it stops. This is how Dijkstra improves a distance.', { ...heap(h, { [i]: 'd' }) }))
  const last = h.pop(); h[1] = last
  out.push(f(`delete(index 1): overwrite it with the last element, ${last}, and shrink the heap.`, { ...heap(h, { 1: 'a' }) }))
  siftDown(h, 1, h.length, cmp, out, () => ({}))
  out.push(f('Both operations touch one root-to-leaf path: O(log n).', { ...heap(h, mark(span(0, h.length - 1), 'd')) }))
  return out
}
function priorityQueue() {
  const q = [], out = [f('A priority queue always serves the most urgent item (lowest number), not the oldest.', { rows: [row('queue', ['∅'])] })]
  for (const [p, n] of [[3, 'email'], [1, 'outage'], [2, 'deploy']]) {
    q.push([p, n]); q.sort((a, b) => a[0] - b[0])
    out.push(f(`push(${n}, priority ${p}) in O(log n).`, { rows: [row('queue', q.map(([x, y]) => `${x}:${y}`), { [q.findIndex((x) => x[1] === n)]: 'a' })] }))
  }
  const served = []
  while (q.length) { const [, n] = q.shift(); served.push(n); out.push(f(`pop() → ${n}, the smallest priority number left.`, { rows: [row('queue', q.length ? q.map(([x, y]) => `${x}:${y}`) : ['∅']), row('served', served, { [served.length - 1]: 'd' })] })) }
  return out
}
function countingSort() {
  const a = [4, 2, 2, 5, 3, 3, 1], c = Array(6).fill(0), out = [f('Counting sort never compares elements. It counts how often each value occurs.', { rows: [row('input', a), row('count', c)] })]
  a.forEach((v, i) => { c[v]++; out.push(f(`See ${v} → count[${v}] = ${c[v]}.`, { rows: [row('input', a, { [i]: 'a' }), row('count', c, { [v]: 'a' })] })) })
  const o = []
  c.forEach((n, v) => { if (n) { o.push(...Array(n).fill(v)); out.push(f(`Value ${v} occurs ${n}×, so write it ${n}×.`, { rows: [row('count', c, { [v]: 's' }), row('output', o, mark(span(o.length - n, o.length - 1), 'd'))] })) } })
  return out
}
function radixSort() {
  let a = [170, 45, 75, 90, 802, 24, 2, 66]; const out = [f('Radix sort runs a stable sort on one digit at a time, least significant first.', { rows: [row('input', a)] })]
  for (const [d, name] of [[1, 'ones'], [10, 'tens'], [100, 'hundreds']]) {
    const dig = (v) => Math.floor(v / d) % 10
    out.push(f(`Read the ${name} digit of each number.`, { rows: [row('array', a, mark(span(0, 7), 's')), row(name, a.map(dig), mark(span(0, 7), 'a'))] }))
    a = a.map((v, i) => [v, i]).sort((x, y) => dig(x[0]) - dig(y[0]) || x[1] - y[1]).map((x) => x[0])
    out.push(f(`Stable sort by ${name}. Equal digits keep their earlier order.`, { rows: [row('array', a, d === 100 ? mark(span(0, 7), 'd') : {}), row(name, a.map(dig), mark(span(0, 7), 'a'))] }))
  }
  return out
}
function connectionPool() {
  const s = (a, w) => ({ rows: [row('pool', a.map((x) => x || 'idle'), Object.fromEntries(a.map((x, i) => [i, x ? 'a' : 'd']))), row('waiting', w.length ? w : ['—'], w.length ? mark(span(0, w.length - 1), 'x') : {})] })
  return [
    f('Three connections are opened once at startup, because the TCP + auth handshake is the slow part.', s(['', '', ''], [])),
    f('Request A borrows connection 0. No handshake needed.', s(['A', '', ''], [])),
    f('B and C arrive. The pool is now fully in use.', s(['A', 'B', 'C'], [])),
    f('D arrives. Rather than overloading the database, it waits.', s(['A', 'B', 'C'], ['D'])),
    f('B finishes and releases its connection, still open, back to the pool.', s(['A', '', 'C'], ['D'])),
    f('D picks it up at once. If B had leaked it, D would wait until timeout.', s(['A', 'D', 'C'], [])),
  ]
}
function specificity() {
  const R = [['div', [0, 0, 1]], ['.blue', [0, 1, 0]], ['div.blue', [0, 1, 1]], ['#main', [1, 0, 0]]]
  const out = [f('Specificity is a triple (IDs, classes, tags), compared left to right.', { rows: [row('', ['ID', 'class', 'tag'])] })]
  R.forEach(([s, v], i) => out.push(f(`${s} scores (${v.join(', ')}).${i ? ` It beats ${R[i - 1][0]}.` : ''}`, { rows: [row('', ['ID', 'class', 'tag']), ...R.slice(0, i + 1).map(([n, x], j) => row(n, x, j === i ? mark([0, 1, 2], 'a') : mark([0, 1, 2], 'm')))] })))
  out.push(f('#main wins. A single ID beats any number of classes. Source order only breaks exact ties.', { rows: R.map(([n, x], j) => row(n, x, mark([0, 1, 2], j === 3 ? 'd' : 'm'))) }))
  return out
}
function fenwick() {
  const a = [3, 2, -1, 6, 5, 4, -3, 3], n = 8, t = Array(n + 1).fill(0), idx = span(1, n)
  for (let i = 1; i <= n; i++) for (let j = i; j <= n; j += j & -j) t[j] += a[i - 1]
  const show = (hl, vars) => ({ rows: [row('i', idx, hl), row('a', a), row('tree', t.slice(1), hl)], vars })
  const out = [f('tree[i] stores the sum of the last (i & −i) elements ending at i.', show({}))]
  let s = 0
  for (let i = 7; i > 0; i -= i & -i) { s += t[i]; out.push(f(`prefix(7): add tree[${i}] = ${t[i]}, then drop the lowest set bit: ${i} → ${i - (i & -i)}.`, show({ [i - 1]: 'a' }, [['sum', s]]))) }
  out.push(f(`prefix(7) = ${s} after only 3 reads.`, show({}, [['sum', s]])))
  a[2] += 5
  for (let i = 3; i <= n; i += i & -i) { t[i] += 5; out.push(f(`update(3, +5): tree[${i}] += 5, then add the lowest set bit: ${i} → ${i + (i & -i)}.`, show({ [i - 1]: 'a' }))) }
  return out
}
function kWayMerge() {
  const L = [[1, 4, 7], [2, 5, 8], [3, 6, 9]], p = [0, 0, 0], o = []
  const rows = (k) => [...L.map((l, i) => row(`list ${i}`, l, { ...mark(span(0, p[i] - 1), 'm'), ...(p[i] < 3 ? { [p[i]]: i === k ? 'a' : 's' } : {}) })), row('output', o.length ? o : ['∅'], o.length ? { [o.length - 1]: 'd' } : {})]
  const out = [f('Merge k sorted lists. A min-heap holds just the current head of each list (blue).', { rows: rows() })]
  while (p.some((x) => x < 3)) {
    const k = [0, 1, 2].filter((i) => p[i] < 3).reduce((b, i) => (L[i][p[i]] < L[b][p[b]] ? i : b))
    const v = L[k][p[k]]; o.push(v); p[k]++
    out.push(f(`Pop ${v} (list ${k})${p[k] < 3 ? ` and push that list's next value, ${L[k][p[k]]}` : '; that list is finished'}.`, { rows: rows(k) }))
  }
  out.push(f('n elements, each costing O(log k) → O(n log k).', { rows: [row('output', o, mark(span(0, 8), 'd'))] }))
  return out
}
function kadane() {
  const a = [-2, 1, -3, 4, -1, 2, 1, -5, 4]; let cur = a[0], best = a[0], s = 0, bs = 0, be = 0
  const out = [f('At each element: extend the running subarray, or start again here?', { rows: [row('nums', a, { 0: 'a' })], vars: [['current', cur], ['best', best]] })]
  for (let i = 1; i < a.length; i++) {
    const ext = cur + a[i]
    const restart = a[i] > ext
    if (restart) { cur = a[i]; s = i } else cur = ext
    if (cur > best) { best = cur; bs = s; be = i }
    out.push(f(`${restart ? `${a[i]} alone beats ${ext} → restart here.` : `Extend: ${ext} ≥ ${a[i]}.`}`, { rows: [row('nums', a, { ...mark(span(s, i), 's'), [i]: 'a' })], vars: [['current', cur], ['best', best]] }))
  }
  out.push(f(`Best subarray is [${a.slice(bs, be + 1).join(', ')}] with sum ${best}.`, { rows: [row('nums', a, mark(span(bs, be), 'd'))], vars: [['best', best]] }))
  return out
}
function kinetic() {
  const L = [['A', 1, 6], ['B', 2, 3], ['C', 4, 0]], out = [f('Kinetic heap: each key is a moving value v(t) = slope·t + start. The heap must stay correct as time passes.', { rows: [row('line', L.map(([n, m, b]) => `${n}: ${m}t+${b}`))] })]
  let prev = null
  for (const t of [0, 1, 2, 3, 4, 5]) {
    const v = L.map(([, m, b]) => m * t + b), top = v.indexOf(Math.max(...v)), n = L[top][0]
    out.push(f(prev && prev !== n ? `t = ${t}: a certificate failed. ${n} has overtaken ${prev}, so they swap.` : `t = ${t}: ${n} is on top. Certificates such as "${n} ≥ child" still hold.`, { bars: { vals: v, labels: L.map((x) => x[0]), hl: { [top]: prev && prev !== n ? 'a' : 'd' } }, vars: [['t', t]] }))
    prev = n
  }
  out.push(f('Work happens only when a certificate fails, not at every tick.', { rows: [row('line', L.map(([n, m, b]) => `${n}: ${m}t+${b}`), { 2: 'd' })] }))
  return out
}
function fractionalKnapsack() {
  const it = [['A', 10, 60], ['B', 20, 100], ['C', 30, 120]]; let cap = 50, val = 0; const take = ['', '', '']
  const rows = (hl) => [row('item', it.map((x) => x[0]), hl), row('weight', it.map((x) => x[1])), row('value', it.map((x) => x[2])), row('v/w', it.map((x) => x[2] / x[1]), hl), row('take', take, hl)]
  const out = [f('Capacity 50. Sort by value per unit of weight, best ratio first.', { rows: rows({}), vars: [['room', cap], ['value', val]] })]
  it.forEach(([n, w, v], i) => {
    const q = Math.min(w, cap); cap -= q; val += (v * q) / w; take[i] = q === w ? 'all' : `${q}/${w}`
    out.push(f(q === w ? `All of ${n} fits: +${v}.` : `Only ${q} of ${w} fits, so take that fraction: +${(v * q) / w}.`, { rows: rows({ [i]: 'a' }), vars: [['room', cap], ['value', val]] }))
  })
  out.push(f('Total 240. Greedy is optimal only because items can be split; 0/1 knapsack needs DP.', { rows: rows(mark([0, 1, 2], 'd')), vars: [['value', val]] }))
  return out
}
function lis() {
  const a = [10, 9, 2, 5, 3, 7, 101, 18], t = [], out = [f('tails[k] = smallest possible last value of an increasing subsequence of length k+1.', { rows: [row('nums', a), row('tails', ['∅'])] })]
  a.forEach((v, i) => {
    let p = t.findIndex((x) => x >= v); const app = p < 0; if (app) p = t.length
    const old = t[p]; t[p] = v
    out.push(f(app ? `${v} is larger than every tail → append. Longest is now ${t.length}.` : `Binary search: replace ${old} with ${v}. Same length, easier to extend.`, { rows: [row('nums', a, { [i]: 'a' }), row('tails', t, { [p]: app ? 'd' : 'a' })], vars: [['length', t.length]] }))
  })
  out.push(f('LIS length is 4. tails gives the length, but is not always itself a valid subsequence.', { rows: [row('tails', t, mark(span(0, 3), 'd'))] }))
  return out
}
function minStack() {
  const s = [], m = [], out = [f('Keep a second stack holding the minimum at each depth.', { rows: [row('stack', ['∅']), row('mins', ['∅'])] })]
  const show = (n, c) => out.push(f(n, { rows: [row('stack', s, { [s.length - 1]: c }), row('mins', m, { [m.length - 1]: c })], vars: [['getMin()', m.at(-1)]] }))
  for (const v of [5, 3, 7, 1]) { s.push(v); m.push(Math.min(v, m.at(-1) ?? v)); show(`push(${v}): mins gets min(${v}, previous min) = ${m.at(-1)}.`, 'a') }
  for (let i = 0; i < 2; i++) { const v = s.pop(); m.pop(); show(`pop() → ${v}. The previous minimum ${m.at(-1)} is back, with no scan.`, 'd') }
  return out
}
function monoWindow(sign, name) {
  const a = [1, 3, -1, -3, 5, 3, 6, 7], k = 3, q = [], res = []
  const out = [f(`Window ${name}, k = 3. The deque keeps only values that could still be the ${name}.`, { rows: [row('nums', a), row('deque', ['∅'])] })]
  a.forEach((v, i) => {
    const ev = []; let exp = ''
    if (q[0] <= i - k) exp = ` ${a[q.shift()]} left the window.`
    while (q.length && sign * a[q.at(-1)] < sign * v) ev.push(a[q.pop()])
    q.push(i); if (i >= k - 1) res.push(a[q[0]])
    out.push(f(`Add ${v}.${exp}${ev.length ? ` Evict ${ev.join(', ')}: can never be the ${name} again.` : ''}${i >= k - 1 ? ` Window ${name} = ${a[q[0]]}.` : ''}`,
      { rows: [row('nums', a, { ...mark(span(Math.max(0, i - k + 1), i), 's'), [i]: 'a' }), row('deque', q.map((j) => a[j]), { 0: 'd' }), row('result', res.length ? res : ['∅'])] }))
  })
  return out
}
function nextGreater(mono) {
  const a = mono ? [2, 1, 5, 6, 2, 3] : [4, 5, 2, 10, 8], r = a.map(() => (mono ? '' : -1)), st = []
  const out = [f(mono ? 'A monotonic stack stays increasing. Whatever breaks the order is popped, and that moment answers its "next smaller" question.' : 'For each element find the next larger one. The stack holds elements still waiting for an answer.', { rows: [row('nums', a), row('stack', ['∅']), row('answer', r)] })]
  a.forEach((v, i) => {
    while (st.length && (mono ? a[st.at(-1)] > v : a[st.at(-1)] < v)) {
      const j = st.pop(); r[j] = v
      out.push(f(`${v} ${mono ? '<' : '>'} ${a[j]} → pop ${a[j]}. Its next ${mono ? 'smaller' : 'greater'} is ${v}.`, { rows: [row('nums', a, { [i]: 'a', [j]: 's' }), row('stack', st.length ? st.map((x) => a[x]) : ['∅']), row('answer', r, { [j]: 'd' })] }))
    }
    st.push(i); out.push(f(`Push ${v}.`, { rows: [row('nums', a, { [i]: 'a' }), row('stack', st.map((x) => a[x]), { [st.length - 1]: 'a' }), row('answer', r)] }))
  })
  out.push(f(`Left on the stack: ${st.map((x) => a[x]).join(', ')} — nothing ${mono ? 'smaller' : 'greater'} follows. Each element is pushed and popped at most once: O(n).`, { rows: [row('answer', r.map((x) => (x === '' ? '—' : x)), mark(span(0, a.length - 1), 'd'))] }))
  return out
}
function mos() {
  const a = [1, 1, 2, 1, 3, 2], Q = [[0, 2], [1, 3], [2, 5]], c = {}; let l = 0, r = -1, moves = 0
  const out = [f("Mo's algorithm answers offline range queries by moving one window between them. Question here: how many distinct values?", { rows: [row('nums', a)] })]
  const add = (v) => { c[v] = (c[v] || 0) + 1; moves++ }, rem = (v) => { if (!--c[v]) delete c[v]; moves++ }
  for (const [ql, qr] of Q) {
    const b = moves
    while (r < qr) add(a[++r]); while (l > ql) add(a[--l]); while (r > qr) rem(a[r--]); while (l < ql) rem(a[l++])
    out.push(f(`Query [${ql}, ${qr}]: slide the window there in ${moves - b} moves. Counts {${Object.entries(c).map(([k, v]) => `${k}:${v}`).join(', ')}}.`, { rows: [row('nums', a, mark(span(l, r), 's'), { [l]: 'L', [r]: 'R' })], vars: [['distinct', Object.keys(c).length], ['moves', moves]] }))
  }
  out.push(f('Sorting queries by block of L, then by R, bounds the total movement at O((n + q)√n).', { rows: [row('queries', Q.map((q) => `[${q}]`), mark([0, 1, 2], 'd'))] }))
  return out
}
function prefixSum() {
  const a = [3, 1, 4, 1, 5, 9], p = [0], out = [f('prefix[i] = sum of the first i elements. Build it once in O(n).', { rows: [row('nums', a), row('prefix', p)] })]
  a.forEach((v, i) => { p.push(p[i] + v); out.push(f(`prefix[${i + 1}] = ${p[i]} + ${v} = ${p[i + 1]}.`, { rows: [row('nums', a, { [i]: 'a' }), row('prefix', p, { [i]: 's', [i + 1]: 'a' })] })) })
  out.push(f(`Sum of nums[2..4] = prefix[5] − prefix[2] = ${p[5]} − ${p[2]} = ${p[5] - p[2]}. Every range query is O(1).`, { rows: [row('nums', a, mark([2, 3, 4], 'd')), row('prefix', p, { 2: 's', 5: 's' })] }))
  return out
}
function sqrtDecomp() {
  const a = [3, 1, 4, 1, 5, 9, 2, 6, 5], b = [8, 15, 13], v = (hl, bl, s) => ({ rows: [row('nums', a, hl), row('blocks', b, bl)], vars: [['sum', s]] })
  return [
    f('Split 9 elements into √9 = 3 blocks and store each block sum.', v({}, {}, 0)),
    f('Query sum(1..7). The left edge is a partial block: add 1 and 4 one by one.', v(mark([1, 2], 'a'), {}, 5)),
    f('Block 1 is fully covered: use its stored sum, 15.', v({ ...mark([1, 2], 'm'), ...mark([3, 4, 5], 's') }, { 1: 'a' }, 20)),
    f('The right edge is partial: add 2 and 6.', v({ ...mark([1, 2, 3, 4, 5], 'm'), ...mark([6, 7], 'a') }, { 1: 'm' }, 28)),
    f('Sum = 28. At most 2 partial blocks plus √n whole ones: O(√n) per query, O(1) per update.', v(mark(span(1, 7), 'd'), {}, 28)),
  ]
}
function suffixArray() {
  const s = 'banana', suf = span(0, 5).map((i) => [i, s.slice(i)]), out = [f('List every suffix of "banana" with its start index.', { rows: suf.map(([i, x]) => row(String(i), x)) })]
  const so = [...suf].sort((x, y) => (x[1] < y[1] ? -1 : 1))
  out.push(f('Sort the suffixes alphabetically.', { rows: so.map(([i, x]) => row(String(i), x, { 0: 's' })) }))
  out.push(f(`The start indices in sorted order are the suffix array: [${so.map((x) => x[0]).join(', ')}].`, { rows: [row('SA', so.map((x) => x[0]), mark(span(0, 5), 'd'))] }))
  out.push(f('Search "ana": all matches are neighbours, so binary search finds the block (starts 3 and 1).', { rows: so.map(([i, x]) => row(String(i), x, x.startsWith('ana') ? mark([0, 1, 2], 'a') : {})) }))
  return out
}
const threads = () => [
  f('One process with three threads. Each has its own stack, all share one heap.', { rows: [row('process', ['heap', 'code', 'files'], mark([0, 1, 2], 's')), row('threads', ['T1 stack', 'T2 stack', 'T3 stack'], mark([0, 1, 2], 'a'))] }),
  f('T1 writes counter = 1 to the heap. T2 sees it immediately: sharing is free.', { rows: [row('heap', ['counter = 1'], { 0: 'a' }), row('threads', ['T1 ✎', 'T2 👁', 'T3'], { 0: 'a', 1: 's' })] }),
  f('T1 and T2 both read 1 and both write 2. One update is lost: a race condition. Threads need locks.', { rows: [row('heap', ['counter = 2'], { 0: 'x' }), row('threads', ['T1 → 2', 'T2 → 2', 'T3'], { 0: 'x', 1: 'x' })] }),
  f('Processes each have a private heap. Nothing is shared by accident; they talk through pipes or sockets (IPC).', { rows: [row('P1', ['heap', 'stack'], mark([0, 1], 'd')), row('P2', ['heap', 'stack'], mark([0, 1], 'd')), row('P3', ['heap', 'stack'], mark([0, 1], 'd'))] }),
  f('P2 crashes. P1 and P3 keep running. A crashing thread would have taken the whole process down.', { rows: [row('P1', ['heap', 'stack'], mark([0, 1], 'd')), row('P2', ['crashed', '×'], mark([0, 1], 'x')), row('P3', ['heap', 'stack'], mark([0, 1], 'd'))] }),
]
const workers = () => {
  const v = (m, w, h1 = {}, h2 = {}) => ({ rows: [row('main', m, h1), row('worker', w, h2)] })
  return [
    f('Node runs your JS on one thread. While it hashes for 400 ms, no other request is served.', v(['req 1', 'hash…', 'hash…', 'hash…', 'req 2'], ['—', '—', '—', '—', '—'], { ...mark([1, 2, 3], 'x'), 4: 'm' })),
    f('Start a worker once and hand it the job with postMessage(data).', v(['req 1', 'post →', '', '', ''], ['—', 'start', '', '', ''], { 1: 'a' }, { 1: 's' })),
    f('The worker has its own V8 and event loop, so the hash runs on another core while main serves requests.', v(['req 1', 'post →', 'req 2', 'req 3', ''], ['—', 'start', 'hash…', 'hash…', ''], mark([2, 3], 'd'), mark([2, 3], 'a'))),
    f("The result returns as a 'message' event. Data is copied unless you transfer it or use a SharedArrayBuffer.", v(['req 1', 'post →', 'req 2', 'req 3', '← msg'], ['—', 'start', 'hash…', 'hash…', 'done'], { 4: 'a' }, { 4: 'd' })),
    f('Use workers for CPU-bound work. For I/O, async on the main thread is already enough.', v(['I/O', 'I/O', 'I/O', 'I/O', 'I/O'], ['CPU', 'CPU', 'CPU', 'CPU', 'CPU'], mark(span(0, 4), 'd'), mark(span(0, 4), 'a'))),
  ]
}
const fibHeap = () => {
  const v = (r, hl, vars) => ({ rows: [row('roots', r, hl)], vars })
  return [
    f('A Fibonacci heap is a loose list of trees. It keeps one pointer to the minimum root.', v(['3', '7', '5'], { 0: 'd' }, [['min', 3]])),
    f('insert(1): just add a root and update min. O(1), no tidying.', v(['3', '7', '5', '1'], { 3: 'a' }, [['min', 1]])),
    f('extract-min removes 1. Now the postponed work happens: consolidate.', v(['3', '7', '5'], mark([0, 1, 2], 's'), [['popped', 1]])),
    f('3 and 7 both have degree 0 → link them. The larger becomes the child: 3─7.', v(['3─7', '5'], { 0: 'a' }, [['degrees', '1, 0']])),
    f('All root degrees now differ, so stop. At most O(log n) roots remain.', v(['3─7', '5'], mark([0, 1], 'd'), [['min', 3]])),
    f('decrease-key(7 → 2): cut it out to the root list. O(1) amortized, which is what speeds up Dijkstra.', v(['3', '5', '2'], { 2: 'a' }, [['min', 2]])),
  ]
}
function voting() {
  const a = [2, 2, 1, 1, 2, 3, 2]; let c = null, n = 0
  const out = [f('Boyer–Moore: different values cancel out. A true majority cannot be fully cancelled.', { rows: [row('nums', a)] })]
  a.forEach((v, i) => {
    const s = n === 0 ? ((c = v), n++, `Count is 0 → ${v} becomes the candidate.`) : v === c ? (n++, `${v} matches the candidate → +1.`) : (n--, `${v} ≠ ${c} → cancel one vote.`)
    out.push(f(s, { rows: [row('nums', a, { ...mark(span(0, i - 1), 'm'), [i]: v === c ? 'd' : 'x' })], vars: [['candidate', c], ['count', n]] }))
  })
  out.push(f(`Candidate ${c}. If a majority isn't guaranteed, verify with a second pass: ${a.filter((x) => x === c).length} of 7 ✓.`, { rows: [row('nums', a, mark(a.flatMap((x, i) => (x === c ? [i] : [])), 'd'))] }))
  return out
}
function floyd(cycleStart) {
  const nxt = cycleStart != null ? [1, 2, 3, 4, 5, 2] : [1, 2, 3, 4, null], n = nxt.length
  const cells = span(0, n - 1).map((i) => `${i}→${nxt[i] ?? '∅'}`), r = (s, q, c) => [row('nodes', cells, s === q ? { [s]: c || 's' } : { [s]: 's', ...(q != null ? { [q]: 'a' } : {}) }, s === q ? { [s]: 'S F' } : { [s]: 'slow', ...(q != null ? { [q]: 'fast' } : {}) })]
  const out = [f(cycleStart != null ? 'Node 5 points back to 2. Slow moves 1 step, fast moves 2.' : 'Find the middle in one pass: slow moves 1 step, fast moves 2.', { rows: r(0, 0) })]
  let s = 0, q = 0
  if (cycleStart != null) {
    do { s = nxt[s]; q = nxt[nxt[q]]; out.push(f(s === q ? `They meet at ${s} → there is a cycle.` : `slow at ${s}, fast at ${q}. Inside a cycle fast gains one node per move.`, { rows: r(s, q, 'd') })) } while (s !== q)
    s = 0; out.push(f('To find the entrance, restart slow at the head and move both by 1.', { rows: r(s, q) }))
    while (s !== q) { s = nxt[s]; q = nxt[q]; out.push(f(s === q ? `They meet at ${s}: the cycle starts here.` : `slow ${s}, fast ${q}.`, { rows: r(s, q, 'd') })) }
  } else {
    while (q != null && nxt[q] != null) { s = nxt[s]; q = nxt[nxt[q]]; out.push(f(`slow at ${s}, fast ${q == null ? 'has run off the end' : `at ${q}`}.`, { rows: r(s, q) })) }
    out.push(f(`Fast is at the end, so slow (${s}) is the middle.`, { rows: [row('nodes', cells, { [s]: 'd' }, { [s]: 'middle' })] }))
  }
  return out
}
function deque() {
  const d = [], out = [f('A deque adds and removes at both ends in O(1).', { rows: [row('deque', ['∅'])] })]
  const show = (n, i) => out.push(f(n, { rows: [row('deque', d, i == null ? {} : { [i]: 'a' }, d.length > 1 ? { 0: 'front', [d.length - 1]: 'back' } : { 0: 'both' })] }))
  d.push(5); show('append(5) at the back.', 0); d.push(8); show('append(8) at the back.', 1); d.unshift(2); show('appendleft(2) at the front. A list would shift every element.', 0)
  d.unshift(1); show('appendleft(1).', 0); let v = d.pop(); show(`pop() → ${v} from the back (stack behaviour).`); v = d.shift(); show(`popleft() → ${v} from the front (queue behaviour).`)
  return out
}
function dutchFlag() {
  const a = [2, 0, 2, 1, 1, 0]; let lo = 0, m = 0, hi = 5; const C = ['x', 's', 'a']
  const show = (n) => f(n, { rows: [row('nums', a, Object.fromEntries(a.map((v, i) => [i, i < lo || i > hi || i < m ? 'd' : i === m ? C[v] : 'm'])), [['lo', lo], ['mid', m], ['hi', hi]].reduce((o, [k, i]) => (i < 6 && i >= 0 ? { ...o, [i]: o[i] ? `${o[i]} ${k}` : k } : o), {}))] })
  const out = [show('Sort 0s, 1s and 2s in one pass. Left of lo are 0s, right of hi are 2s.')]
  while (m <= hi) {
    const v = a[m]
    if (v === 0) { [a[lo], a[m]] = [a[m], a[lo]]; lo++; m++; out.push(show('mid is 0 → swap to lo. Advance lo and mid.')) }
    else if (v === 1) { m++; out.push(show('mid is 1 → already in the middle zone. Advance mid.')) }
    else { [a[hi], a[m]] = [a[m], a[hi]]; hi--; out.push(show('mid is 2 → swap to hi. Shrink hi, but re-check mid: the swapped-in value is unseen.')) }
  }
  out.push(show('mid passed hi: sorted in O(n) time and O(1) space.'))
  return out
}
function manacher() {
  const t = '#a#b#a#b#c#'.split(''), n = t.length, p = Array(n).fill(0); let c = 0, r = 0
  const out = [f('Put # between letters so every palindrome has odd length. p[i] = radius around i.', { rows: [row('t', t), row('p', p)] })]
  for (let i = 1; i < n; i++) {
    const mir = 2 * c - i, init = i < r ? Math.min(r - i, p[mir]) : 0; p[i] = init
    while (t[i - p[i] - 1] !== undefined && t[i - p[i] - 1] === t[i + p[i] + 1]) p[i]++
    const used = i < r
    if (i + p[i] > r) { c = i; r = i + p[i] }
    out.push(f(`i=${i}: ${used ? `inside the known palindrome, so copy ${init} from its mirror ${mir}` : 'outside, start from 0'}, then expand to ${p[i]}.`, { rows: [row('t', t, { ...mark(span(i - p[i], i + p[i]), 's'), [i]: 'a' }, { [i]: 'i' }), row('p', p, { [i]: 'a' })], vars: [['center', c], ['right', r]] }))
  }
  const b = p.indexOf(Math.max(...p))
  out.push(f(`Largest radius ${p[b]} → "${t.slice(b - p[b], b + p[b] + 1).filter((x) => x !== '#').join('')}". The right edge only moves forward: O(n).`, { rows: [row('t', t, mark(span(b - p[b], b + p[b]), 'd')), row('p', p, { [b]: 'd' })] }))
  return out
}
function zAlgo() {
  const s = 'aabxaab'.split(''), n = 7, z = Array(n).fill(0); let l = 0, r = 0
  const out = [f('z[i] = length of the longest match between the string and its suffix starting at i.', { rows: [row('s', s), row('z', ['—', ...z.slice(1)])] })]
  for (let i = 1; i < n; i++) {
    const inside = i < r; if (inside) z[i] = Math.min(r - i, z[i - l])
    while (i + z[i] < n && s[z[i]] === s[i + z[i]]) z[i]++
    if (i + z[i] > r) { l = i; r = i + z[i] }
    out.push(f(`z[${i}] = ${z[i]}.${inside ? ' Reused earlier work from inside the [l, r) box.' : ''}${z[i] ? ` "${s.slice(i, i + z[i]).join('')}" matches the prefix.` : ' First letters differ.'}`, { rows: [row('s', s, { ...mark(span(0, z[i] - 1), 's'), ...mark(span(i, i + Math.max(z[i], 1) - 1), z[i] ? 'a' : 'x') }), row('z', ['—', ...z.slice(1)], { [i]: 'a' })], vars: [['l', l], ['r', r]] }))
  }
  out.push(f('To search for P in T, run this on "P$T". Any z equal to |P| is a match. O(n + m).', { rows: [row('z', ['—', ...z.slice(1)], mark(span(1, 6), 'd'))] }))
  return out
}

export default {
  'coin-change': coinChange, 'bucket-sort': bucketSort, chaining, 'open-addressing': openAddressing, 'hash-table-internals': hashTable,
  heapify, 'heap-operations': decreaseKey, 'max-min-heap': heapOps, 'priority-queue': priorityQueue, 'counting-sort': countingSort, 'radix-sort': radixSort,
  'connection-pooling': connectionPool, 'css-specificity-cascade': specificity, 'fenwick-tree': fenwick, 'fibonacci-heap': fibHeap, 'k-way-merge': kWayMerge,
  'kadanes-algorithm': kadane, 'kinetic-heaps': kinetic, 'knapsack-fractional': fractionalKnapsack, 'longest-increasing-subsequence': lis, 'min-stack': minStack,
  'monotonic-queue': () => monoWindow(-1, 'minimum'), 'sliding-window-max': () => monoWindow(1, 'maximum'), 'monotonic-stack': () => nextGreater(true), 'next-greater-element': () => nextGreater(false),
  'mos-algorithm': mos, 'prefix-sum': prefixSum, 'square-root-decomposition': sqrtDecomp, 'suffix-array': suffixArray, 'threads-vs-processes': threads, 'worker-threads': workers,
  'boyer-moore-voting': voting, 'cycle-detection': () => floyd(2), 'fast-slow-pointers': () => floyd(null), deque, 'dutch-national-flag': dutchFlag, manachers: manacher, 'z-algorithm': zAlgo,
}
