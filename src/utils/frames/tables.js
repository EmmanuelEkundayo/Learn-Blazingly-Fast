import { f, row, table, mark, span, inf } from './helpers.js'

const every = (R, C, cls) => Object.fromEntries(span(0, R - 1).flatMap((r) => span(0, C - 1).map((c) => [`${r},${c}`, cls])))
const blank = (R, C, v = '') => Array.from({ length: R }, () => Array(C).fill(v))

/** Keep long fills watchable: first few steps, then every nth, then the last. */
const thin = (frames, max = 26) => {
  if (frames.length <= max) return frames
  const keep = new Set([...span(0, 9), frames.length - 1])
  const gap = (frames.length - 11) / (max - 11)
  for (let i = 0; i < max - 11; i++) keep.add(Math.floor(10 + i * gap))
  return frames.filter((_, i) => keep.has(i))
}

function lcs() {
  const a = 'ABCB', b = 'BDCB', d = blank(5, 5, 0), T = (hl) => ({ table: table(['∅', ...b], ['∅', ...a], d, hl) })
  const out = [f('dp[i][j] = LCS of the first i letters of "ABCB" and the first j of "BDCB". Empty prefixes give 0.', T({}))]
  for (let i = 1; i < 5; i++) for (let j = 1; j < 5; j++) {
    const eq = a[i - 1] === b[j - 1]; d[i][j] = eq ? d[i - 1][j - 1] + 1 : Math.max(d[i - 1][j], d[i][j - 1])
    out.push(f(eq ? `${a[i - 1]} = ${b[j - 1]}: match → diagonal + 1 = ${d[i][j]}.` : `${a[i - 1]} ≠ ${b[j - 1]}: take the better of up and left = ${d[i][j]}.`, T(eq ? { [`${i - 1},${j - 1}`]: 's', [`${i},${j}`]: 'd' } : { [`${i - 1},${j}`]: 's', [`${i},${j - 1}`]: 's', [`${i},${j}`]: 'a' })))
  }
  out.push(f('LCS length is 3: "BCB". Trace back from the corner, moving diagonally at each match.', T({ '4,4': 'd', '3,3': 'd', '2,1': 'd' })))
  return thin(out)
}
function editDistance() {
  const a = 'CAT', b = 'CUTS', d = blank(4, 5, 0).map((r, i) => r.map((_, j) => (i === 0 ? j : j === 0 ? i : ''))), T = (hl) => ({ table: table(['∅', ...b], ['∅', ...a], d, hl) })
  const out = [f('dp[i][j] = edits to turn the first i letters of "CAT" into the first j of "CUTS". The edges are pure inserts or deletes.', T({}))]
  for (let i = 1; i < 4; i++) for (let j = 1; j < 5; j++) {
    const eq = a[i - 1] === b[j - 1], c = [d[i - 1][j - 1], d[i - 1][j], d[i][j - 1]]; d[i][j] = eq ? c[0] : 1 + Math.min(...c)
    out.push(f(eq ? `${a[i - 1]} = ${b[j - 1]}: free, copy the diagonal (${c[0]}).` : `${a[i - 1]} ≠ ${b[j - 1]}: 1 + min(replace ${c[0]}, delete ${c[1]}, insert ${c[2]}) = ${d[i][j]}.`, T({ [`${i - 1},${j - 1}`]: 's', ...(eq ? {} : { [`${i - 1},${j}`]: 's', [`${i},${j - 1}`]: 's' }), [`${i},${j}`]: eq ? 'd' : 'a' })))
  }
  out.push(f('Distance 2: replace A → U, then insert S.', T({ '3,4': 'd' })))
  return out
}
function unboundedKnapsack() {
  const w = [2, 3, 4], v = [3, 5, 6], W = 7, d = Array(W + 1).fill(0), D = []
  const T = (i, hl) => ({ table: table(span(0, W), ['none', 'w2 v3', 'w3 v5', 'w4 v6'].slice(0, D.length + 1), [Array(W + 1).fill(0), ...D], hl, 'item \\ cap') })
  const out = [f('Unbounded knapsack: each item can be used any number of times.', T(0, {}))]
  w.forEach((wi, i) => {
    D.push([...d])
    for (let c = wi; c <= W; c++) { const t = d[c - wi] + v[i], took = t > d[c]; d[c] = Math.max(d[c], t); D[i] = [...d]; out.push(f(`Item w=${wi}, v=${v[i]} at capacity ${c}: ${took ? 'take' : 'skip'} → ${d[c]}. It reads the same row, so the item can repeat.`, T(i, { [`${i + 1},${c - wi}`]: 's', [`${i + 1},${c}`]: took ? 'd' : 'a' }))) }
  })
  out.push(f(`Best value at capacity 7 is ${d[W]}. 0/1 knapsack would read the previous row instead.`, T(2, { '3,7': 'd' })))
  return out
}
function hullTrick() {
  const L = [[-1, 5], [-2, 8], [-4, 16]], X = span(0, 6), val = L.map(([m, b]) => X.map((x) => m * x + b)), names = L.map(([m, b]) => `y=${m === -1 ? '−' : m}x+${b}`)
  const T = (n, hl) => ({ table: table(X, names.slice(0, n), val.slice(0, n), hl, 'line \\ x') })
  const best = (n) => Object.fromEntries(X.map((x) => [`${span(0, n - 1).reduce((b, i) => (val[i][x] < val[b][x] ? i : b), 0)},${x}`, 'd']))
  return [
    f('Some DPs reduce to: minimum over lines m·x + b. Checking every line per query is O(n).', T(3, {})),
    f('One line is trivially best everywhere.', T(1, best(1))),
    f('Add y=−2x+8. It is steeper, so it takes over for x > 3.', T(2, best(2))),
    f('Add y=−4x+16. It overtakes from x = 5. The green staircase is the lower hull.', T(3, best(3))),
    f('Slopes are sorted, so the best line only moves one way. A pointer walks the hull: O(n) total.', T(3, { '2,6': 'a', ...Object.fromEntries(X.slice(0, 6).map((x) => [Object.keys(best(3)).find((k) => k.endsWith(`,${x}`)), 'm'])) })),
  ]
}
function divideConquerDp() {
  const T = (vals, hl, lo) => ({ table: table(span(1, 7), ['opt(i)', 'may search'], [vals, lo], hl, 'i') })
  const e = Array(7).fill('')
  return [
    f('If the best split point opt(i) never decreases as i grows, one answer limits all the others.', T(e, {}, Array(7).fill('0–6'))),
    f('Solve the middle, i = 4, by trying every split: opt(4) = 2.', T(['', '', '', 2, '', '', ''], { '0,3': 'a' }, Array(7).fill('0–6'))),
    f('So the left half only needs splits 0–2, and the right half only 2–6.', T(['', '', '', 2, '', '', ''], { '0,3': 'd', ...mark(['1,0', '1,1', '1,2'], 's'), ...mark(['1,4', '1,5', '1,6'], 'a') }, ['0–2', '0–2', '0–2', '', '2–6', '2–6', '2–6'])),
    f('Recurse: opt(2) = 1 and opt(6) = 4 cut the ranges again.', T(['', 1, '', 2, '', 4, ''], { '0,1': 'a', '0,5': 'a', '0,3': 'd' }, ['0–1', '', '1–2', '', '2–4', '', '4–6'])),
    f('Each level scans about n splits and there are log n levels: O(n log n) per layer instead of O(n²).', T([0, 1, 1, 2, 3, 4, 5], mark(span(0, 6).map((i) => `0,${i}`), 'd'), Array(7).fill(''))),
  ]
}
const memoTab = () => {
  const c = span(0, 6), T = (m, t, hl) => ({ table: table(c.map((i) => `fib(${i})`), ['memo ↓', 'table →'], [m, t], hl) }), e = Array(7).fill('')
  return [
    f('Two ways to compute fib(6) without repeating work.', T(e, e, {})),
    f('Memoization starts at the top: fib(6) needs fib(5), which needs fib(4) … down to the base cases.', T(['', '', '?', '?', '?', '?', '?'], e, mark(['0,6', '0,5', '0,4', '0,3', '0,2'], 'a'))),
    f('Results are cached as the recursion unwinds. The second request for fib(4) is a lookup.', T([0, 1, 1, 2, 3, 5, 8], e, { ...mark(span(0, 6).map((i) => `0,${i}`), 'd'), '0,4': 's' })),
    f('Tabulation starts at the bottom: fill the base cases first.', T([0, 1, 1, 2, 3, 5, 8], [0, 1, '', '', '', '', ''], mark(['1,0', '1,1'], 'a'))),
    f('Then loop upwards. Each cell only needs the two before it.', T([0, 1, 1, 2, 3, 5, 8], [0, 1, 1, 2, 3, '', ''], { '1,2': 's', '1,3': 's', '1,4': 'a' })),
    f('Same O(n) time. Memo computes only what is needed but uses the call stack. Tabulation has no recursion and can shrink to two variables.', T([0, 1, 1, 2, 3, 5, 8], [0, 1, 1, 2, 3, 5, 8], every(2, 7, 'd'))),
  ]
}
function matrixChain() {
  const p = [10, 30, 5, 60, 10], n = 4, d = blank(4, 4), T = (hl) => ({ table: table(['A', 'B', 'C', 'D'], ['A', 'B', 'C', 'D'], d, hl), vars: [['sizes', 'A 10×30, B 30×5, C 5×60, D 60×10']] })
  for (let i = 0; i < n; i++) d[i][i] = 0
  const out = [f('dp[i][j] = cheapest way to multiply matrices i…j. A single matrix costs 0.', T(mark(['0,0', '1,1', '2,2', '3,3'], 'd')))]
  for (let len = 2; len <= n; len++) for (let i = 0; i + len <= n; i++) {
    const j = i + len - 1; let best = Infinity, bk = i
    for (let k = i; k < j; k++) { const c = d[i][k] + d[k + 1][j] + p[i] * p[k + 1] * p[j + 1]; if (c < best) { best = c; bk = k } }
    d[i][j] = best
    out.push(f(`${'ABCD'.slice(i, j + 1)}: best split is (${'ABCD'.slice(i, bk + 1)})(${'ABCD'.slice(bk + 1, j + 1)}) = ${d[i][bk]} + ${d[bk + 1][j]} + ${p[i]}·${p[bk + 1]}·${p[j + 1]} = ${best}.`, T({ [`${i},${bk}`]: 's', [`${bk + 1},${j}`]: 's', [`${i},${j}`]: 'a' })))
  }
  out.push(f(`Full chain costs ${d[0][3]}. Short intervals were solved first, so every split was a lookup.`, T({ '0,3': 'd' })))
  return out
}
function balloons() {
  const a = [1, 3, 1, 5, 1], n = 5, d = blank(5, 5, 0), T = (hl) => ({ table: table(a.map((x, i) => `${i}:${x}`), a.map((x, i) => `${i}:${x}`), d, hl), vars: [['balloons', '3 1 5, padded with 1s']] })
  const out = [f('Burst balloons: dp[i][j] = best coins from the balloons strictly between i and j.', T({}))]
  for (let len = 2; len < n; len++) for (let i = 0; i + len < n; i++) {
    const j = i + len; let bk = i + 1
    for (let k = i + 1; k < j; k++) { const c = d[i][k] + a[i] * a[k] * a[j] + d[k][j]; if (c > d[i][j]) { d[i][j] = c; bk = k } }
    out.push(f(`Between ${i} and ${j}: burst ${a[bk]} LAST → ${d[i][bk]} + ${a[i]}·${a[bk]}·${a[j]} + ${d[bk][j]} = ${d[i][j]}.`, T({ [`${i},${bk}`]: 's', [`${bk},${j}`]: 's', [`${i},${j}`]: 'a' })))
  }
  out.push(f(`Answer ${d[0][4]}. Choosing the last balloon keeps the two sides independent.`, T({ '0,4': 'd' })))
  return out
}
function palindrome() {
  const s = 'babad', n = 5, d = blank(5, 5), T = (hl) => ({ table: table([...s], [...s], d, hl) }); let best = [0, 0]
  const out = [f('dp[i][j] is true when s[i..j] of "babad" is a palindrome.', T({}))]
  for (let i = 0; i < n; i++) d[i][i] = 'T'
  out.push(f('Every single letter is a palindrome.', T(mark(span(0, 4).map((i) => `${i},${i}`), 'd'))))
  for (let len = 2; len <= n; len++) for (let i = 0; i + len <= n; i++) {
    const j = i + len - 1, ends = s[i] === s[j], ok = ends && (len === 2 || d[i + 1][j - 1] === 'T'); d[i][j] = ok ? 'T' : 'F'
    if (ok && len > best[1] - best[0] + 1) best = [i, j]
    out.push(f(`"${s.slice(i, j + 1)}": ${ends ? `ends match${len > 2 ? ` and "${s.slice(i + 1, j)}" is ${ok ? '' : 'not '}a palindrome` : ''}` : `${s[i]} ≠ ${s[j]}`} → ${ok ? 'true' : 'false'}.`, T({ ...(ends && len > 2 ? { [`${i + 1},${j - 1}`]: 's' } : {}), [`${i},${j}`]: ok ? 'd' : 'x' })))
  }
  out.push(f(`Longest palindrome: "${s.slice(best[0], best[1] + 1)}".`, T({ [`${best[0]},${best[1]}`]: 'd' })))
  return out
}
function subsetSum() {
  const a = [3, 4, 2], S = 6, d = blank(4, 7, 'F'), T = (hl) => ({ table: table(span(0, S), ['∅', '+3', '+4', '+2'], d, hl, 'sum') }); d.forEach((r) => (r[0] = 'T'))
  const out = [f('dp[i][s]: can the first i numbers of [3, 4, 2] make sum s? Sum 0 always works.', T(mark(['0,0', '1,0', '2,0', '3,0'], 'd')))]
  a.forEach((v, i) => { for (let s = 1; s <= S; s++) {
    const skip = d[i][s] === 'T', take = s >= v && d[i][s - v] === 'T'; d[i + 1][s] = skip || take ? 'T' : 'F'
    out.push(f(`Number ${v}, sum ${s}: ${skip ? 'already reachable without it' : take ? `reachable, since ${s - v} was` : 'not reachable'}.`, T({ [`${i},${s}`]: 's', ...(s >= v ? { [`${i},${s - v}`]: 's' } : {}), [`${i + 1},${s}`]: skip || take ? 'd' : 'x' })))
  } })
  out.push(f('Sum 6 is reachable: 4 + 2.', T({ '3,6': 'd', '2,4': 's' })))
  return out
}
function floydWarshall() {
  const I = Infinity, d = [[0, 3, I, 7], [8, 0, 2, I], [5, I, 0, 1], [2, I, I, 0]], N = ['0', '1', '2', '3'], T = (hl) => ({ table: table(N, N, d.map((r) => r.map(inf)), hl, 'from \\ to') })
  const out = [f('Start with direct edges only. ∞ means no edge.', T({}))]
  for (let k = 0; k < 4; k++) {
    out.push(f(`Now allow node ${k} as a stop. Can i → ${k} → j beat i → j?`, T({ ...mark(N.map((i) => `${i},${k}`), 's'), ...mark(N.map((i) => `${k},${i}`), 's') })))
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (d[i][k] + d[k][j] < d[i][j]) { const o = d[i][j]; d[i][j] = d[i][k] + d[k][j]; out.push(f(`${i} → ${j} via ${k}: ${d[i][k]} + ${d[k][j]} = ${d[i][j]}, better than ${inf(o)}.`, T({ [`${i},${k}`]: 's', [`${k},${j}`]: 's', [`${i},${j}`]: 'd' }))) }
  }
  out.push(f('All-pairs shortest paths in O(V³). A negative number on the diagonal would mean a negative cycle.', T(every(4, 4, 'd'))))
  return out
}
function grundy() {
  const g = [0], M = [1, 3, 4], N = 9; const out = [f('Take 1, 3 or 4 stones; whoever cannot move loses. Position 0 has Grundy value 0.', { rows: [row('stones', [0]), row('grundy', g, { 0: 'd' })] })]
  for (let n = 1; n <= N; n++) {
    const r = M.filter((m) => m <= n).map((m) => g[n - m]); let x = 0; while (r.includes(x)) x++; g.push(x)
    out.push(f(`g(${n}) = mex{${r.join(', ')}} = ${x}: ${x ? 'the player to move can win' : 'every move helps the opponent → losing position'}.`, { rows: [row('stones', span(0, n)), row('grundy', g, { ...mark(M.filter((m) => m <= n).map((m) => n - m), 's'), [n]: x ? 'a' : 'x' })] }))
  }
  out.push(f(`Several piles: XOR their values. Piles 5 and 6 → ${g[5]} ⊕ ${g[6]} = ${g[5] ^ g[6]}${g[5] ^ g[6] ? ', a win' : ', a loss'} for the player to move.`, { rows: [row('stones', span(0, N)), row('grundy', g, { 5: 'd', 6: 'd' })] }))
  return out
}
function sparseTable() {
  const a = [5, 2, 4, 7, 6, 3, 1, 8], t = [[...a]]; for (const j of [1, 2, 3]) t.push(span(0, 7).map((i) => (i + 2 ** j <= 8 ? Math.min(t[j - 1][i], t[j - 1][i + 2 ** (j - 1)]) : '')))
  const T = (n, hl) => ({ table: table(span(0, 7), ['len 1', 'len 2', 'len 4', 'len 8'].slice(0, n), t.slice(0, n), hl, 'start') })
  return [
    f('st[j][i] = minimum of the 2ʲ elements starting at i. Row 0 is the array itself.', T(1, {})),
    f('Length 2 is the min of two neighbours: min(5, 2) = 2.', T(2, { '0,0': 's', '0,1': 's', '1,0': 'a' })),
    f('Length 4 combines two length-2 blocks: min(2, 4) = 2.', T(3, { '1,0': 's', '1,2': 's', '2,0': 'a' })),
    f('The whole table takes O(n log n).', T(4, { '3,0': 'a', '2,0': 's', '2,4': 's' })),
    f(`Query min(1..6): two length-4 blocks, starting at 1 and 3, cover it. min(${t[2][1]}, ${t[2][3]}) = ${Math.min(t[2][1], t[2][3])}.`, T(4, { '2,1': 'd', '2,3': 'd', ...mark(span(1, 6).map((i) => `0,${i}`), 's') })),
    f('The overlap is harmless because min(x, x) = x. Every query is O(1).', T(4, { '2,1': 'd', '2,3': 'd', '0,3': 'a', '0,4': 'a' })),
  ]
}
function segTree() {
  const a = [2, 1, 5, 3, 4, 6, 2, 1], b = [[24], [11, 13], [3, 8, 10, 3], a]
  const T = (hl, x = b) => ({ rows: x.map((r, i) => row(['0–7', 'half', 'pairs', 'leaves'][i], r, hl[i] || {})) })
  const b2 = [[27], [14, 13], [3, 11, 10, 3], [2, 1, 5, 6, 4, 6, 2, 1]]
  return [
    f('Each node stores the sum of its two children. Leaves are the array.', T({})),
    f('Query sum(2..6): start at the root. It only partly overlaps, so go down both sides.', T({ 0: { 0: 'a' } })),
    f('Pair [2,3] = 8 lies fully inside → take it and stop there.', T({ 1: { 0: 's' }, 2: { 1: 'd' } })),
    f('Pair [4,5] = 10 is inside too. Pair [6,7] is only partly inside, so go down to leaf 6 = 2.', T({ 1: { 1: 's' }, 2: { 1: 'd', 2: 'd', 3: 's' }, 3: { 6: 'd' } })),
    f('8 + 10 + 2 = 20 from just three nodes: O(log n).', T({ 2: { 1: 'd', 2: 'd' }, 3: { 6: 'd' } })),
    f('Update index 3 from 3 to 6: fix the leaf, then recompute its ancestors 11 → 14 → 27.', T({ 3: { 3: 'a' }, 2: { 1: 'a' }, 1: { 0: 'a' }, 0: { 0: 'a' } }, b2)),
  ]
}
function lru() {
  const c = [], cap = 3, out = [f('LRU cache, capacity 3. A hash map finds nodes; a linked list keeps them in order of use.', { rows: [row('MRU → LRU', ['∅'])] })]
  const show = (n, hl) => out.push(f(n, { rows: [row('MRU → LRU', c.map(([k, v]) => `${k}:${v}`), hl), row('map', c.map((x) => x[0]).sort())] }))
  const put = (k, v) => { let e = ''; if (c.length === cap) e = ` Full, so evict ${c.pop()[0]} from the tail.`; c.unshift([k, v]); show(`put(${k}, ${v}): insert at the head.${e}`, { 0: 'a' }) }
  put('A', 1); put('B', 2); put('C', 3); c.unshift(c.pop()); show('get(A) → 1. The map finds it, then it moves to the head.', { 0: 'd' }); put('D', 4)
  out.push(f('get(B) → −1: it was least recently used. Both operations are O(1).', { rows: [row('MRU → LRU', c.map(([k, v]) => `${k}:${v}`)), row('miss', ['B'], { 0: 'x' })] }))
  return out
}
function bellmanBackup() {
  const T = (v, hl, n) => ({ table: table(['s0', 's1', 's2', 'goal'], ['V'], [v], hl), vars: [['γ', 0.9], ['sweep', n]] }), r = (x) => Math.round(x * 100) / 100
  let v = [0, 0, 0, 0]; const out = [f('A corridor: moving right into the goal pays +1, everything else 0. V(s) = r + γ·V(next).', T(v, { '0,3': 'd' }, 0))]
  for (let n = 1; n <= 3; n++) { v = [r(0.9 * v[1]), r(0.9 * v[2]), 1, 0]; out.push(f(n === 1 ? 'Sweep 1: s2 → goal gives 1 + 0.9·0 = 1. The others still see zeros.' : n === 2 ? 'Sweep 2: s1 backs up from s2: 0 + 0.9·1 = 0.9.' : 'Sweep 3: s0 backs up from s1: 0 + 0.9·0.9 = 0.81.', T(v, { [`0,${3 - n}`]: 'a', [`0,${4 - n}`]: 's' }, n))) }
  out.push(f('Another sweep changes nothing: the values satisfy the Bellman equation.', T(v, mark(['0,0', '0,1', '0,2'], 'd'), 4)))
  return out
}
function mdp() {
  let V = [[0, 0, 0], [0, 0, 0]]; const G = 0.9, term = { '0,2': 1, '1,2': -1 }, r = (x) => Math.round(x * 100) / 100
  const show = (n, hl, A) => f(n, { table: table(['', ' ', '  '], ['top', 'bottom'], V.map((row_, i) => row_.map((x, j) => (term[`${i},${j}`] ? (term[`${i},${j}`] > 0 ? '+1' : '−1') : A ? A[i][j] : x))), hl), vars: [['γ', G]] })
  const out = [show('An MDP: states (cells), actions (↑↓←→), transitions, rewards and a discount γ. Two cells end the episode.', { '0,2': 'd', '1,2': 'x' })]
  for (let n = 1; n <= 4; n++) {
    V = V.map((row_, i) => row_.map((_, j) => term[`${i},${j}`] ? 0 : r(Math.max(...[[0, 1], [0, -1], [1, 0], [-1, 0]].map(([di, dj]) => { const a = i + di, b = j + dj; const k = V[a]?.[b] === undefined ? [i, j] : [a, b]; return (term[k] ?? 0) + G * V[k[0]][k[1]] })))))
    out.push(show(`Sweep ${n}: each cell takes its best action's reward + 0.9 · next value. The +1 spreads backwards.`, { '0,2': 'd', '1,2': 'x', ...(n === 1 ? { '0,1': 'a' } : n === 2 ? { '0,0': 'a', '1,1': 'a' } : { '1,0': 'a' }) }))
  }
  out.push(show('Act greedily on the values to get the policy. Every arrow avoids −1.', { '0,2': 'd', '1,2': 'x', ...mark(['0,0', '0,1', '1,0', '1,1'], 'a') }, [['→', '→', ''], ['↑', '↑', '']]))
  return out
}
function qTable() {
  const Q = [[0, 0], [0, 0], [0, 0]], out = [], T = (hl, v) => ({ table: table(['left', 'right'], ['s0', 's1', 's2'], Q, hl), vars: v }), r = (x) => Math.round(x * 1000) / 1000
  out.push(f('Q-learning needs no model of the world. It starts from zeros and learns from each step. α = 0.5, γ = 0.9.', T({}, [])))
  for (const [s, a, rew, n] of [[0, 1, 0, 1], [1, 1, 0, 2], [2, 1, 1, null], [1, 1, 0, 2], [0, 1, 0, 1], [2, 1, 1, null], [1, 0, 0, 0]]) {
    const m = n == null ? 0 : Math.max(...Q[n]), o = Q[s][a]; Q[s][a] = r(o + 0.5 * (rew + 0.9 * m - o))
    out.push(f(`s${s} ${a ? 'right' : 'left'}, reward ${rew}: ${o} + 0.5·(${rew} + 0.9·${m} − ${o}) = ${Q[s][a]}.`, T({ [`${s},${a}`]: 'a', ...(n == null ? {} : { [`${n},${Q[n].indexOf(m)}`]: 's' }) }, [['step', `s${s} → ${n == null ? 'goal' : `s${n}`}`]])))
  }
  out.push(f('"right" now has the higher value in every state. Reward has flowed back from the goal.', T(mark(['0,1', '1,1', '2,1'], 'd'), [])))
  return out
}
const brokenProfile = () => {
  const T = (g, hl, vars) => ({ table: table(['', ' ', '  ', '   '], ['row 0', 'row 1'], g, hl), vars })
  return [
    f('Count domino tilings of a 2 × 4 board, one column at a time.', T(blank(2, 4), {}, [])),
    f('The profile is a bitmask: which cells of the next column are already filled by dominoes sticking out.', T(blank(2, 4), { '0,0': 'a', '1,0': 'a' }, [['profile', '00'], ['ways', 1]])),
    f('One vertical domino fills column 0 → next profile 00.', T([['│', '', '', ''], ['│', '', '', '']], { '0,0': 'd', '1,0': 'd' }, [['next', '00']])),
    f('Or two horizontal dominoes stick out → next profile 11.', T([['─', '─', '', ''], ['─', '─', '', '']], { '0,0': 'd', '1,0': 'd', '0,1': 's', '1,1': 's' }, [['next', '11']])),
    f('Add up the ways per (column, profile). Profile 00 after each column: 1, 2, 3, 5.', { table: table(['col 0', 'col 1', 'col 2', 'col 3', 'col 4'], ['00', '11'], [[1, 1, 2, 3, 5], [0, 1, 1, 2, 3]], { '0,4': 'd' }, 'profile') }),
    f('5 tilings. Only the frontier is remembered, never the whole board: O(m · n · 2ⁿ) with cell-by-cell transitions.', { table: table(['col 0', 'col 1', 'col 2', 'col 3', 'col 4'], ['00', '11'], [[1, 1, 2, 3, 5], [0, 1, 1, 2, 3]], { '0,4': 'd', '0,3': 's', '1,3': 's' }, 'profile') }),
  ]
}
const cdq = () => {
  const p = ['(1,3)', '(2,1)', '(3,4)', '(4,2)']
  return [
    f('For each point count earlier points with smaller x and smaller y. Points are sorted by x.', { rows: [row('points', p), row('count', [0, 0, 0, 0])] }),
    f('Split in half and solve each half recursively.', { rows: [row('points', p, { 0: 's', 1: 's', 2: 'a', 3: 'a' }), row('count', [0, 0, 0, 0])] }),
    f('Inside each half: (1,3)→(2,1) no, (3,4)→(4,2) no. No pairs so far.', { rows: [row('points', p, mark([0, 1, 2, 3], 'm')), row('count', [0, 0, 0, 0])] }),
    f('Now only cross pairs remain. Every left x is already smaller, so sort by y and count.', { rows: [row('left by y', ['(2,1)', '(1,3)'], mark([0, 1], 's')), row('right by y', ['(4,2)', '(3,4)'], mark([0, 1], 'a'))] }),
    f('(4,2): one left point has y < 2. (3,4): both left points have y < 4.', { rows: [row('points', p), row('count', [0, 0, 2, 1], { 2: 'd', 3: 'd' })] }),
    f('One dimension disappeared per split: O(n log n) here, O(n log² n) for 3D with a Fenwick tree.', { rows: [row('count', [0, 0, 2, 1], mark([0, 1, 2, 3], 'd'))] }),
  ]
}
const cssGrid = () => {
  const T = (g, hl, v) => ({ table: table(['1fr', '2fr', '1fr'], ['auto', '1fr', 'auto'], g, hl), vars: v })
  return [
    f('display: grid with columns 1fr 2fr 1fr. The free space is split into 4 parts.', T(blank(3, 3), {}, [['container', '800px']])),
    f('800px → 200 / 400 / 200.', { table: table(['200px', '400px', '200px'], ['auto', '1fr', 'auto'], blank(3, 3), {}) }),
    f('Items are auto-placed into cells, row by row.', T([['1', '2', '3'], ['4', '5', ''], ['', '', '']], mark(['0,0', '0,1', '0,2', '1,0', '1,1'], 's'), [])),
    f('grid-column: 1 / -1 makes the header span from the first line to the last.', T([['header', 'header', 'header'], ['', '', ''], ['', '', '']], mark(['0,0', '0,1', '0,2'], 'a'), [['.header', 'grid-column: 1 / -1']])),
    f('Named areas let you draw the whole layout in CSS, in both dimensions at once.', T([['header', 'header', 'header'], ['nav', 'main', 'aside'], ['footer', 'footer', 'footer']], { ...mark(['0,0', '0,1', '0,2'], 'a'), '1,0': 's', '1,1': 'd', '1,2': 's', ...mark(['2,0', '2,1', '2,2'], 'a') }, [])),
  ]
}
const flexbox = () => {
  const T = (w, hl, v) => ({ table: table(['A', 'B', 'C'], ['basis', 'grow', 'final'], w, hl), vars: v })
  return [
    f('Flexbox lays items along one axis. Step 1: add up each item\'s starting size (flex-basis).', T([[100, 100, 100], [1, 2, 0], ['', '', '']], mark(['0,0', '0,1', '0,2'], 'a'), [['container', 600]])),
    f('Step 2: free space = 600 − 300 = 300px.', T([[100, 100, 100], [1, 2, 0], ['', '', '']], {}, [['free', 300]])),
    f('Step 3: share it by flex-grow. 3 parts in total, so 100px per part.', T([[100, 100, 100], [1, 2, 0], ['', '', '']], { '1,0': 's', '1,1': 's' }, [['per part', 100]])),
    f('A = 100 + 100, B = 100 + 200, C does not grow.', T([[100, 100, 100], [1, 2, 0], [200, 300, 100]], mark(['2,0', '2,1', '2,2'], 'd'), [['total', 600]])),
    f('If the container were too small, flex-shrink (weighted by basis) would remove space instead. Then align-items sets the cross axis.', T([[100, 100, 100], [1, 2, 0], [200, 300, 100]], {}, [['next', 'align-items']])),
  ]
}
const normalization = () => [
  f('Unnormalized: one cell holds two products.', { table: table(['order', 'customer', 'city', 'items'], ['r1'], [[1, 'Ada', 'Lagos', 'pen, ink']], { '0,3': 'x' }) }),
  f('1NF: one value per cell. The key is now (order, item).', { table: table(['order', 'item', 'price', 'customer', 'city'], ['r1', 'r2'], [[1, 'pen', 2, 'Ada', 'Lagos'], [1, 'ink', 5, 'Ada', 'Lagos']], { '0,1': 'd', '1,1': 'd' }) }),
  f('2NF: price depends only on item, and customer only on order. Move each to its own table.', { table: table(['order', 'customer', 'city'], ['orders'], [[1, 'Ada', 'Lagos']], mark(['0,0'], 'd')), rows: [row('items', ['pen 2', 'ink 5'], mark([0, 1], 'd')), row('order_items', ['1·pen', '1·ink'], mark([0, 1], 's'))] }),
  f('3NF: city depends on customer, not on the order. Move it out as well.', { rows: [row('customers', ['Ada, Lagos'], { 0: 'd' }), row('orders', ['1, Ada'], { 0: 'd' }), row('items', ['pen 2', 'ink 5'], mark([0, 1], 'd')), row('order_items', ['1·pen', '1·ink'], mark([0, 1], 's'))] }),
  f('Ada moves to Abuja: one row changes instead of every order. Reads now need joins.', { rows: [row('customers', ['Ada, Abuja'], { 0: 'a' }), row('orders', ['1, Ada']), row('items', ['pen 2', 'ink 5']), row('order_items', ['1·pen', '1·ink'])] }),
]
const digitDp = () => {
  const v = (d, hl, vars) => ({ rows: [row('N', [2, 3, 5], {}), row('chosen', d, hl)], vars })
  return [
    f('Count the numbers in 0..235 whose digits sum to 5, choosing one digit at a time.', v(['_', '_', '_'], {}, [['need', 5]])),
    f('First digit 2 equals N\'s digit → stay tight: the next digit may be at most 3.', v([2, '_', '_'], { 0: 'x' }, [['tight', 'yes'], ['need', 3]])),
    f('First digit 1 is below 2 → loose: the remaining digits can be 0–9.', v([1, '_', '_'], { 0: 'd' }, [['tight', 'no'], ['need', 4]])),
    f('State = (position, remaining sum, tight). Loose states repeat, so they are cached.', v([1, 0, '_'], { 0: 'd', 1: 's' }, [['memo key', '(2, 4, no)']])),
    f('0__ gives 6 numbers, 1__ gives 5, 2__ gives 4 (203, 212, 221, 230).', { table: table(['0__', '1__', '2__'], ['count'], [[6, 5, 4]], mark(['0,0', '0,1', '0,2'], 'd')) }),
    f('Total 15, from a few dozen states rather than 236 numbers.', v(['★', '★', '★'], mark([0, 1, 2], 'd'), [['answer', 15]])),
  ]
}
const liChao = () => {
  const v = (a, hl) => ({ rows: [row('[0,8)', [a[0]], hl[0]), row('halves', [a[1], a[2]], hl[1])] })
  return [
    f('A Li Chao tree stores one line per segment and answers "minimum at x" with no sorting.', v(['∅', '∅', '∅'], {})),
    f('Insert y = x + 2. The root is empty, so it lives there.', v(['x+2', '∅', '∅'], { 0: { 0: 'a' } })),
    f('Insert y = −x + 9. Compare at mid = 4: 5 against 6. The new line wins and takes the root.', v(['−x+9', '∅', '∅'], { 0: { 0: 'a' } })),
    f('The loser x + 2 is still better at x = 0 (2 against 9), so it moves to the left child.', v(['−x+9', 'x+2', '∅'], { 0: { 0: 'd' }, 1: { 0: 'a' } })),
    f('Query x = 1: walk root → left and take the min of (8, 3) = 3.', v(['−x+9', 'x+2', '∅'], { 0: { 0: 's' }, 1: { 0: 'd' } })),
    f('Two lines cross once, so the loser only matters on one side. Insert and query are O(log C).', v(['−x+9', 'x+2', '∅'], { 0: { 0: 'd' }, 1: { 0: 'd' } })),
  ]
}
const mongo = () => [
  f('Documents flow through stages, each one feeding the next.', { table: table(['city', 'status', 'total'], ['1', '2', '3', '4'], [['Lagos', 'paid', 50], ['Accra', 'paid', 30], ['Lagos', 'open', 90], ['Lagos', 'paid', 20]], {}, 'doc') }),
  f('$match { status: "paid" } drops document 3. Do this first, because it can use an index.', { table: table(['city', 'status', 'total'], ['1', '2', '3', '4'], [['Lagos', 'paid', 50], ['Accra', 'paid', 30], ['Lagos', 'open', 90], ['Lagos', 'paid', 20]], { ...mark(['0,1', '1,1', '3,1'], 'd'), ...mark(['2,0', '2,1', '2,2'], 'x') }, 'doc') }),
  f('$group { _id: "$city", revenue: { $sum: "$total" } } collapses documents by city.', { table: table(['_id', 'revenue'], ['1', '2'], [['Lagos', 70], ['Accra', 30]], { '0,1': 'a', '1,1': 'a' }, 'doc') }),
  f('$sort { revenue: -1 }, then $limit 1.', { table: table(['_id', 'revenue'], ['1'], [['Lagos', 70]], { '0,0': 'd', '0,1': 'd' }, 'doc') }),
  f('Stage order matters: $match before $group means far fewer documents to group.', { rows: [row('pipeline', ['$match', '$group', '$sort', '$limit'], mark([0, 1, 2, 3], 's')), row('docs', [3, 2, 2, 1], mark([0, 1, 2, 3], 'd'))] }),
]
const mcts = () => {
  const T = (d, hl, v) => ({ table: table(['visits', 'wins', 'UCB'], ['A', 'B', 'C'], d, hl, 'move'), vars: v })
  const u = (w, n, N) => (w / n + 1.41 * Math.sqrt(Math.log(N) / n)).toFixed(2)
  return [
    f('Monte Carlo tree search repeats 4 steps: select, expand, simulate, back up.', T([[5, 3, u(3, 5, 9)], [3, 1, u(1, 3, 9)], [1, 0, u(0, 1, 9)]], {}, [['simulations', 9]])),
    f(`Select: highest UCB = win rate + bonus for rarely tried moves. C wins with ${u(0, 1, 9)} despite 0 wins.`, T([[5, 3, u(3, 5, 9)], [3, 1, u(1, 3, 9)], [1, 0, u(0, 1, 9)]], { '2,2': 'a' }, [['simulations', 9]])),
    f('Expand: add one new child position below C.', T([[5, 3, u(3, 5, 9)], [3, 1, u(1, 3, 9)], [1, 0, u(0, 1, 9)]], mark(['2,0', '2,1', '2,2'], 's'), [['new node', 'C→x']])),
    f('Simulate: play random moves to the end. This time it is a win.', T([[5, 3, u(3, 5, 9)], [3, 1, u(1, 3, 9)], [1, 0, u(0, 1, 9)]], mark(['2,0'], 's'), [['rollout', 'win']])),
    f('Back up: add the result to every node on the path. All UCB scores change.', T([[5, 3, u(3, 5, 10)], [3, 1, u(1, 3, 10)], [2, 1, u(1, 2, 10)]], mark(['2,0', '2,1', '2,2'], 'd'), [['simulations', 10]])),
    f('When time runs out, play the most visited move, which is more stable than the best win rate.', T([[5, 3, u(3, 5, 10)], [3, 1, u(1, 3, 10)], [2, 1, u(1, 2, 10)]], { '0,0': 'd' }, [['play', 'A']])),
  ]
}
const nPlusOne = () => [
  f('Page shows 4 users with their bios. Query 1 loads the users.', { rows: [row('queries', ['SELECT users'], { 0: 's' })], vars: [['queries', 1]] }),
  f('The loop touches user.profile, and the ORM quietly runs one query per user.', { rows: [row('queries', ['SELECT users', 'profile 1', 'profile 2'], { 0: 's', 1: 'x', 2: 'x' })], vars: [['queries', 3]] }),
  f('4 users → 5 queries. 1,000 users → 1,001. That is N + 1.', { rows: [row('queries', ['SELECT users', 'profile 1', 'profile 2', 'profile 3', 'profile 4'], { 0: 's', ...mark([1, 2, 3, 4], 'x') })], vars: [['queries', 5]] }),
  f('Fix 1, JOIN: fetch users and profiles together.', { rows: [row('queries', ['SELECT users JOIN profiles'], { 0: 'd' })], vars: [['queries', 1]] }),
  f('Fix 2, batch: collect the ids, then WHERE user_id IN (1,2,3,4). Better for one-to-many data.', { rows: [row('queries', ['SELECT users', 'profiles IN (…)'], { 0: 'd', 1: 'd' })], vars: [['queries', 2]] }),
]
const redisTypes = () => {
  const R = [['String', 'SET hits 1', 'counters, cache'], ['List', 'LPUSH jobs a', 'queues'], ['Set', 'SADD tags js', 'uniqueness'], ['Sorted set', 'ZADD top 99 ada', 'leaderboards'], ['Hash', 'HSET user:1 name Ada', 'objects']]
  const T = (n, hl) => ({ table: table(['example', 'use for'], R.slice(0, n).map((r) => r[0]), R.slice(0, n).map((r) => r.slice(1)), hl) })
  return ['A string is one value per key. INCR is atomic, so it makes a safe counter.', 'A list pushes and pops at both ends in O(1).', 'A set stores unique members with O(1) membership checks.', 'A sorted set keeps members ordered by score. Top-10 is ZREVRANGE top 0 9.', 'A hash stores fields under one key, so you can update a single field.'].map((n, i) => f(n, T(i + 1, mark([`${i},0`, `${i},1`], 'a')))).concat(f('Any of these keys can expire: EXPIRE key 60.', T(5, every(5, 2, 'd'))))
}
const joins = () => {
  const src = [row('orders', ['#1 → Ada', '#2 → Bo', '#3 → null']), row('customers', ['Ada', 'Bo', 'Cy'])]
  const s = (o, c) => [{ ...src[0], hl: o }, { ...src[1], hl: c }], T = (r, hl = {}) => table(['order', 'customer'], r.map((_, i) => String(i + 1)), r, hl)
  return [
    f('Orders point to customers. Order 3 has no customer, and Cy has no orders.', { rows: src }),
    f('INNER JOIN keeps only rows that match on both sides.', { rows: s({ 0: 'd', 1: 'd', 2: 'x' }, { 0: 'd', 1: 'd', 2: 'x' }), table: T([['#1', 'Ada'], ['#2', 'Bo']]) }),
    f('LEFT JOIN keeps every order. Missing customers become NULL.', { rows: s({ 0: 'd', 1: 'd', 2: 'a' }, { 0: 'd', 1: 'd', 2: 'x' }), table: T([['#1', 'Ada'], ['#2', 'Bo'], ['#3', 'NULL']], { '2,1': 'a' }) }),
    f('RIGHT JOIN keeps every customer, including Cy.', { rows: s({ 0: 'd', 1: 'd', 2: 'x' }, { 0: 'd', 1: 'd', 2: 'a' }), table: T([['#1', 'Ada'], ['#2', 'Bo'], ['NULL', 'Cy']], { '2,0': 'a' }) }),
    f('FULL OUTER JOIN keeps everything from both sides.', { rows: s({ 0: 'd', 1: 'd', 2: 'a' }, { 0: 'd', 1: 'd', 2: 'a' }), table: T([['#1', 'Ada'], ['#2', 'Bo'], ['#3', 'NULL'], ['NULL', 'Cy']], { '2,1': 'a', '3,0': 'a' }) }),
  ]
}
// ── formerly generic heatmaps ──
function bitmaskDp() {
  const c = [[0, 1, 4], [1, 0, 2], [4, 2, 0]], I = Infinity, d = Array.from({ length: 8 }, () => [I, I, I]); d[1][0] = 0
  const T = (hl) => ({ table: table(['at 0', 'at 1', 'at 2'], span(0, 7).map((m) => m.toString(2).padStart(3, '0')), d.map((r) => r.map(inf)), hl, 'visited') }), out = [f('Travelling salesman on 3 cities. Bit i of the mask means city i was visited. Start at city 0: mask 001.', T({ '1,0': 'a' }))]
  for (let m = 1; m < 8; m++) for (let u = 0; u < 3; u++) if (d[m][u] < I) for (let v = 0; v < 3; v++) if (!(m >> v & 1)) { const n = m | (1 << v), x = d[m][u] + c[u][v]; if (x < d[n][v]) { d[n][v] = x; out.push(f(`Go ${u} → ${v} (cost ${c[u][v]}): mask ${m.toString(2).padStart(3, '0')} → ${n.toString(2).padStart(3, '0')}, total ${x}.`, T({ [`${m},${u}`]: 's', [`${n},${v}`]: 'a' }))) } }
  out.push(f(`All visited (111). Add the trip home: min(${d[7][1]} + 1, ${d[7][2]} + 4) = ${Math.min(d[7][1] + 1, d[7][2] + 4)}. O(2ⁿ·n²) instead of n!.`, T({ '7,1': 'd', '7,2': 'd' })))
  return out
}
const bloom = () => {
  const b = Array(10).fill(0), out = [f('A Bloom filter is a bit array plus k hash functions (here 3). It never stores the items.', { rows: [row('bits', b)] })]
  for (const [w, h] of [['cat', [1, 4, 7]], ['dog', [3, 4, 8]]]) { h.forEach((i) => (b[i] = 1)); out.push(f(`add("${w}"): set bits ${h.join(', ')}.${w === 'dog' ? ' Bit 4 was already set.' : ''}`, { rows: [row('bits', b, mark(h, 'a'))] })) }
  out.push(f('has("cow")? Bits 1, 5, 8: bit 5 is 0 → definitely not present.', { rows: [row('bits', b, { 1: 's', 5: 'x', 8: 's' })] }))
  out.push(f('has("cat")? All three bits are 1 → probably present.', { rows: [row('bits', b, mark([1, 4, 7], 'd'))] }))
  out.push(f('has("fox")? Bits 1, 3, 7 are all 1, set by other words. A false positive. False negatives never happen.', { rows: [row('bits', b, mark([1, 3, 7], 'x'))] }))
  return out
}
function sosDp() {
  const a = [1, 2, 4, 3, 5, 1, 2, 6], F = [...a], n = 8, B = (m) => m.toString(2).padStart(3, '0'), T = (hl) => ({ table: table(span(0, 7).map(B), ['a', 'F'], [a, F], hl, 'mask') })
  const out = [f('F[mask] = sum of a[sub] over every submask. Trying all pairs is O(3ⁿ).', T({}))]
  for (let i = 0; i < 3; i++) {
    out.push(f(`Bit ${i}: masks that have it add the value of the same mask without it.`, T(mark(span(0, 7).filter((m) => m >> i & 1).map((m) => `1,${m}`), 's'))))
    for (let m = 0; m < n; m++) if (m >> i & 1) F[m] += F[m ^ (1 << i)]
    out.push(f(`After bit ${i}, F covers every submask that differs in bits 0–${i}. F[111] = ${F[7]}.`, T({ '1,7': 'a', [`1,${7 ^ (1 << i)}`]: 's' })))
  }
  out.push(f(`F[111] = ${F[7]}, the sum of all 8 values. Total work is n·2ⁿ.`, T(mark(span(0, 7).map((m) => `1,${m}`), 'd'))))
  return out
}
const noFreeLunch = () => {
  const T = (d, hl, n = 4) => ({ table: table(['linear data', 'image data', 'tabular', 'random', 'average'].slice(0, n + (d[0].length > 4 ? 1 : 0)), ['Linear model', 'CNN', 'Boosted trees'], d, hl, 'accuracy') })
  return [
    f('Three models, four kinds of problem. Illustrative accuracies.', T([['', '', '', ''], ['', '', '', ''], ['', '', '', '']], {})),
    f('On linear data the simple model wins: its assumption is right.', T([['95%', '', '', ''], ['80%', '', '', ''], ['88%', '', '', '']], { '0,0': 'd' })),
    f('On images the CNN wins. Its bias, that nearby pixels belong together, fits.', T([['95%', '40%', '', ''], ['80%', '96%', '', ''], ['88%', '62%', '', '']], { '0,0': 'd', '1,1': 'd' })),
    f('On tabular data boosted trees usually win.', T([['95%', '40%', '74%', ''], ['80%', '96%', '70%', ''], ['88%', '62%', '91%', '']], { '0,0': 'd', '1,1': 'd', '2,2': 'd' })),
    f('With random labels nobody beats chance.', T([['95%', '40%', '74%', '50%'], ['80%', '96%', '70%', '50%'], ['88%', '62%', '91%', '50%']], mark(['0,3', '1,3', '2,3'], 'x'))),
    f('Averaged over all possible problems, every algorithm is equal. Know your data and compare several models.', T([['95%', '40%', '74%', '50%'], ['80%', '96%', '70%', '50%'], ['88%', '62%', '91%', '50%']], mark(['0,0', '1,1', '2,2'], 'd'))),
  ]
}
const pac = () => {
  const m = (H, e, d) => Math.ceil((Math.log(H) + Math.log(1 / d)) / e), E = [0.1, 0.05, 0.01], H = [100, 10000, 1000000]
  const T = (n, hl) => ({ table: table(E.map((e) => `ε = ${e}`), H.map((h) => `|H| = ${h.toLocaleString('en')}`), H.map((h, i) => E.map((e, j) => (i * 3 + j < n ? m(h, e, 0.05) : ''))), hl, 'samples'), vars: [['δ', 0.05]] })
  return [
    f('PAC learning: how many samples make the error at most ε with probability 1 − δ? m ≥ (ln|H| + ln(1/δ)) / ε.', T(0, {})),
    f(`100 hypotheses, 10% error allowed: ${m(100, 0.1, 0.05)} samples.`, T(1, { '0,0': 'a' })),
    f('Ask for 10× less error and you need 10× more samples.', T(3, { '0,0': 's', '0,2': 'a' })),
    f('10,000× more hypotheses only costs about 2–3× more samples, because |H| sits inside a log.', T(9, { '0,0': 's', '2,0': 'a' })),
    f('So a richer model class is affordable, but accuracy is expensive.', T(9, every(3, 3, 'd'))),
  ]
}
const coverage = () => {
  const c = ['def fee(total, vip):', '  if total > 100:', '    return 0', '  if vip:', '    return 2', '  return 5'], T = (hits, hl, v) => ({ table: table(['code', 'hits'], span(1, 6), c.map((x, i) => [x, hits[i]]), hl, 'line'), vars: v })
  return [
    f('Coverage tools count how often each line runs during the tests.', T([0, 0, 0, 0, 0, 0], {}, [['lines', '0%']])),
    f('Test 1: fee(150, False) → 0. Lines 1–3 run.', T([1, 1, 1, 0, 0, 0], mark(['0,1', '1,1', '2,1'], 'd'), [['lines', '50%'], ['branches', '1/4']])),
    f('Test 2: fee(50, True) → 2. Lines 4 and 5 run.', T([2, 2, 1, 1, 1, 0], { ...mark(['0,1', '1,1', '2,1', '3,1', '4,1'], 'd'), '5,1': 'x' }, [['lines', '83%'], ['branches', '3/4']])),
    f('Test 3: fee(50, False) → 5 covers the last line and the last branch.', T([3, 3, 1, 2, 1, 1], mark(span(0, 5).map((i) => `${i},1`), 'd'), [['lines', '100%'], ['branches', '4/4']])),
    f('100% means every line ran, not that it is right. No test checks total = 100, the boundary.', T([3, 3, 1, 2, 1, 1], { '1,0': 'x' }, [['lines', '100%']])),
  ]
}
const fineTune = () => {
  const R = [['Setup time', 'minutes', 'days'], ['Data needed', '0–20 examples', '100s–1000s'], ['Cost per call', 'long prompt', 'short prompt'], ['New facts', 'put in context', 'poor fit'], ['Style / format', 'mostly', 'very consistent']]
  const T = (n, hl) => ({ table: table(['prompting', 'fine-tuning'], R.slice(0, n).map((r) => r[0]), R.slice(0, n).map((r) => r.slice(1)), hl) })
  return [
    f('Prompting changes the input. Fine-tuning changes the weights. Prompting is ready in minutes.', T(1, { '0,0': 'd' })),
    f('Fine-tuning needs hundreds of clean examples, prompting a handful.', T(2, { '1,0': 'd', '1,1': 'x' })),
    f('At high volume the trade flips: a tuned model needs no long instructions on every call.', T(3, { '2,1': 'd', '2,0': 'x' })),
    f('For facts that change, put them in the context (RAG). Weights are a bad database.', T(4, { '3,0': 'd', '3,1': 'x' })),
    f('Start with prompting, add retrieval, and fine-tune only when behaviour is still inconsistent.', T(5, { '4,1': 'd', '0,0': 'd', '1,0': 'd', '3,0': 'd', '2,1': 'd' })),
  ]
}
function quantize() {
  const w = [0.82, -0.41, 0.07, -0.95], s = 0.95 / 127, q = w.map((x) => Math.round(x / s)), s4 = 0.95 / 7, q4 = w.map((x) => Math.round(x / s4)), F = (a, k) => a.map((x) => (x * k).toFixed(3))
  return [
    f('Four float32 weights: 4 bytes each.', { rows: [row('float32', w)], vars: [['size', '16 bytes']] }),
    f('Find the scale: map the largest magnitude, 0.95, to 127.', { rows: [row('float32', w, { 3: 'a' })], vars: [['scale', `0.95/127 = ${s.toFixed(5)}`]] }),
    f('Divide by the scale and round to int8. One byte each.', { rows: [row('float32', w), row('int8', q, mark([0, 1, 2, 3], 'a'))], vars: [['size', '4 bytes']] }),
    f('Multiply back when computing. The rounding error is tiny.', { rows: [row('float32', w), row('int8 → float', F(q, s), mark([0, 1, 2, 3], 'd'))], vars: [['max error', Math.max(...w.map((x, i) => Math.abs(x - q[i] * s))).toFixed(4)]] }),
    f('int4 halves the size again but has only 15 levels, so small weights suffer most.', { rows: [row('float32', w, { 2: 'x' }), row('int4', q4), row('int4 → float', F(q4, s4), { 2: 'x' })], vars: [['size', '2 bytes'], ['max error', Math.max(...w.map((x, i) => Math.abs(x - q4[i] * s4))).toFixed(4)]] }),
  ]
}

function attentionMechanism() {
  const src = ['le', 'chat', 'noir']
  const tgt = ['the', 'black', 'cat']
  const h = [[2, 0, 0], [0, 2, 0], [0, 1, 2]] // encoder hidden states
  const s = [[2, 0, 0], [0, 0, 2], [0, 2, 0]] // decoder states
  const data = blank(3, 3)
  const best = {}
  const out = [f('Translate "le chat noir". The encoder leaves one hidden state per source word; the decoder may look at all of them.', {
    rows: h.map((v, i) => row(src[i], v)), table: table(src, tgt, data, {}, 'weights'),
  })]
  s.forEach((q, r) => {
    const scores = h.map((v) => v.reduce((sum, x, i) => sum + x * q[i], 0))
    out.push(f(`Writing "${tgt[r]}": score its decoder state [${q}] against each encoder state with a dot product.`, {
      rows: [row('scores', scores, mark(span(0, 2), 's'))], table: table(src, tgt, data, best, 'weights'),
    }))
    const e = scores.map(Math.exp)
    const weights = e.map((x) => x / e.reduce((x1, y) => x1 + y, 0))
    const top = weights.indexOf(Math.max(...weights))
    data[r] = weights.map((w) => w.toFixed(2))
    best[`${r},${top}`] = 'd'
    const context = [0, 1, 2].map((d) => weights.reduce((sum, w, i) => sum + w * h[i][d], 0).toFixed(2))
    out.push(f(`Softmax makes the scores sum to 1: "${tgt[r]}" looks mostly at "${src[top]}". The context vector is the weighted sum of the encoder states.`, {
      rows: [row('scores', scores), row('context', context, mark(span(0, 2), 'a'))], table: table(src, tgt, data, best, 'weights'),
    }))
  })
  out.push(f('"black" attends to "noir" and "cat" to "chat", although the word order differs. No single vector has to carry the whole sentence.', {
    table: table(src, tgt, data, best, 'weights'),
  }))
  return out
}

export default {
  'attention-mechanism': attentionMechanism,
  'longest-common-subsequence': lcs, 'edit-distance': editDistance, 'knapsack-unbounded': unboundedKnapsack, 'convex-hull-trick': hullTrick, 'divide-conquer-dp': divideConquerDp, 'memoization-vs-tabulation': memoTab,
  'matrix-chain-multiplication': matrixChain, 'interval-dp': balloons, 'palindrome-dp': palindrome, 'subset-sum': subsetSum, 'floyd-warshall': floydWarshall, 'sprague-grundy': grundy, 'sparse-table': sparseTable, 'segment-tree': segTree,
  'lru-cache': lru, 'bellman-equation': bellmanBackup, 'markov-decision-process': mdp, 'q-learning': qTable, 'broken-profile-dp': brokenProfile, 'cdq-divide-conquer': cdq, 'css-grid': cssGrid, 'flexbox-algorithm': flexbox,
  'database-normalization': normalization, 'digit-dp': digitDp, 'li-chao-tree': liChao, 'mongodb-aggregation': mongo, 'monte-carlo-tree-search': mcts, 'n-plus-one-query': nPlusOne, 'redis-data-structures': redisTypes, 'sql-joins': joins,
  'bitmask-dp': bitmaskDp, 'bloom-filter': bloom, 'sos-dp': sosDp, 'no-free-lunch-theorem': noFreeLunch, 'pac-learning': pac, 'code-coverage': coverage, 'finetuning-vs-prompting': fineTune, quantization: quantize,
}
