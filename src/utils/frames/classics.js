import { f, row, graph, mark, span, table } from './helpers.js'
import { getSteps, getDefaultSortArray, getDefaultGraphData, DEFAULT_KNAPSACK } from '../algorithms/registry.js'

/** Sorting, searching, traversal and knapsack, replayed from the recorded steps in utils/algorithms. */

// ─── Sorting ───────────────────────────────────────────────────────────────
const sorts = (mode, hint, { tags, vars }) => () => {
  let compares = 0, writes = 0
  return getSteps('sorting', mode, getDefaultSortArray(mode)).map((s) => {
    const hl = {}, ptr = {}
    const n = s.array.length, { lo = 0, hi = n - 1 } = s
    for (let k = 0; k < n; k++) hl[k] = s.sorted[k] ? 'd' : (lo >= 0 && k < lo) || (hi >= 0 && k > hi) ? 'm' : 's'
    for (const [k, name, cls] of tags(s)) if (k >= 0 && k < n) { ptr[k] = ptr[k] ? `${ptr[k]} ${name}` : name; if (cls !== undefined && !s.sorted[k]) hl[k] = cls }
    s.swapping.forEach((k) => (hl[k] = 'a'))
    if (/compare|Compare/.test(s.type + s.annotation)) compares++
    if (s.swapping.length) writes++
    return { ...f(s.annotation, { bars: { vals: [...s.array], hl, ptr }, vars: [...(vars?.(s) ?? []), ['compares', compares], ['moves', writes]] }), hint }
  })
}
const PIVOT = 2 // a category colour, so the pivot stands out from compared and settled bars

const quicksort = sorts('quicksort', 'Violet is the pivot, amber bars are changing places, green bars are where they belong, grey is outside this partition.', {
  tags: (s) => [[s.pivot, 'pivot', PIVOT], [s.type === 'compare' ? s.j : -1, 'j', 'a'], [s.i, 'i']],
  vars: (s) => (s.pivot >= 0 ? [['pivot', s.array[s.pivot]], ['range', `${s.lo}–${s.hi}`]] : []),
})
const bubbleSort = sorts('bubble-sort', 'Two neighbours are compared at a time. The biggest value left bubbles to the right end and turns green.', {
  tags: (s) => (s.type === 'compare' ? [[s.j, '', 'a'], [s.j + 1, '', 'a']] : []),
  vars: (s) => [['in place', s.sorted.filter(Boolean).length]],
})
const insertionSort = sorts('insertion-sort', 'Everything left of the picked value is already in order. The value slides left until it fits.', {
  tags: (s) => [[s.i, 'i'], [s.j, 'j', 'a']],
})
const selectionSort = sorts('selection-sort', 'Violet is the smallest value found so far on this pass. It jumps to the front when the pass ends.', {
  tags: (s) => [[s.type === 'compare' ? s.j : -1, 'j', 'a'], [s.minIdx ?? -1, 'min', PIVOT], [s.i, 'i']],
  vars: (s) => (s.minIdx >= 0 ? [['smallest so far', s.array[s.minIdx]]] : []),
})

// ─── Searching ─────────────────────────────────────────────────────────────
const NUMS = [2, 5, 8, 12, 16, 23, 38, 45, 56, 72, 91, 99]
const point = (names) => names.reduce((o, [k, n]) => (k === null || k === undefined ? o : { ...o, [k]: o[k] ? `${o[k]} ${n}` : n }), {})

function binarySearch() {
  const target = 72
  return getSteps('search', 'binary-search', NUMS, target).map((s) => {
    const inside = s.lo === null ? [] : span(s.lo, s.hi)
    const hl = { ...mark(span(0, NUMS.length - 1), 'm'), ...mark(inside, 's'), ...(s.mid !== null ? { [s.mid]: s.found ? 'd' : 'a' } : {}) }
    return { ...f(s.annotation, { rows: [row('nums', NUMS, hl, point([[s.lo, 'lo'], [s.mid, 'mid'], [s.hi, 'hi']]))], vars: [['target', target], ['still possible', inside.length], ['O(log n)', `≤ ${Math.ceil(Math.log2(NUMS.length + 1))} checks`]] }),
      hint: 'Grey cells are ruled out for good. Every check throws away half of what is left.' }
  })
}

function twoPointers() {
  const nums = [1, 4, 6, 8, 11, 15, 19], target = 23
  return getSteps('search', 'two-pointers', nums, target).map((s) => {
    const on = s.lo !== null && s.hi !== null
    const hl = on ? { ...mark(span(0, s.lo - 1), 'm'), ...mark(span(s.hi + 1, nums.length - 1), 'm'), [s.lo]: s.found ? 'd' : 'a', [s.hi]: s.found ? 'd' : 'a' } : {}
    return { ...f(s.annotation, { bars: { vals: nums, hl, ptr: on ? point([[s.lo, 'lo'], [s.hi, 'hi']]) : {} }, vars: [['target', target], ...(on ? [['lo + hi', nums[s.lo] + nums[s.hi]]] : [])] }),
      hint: 'The bars are sorted. Moving lo right makes the sum bigger, moving hi left makes it smaller.' }
  })
}

function slidingWindow() {
  const nums = [4, 2, 1, 7, 8, 1, 2, 8, 1, 0], k = 3
  const at = (i) => nums.slice(i, i + k).reduce((a, b) => a + b, 0)
  let best = at(0), bestAt = 0
  const hint = 'The window keeps its width. Only one value enters (amber) and one leaves (red), so the sum is never recounted.'
  const out = [{ ...f(`Find the 3 neighbours with the largest sum. Add up the first window once: ${nums.slice(0, k).join(' + ')} = ${best}.`, { rows: [row('nums', nums, mark(span(0, 2), 's'))], vars: [['sum', best], ['best', best]] }), hint }]
  for (let i = 1; i + k <= nums.length; i++) {
    const sum = at(i), better = sum > best
    if (better) { best = sum; bestAt = i }
    out.push(f(`Slide one step: ${at(i - 1)} − ${nums[i - 1]} (leaves) + ${nums[i + k - 1]} (enters) = ${sum}.${better ? ' A new best.' : ''}`,
      { rows: [row('nums', nums, { [i - 1]: 'x', ...mark(span(i, i + k - 2), 's'), [i + k - 1]: 'a' }, { [i]: 'start', [i + k - 1]: 'end' })], vars: [['sum', sum], ['best', best]] }))
  }
  out.push(f(`Best window: ${nums.slice(bestAt, bestAt + k).join(' + ')} = ${best}. Each value was added once and removed once: O(n), not O(n·k).`, { rows: [row('nums', nums, mark(span(bestAt, bestAt + k - 1), 'd'))], vars: [['best', best]] }))
  return out
}

// ─── Graph traversal ───────────────────────────────────────────────────────
const traverse = (mode, pos, list, hint) => () => {
  const { edges, adjacency } = getDefaultGraphData(mode), G = graph(pos, edges.map((e) => [e.source, e.target])), used = {}
  return getSteps('graph', mode, adjacency, 0).map((s) => {
    const nodes = {}, active = {}, waiting = [...(s.queue ?? [])]
    s.visited.forEach((v) => (nodes[v] = waiting.includes(v) && mode === 'bfs' ? 's' : 'd'))
    if (mode === 'dfs') waiting.forEach((v) => (nodes[v] = 's'))
    if (s.activeNode !== null && s.activeNode !== undefined && s.activeNode >= 0) nodes[s.activeNode] = 'a'
    if (s.activeEdge) { const k = s.activeEdge.join('-'); if (/visit|enqueue/.test(s.type)) used[k] = 'd'; Object.assign(active, used, { [k]: s.type === 'skip' ? 'x' : 'a' }) } else Object.assign(active, used)
    const g = G(nodes, active)
    return { ...f(s.annotation, { graph: { ...g, round: true }, rows: [row(list, waiting.length ? waiting : ['–'], waiting.length ? { [mode === 'bfs' ? 0 : waiting.length - 1]: 's' } : { 0: 'm' }), row('visited', s.visitedOrder?.length ? s.visitedOrder : ['–'], s.visitedOrder?.length ? { [s.visitedOrder.length - 1]: 'd' } : { 0: 'm' })] }), hint }
  })
}
const bfs = traverse('bfs', { 0: [50, 6], 1: [28, 21], 2: [72, 21], 3: [14, 37], 4: [40, 37], 5: [60, 37], 6: [86, 37], 7: [14, 53] }, 'queue', 'The queue is first in, first out, so the circle of green spreads one ring at a time.')
const dfs = traverse('dfs', { 0: [10, 14], 1: [30, 14], 2: [50, 14], 3: [70, 6], 4: [10, 44], 5: [58, 32], 6: [74, 42], 7: [90, 50] }, 'stack', 'The stack holds the way back. DFS runs down one path to its end before it tries another.')

// ─── 0/1 knapsack ──────────────────────────────────────────────────────────
function knapsack() {
  const { weights, values, W, itemLabels } = DEFAULT_KNAPSACK
  const names = ['none', ...itemLabels.map((l, i) => `${l} ${weights[i]}kg $${values[i]}`)]
  const steps = getSteps('dp', 'knapsack', weights, values, W), last = steps.at(-1), filled = new Set()
  const show = (s, hl) => table(span(0, W), names, s.dp.map((r, i) => r.map((v, w) => (i === 0 || filled.has(`${i},${w}`) ? v : ''))), hl, 'capacity')
  // The trivial cells (item too heavy, value simply copied down) are filled in one go per row
  const out = [{ ...f(`Four items, a bag that holds ${W} kg. Each cell is the most value you can carry using the items so far within that capacity.`, { table: show(steps[0], {}) }),
    hint: 'Amber is the cell being filled. The arrows show which earlier answers it is built from.' }]
  let copied = []
  for (const s of steps.slice(1, -1)) {
    const [i, w] = s.activeCell, skip = [i - 1, w]
    filled.add(`${i},${w}`)
    if (weights[i - 1] > w) { copied.push(w); if (w < W && weights[i - 1] > w + 1) continue
      out.push(f(`${itemLabels[i - 1]} weighs ${weights[i - 1]} kg, so it cannot fit below capacity ${weights[i - 1]}. Copy the row above.`, { table: show(s, mark(copied.map((c) => `${i},${c}`), 's')) })); copied = []; continue }
    const take = [i - 1, w - weights[i - 1]], a = s.dp[i - 1][w], b = s.dp[take[0]][take[1]] + values[i - 1]
    out.push(f(`Capacity ${w}: leave ${itemLabels[i - 1]} and keep ${a}, or take it for ${values[i - 1]} + ${s.dp[take[0]][take[1]]} = ${b}. ${b > a ? 'Take it.' : 'Leave it.'}`,
      { table: show(s, { [skip.join()]: 's', [take.join()]: 's', [`${i},${w}`]: 'a' }) }))
  }
  const path = {}
  let w = W
  for (let i = weights.length; i > 0; i--) { path[`${i},${w}`] = last.dp[i][w] !== last.dp[i - 1][w] ? 'd' : 's'; if (path[`${i},${w}`] === 'd') w -= weights[i - 1] }
  const taken = last.takenItems.map((i) => itemLabels[i - 1])
  out.push(f(`Best value ${last.dp[weights.length][W]}. Walk back up: where a value differs from the one above, that item was taken. Here: ${taken.join(' and ')}.`, { table: show(last, path) }))
  return out
}

export default {
  quicksort, 'bubble-sort': bubbleSort, 'insertion-sort': insertionSort, 'selection-sort': selectionSort,
  'binary-search': binarySearch, 'two-pointers': twoPointers, 'sliding-window': slidingWindow,
  'breadth-first-search': bfs, 'dfs-graph': dfs, 'dynamic-programming-knapsack': knapsack,
}
