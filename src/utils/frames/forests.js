import { f, row, graph, mark, span, table, rng, fmt } from './helpers.js'

/** Trees: traversals, search trees and tries, then the tree-based learners. Every value is computed by the real method. */

/** Places a nested node { id, label, kids } on the 100 x 60 sheet: leaves side by side, parents above their children. */
function place(roots, { top = 7, bottom = 50, lo = 8, hi = 92 } = {}) {
  const pos = {}, edges = [], all = []
  let leaf = 0
  const walk = (n, d) => { n.d = d; all.push(n); const kids = (n.kids ?? []).filter(Boolean); kids.forEach((k) => { edges.push([n.id, k.id]); walk(k, d + 1) }); n.at = kids.length ? kids.reduce((s, k) => s + k.at, 0) / kids.length : leaf++ }
  roots.forEach((r) => { walk(r, 0); leaf += roots.length > 1 ? 0.6 : 0 })
  const most = Math.max(...all.map((n) => n.at), 1), deep = Math.max(...all.map((n) => n.d), 1)
  all.forEach((n) => (pos[n.id] = [lo + (n.at / most) * (hi - lo), top + (n.d / deep) * (bottom - top), n.label ?? n.id]))
  return { pos, edges, all }
}
const T = (label, ...kids) => ({ id: String(label), label, kids })
const round = (g) => ({ ...g, round: true })

// ─── The three depth-first orders, each on a job it is the right order for ──
function preorder() {
  const root = T('Book', T('1 Basics', T('1.1 Setup'), T('1.2 Syntax')), T('2 Trees', T('2.1 Walks'), T('2.2 Heaps')))
  const { pos, edges } = place([root], { lo: 12, hi: 88 }), G = graph(pos, edges), done = {}, out = [], list = []
  out.push({ ...f('Pre-order visits a node before its children. That is exactly how a table of contents is printed.', { graph: G(), rows: [row('printed', ['–'], { 0: 'm' })] }), hint: 'Amber is visited now, green is already printed. The number is the order of the visit.' })
  const caps = {}
  const walk = (n, from) => {
    list.push(String(n.label).split(' ')[0]); caps[n.id] = `#${list.length}`; done[n.id] = 'a'
    out.push(f(`Visit "${n.label}" first, ${n.kids.length ? 'then go into its children, left to right.' : 'it has no children, so go back up.'}`, { graph: G({ ...done }, from ? { [`${from}-${n.id}`]: 'a' } : {}, { ...caps }), rows: [row('printed', list, { [list.length - 1]: 'a' })] }))
    done[n.id] = 'd'; n.kids.forEach((k) => walk(k, n.id))
  }
  walk(root)
  out.push(f('Parents always come out before their children: use pre-order to copy, save or print a tree.', { graph: G(done, {}, caps), rows: [row('printed', list, mark(span(0, list.length - 1), 'd'))] }))
  return out
}

function inorder() {
  const b = (v, l, r) => ({ id: `n${v}`, label: v, l, r, kids: [l, r].filter(Boolean) })
  const root = b(8, b(3, b(1), b(6)), b(12, b(10), b(14))), { pos, edges } = place([root], { lo: 10, hi: 90 }), G = graph(pos, edges), cls = {}, out = [], list = []
  const show = (note, active = {}) => out.push(f(note, { graph: round(G({ ...cls }, active)), rows: [row('output', list.length ? list : ['–'], list.length ? { [list.length - 1]: 'd' } : { 0: 'm' })] }))
  show('In-order: everything on the left, then the node, then everything on the right. On a search tree the output comes out sorted.')
  out[0].hint = 'Blue nodes are waiting for their left side to finish. Green ones are already in the output.'
  const walk = (n, from) => {
    const edge = from ? { [`${from}-${n.id}`]: 'a' } : {}
    if (n.l) { cls[n.id] = 's'; show(`${n.label} has a left child, so it has to wait.`, edge); walk(n.l, n.id) }
    cls[n.id] = 'a'; list.push(n.label); show(`Nothing smaller is left below ${n.label}: output it.${n.r ? ' Then its right side.' : ''}`, n.l ? {} : edge); cls[n.id] = 'd'
    if (n.r) walk(n.r, n.id)
  }
  walk(root)
  show(`Output: ${list.join(', ')}. Sorted, in O(n), without comparing anything.`)
  return out
}

function postorder() {
  const root = T('home', T('photos', T('cat.jpg'), T('sea.jpg')), T('code', T('app.js'), T('data.db'))), size = { 'cat.jpg': 3, 'sea.jpg': 5, 'app.js': 1, 'data.db': 9 }
  const { pos, edges } = place([root], { lo: 12, hi: 88 }), G = graph(pos, edges), cls = {}, caps = {}, out = [], list = []
  const show = (note, active = {}) => out.push(f(note, { graph: G({ ...cls }, active, { ...caps }), rows: [row('done', list.length ? list : ['–'], list.length ? { [list.length - 1]: 'd' } : { 0: 'm' })] }))
  show('How big is each folder? You cannot know until everything inside it is counted. Post-order visits children first, then the node.')
  out[0].hint = 'Sizes flow upwards: a folder is only filled in once all of its children are green.'
  const walk = (n) => {
    n.kids.forEach(walk)
    const sum = n.kids.reduce((s, k) => s + size[k.id], 0)
    if (n.kids.length) size[n.id] = sum
    caps[n.id] = `${size[n.id]} MB`; cls[n.id] = 'a'; list.push(n.id)
    show(n.kids.length ? `Both children of ${n.id} are done: ${n.kids.map((k) => size[k.id]).join(' + ')} = ${sum} MB.` : `${n.id} is a file: ${size[n.id]} MB.`, Object.fromEntries(n.kids.map((k) => [`${n.id}-${k.id}`, 'a'])))
    cls[n.id] = 'd'
  }
  walk(root)
  show('The root comes last. Use post-order to add up, free or delete a tree: children always go before their parent.')
  return out
}

function bfsTree() {
  const root = T(1, T(2, T(4), T(5)), T(3, T(6), T(7))), { pos, edges, all } = place([root]), G = graph(pos, edges), by = Object.fromEntries(all.map((n) => [n.id, n])), cls = { 1: 's' }, out = [], order = []
  const queue = ['1']
  const show = (note, active = {}) => out.push(f(note, { graph: round(G({ ...cls }, active)), rows: [row('queue', queue.length ? queue : ['–'], queue.length ? { 0: 's' } : { 0: 'm' }), row('visited', order.length ? order : ['–'], order.length ? { [order.length - 1]: 'd' } : { 0: 'm' })], vars: [['level', order.length ? by[order.at(-1)].d : 0]] }))
  show('Level order: put the root in a queue. Always take from the front, always add children at the back.')
  out[0].hint = 'Blue nodes are in the queue. Because children join at the back, a whole level finishes before the next one starts.'
  while (queue.length) {
    const id = queue.shift(), n = by[id]
    order.push(id); cls[id] = 'a'; n.kids.forEach((k) => { queue.push(k.id); cls[k.id] = 's' })
    show(`Take ${id} from the front. ${n.kids.length ? `Its children ${n.kids.map((k) => k.id).join(' and ')} join at the back.` : 'It has no children.'}`, Object.fromEntries(n.kids.map((k) => [`${id}-${k.id}`, 'a'])))
    cls[id] = 'd'
  }
  show(`Order: ${order.join(', ')}. The queue never holds more than one level and its children, so memory is O(widest level).`)
  return out
}

function bst() {
  let root = null
  const N = (v) => ({ id: `n${v}`, v })
  const add = (v) => { if (!root) return (root = N(v)); let n = root; for (;;) { const k = v < n.v ? 'l' : 'r'; if (!n[k]) return (n[k] = N(v)); n = n[k] } }
  ;[15, 8, 20, 3, 11, 17, 25].forEach(add)
  const out = [], push = (note, cls = {}, vars) => {
    const pos = {}, edges = []; let x = 0
    const walk = (n, d) => { if (!n) return; walk(n.l, d + 1); pos[n.id] = [8 + x++ * 12, 7 + d * 15, n.v]; walk(n.r, d + 1); [n.l, n.r].filter(Boolean).forEach((k) => edges.push([n.id, k.id])) }
    walk(root, 0)
    const path = {}; edges.forEach(([a, b]) => { if (cls[a] && cls[b]) path[`${a}-${b}`] = cls[b] === 'a' ? 'a' : 's' })
    out.push(f(note, { graph: round(graph(pos, edges)(cls, path)), vars }))
  }
  push('A binary search tree: everything left of a node is smaller, everything right of it is bigger.')
  const find = (v, word) => {
    let n = root; const seen = {}; let c = 0
    while (n) {
      c++; const next = v === n.v ? null : v < n.v ? n.l : n.r
      push(`${word} ${v}: ${v === n.v ? `found it after ${c} checks, out of 7 values.` : `${v} ${v < n.v ? '<' : '>'} ${n.v}, so go ${v < n.v ? 'left' : 'right'}.${next ? '' : ' That place is empty.'}`}`, { ...seen, [n.id]: v === n.v ? 'd' : 'a' }, [['checks', c]])
      seen[n.id] = 's'; n = next
    }
  }
  find(11, 'Search')
  find(13, 'Insert')
  add(13)
  push('13 becomes a new leaf, exactly where a search for it would have ended.', { n13: 'd', n11: 's' })
  push('Delete 8. It has two children, so it cannot just be removed.', { n8: 'x' })
  push('Its successor is the smallest value on its right: 11. That one can take its place without breaking the order.', { n8: 'x', n11: 'a' })
  const eight = root.l, eleven = eight.r
  root.l = { ...eleven, l: eight.l, r: eleven.r }
  push('11 moves up, 13 follows. Search, insert and delete all walk one path: O(height), which is O(log n) while the tree is balanced.', { n11: 'd', n13: 'd' })
  out[0].hint = 'Follow the blue path: each comparison drops one whole side of the tree.'
  return out
}

function eulerTour() {
  const root = T('A', T('B', T('D'), T('E')), T('C', T('F'))), { pos, edges } = place([root]), G = graph(pos, edges), cls = {}, tin = {}, tout = {}, out = [], line = []
  const caps = () => Object.fromEntries(Object.keys(tin).map((k) => [k, tout[k] === undefined ? `${tin[k]}–?` : `${tin[k]}–${tout[k]}`]))
  const cells = () => Array.from({ length: 6 }, (_, i) => line[i] ?? '')
  const show = (note, active = {}, hl = {}) => out.push(f(note, { graph: G({ ...cls }, active, caps()), rows: [row('tour', cells(), hl), row('time', span(0, 5), mark(span(0, 5), 'm'))] }))
  show('Walk the tree once and write down when you enter each node. This turns a tree into a flat array.')
  out[0].hint = 'The label under a node is enter–leave time. A whole subtree is always one unbroken stretch of the array.'
  const walk = (n, from) => {
    tin[n.id] = line.length; line.push(n.id); cls[n.id] = 'a'
    show(`Enter ${n.id} at time ${tin[n.id]}.`, from ? { [`${from}-${n.id}`]: 'a' } : {}, { [tin[n.id]]: 'a' })
    cls[n.id] = 's'; n.kids.forEach((k) => walk(k, n.id)); tout[n.id] = line.length - 1; cls[n.id] = 'd'
  }
  walk(root)
  Object.keys(cls).forEach((k) => (cls[k] = 'BDE'.includes(k) ? 'a' : undefined))
  show(`The subtree of B is times ${tin.B}–${tout.B}: three neighbours in the array. "Sum over B's subtree" is now a range sum.`, {}, mark(span(tin.B, tout.B), 'a'))
  Object.keys(cls).forEach((k) => (cls[k] = k === 'C' ? 'x' : k === 'B' ? 's' : undefined)); cls.E = 'd'
  show(`Is B above E? ${tin.B} ≤ ${tin.E} and ${tout.E} ≤ ${tout.B}: yes. Is C above E? ${tin.C} ≤ ${tin.E} is false: no. Two comparisons, no walking.`, {}, { [tin.E]: 'd', [tin.B]: 's', [tin.C]: 'x' })
  return out
}

function lca() {
  const root = T('A', T('B', T('D', T('H'), T('I')), T('E')), T('C', T('F'), T('G'))), { pos, edges, all } = place([root], { bottom: 48 }), G = graph(pos, edges), up = Object.fromEntries(edges.map(([a, b]) => [b, a])), depth = Object.fromEntries(all.map((n) => [n.id, n.d]))
  let u = 'I', v = 'E'
  const trail = {}, out = []
  const show = (note, cls, active = {}) => out.push(f(note, { graph: G(cls, { ...trail, ...active }, Object.fromEntries(all.map((n) => [n.id, `depth ${n.d}`]))), vars: [['u', u], ['v', v]] }))
  show(`Lowest common ancestor of ${u} and ${v}: the deepest node that is above both.`, { [u]: 'a', [v]: 'a' })
  out[0].hint = 'Two markers climb towards the root. The first place they meet is the answer.'
  while (depth[u] > depth[v]) { const e = `${up[u]}-${u}`, was = u; u = up[u]; show(`${was} is deeper than ${v}. Lift it until both are at depth ${depth[v]}: ${was} → ${u}.`, { [u]: 'a', [v]: 'a', [was]: 's' }, { [e]: 'a' }); trail[e] = 's' }
  while (u !== v) { const [a, b] = [u, v]; u = up[u]; v = up[v]; show(`Same depth but different nodes, so both climb one step: ${a} → ${u}, ${b} → ${v}.`, { [a]: 's', [b]: 's', [u]: 'a', [v]: 'a' }, { [`${u}-${a}`]: 'a', [`${v}-${b}`]: 'a' }); trail[`${u}-${a}`] = 's'; trail[`${v}-${b}`] = 's' }
  show(`They met at ${u}. A is above both too, but ${u} is lower. Climbing is O(depth); jumping by powers of two (binary lifting) makes it O(log n).`, { [u]: 'd', I: 's', E: 's' })
  return out
}

function trie() {
  const root = { id: '•', label: '•', kids: [] }, out = []
  const draw = (note, cls = {}, words = []) => {
    const { pos, edges, all } = place([root], { lo: 22, hi: 78, bottom: 54, top: 5 }), path = {}
    edges.forEach(([a, b]) => { if (cls[a] && cls[b]) path[`${a}-${b}`] = cls[b] === 'x' ? 'x' : 'a' })
    const base = Object.fromEntries(all.filter((n) => n.end).map((n) => [n.id, 'd']))
    out.push(f(note, { graph: { ...round(graph(pos, edges)({ ...base, ...cls }, path, Object.fromEntries(all.filter((n) => n.end).map((n) => [n.id, n.id.slice(1)])))), h: 270 }, rows: [row('words', words.length ? words : ['–'], words.length ? { [words.length - 1]: 'd' } : { 0: 'm' })] }))
  }
  draw('A trie spells words along its branches. The root is the empty word.')
  out[0].hint = 'One letter per node. A green node with a word under it is where a word ends.'
  const words = []
  for (const w of ['cat', 'car', 'card', 'dog']) {
    let n = root, made = 0; const cls = { '•': 's' }
    for (const c of w) { let k = n.kids.find((x) => x.label === c); if (!k) { made++; k = { id: n.id + c, label: c, kids: [] }; n.kids.push(k); cls[k.id] = 'a' } else cls[k.id] = 's'; n = k }
    n.end = true; words.push(w)
    draw(`Insert "${w}": ${made === w.length ? 'no shared letters, so every letter is new.' : `"${w.slice(0, w.length - made)}" is already there, so only ${made} new node${made > 1 ? 's' : ''}.`}`, cls, words)
  }
  draw('Search "ca": the path exists, but this node is not green. It is a prefix, not a word.', { '•': 's', '•c': 's', '•ca': 'x' }, words)
  draw('Autocomplete "ca": go to that node and collect every green node below it: cat, car, card.', { '•': 's', '•c': 's', '•ca': 'a', '•cat': 'a', '•car': 'a', '•card': 'a' }, words)
  draw('Finding a word takes one step per letter, O(length), however many words are stored.', {}, words)
  return out
}

function centroid() {
  const link = [[1, 2], [2, 3], [2, 4], [4, 5], [5, 6], [5, 7], [7, 8], [7, 9]], pos = { 1: [8, 12], 3: [8, 44], 2: [24, 28], 4: [40, 28], 5: [56, 28], 6: [56, 8], 7: [73, 28], 8: [90, 12], 9: [90, 44] }
  const near = (v, gone) => link.flatMap(([a, b]) => (a === v ? [b] : b === v ? [a] : [])).filter((x) => !gone.has(x)), G = graph(pos, link), level = {}, gone = new Set(), out = []
  const size = (v, from, seen) => { seen[v] = 1 + near(v, gone).filter((x) => x !== from).reduce((s, x) => s + size(x, v, seen), 0); return seen[v] }
  const part = (v) => { const seen = {}; size(v, null, seen); return Object.keys(seen).map(Number) }
  const find = (v) => { const all = part(v), n = all.length; return all.map((c) => [c, Math.max(0, ...near(c, gone).map((x) => { gone.add(c); const k = part(x).length; gone.delete(c); return k }))]).find(([, worst]) => worst <= n / 2) }
  const show = (note, cls = {}, caps = {}) => out.push(f(note, { graph: { ...G({ ...level, ...cls }, Object.fromEntries(link.filter(([a, b]) => gone.has(a) || gone.has(b)).map(([a, b]) => [`${a}-${b}`, 'm'])), caps), round: true } }))
  show('Break a tree into balanced pieces. A centroid is a node that leaves no piece bigger than half when you remove it.')
  out[0].hint = 'Each colour is one level of the decomposition. Grey links are cut.'
  let parts = [1], d = 0
  while (parts.length) {
    const next = []
    for (const p of parts) {
      const all = part(p), [c, worst] = find(p)
      if (d < 2 && all.length > 1) show(`This piece has ${all.length} nodes. Removing ${c} leaves at most ${worst}, which is no more than half: ${c} is a centroid.`, { ...mark(all, 's'), [c]: 'a' }, { [c]: `largest left: ${worst}` })
      gone.add(c); level[c] = [2, 3, 4, 5][d]; next.push(...near(c, gone))
    }
    show(d === 0 ? 'Cut it out. The tree falls apart and each piece gets the same treatment.' : `Level ${d} done.`, {}, Object.fromEntries(Object.keys(level).map((k) => [k, `level ${[2, 3, 4, 5].indexOf(level[k])}`])))
    parts = next; d++
  }
  show(`${d} levels for 9 nodes. Pieces halve every time, so there are at most log₂ n + 1 levels, and any path query touches O(log n) centroids.`)
  return out
}

// ─── Learning with trees ───────────────────────────────────────────────────
const FLOWERS = [[1.3, 0.2, 0], [1.5, 0.3, 0], [1.4, 0.4, 0], [1.7, 0.2, 0], [1.6, 0.5, 0], [4.1, 1.2, 1], [4.5, 1.4, 1], [3.9, 1.1, 1], [4.7, 1.5, 1], [4.9, 1.6, 1], [5.6, 2.1, 2], [5.9, 2.3, 2], [5.1, 1.9, 2], [6.1, 2.2, 2], [4.9, 1.8, 2]]
const KINDS = ['setosa', 'versicolor', 'virginica'], KEY = KINDS.map((k, i) => [[0, 3, 4][i], k]), TINT = [0, 3, 4]
const gini = (list) => 1 - [0, 1, 2].reduce((s, k) => s + (list.filter((p) => p[2] === k).length / list.length) ** 2, 0)

function decisionTree() {
  const dots = FLOWERS.map(([x, y, k], id) => ({ id, x, y, c: TINT[k] }))
  const splits = (list, axis) => [...new Set(list.map((p) => p[axis]))].sort((a, b) => a - b).slice(1).map((v, i, a) => fmt((v + (i ? a[i - 1] : Math.min(...list.map((p) => p[axis])))) / 2)).map((at) => {
    const l = list.filter((p) => p[axis] <= at), r = list.filter((p) => p[axis] > at); return { axis, at, l, r, g: (l.length * gini(l) + r.length * gini(r)) / list.length } })
  const best = (list) => [0, 1].flatMap((a) => splits(list, a)).sort((a, b) => a.g - b.g || a.axis - b.axis)[0]
  const one = best(FLOWERS), two = best(one.l.length > one.r.length ? one.l : one.r), name = ['length', 'width']
  const axes = { x: [0.5, 6.8], y: [0, 2.6], xl: 'petal length (cm)', yl: 'petal width (cm)', key: KEY }
  const v = { id: 'one', x1: one.at, y1: 0, x2: one.at, y2: 2.6, c: 'a', w: 2.4 }, h = two.axis ? { id: 'two', x1: one.at, y1: two.at, x2: 6.8, y2: two.at, c: 'a', w: 2.4 } : { id: 'two', x1: two.at, y1: 0, x2: two.at, y2: 2.6, c: 'a', w: 2.4 }
  const q1 = `${name[one.axis]} ≤ ${one.at}?`, q2 = `${name[two.axis]} ≤ ${two.at}?`
  const pos = { r: [50, 8, 'all 15'], a: [26, 30, 'setosa'], b: [70, 30, '10 left'], c: [54, 52, 'versicolor'], d: [88, 52, 'virginica'] }, E = [['r', 'a'], ['r', 'b'], ['b', 'c'], ['b', 'd']]
  const grow = (ids, names, cls, caps, active = {}) => graph(Object.fromEntries(ids.map((k) => [k, [pos[k][0], pos[k][1], names[k] ?? pos[k][2]]])), E.filter(([x, y]) => ids.includes(x) && ids.includes(y)))(cls, active, caps)
  const hint = 'Each question in the tree is one straight cut in the plot above it. Gini is how mixed a group is: 0 means pure.'
  const g0 = fmt(gini(FLOWERS)), caps = { r: `gini ${g0}` }, big = one.l.length > one.r.length ? one.l : one.r
  const q = { x: 5.3, y: 1.7 }, side = (two.axis ? q.y : q.x) <= two.at ? 'c' : 'd'
  return [
    { ...f('15 flowers of three kinds. The tree learns a few yes/no questions that tell them apart.', { plot: { ...axes, dots }, graph: grow(['r'], {}, {}, caps) }), hint },
    f(`Try every possible cut and keep the one that leaves the purest groups: petal ${q1} Average gini drops from ${g0} to ${fmt(one.g)}.`, { plot: { ...axes, dots, segs: [v] }, graph: grow(['r', 'a', 'b'], { r: q1 }, { r: 'a', a: 'd' }, { a: 'gini 0', b: `gini ${fmt(gini(big))}` }) }),
    f(`The left group is pure, so it becomes a leaf. The other group is split again: petal ${q2} Gini falls to ${fmt(two.g)}.`, { plot: { ...axes, dots, segs: [{ ...v, c: 's' }, h] }, graph: grow(['r', 'a', 'b', 'c', 'd'], { r: q1, b: q2 }, { a: 'd', b: 'a', c: 'd', d: 'd' }, { a: 'gini 0', c: `gini ${fmt(gini(two.l))}`, d: `gini ${fmt(gini(two.r))}` }) }),
    f(`A new flower arrives: length ${q.x}, width ${q.y}. ${q1} No, go right.`, { plot: { ...axes, dots: [...dots, { id: 'q', ...q, c: '#ffffff', shape: 'star', r: 6, hot: true }], segs: [{ ...v, c: 's' }, { ...h, c: 's' }] }, graph: grow(['r', 'a', 'b', 'c', 'd'], { r: q1, b: q2 }, { r: 's', b: 'a' }, {}, { 'r-b': 'a' }) }),
    f(`${q2} ${side === 'c' ? 'Yes, go left' : 'No, go right'}: the tree says ${side === 'c' ? 'versicolor' : 'virginica'}. You can read off why, which is what makes decision trees popular.`, { plot: { ...axes, dots: [...dots, { id: 'q', ...q, c: side === 'c' ? 3 : 4, shape: 'star', r: 6, hot: true }], segs: [{ ...v, c: 's' }, { ...h, c: 's' }] }, graph: grow(['r', 'a', 'b', 'c', 'd'], { r: q1, b: q2 }, { r: 's', b: 's', [side]: 'd' }, {}, { 'r-b': 's', [`b-${side}`]: 'a' }) }),
  ]
}

function adaboost() {
  const pts = [[1, 7, 1], [2, 3, 1], [2.6, 8.4, -1], [3.4, 5, -1], [4.4, 1.8, -1], [5.4, 7.6, 1], [6.3, 8.8, 1], [6.4, 5.6, 1], [7.6, 4, -1], [8.6, 2.2, -1]]
  let w = pts.map(() => 0.1)
  const stumps = [0, 1].flatMap((a) => { const v = pts.map((p) => p[a]).sort((x, y) => x - y); return v.slice(1).flatMap((x, i) => [1, -1].map((s) => ({ a, at: (x + v[i]) / 2, s }))) })
  const says = (h, p) => (p[h.a] <= h.at ? h.s : -h.s), team = [], out = []
  const sum = (p) => team.reduce((t, h) => t + h.alpha * says(h, p), 0)
  const dots = (wrong = []) => pts.map(([x, y, k], id) => ({ id, x, y, c: k > 0 ? 0 : 4, r: 4 + w[id] * 38, hot: wrong.includes(id) }))
  const axes = { x: [0, 10], y: [0, 10], key: [[0, 'yes'], [4, 'no']] }
  const lines = (now) => team.map((h, id) => (h.a ? { id, x1: 0, y1: h.at, x2: 10, y2: h.at } : { id, x1: h.at, y1: 0, x2: h.at, y2: 10 })).map((l, i) => ({ ...l, c: i === now ? 'a' : 'm', w: i === now ? 2.6 : 1.6, dash: i === now ? undefined : '5 4' }))
  const shade = (h) => [{ c: h.s > 0 ? 0 : 4, pts: h.a ? [[0, 0], [10, 0], [10, h.at], [0, h.at]] : [[0, 0], [h.at, 0], [h.at, 10], [0, 10]] }, { c: h.s > 0 ? 4 : 0, pts: h.a ? [[0, h.at], [10, h.at], [10, 10], [0, 10]] : [[h.at, 0], [10, 0], [10, 10], [h.at, 10]] }]
  out.push({ ...f('10 points and a very weak learner: it may only draw one straight cut. Every point starts with the same weight.', { plot: { ...axes, dots: dots() } }), hint: 'A bigger dot counts for more. After each round, the points that were wrong grow.' })
  for (let r = 1; r <= 3; r++) {
    const h = stumps.map((s) => ({ ...s, err: pts.reduce((e, p, i) => e + (says(s, p) !== p[2] ? w[i] : 0), 0) })).sort((a, b) => a.err - b.err)[0]
    h.alpha = 0.5 * Math.log((1 - h.err) / h.err); team.push(h)
    const wrong = pts.flatMap((p, i) => (says(h, p) !== p[2] ? [i] : []))
    out.push(f(`Round ${r}: the best single cut still gets ${wrong.length} wrong. Weighted error ${fmt(h.err)}, so this stump gets a vote of ${fmt(h.alpha)}.`, { plot: { ...axes, areas: shade(h), dots: dots(wrong), segs: lines(r - 1) }, vars: [['error', fmt(h.err)], ['vote', fmt(h.alpha)]] }))
    if (r === 3) break
    w = w.map((x, i) => x * Math.exp(-h.alpha * pts[i][2] * says(h, pts[i]))); const z = w.reduce((a, b) => a + b, 0); w = w.map((x) => x / z)
    out.push(f('Raise the weight of the points it got wrong, lower the rest. The next stump has to care about them.', { plot: { ...axes, dots: dots(wrong), segs: lines(-1) } }))
  }
  const cuts = [0, 1].map((a) => [0, ...team.filter((h) => h.a === a).map((h) => h.at).sort((x, y) => x - y), 10]), areas = []
  for (let i = 1; i < cuts[0].length; i++) for (let j = 1; j < cuts[1].length; j++) { const [l, r, b, t] = [cuts[0][i - 1], cuts[0][i], cuts[1][j - 1], cuts[1][j]]; areas.push({ c: sum([(l + r) / 2, (b + t) / 2]) > 0 ? 0 : 4, op: 0.2, pts: [[l, b], [r, b], [r, t], [l, t]] }) }
  const right = pts.filter((p) => Math.sign(sum(p)) === p[2]).length
  w = pts.map(() => 0.1)
  out.push(f(`Let all three vote, each with its own weight: ${right} of 10 right. Three cuts that were each barely better than guessing add up to a shape none could draw alone.`, { plot: { ...axes, areas, dots: dots(), segs: lines(-1) }, vars: [['votes', team.map((h) => fmt(h.alpha)).join(' + ')], ['correct', `${right}/10`]] }))
  return out
}

/** Best single cut of a one-dimensional regression problem. */
const cutFor = (xs, ys) => xs.slice(1).map((x, i) => { const at = (x + xs[i]) / 2, mean = (v) => v.reduce((a, b) => a + b, 0) / v.length, l = mean(ys.filter((_, k) => xs[k] < at)), r = mean(ys.filter((_, k) => xs[k] >= at)); return { at, l, r, e: ys.reduce((s, y, k) => s + (y - (xs[k] < at ? l : r)) ** 2, 0) } }).sort((a, b) => a.e - b.e)[0]

function gradientBoosting() {
  const xs = [1, 2, 3, 4, 5, 6, 7, 8, 9], ys = [2, 2.4, 3.1, 5.6, 6.4, 6.1, 8.7, 8.2, 9], rate = 0.7
  let fit = xs.map(() => fmt(ys.reduce((a, b) => a + b, 0) / 9)); const trees = [], out = [], base = fit[0]
  const F = (x) => trees.reduce((s, t) => s + rate * (x < t.at ? t.l : t.r), base), grid = span(0, 100).map((i) => i / 10)
  const show = (note, residuals = true) => { const res = ys.map((y, i) => y - fit[i]); out.push(f(note, {
    plot: { x: [0, 10], y: [0, 10.5], curves: [{ id: 'fit', pts: grid.map((x) => [x, F(x)]), c: 'a' }], dots: xs.map((x, i) => ({ id: i, x, y: ys[i], c: 0 })), segs: residuals ? xs.map((x, i) => ({ id: i, x1: x, y1: fit[i], x2: x, y2: ys[i], c: 'x' })) : [], key: [['a', 'prediction'], ['x', 'what is left']] },
    bars: { vals: res.map((r) => fmt(r, 1)), labels: xs, hl: mark(span(0, 8), 'x') }, vars: [['trees', trees.length], ['mean squared error', fmt(res.reduce((s, r) => s + r * r, 0) / 9)]] })) }
  show(`Start with the dullest guess: the average, ${base}, for everyone. The red bars are what is left to explain.`)
  out[0].hint = 'Every new tree is fitted to the red leftovers only, then added to the prediction.'
  for (let k = 1; k <= 5; k++) {
    const t = cutFor(xs, ys.map((y, i) => y - fit[i])); trees.push(t); fit = xs.map(F)
    show(`Tree ${k} looks only at the leftovers: ${fmt(t.l, 1)} below x = ${t.at}, ${fmt(t.r, 1)} above it. Add ${rate} of that to the prediction.`)
  }
  show('Five tiny trees in a row, each repairing the last. Small steps (the learning rate) and stopping in time keep it from chasing noise.', false)
  return out
}

function randomForest() {
  const Q = [['income', 'debt'], ['age', 'income'], ['debt', 'job']], limits = { income: 40, debt: 10, age: 30, job: 2 }, who = { income: 52, debt: 14, age: 41, job: 5 }, good = { income: 1, debt: -1, age: 1, job: 1 }
  const rand = rng(5), bags = Q.map(() => Array.from({ length: 6 }, () => 1 + Math.floor(rand() * 6)).sort((a, b) => a - b))
  const ask = (q) => `${q} > ${limits[q]}?`, pass = (q) => (who[q] > limits[q]) === (good[q] > 0)
  const roots = Q.map(([a, b], i) => ({ id: `${i}r`, label: ask(a), kids: [{ id: `${i}n`, label: 'no' }, { id: `${i}m`, label: ask(b), kids: [{ id: `${i}x`, label: 'no' }, { id: `${i}y`, label: 'yes' }] }] }))
  const { pos, edges } = place(roots, { lo: 6, hi: 94 }), G = graph(pos, edges), cls = {}, act = {}, votes = [], out = []
  const show = (note, rows, vars) => out.push(f(note, { graph: G({ ...cls }, { ...act }), rows, vars }))
  show('One deep tree learns its training data by heart. A forest grows many trees that each see something different, then lets them vote.', bags.map((b, i) => row(`tree ${i + 1} gets`, b, Object.fromEntries(b.flatMap((v, k) => (b.indexOf(v) !== k ? [[k, 's']] : []))))))
  out[0].hint = 'Each tree got its own random rows (blue ones were drawn twice) and could only ask about its own random questions.'
  Q.forEach(([a, b], i) => {
    const one = pass(a), two = one && pass(b), end = one ? (two ? `${i}y` : `${i}x`) : `${i}n`
    cls[`${i}r`] = 's'; if (one) { cls[`${i}m`] = 's'; act[`${i}r-${i}m`] = 'a' } else act[`${i}r-${i}n`] = 'a'
    if (one) act[`${i}m-${end}`] = 'a'
    cls[end] = two ? 'd' : 'x'; votes.push(two ? 'yes' : 'no')
    show(`Can this person repay a loan? Tree ${i + 1} asks about ${a}${one ? ` and ${b}` : ''}, and votes ${votes.at(-1)}.`, [row('votes', [...votes, ...Array(3 - votes.length).fill('?')], Object.fromEntries(votes.map((v, k) => [k, v === 'yes' ? 'd' : 'x'])))], Object.entries(who))
    Object.keys(act).forEach((k) => (act[k] = 's'))
  })
  const yes = votes.filter((v) => v === 'yes').length
  show(`${Math.max(yes, 3 - yes)} to ${Math.min(yes, 3 - yes)}: the forest says ${yes > 1 ? 'yes' : 'no'}. Trees make different mistakes, so averaging many of them cancels most of the errors.`, [row('votes', votes, Object.fromEntries(votes.map((v, k) => [k, v === 'yes' ? 'd' : 'x'])))], Object.entries(who))
  return out
}

function lightgbm() {
  const raw = [3, 7, 12, 18, 21, 26, 33, 38, 41, 47, 52, 58], grad = [2, 1, 2, 1, -1, 1, -4, -3, -4, 1, 2, 2], width = 10, bins = [0, 1, 2, 3, 4, 5].map((b) => raw.flatMap((v, i) => (Math.floor(v / width) === b ? [grad[i]] : []))), G = bins.map((b) => b.reduce((s, v) => s + v, 0)), N = bins.map((b) => b.length)
  const sum = (a) => a.reduce((s, v) => s + v, 0), score = (g, n) => (n ? (g * g) / n : 0), gain = (k) => score(sum(G.slice(0, k)), sum(N.slice(0, k))) + score(sum(G.slice(k)), sum(N.slice(k))) - score(sum(G), sum(N))
  const best = [1, 2, 3, 4, 5].sort((a, b) => gain(b) - gain(a))[0], labels = bins.map((_, i) => `${i * 10}–${i * 10 + 9}`)
  const out = [
    { ...f('To find the best cut, a normal booster sorts every value of every feature. With millions of rows that is slow.', { rows: [row('value', raw), row('error left', grad)], vars: [['cuts to try', raw.length - 1]] }), hint: 'LightGBM saves work twice: it cuts between buckets instead of between rows, and it only grows the leaf that helps most.' },
    f('LightGBM drops the values into a few buckets first and only keeps the total error per bucket.', { bars: { vals: G, labels }, vars: [['cuts to try', bins.length - 1]] }),
    f(`Now only 5 cuts to test instead of 11. The best one is at ${best * 10}, with a gain of ${fmt(gain(best), 1)}.`, { bars: { vals: G, labels, hl: { ...mark(span(0, best - 1), 'd'), ...mark(span(best, 5), 'a') } }, vars: [['gain', fmt(gain(best), 1)]] }),
  ]
  const root = { id: 'root', label: 'all', g: gain(best) }, leaves = [root], gains = { root: [['a', 6.1], ['b', 9.4]], b: [['c', 3.2], ['d', 7.8]], d: [['e', 2.1], ['f', 1.4]] }
  const show = (note, cls, step) => { const { pos, edges } = place([root], { lo: 22, hi: 78 }); out.push(f(note, { graph: graph(pos, edges)({ ...Object.fromEntries(leaves.map((l) => [l.id, 's'])), ...cls }, {}, Object.fromEntries(leaves.map((l) => [l.id, `gain ${fmt(l.g, 1)}`]))), vars: [['leaves', leaves.length], ['splits', step]] })) }
  ;['root', 'b', 'd'].forEach((id, k) => {
    const n = leaves.splice(leaves.findIndex((l) => l.id === id), 1)[0]; n.kids = gains[id].map(([c, g]) => ({ id: c, label: c, g })); leaves.push(...n.kids)
    const top = [...leaves].sort((a, b) => b.g - a.g)[0]
    show(k === 0 ? 'Split the root. Each new leaf knows how much the next split there would help.' : k === 1 ? `Leaf b promised the most, so only b is split. Other libraries would split a and b, a whole level at once.` : `Again the best leaf, ${id}, wins. The tree grows deep where the error is and stays shallow elsewhere.`, { [top.id]: 'a' }, k + 1)
  })
  out.push(f('Fewer cuts to test and fewer wasted splits: much faster on big data. The price is that deep, lopsided trees overfit small data, so cap num_leaves.', { graph: out.at(-1).graph, vars: [['leaves', leaves.length], ['splits', 3]] }))
  return out
}

function xgboost() {
  const dose = [10, 20, 25, 35], y = [2, 8, 9, 3], base = 5.5, res = y.map((v) => v - base), L = 1, sum = (a) => a.reduce((s, v) => s + v, 0), S = (r) => sum(r) ** 2 / (r.length + L), out = []
  const splits = (idx) => idx.slice(1).map((v, i) => { const l = idx.slice(0, i + 1), r = idx.slice(i + 1), pick = (k) => k.map((j) => res[j]); return { at: (dose[idx[i]] + dose[v]) / 2, l, r, gain: S(pick(l)) + S(pick(r)) - S(pick(idx)) } })
  const all = splits([0, 1, 2, 3]), one = [...all].sort((a, b) => b.gain - a.gain)[0], big = one.r.length > one.l.length ? one.r : one.l, next = [...splits(big)].sort((a, b) => b.gain - a.gain)[0], last = [...splits(next.l.length > 1 ? next.l : next.r)].sort((a, b) => b.gain - a.gain)[0], gamma = 3
  const cells = table(['dose', 'result', 'guess', 'left over'], ['1', '2', '3', '4'], dose.map((d, i) => [d, y[i], base, res[i]]), mark(['0,3', '1,3', '2,3', '3,3'], 'a'), 'patient')
  out.push({ ...f(`Four patients. The first guess is ${base} for everyone, so the leftovers are ${res.join(', ')}.`, { table: cells }), hint: 'A group scores high when its leftovers agree with each other. Gain is how much a cut raises the total score.' })
  out.push(f(`Score of a group = (sum of leftovers)² ÷ (count + λ). All four together: ${sum(res)}² ÷ 5 = ${fmt(S(res))}. They cancel out, so the score is low.`, { table: cells, vars: [['λ', L], ['score', fmt(S(res))]] }))
  out.push(f(`Try every cut. "dose < ${one.at}" has the highest gain, ${fmt(one.gain)}.`, { bars: { vals: all.map((s) => fmt(s.gain)), labels: all.map((s) => `< ${s.at}`), hl: { [all.indexOf(one)]: 'a' } }, vars: [['λ', L]] }))
  const names = (idx) => idx.map((i) => res[i]).join(', ')
  const other = big === one.r ? one.l : one.r, tree = (note, deep, cls = {}, caps = {}) => {
    const small = next.l.length > 1 ? next.r : next.l, pair = next.l.length > 1 ? next.l : next.r
    const root = { id: 'r', label: `dose < ${one.at}?`, kids: [{ id: 'a', label: names(other) }, { id: 'b', label: `dose < ${next.at}?`, kids: [{ id: 'c', label: names(small) }, { id: 'd', label: deep ? `dose < ${last.at}?` : names(pair), kids: deep ? [{ id: 'e', label: names(last.l) }, { id: 'f', label: names(last.r) }] : [] }] }] }
    const order = (n) => { if (n.id === 'r' && big === one.l) n.kids.reverse(); if (n.id === 'b' && next.l.length > 1) n.kids.reverse(); n.kids?.forEach(order) }; order(root)
    const { pos, edges } = place([root], { lo: 16, hi: 84 }); out.push(f(note, { graph: graph(pos, edges)(cls, {}, caps), vars: [['λ', L], ['γ', gamma]] })) }
  tree(`Keep splitting: the next cuts gain ${fmt(next.gain)} and ${fmt(last.gain)}.`, true, { d: 'a' }, { r: `gain ${fmt(one.gain)}`, b: `gain ${fmt(next.gain)}`, d: `gain ${fmt(last.gain)}` })
  tree(`Now prune from the bottom. The last cut gained ${fmt(last.gain)}, less than γ = ${gamma}: it is not worth the extra leaf, so it goes.`, false, { d: 'x' }, { r: `gain ${fmt(one.gain)}`, b: `gain ${fmt(next.gain)}` })
  const leaf = (idx) => fmt(sum(idx.map((i) => res[i])) / (idx.length + L)), pair = next.l.length > 1 ? next.l : next.r, small = pair === next.l ? next.r : next.l
  tree('Each leaf outputs its sum ÷ (count + λ). λ shrinks small groups, γ removes weak cuts: this built-in caution is what the "regularized" in XGBoost means.', false, { a: 'd', c: 'd', d: 'd' }, { a: `adds ${leaf(other)}`, c: `adds ${leaf(small)}`, d: `adds ${leaf(pair)}` })
  return out
}

export default {
  'dfs-preorder': preorder, 'dfs-inorder': inorder, 'dfs-postorder': postorder, 'bfs-tree': bfsTree, 'bst-operations': bst,
  'euler-tour': eulerTour, 'lowest-common-ancestor': lca, trie, 'centroid-decomposition': centroid,
  'decision-tree': decisionTree, adaboost, 'gradient-boosting': gradientBoosting, 'random-forest': randomForest, lightgbm, xgboost,
}
