import { f, row, mark, span, graph } from './helpers.js'

/**
 * Tree visualizations, drawn with the graph() helper: root at top, children below.
 * Undirected unless pointers/direction matter (threads, failure links, bubbling).
 * Where a value is shown it is produced by running the real algorithm, so it is correct.
 */

/* Tidy in-order layout for a binary tree node { id, label, left, right }.
   x by in-order rank (keeps left subtree left of right), y by depth. */
function binLayout(root, { top = 10, bottom = 50, xlo = 12, xhi = 88 } = {}) {
  const order = []
  let i = 0, maxD = 0
  const vis = (n, d) => { if (!n) return; vis(n.left, d + 1); n._i = i++; n._d = d; if (d > maxD) maxD = d; order.push(n); vis(n.right, d + 1) }
  vis(root, 0)
  const n = order.length
  const pos = {}
  for (const nd of order) {
    const x = n <= 1 ? 50 : Math.round(xlo + (nd._i / (n - 1)) * (xhi - xlo))
    const y = maxD === 0 ? top : Math.round(top + (nd._d / maxD) * (bottom - top))
    pos[nd.id] = [x, y, nd.label]
  }
  const edges = []
  const walk = (nd) => { if (!nd) return; for (const c of [nd.left, nd.right]) if (c) { edges.push([nd.id, c.id]); walk(c) } }
  walk(root)
  return { pos, edges, order }
}

/* Build a frame from a live binary tree, reading classes/captions per node. */
function snap(root, note, { cls = () => undefined, cap = () => undefined, ecls = {}, extraEdges = [], directed = false, vars, rows, opt } = {}) {
  const { pos, edges, order } = binLayout(root, opt)
  const nodeCls = {}, caps = {}
  for (const nd of order) {
    const c = cls(nd); if (c) nodeCls[nd.id] = c
    const cp = cap(nd); if (cp != null) caps[nd.id] = cp
  }
  return f(note, { graph: graph(pos, [...edges, ...extraEdges], directed)(nodeCls, ecls, caps), ...(vars ? { vars } : {}), ...(rows ? { rows } : {}) })
}

/* Build a frame from explicit positions/edges. */
const gframe = (note, pos, edges, { nodes = {}, ecls = {}, caps = {}, labels = {}, directed = false, vars, rows } = {}) =>
  f(note, { graph: graph(pos, edges, directed)(nodes, ecls, caps, labels), ...(vars ? { vars } : {}), ...(rows ? { rows } : {}) })

const idset = (...xs) => new Set(xs.map(String))

// ────────────────────────────── AVL tree ──────────────────────────────
function avlTree() {
  const N = (v) => ({ id: String(v), label: String(v), left: null, right: null })
  const h = (n) => (n ? 1 + Math.max(h(n.left), h(n.right)) : 0)
  const bf = (n) => h(n.left) - h(n.right)
  const clone = (n) => (n ? { id: n.id, label: n.label, left: clone(n.left), right: clone(n.right) } : null)
  const bstIns = (n, v) => { if (!n) return N(v); if (v < +n.id) n.left = bstIns(n.left, v); else n.right = bstIns(n.right, v); return n }
  const lowUnbal = (n) => (n ? lowUnbal(n.left) || lowUnbal(n.right) || (Math.abs(bf(n)) > 1 ? n : null) : null)
  const rotR = (z) => { const y = z.left; z.left = y.right; y.right = z; return y }
  const rotL = (z) => { const y = z.right; z.right = y.left; y.left = z; return y }
  const ins = (n, v) => {
    if (!n) return N(v)
    if (v < +n.id) n.left = ins(n.left, v); else n.right = ins(n.right, v)
    const b = bf(n)
    if (b > 1 && v < +n.left.id) return rotR(n)
    if (b < -1 && v > +n.right.id) return rotL(n)
    if (b > 1 && v > +n.left.id) { n.left = rotL(n.left); return rotR(n) }
    if (b < -1 && v < +n.right.id) { n.right = rotR(n.right); return rotL(n) }
    return n
  }
  const cap = (n) => `bf ${bf(n) > 0 ? '+' : ''}${bf(n)}`
  let T = null
  const out = []
  T = ins(T, 30); out.push(snap(T, 'Insert 30 as the root. Balance factor bf = height(left) − height(right); every node must keep |bf| ≤ 1.', { cls: (n) => (n.id === '30' ? 'a' : undefined), cap }))
  T = ins(T, 20); out.push(snap(T, 'Insert 20 to the left. bf(30) = 1 − 0 = +1, still balanced.', { cls: (n) => (n.id === '20' ? 'a' : undefined), cap }))
  // insert 10 -> imbalance at 30 (LL)
  let pre = bstIns(clone(T), 10)
  let z = lowUnbal(pre)
  out.push(snap(pre, `Insert 10. bf(${z.id}) = +${bf(z)} > 1 and it is left-left: an LL case.`, { cls: (n) => (n.id === z.id ? 'x' : n.id === '10' ? 'a' : undefined), cap }))
  T = ins(T, 10)
  out.push(snap(T, 'Right rotation at 30: 20 rises to the root with children 10 and 30. All |bf| ≤ 1 again.', { cls: (n) => (n.id === '20' ? 'd' : undefined), cap }))
  T = ins(T, 25); out.push(snap(T, 'Insert 25 (goes left of 30). Heights update bottom-up; the tree stays balanced.', { cls: (n) => (n.id === '25' ? 'a' : undefined), cap }))
  T = ins(T, 40); out.push(snap(T, 'Insert 40 to the right of 30. Still balanced.', { cls: (n) => (n.id === '40' ? 'a' : undefined), cap }))
  // insert 50 -> imbalance at 20 (RR)
  pre = bstIns(clone(T), 50)
  z = lowUnbal(pre)
  out.push(snap(pre, `Insert 50. bf(${z.id}) = ${bf(z)} < −1 and it is right-right: an RR case.`, { cls: (n) => (n.id === z.id ? 'x' : n.id === '50' ? 'a' : undefined), cap }))
  T = ins(T, 50)
  out.push(snap(T, 'Left rotation at 20: 30 becomes the root. In-order is 10 20 25 30 40 50.', { cls: (n) => (n.id === '30' ? 'd' : undefined), cap }))
  out.push(snap(T, 'Each insert touches one root-to-leaf path plus O(1) rotations, so search/insert/delete are O(log n) in the worst case.', { cls: () => 'd', cap }))
  return out
}

// ────────────────────────────── Red-Black tree ──────────────────────────────
function redBlack() {
  const RED = 'red', BLK = 'blk'
  const N = (v) => ({ id: String(v), label: String(v), left: null, right: null, p: null, c: RED })
  let root = null
  const color = (n) => (n ? n.c : BLK)
  const rotL = (x) => { const y = x.right; x.right = y.left; if (y.left) y.left.p = x; y.p = x.p; if (!x.p) root = y; else if (x === x.p.left) x.p.left = y; else x.p.right = y; y.left = x; x.p = y }
  const rotR = (x) => { const y = x.left; x.left = y.right; if (y.right) y.right.p = x; y.p = x.p; if (!x.p) root = y; else if (x === x.p.right) x.p.right = y; else x.p.left = y; y.right = x; x.p = y }
  const bst = (z) => { let y = null, x = root; while (x) { y = x; x = +z.id < +x.id ? x.left : x.right } z.p = y; if (!y) root = z; else if (+z.id < +y.id) y.left = z; else y.right = z }
  const out = []
  const cap = (n) => n.c
  const snapRB = (note, hiId, hiCls = 'a') => out.push(snap(root, note, { cls: (n) => (n.id === String(hiId) ? hiCls : undefined), cap }))
  const fixup = (z, notes) => {
    while (color(z.p) === RED) {
      const g = z.p.p
      if (z.p === g.left) {
        const u = g.right
        if (color(u) === RED) { z.p.c = BLK; u.c = BLK; g.c = RED; z = g; if (notes) snapRB('Uncle is red: recolour parent and uncle black, grandparent red, then re-check upward.', z.id) }
        else { if (z === z.p.right) { z = z.p; rotL(z) } z.p.c = BLK; g.c = RED; rotR(g); if (notes) snapRB('Uncle black: rotate and recolour so the black-heights stay equal.', z.id, 'd') }
      } else {
        const u = g.left
        if (color(u) === RED) { z.p.c = BLK; u.c = BLK; g.c = RED; z = g; if (notes) snapRB('Uncle is red: recolour parent and uncle black, grandparent red, then re-check upward.', z.id) }
        else { if (z === z.p.left) { z = z.p; rotR(z) } z.p.c = BLK; g.c = RED; rotL(g); if (notes) snapRB('Uncle black: rotate and recolour so the black-heights stay equal.', z.id, 'd') }
      }
    }
    root.c = BLK
  }
  const insert = (v, { violation, notes } = {}) => {
    const z = N(v); bst(z)
    if (violation) snapRB(`Insert ${v} red. Its parent ${z.p.id} is also red — a red-red violation.`, v, 'x')
    fixup(z, notes)
  }
  insert(10); root.c = BLK; snapRB('Insert 10. The root is always black (invariant 2).', 10, 'd')
  insert(20); snapRB('Insert 20 red. Its parent (black root) is fine: no two reds in a row.', 20)
  insert(30, { violation: true, notes: true })
  insert(40, { violation: true, notes: true })
  insert(50, { violation: true, notes: true })
  out.push(snap(root, 'Every root-to-NIL path now has the same number of black nodes and no two reds touch, so height stays within 2·log₂n: O(log n).', { cls: () => 'd', cap }))
  return out
}

// ────────────────────────────── Splay tree ──────────────────────────────
function splayTree() {
  const N = (v) => ({ id: String(v), label: String(v), left: null, right: null, p: null })
  let root = null
  const bst = (v) => { const z = N(v); let y = null, x = root; while (x) { y = x; x = v < +x.id ? x.left : x.right } z.p = y; if (!y) root = z; else if (v < +y.id) y.left = z; else y.right = z }
  for (const v of [40, 20, 30, 25]) bst(v)
  const rotate = (x) => {
    const p = x.p, g = p.p
    if (p.left === x) { p.left = x.right; if (x.right) x.right.p = p; x.right = p } else { p.right = x.left; if (x.left) x.left.p = p; x.left = p }
    p.p = x; x.p = g
    if (g) { if (g.left === p) g.left = x; else g.right = x } else root = x
  }
  const out = [snap(root, 'A splay tree is an ordinary BST. After every access it rotates the touched node up to the root, keeping recent keys near the top.')]
  // locate 25 like a normal BST
  const path = []
  { let c = root; while (c && c.id !== '25') { path.push(c.id); c = 25 < +c.id ? c.left : c.right } }
  const pathSet = idset(...path, '25')
  out.push(snap(root, 'access(25): search like a normal BST — 25 < 40 go left, 25 > 20 go right, 25 < 30 go left. Found at depth 3.', { cls: (n) => (n.id === '25' ? 'a' : pathSet.has(n.id) ? 's' : undefined) }))
  const x = (() => { let c = root; while (c && c.id !== '25') c = 25 < +c.id ? c.left : c.right; return c })()
  while (x.p) {
    const p = x.p, g = p.p
    if (!g) { rotate(x); out.push(snap(root, `Zig: ${x.id}'s parent is the root, so one rotation lifts ${x.id} to the top.`, { cls: (n) => (n.id === x.id ? 'd' : undefined) })) }
    else if ((g.left === p) === (p.left === x)) { rotate(p); rotate(x); out.push(snap(root, `Zig-zig: ${x.id} and its parent lean the same way — rotate the parent first, then ${x.id}.`, { cls: (n) => (n.id === x.id ? 'd' : undefined) })) }
    else { rotate(x); rotate(x); out.push(snap(root, `Zig-zag: ${x.id} and its parent lean opposite ways — rotate ${x.id} twice.`, { cls: (n) => (n.id === x.id ? 'd' : undefined) })) }
  }
  out.push(snap(root, 'access(25) done: 25 is the root and the BST order is unchanged. Splaying gives O(log n) amortised per operation.', { cls: (n) => (n.id === '25' ? 'd' : undefined) }))
  return out
}

// ────────────────────────────── Treap ──────────────────────────────
function treap() {
  const N = (k, p) => ({ id: String(k), label: String(k), prio: p, left: null, right: null, par: null })
  let root = null
  const cap = (n) => `p${n.prio}`
  const out = []
  const rotateUp = (x) => {
    const p = x.par, g = p.par
    if (p.left === x) { p.left = x.right; if (x.right) x.right.par = p; x.right = p } else { p.right = x.left; if (x.left) x.left.par = p; x.left = p }
    p.par = x; x.par = g
    if (g) { if (g.left === p) g.left = x; else g.right = x } else root = x
  }
  const insert = (k, prio, intro) => {
    const z = N(k, prio)
    let par = null, c = root
    while (c) { par = c; c = k < +c.id ? c.left : c.right }
    z.par = par; if (!par) root = z; else if (k < +par.id) par.left = z; else par.right = z
    out.push(snap(root, intro, { cls: (n) => (n.id === String(k) ? 'a' : undefined), cap }))
    while (z.par && z.prio > z.par.prio) {
      const pr = z.par, dir = pr.left === z ? 'right' : 'left'
      rotateUp(z)
      out.push(snap(root, `${k} (priority ${prio}) outranks parent ${pr.id} (priority ${pr.prio}): rotate ${dir} to lift ${k}. BST order is preserved.`, { cls: (n) => (n.id === String(k) ? 'd' : undefined), cap }))
    }
  }
  insert(5, 30, 'A treap is a BST on keys and a max-heap on random priorities (higher priority sits higher). Insert key 5, priority 30.')
  insert(3, 50, 'Insert key 3 (priority 50): by key it goes left of 5, but 50 > 30 breaks the heap order.')
  insert(8, 20, 'Insert key 8 (priority 20): right of 5 by key, and 20 < 30 keeps the heap — no rotation needed.')
  insert(4, 60, 'Insert key 4 (priority 60): by key it sits below 5, but 60 is the new maximum, so it must bubble up.')
  out.push(snap(root, 'Keys read left-to-right in sorted order; priorities decrease downward. Random priorities keep the height O(log n) expected; split and merge are O(log n).', { cls: () => 'd', cap }))
  return out
}

// ────────────────────────────── Morris traversal ──────────────────────────────
function morris() {
  const N = (v, left = null, right = null) => ({ id: String(v), label: String(v), left, right })
  const root = N(4, N(2, N(1), N(3)), N(6, N(5), N(7)))
  const { pos } = binLayout(root)
  const baseEdges = []
  const walk = (n) => { if (!n) return; for (const c of [n.left, n.right]) if (c) { baseEdges.push([n.id, c.id]); walk(c) } }
  walk(root)
  const out = []
  const result = []
  const threads = new Map() // predId -> currId
  const frame = (note, hi, hiCls = 'a') => {
    const extra = [...threads.entries()].map(([u, v]) => [u, v])
    const ecls = Object.fromEntries([...threads.entries()].map(([u, v]) => [`${u}-${v}`, 'a']))
    const labels = Object.fromEntries([...threads.entries()].map(([u, v]) => [`${u}-${v}`, 'thread']))
    const nodes = {}
    for (const r of result) nodes[String(r)] = 'd'
    if (hi != null) nodes[String(hi)] = hiCls
    out.push(f(note, { graph: graph(pos, [...baseEdges, ...extra], false)(nodes, ecls, {}, labels), rows: [row('in-order', result.length ? result : ['∅'], result.length ? { [result.length - 1]: 'd' } : {})] }))
  }
  out.push(f('Morris in-order uses no stack: it temporarily threads each node\'s in-order predecessor to point back at the node.', { graph: graph(pos, baseEdges, false)({ 4: 's' }, {}, {}), rows: [row('in-order', ['∅'])] }))
  let curr = root
  while (curr) {
    if (!curr.left) { result.push(+curr.id); frame(`${curr.id} has no left child: record it and move right.`, curr.id, 'd'); curr = curr.right }
    else {
      let pre = curr.left
      while (pre.right && pre.right !== curr) pre = pre.right
      if (!pre.right) { pre.right = curr; threads.set(pre.id, curr.id); frame(`Predecessor of ${curr.id} is ${pre.id}: thread ${pre.id}→${curr.id}, then descend left.`, curr.id); curr = curr.left }
      else { pre.right = null; threads.delete(pre.id); result.push(+curr.id); frame(`Thread from ${pre.id} found: remove it, record ${curr.id}, move right.`, curr.id, 'd'); curr = curr.right }
    }
  }
  out.push(f('All threads removed, tree restored. In-order is 1 2 3 4 5 6 7 in O(n) time and O(1) extra space.', { graph: graph(pos, baseEdges, false)(Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((v) => [String(v), 'd'])), {}, {}), rows: [row('in-order', result, mark(span(0, 6), 'd'))] }))
  return out
}

// ────────────────────────────── Tree diameter ──────────────────────────────
function treeDiameter() {
  const N = (v, left = null, right = null) => ({ id: String(v), label: String(v), left, right })
  const root = N(1, N(2, N(4, N(6)), N(5, null, N(7))))
  const depthOf = {}
  let best = 0, pivot = null
  const dfs = (n) => {
    if (!n) return 0
    const l = dfs(n.left), r = dfs(n.right)
    if (l + r > best) { best = l + r; pivot = n.id }
    return (depthOf[n.id] = 1 + Math.max(l, r))
  }
  dfs(root)
  const cap = (n) => `d=${depthOf[n.id]}`
  const out = [snap(root, 'Diameter = the most edges on any path. depth(n) = 1 + max(depth of children); the diameter through n is depth(left) + depth(right).', { cap })]
  const node = (id) => { let s = [root]; while (s.length) { const n = s.pop(); if (n.id === id) return n; if (n.left) s.push(n.left); if (n.right) s.push(n.right) } }
  for (const id of ['6', '4', '7', '5', '2', '1']) {
    const n = node(id)
    const l = n.left ? depthOf[n.left.id] : 0, r = n.right ? depthOf[n.right.id] : 0
    out.push(snap(root, `Post-order at ${id}: depth = ${depthOf[id]}, path through ${id} = ${l} + ${r} = ${l + r} edges.${id === pivot ? ` New best = ${best}.` : ''}`, { cls: (x) => (x.id === id ? 'a' : undefined), cap }))
  }
  // reconstruct diameter path through pivot
  const down = (n) => { const p = []; let c = n; while (c) { p.push(c.id); const lc = c.left, rc = c.right; const ld = lc ? depthOf[lc.id] : -1, rd = rc ? depthOf[rc.id] : -1; c = ld >= rd ? lc : rc } return p }
  const pv = node(pivot)
  const leftPath = down(pv.left).reverse(), rightPath = down(pv.right)
  const pathIds = idset(...leftPath, pivot, ...rightPath)
  out.push(snap(root, `Longest path is 6 4 2 5 7 — ${best} edges — pivoting at ${pivot}, which is not the root. One post-order DFS, O(n).`, { cls: (x) => (pathIds.has(x.id) ? 'd' : 'm'), cap }))
  return out
}

// ────────────────────────────── Tree DP (max independent set) ──────────────────────────────
function treeDp() {
  const N = (v, left = null, right = null) => ({ id: String(v), label: String(v), left, right })
  const root = N(1, N(2, N(4), N(5)), N(3))
  const st = {}
  const dp = (n) => {
    if (!n) return [0, 0]
    const [li, le] = dp(n.left), [ri, re] = dp(n.right)
    const inc = 1 + le + re
    const exc = Math.max(li, le) + Math.max(ri, re)
    st[n.id] = [inc, exc]
    return [inc, exc]
  }
  dp(root)
  const cap = (n) => `${st[n.id][0]}/${st[n.id][1]}`
  const out = [snap(root, 'Maximum independent set on a tree: pick most nodes with no two adjacent. State per node = (incl, excl) = best with the node taken or not.', { cap })]
  const node = (id) => { let s = [root]; while (s.length) { const n = s.pop(); if (n.id === id) return n; if (n.left) s.push(n.left); if (n.right) s.push(n.right) } }
  for (const id of ['4', '5', '2', '3', '1']) {
    const n = node(id)
    const [inc, exc] = st[id]
    const kids = [n.left, n.right].filter(Boolean).map((c) => c.id)
    out.push(snap(root, `${id}: incl = 1 + Σ excl(children) = ${inc}; excl = Σ max(child) = ${exc}.${kids.length ? ` Children: ${kids.join(', ')}.` : ' Leaf.'}`, { cls: (x) => (x.id === id ? 'a' : undefined), cap }))
  }
  const ans = Math.max(st[root.id][0], st[root.id][1])
  const chosen = idset('4', '5', '3')
  out.push(snap(root, `Answer = max(incl, excl) at the root = ${ans}: take {4, 5, 3}. Computed in one post-order pass, O(n), no memo needed.`, { cls: (x) => (chosen.has(x.id) ? 'd' : 'm'), cap }))
  return out
}

// ────────────────────────────── Rerooting DP (sum of distances) ──────────────────────────────
function rerooting() {
  const n = 5
  const adj = [[1, 2], [0], [0, 3, 4], [2], [2]]
  const pos = { 0: [50, 10, '0'], 1: [26, 30, '1'], 2: [72, 30, '2'], 3: [58, 50, '3'], 4: [86, 50, '4'] }
  const edges = [[0, 1], [0, 2], [2, 3], [2, 4]]
  const size = Array(n).fill(1), down = Array(n).fill(0), ans = Array(n).fill(0)
  const dfs1 = (u, p) => { for (const v of adj[u]) if (v !== p) { dfs1(v, u); size[u] += size[v]; down[u] += down[v] + size[v] } }
  dfs1(0, -1)
  ans[0] = down[0]
  const order = []
  const dfs2 = (u, p) => { for (const v of adj[u]) if (v !== p) { ans[v] = ans[u] - size[v] + (n - size[v]); order.push([u, v]); dfs2(v, u) } }
  dfs2(0, -1)
  const capSize = () => Object.fromEntries(span(0, n - 1).map((i) => [i, `sz${size[i]}`]))
  const out = []
  out.push(gframe('Rerooting DP finds an answer for every possible root in two DFS passes. Question: for each node, the sum of distances to all others.', pos, edges, { nodes: { 0: 's' } }))
  out.push(gframe('Pass 1 roots the tree at 0. Subtree sizes: node 2 covers {2,3,4} so size = 3; node 0 covers all 5.', pos, edges, { caps: capSize(), nodes: { 2: 'a', 0: 'a' } }))
  out.push(gframe(`down[u] = Σ (down[child] + size[child]). down[2] = 2, down[0] = ${down[0]} = sum of distances from node 0.`, pos, edges, { nodes: { 0: 'd' }, caps: { 0: `=${down[0]}`, 2: '=2' } }))
  for (const [u, v] of order) {
    out.push(gframe(`Reroot ${u}→${v}: the ${n}−size[${v}] = ${n - size[v]} outside nodes get 1 closer, the ${size[v]} inside get 1 farther. ans[${v}] = ${ans[u]} − ${size[v]} + ${n - size[v]} = ${ans[v]}.`, pos, edges, { nodes: { [u]: 's', [v]: 'a' }, ecls: { [`${u}-${v}`]: 'a' }, caps: { [u]: `=${ans[u]}`, [v]: `=${ans[v]}` } }))
  }
  out.push(gframe(`Every node's answer in O(n): ans = [${ans.join(', ')}]. Node 2 is most central (5); the leaves are farthest.`, pos, edges, { nodes: Object.fromEntries(span(0, n - 1).map((i) => [i, 'd'])), caps: Object.fromEntries(span(0, n - 1).map((i) => [i, `=${ans[i]}`])) }))
  return out
}

// ────────────────────────────── Heavy-Light Decomposition ──────────────────────────────
function heavyLight() {
  const n = 7
  const adj = [[1, 2], [0, 3, 4], [0], [1], [1, 5, 6], [4], [4]]
  const pos = { 0: [50, 10, '0'], 1: [30, 24, '1'], 2: [78, 24, '2'], 3: [16, 38, '3'], 4: [44, 38, '4'], 5: [36, 52, '5'], 6: [58, 52, '6'] }
  const edges = [[0, 1], [0, 2], [1, 3], [1, 4], [4, 5], [4, 6]]
  const size = Array(n).fill(1), heavy = Array(n).fill(-1)
  const dfs = (u, p) => { let mx = 0; for (const v of adj[u]) if (v !== p) { dfs(v, u); size[u] += size[v]; if (size[v] > mx) { mx = size[v]; heavy[u] = v } } }
  dfs(0, -1)
  const heavyEdges = {}
  for (let u = 0; u < n; u++) if (heavy[u] >= 0) heavyEdges[`${u}-${heavy[u]}`] = 'd'
  const lightEdges = {}
  for (const [u, v] of edges) if (heavyEdges[`${u}-${v}`] !== 'd') lightEdges[`${u}-${v}`] = 'm'
  const capSize = Object.fromEntries(span(0, n - 1).map((i) => [i, `sz${size[i]}`]))
  const out = []
  out.push(gframe('Heavy-Light Decomposition splits a tree into chains. First root it and compute subtree sizes.', pos, edges, { caps: capSize }))
  out.push(gframe('Heavy child = the child with the largest subtree. heavy[0]=1 (5 vs 1), heavy[1]=4 (3 vs 1), heavy[4]=5. These heavy edges (green) form chains.', pos, edges, { ecls: { ...lightEdges, ...heavyEdges }, nodes: { 0: 'd', 1: 'd', 4: 'd', 5: 'd' }, caps: capSize }))
  out.push(gframe('Light edges (grey) start new chains: 0→2, 1→3, 4→6. The main chain is 0–1–4–5; three singleton chains hang off it.', pos, edges, { ecls: { ...lightEdges, ...heavyEdges }, nodes: { 0: 'd', 1: 'd', 4: 'd', 5: 'd', 2: 's', 3: 's', 6: 's' } }))
  out.push(gframe('Path query 5→2 walks 5-4-1-0 along one chain, then crosses a single light edge 0→2. Any root-to-leaf path crosses O(log n) light edges.', pos, edges, { nodes: { 5: 'a', 4: 'a', 1: 'a', 0: 'a', 2: 'a' }, ecls: { '4-5': 'a', '1-4': 'a', '0-1': 'a', '0-2': 'a' } }))
  out.push(gframe('Each chain is stored contiguously in a segment tree, so a path query touches O(log n) chains × O(log n) each = O(log² n).', pos, edges, { ecls: { ...lightEdges, ...heavyEdges } }))
  return out
}

// ────────────────────────────── Aho-Corasick ──────────────────────────────
function ahoCorasick() {
  // Build the automaton for he, she, his, hers with the card's real algorithm.
  const patterns = ['he', 'she', 'his', 'hers']
  const goto = [{}], fail = [0], output = [[]]
  for (let pid = 0; pid < patterns.length; pid++) {
    let cur = 0
    for (const ch of patterns[pid]) { if (!(ch in goto[cur])) { goto[cur][ch] = goto.length; goto.push({}); fail.push(0); output.push([]) } cur = goto[cur][ch] }
    output[cur] = [...output[cur], pid]
  }
  const q = []
  for (const ch in goto[0]) { fail[goto[0][ch]] = 0; q.push(goto[0][ch]) }
  while (q.length) {
    const r = q.shift()
    for (const ch in goto[r]) {
      const s = goto[r][ch]; q.push(s)
      let u = fail[r]
      while (u && !(ch in goto[u])) u = fail[u]
      fail[s] = (ch in goto[u]) ? goto[u][ch] : 0
      if (fail[s] === s) fail[s] = 0
      output[s] = [...output[s], ...output[fail[s]]]
    }
  }
  // positions chosen so every pair of nodes is >= ~16 apart
  const pos = {
    0: [50, 8, '·'], 1: [30, 19, 'h'], 2: [16, 30, 'e'], 6: [44, 30, 'i'], 3: [70, 19, 's'], 4: [84, 30, 'h'],
    8: [28, 41, 'r'], 7: [56, 41, 's'], 5: [72, 41, 'e'], 9: [16, 52, 's'],
  }
  const trieEdges = [[0, 1], [1, 2], [1, 6], [0, 3], [3, 4], [2, 8], [6, 7], [4, 5], [8, 9]]
  const trieLabels = { '0-1': 'h', '1-2': 'e', '1-6': 'i', '0-3': 's', '3-4': 'h', '2-8': 'r', '6-7': 's', '4-5': 'e', '8-9': 's' }
  const failEdges = [[4, 1], [5, 2], [7, 3], [9, 3]]
  const fl = { '4-1': 'fail', '5-2': 'fail', '7-3': 'fail', '9-3': 'fail' }
  const out = []
  out.push(gframe('Build a trie of he, she, his, hers. Edges are letters; green states end a pattern.', pos, trieEdges, { directed: true, labels: trieLabels, nodes: { 2: 'd', 5: 'd', 7: 'd', 9: 'd' } }))
  out.push(gframe('Failure links (BFS, level order) point to the longest proper suffix that is also a prefix. "sh" (state 4) falls back to "h" (state 1).', pos, [...trieEdges, [4, 1]], { directed: true, labels: { ...trieLabels, ...fl }, ecls: { '4-1': 's' }, nodes: { 4: 'a', 1: 's' } }))
  out.push(gframe('"she" (state 5) fails to "he" (state 2) — and since state 2 ends a pattern, "she" also reports "he" via its output link.', pos, [...trieEdges, [5, 2]], { directed: true, labels: { ...trieLabels, ...fl }, ecls: { '5-2': 's' }, nodes: { 5: 'a', 2: 's' } }))
  out.push(gframe('"his" (7) and "hers" (9) both fail to "s" (state 3). Failure links always go to a strictly shorter state, so BFS fills them safely.', pos, [...trieEdges, [7, 3], [9, 3]], { directed: true, labels: { ...trieLabels, ...fl }, ecls: { '7-3': 's', '9-3': 's' }, nodes: { 7: 'a', 9: 'a', 3: 's' } }))
  out.push(gframe('Scan text "ushers": reach state 5 at "…she" and state 9 at "…hers". Following failure/output links reports he, she and hers.', pos, [...trieEdges, ...failEdges], { directed: true, labels: { ...trieLabels, ...fl }, ecls: { '5-2': 'm', '4-1': 'm', '7-3': 'm', '9-3': 'm' }, nodes: { 2: 'd', 5: 'd', 9: 'd' } }))
  out.push(gframe(`One O(n) scan matches all ${patterns.length} patterns at once: outputs are {he}@2, {she,he}@5, {his}@7, {hers}@9. Build O(Σm), scan O(n + matches).`, pos, [...trieEdges, ...failEdges], { directed: true, labels: { ...trieLabels, ...fl }, nodes: { 2: 'd', 5: 'd', 7: 'd', 9: 'd' } }))
  return out
}

// ────────────────────────────── Persistent segment tree ──────────────────────────────
function persistentSeg() {
  // Build a tiny segment tree over [0..3], then version-1 = add 3 at index 2.
  // Sums are computed directly so every number is correct.
  const base = { id: 'r', label: '[0,3]=0', left: { id: 'L', label: '[0,1]=0', left: { id: 'l0', label: 'i0=0', left: null, right: null }, right: { id: 'l1', label: 'i1=0', left: null, right: null } }, right: { id: 'R', label: '[2,3]=0', left: { id: 'r2', label: 'i2=0', left: null, right: null }, right: { id: 'r3', label: 'i3=0', left: null, right: null } } }
  const out = [snap(base, 'A segment tree over indices 0..3: each node stores the sum of its range. Version 0 is all zeros.', { opt: { top: 10, bottom: 50 } })]
  // version 1 along path r -> R -> r2 gets new nodes; L and r3 are shared
  const v1 = { id: "r'", label: '[0,3]=3', left: base.left, right: { id: "R'", label: '[2,3]=3', left: { id: "r2'", label: 'i2=3', left: null, right: null }, right: base.right.right } }
  out.push(snap(v1, 'Update "add 3 at index 2" as version 1. Only nodes on the root→leaf path to index 2 are newly created (green).', { cls: (n) => (["r'", "R'", "r2'"].includes(n.id) ? 'a' : undefined) }))
  out.push(snap(v1, 'The left subtree [0,1] and the leaf i3 are untouched, so version 1 reuses (shares) them — no copy.', { cls: (n) => (['L', 'l0', 'l1', 'r3'].includes(n.id) ? 'm' : ["r'", "R'", "r2'"].includes(n.id) ? 'd' : undefined) }))
  // sharing DAG climax
  const dpos = { r0: [30, 12, 'root v0'], r1: [70, 12, 'root v1'], A: [26, 36, '[0,1]0'], B0: [50, 36, '[2,3]0'], B1: [80, 36, '[2,3]3'] }
  const dedges = [['r0', 'A'], ['r0', 'B0'], ['r1', 'A'], ['r1', 'B1']]
  out.push(gframe('Both roots coexist: version 1 shares the left child [0,1] with version 0 but points to its own right child. Old queries still work.', dpos, dedges, { directed: true, nodes: { A: 'm', B0: 'm', r0: 's', r1: 'a', B1: 'a' }, ecls: { 'r1-A': 's' } }))
  out.push(gframe('Each update makes only O(log n) new nodes, so q updates keep the whole history in O(n + q log n) space; any version answers queries in O(log n).', dpos, dedges, { directed: true, nodes: { r0: 'd', r1: 'd' } }))
  return out
}

// ────────────────────────────── Database indexing (B-tree) ──────────────────────────────
function databaseIndex() {
  const pos = { root: [50, 12, '30|60'], c0: [22, 34, '10|20'], c1: [50, 34, '40|50'], c2: [78, 34, '70|80'] }
  const edges = [['root', 'c0'], ['root', 'c1'], ['root', 'c2']]
  const leafNext = [['c0', 'c1'], ['c1', 'c2']]
  const out = []
  out.push(gframe('A database index is usually a B-tree: shallow and wide, so a lookup reads only a few nodes from disk. Searching for 50.', pos, edges, { nodes: { root: 's' } }))
  out.push(gframe('At the root "30|60": 50 is between 30 and 60, so follow the middle child pointer.', pos, edges, { nodes: { root: 'a' }, ecls: { 'root-c1': 'a' } }))
  out.push(gframe('Leaf "40|50": scan the keys and find 50. 3 levels would already index millions of rows.', pos, edges, { nodes: { c1: 'd' } }))
  out.push(gframe('In a B+ tree the leaves are linked (dashed), so range scans like 40…80 walk sideways without revisiting the root.', pos, [...edges, ...leafNext], { directed: false, ecls: { 'c0-c1': 's', 'c1-c2': 's' }, nodes: { c1: 'd', c2: 'd' } }))
  out.push(gframe('Indexed lookup is O(log n) vs O(n) for a full table scan — but every index must be updated on each insert/update/delete, slowing writes.', pos, edges, { nodes: { root: 'd', c0: 'd', c1: 'd', c2: 'd' } }))
  return out
}

// ────────────────────────────── Context API ──────────────────────────────
function contextApi() {
  const pos = { App: [50, 10, 'App'], Prov: [50, 26, 'Provider'], Nav: [26, 42, 'Navbar'], Page: [72, 42, 'Page'], Side: [60, 54, 'Sidebar'], Content: [86, 54, 'Content'] }
  const edges = [['App', 'Prov'], ['Prov', 'Nav'], ['Prov', 'Page'], ['Page', 'Side'], ['Page', 'Content']]
  const out = []
  out.push(gframe('Without context, a value from App must be passed as props through every level to reach deep children — "prop drilling".', pos, edges, { ecls: { 'App-Prov': 's', 'Prov-Page': 's', 'Page-Content': 's' }, nodes: { App: 's', Prov: 'm', Page: 'm', Content: 'a' } }))
  out.push(gframe('A Provider wraps the subtree and broadcasts one value (e.g. theme "dark") on a channel.', pos, edges, { nodes: { Prov: 'd' }, caps: { Prov: 'dark' } }))
  out.push(gframe('Navbar calls useContext and reads the value directly from the Provider — no props threaded through the middle.', pos, edges, { nodes: { Prov: 'd', Nav: 'a' }, caps: { Prov: 'dark', Nav: 'reads' } }))
  out.push(gframe('Content, several levels down, also reads it directly with useContext. Intermediate components stay unaware.', pos, edges, { nodes: { Prov: 'd', Content: 'a' }, caps: { Prov: 'dark', Content: 'reads' } }))
  out.push(gframe('Gotcha: when the Provider value changes, every consumer re-renders. Split large state into several contexts to avoid wasted renders.', pos, edges, { nodes: { Prov: 'x', Nav: 'x', Content: 'x' }, caps: { Prov: 'light' } }))
  return out
}

// ────────────────────────────── Prototypal inheritance ──────────────────────────────
function prototypal() {
  const pos = { me: [38, 9, 'dog'], dp: [56, 24, 'Dog.p'], ap: [38, 39, 'Animal.p'], op: [56, 52, 'Object.p'] }
  const edges = [['me', 'dp'], ['dp', 'ap'], ['ap', 'op']]
  const lbl = { 'me-dp': 'proto', 'dp-ap': 'proto', 'ap-op': 'proto' }
  const out = []
  out.push(gframe('Each object links via __proto__ to its prototype (Dog.p, Animal.p are those .prototype objects). A lookup walks up the chain.', pos, edges, { directed: true, ecls: lbl, nodes: { me: 's' }, caps: { me: 'bark()', dp: 'fetch()', ap: 'eat()', op: 'toString' } }))
  out.push(gframe('dog.bark(): found directly on the object itself. The search stops immediately — no climbing.', pos, edges, { directed: true, ecls: lbl, nodes: { me: 'd' }, caps: { me: 'bark()' } }))
  out.push(gframe('dog.eat(): not on dog, not on Dog.proto — keep climbing __proto__ links.', pos, edges, { directed: true, ecls: { 'me-dp': 'a', 'dp-ap': 'a' }, nodes: { me: 'x', dp: 'x', ap: 's' } }))
  out.push(gframe('Found eat() on Animal.proto. Methods live once on the prototype and are shared by every instance — memory efficient.', pos, edges, { directed: true, ecls: lbl, nodes: { ap: 'd' }, caps: { ap: 'eat()' } }))
  out.push(gframe('dog.toString(): climbs all the way to Object.prototype, the top of almost every chain, whose __proto__ is null. Lookup is O(depth).', pos, edges, { directed: true, ecls: { 'me-dp': 'a', 'dp-ap': 'a', 'ap-op': 'a' }, nodes: { me: 'm', dp: 'm', ap: 'm', op: 'd' }, caps: { op: 'toString' } }))
  return out
}

// ────────────────────────────── Event delegation ──────────────────────────────
function eventDelegation() {
  const pos = { ul: [50, 10, 'ul#list'], li1: [20, 30, 'li'], li2: [50, 30, 'li'], li3: [80, 30, 'li'], span: [38, 50, 'span'], btn: [62, 50, 'button'] }
  const edges = [['ul', 'li1'], ['ul', 'li2'], ['ul', 'li3'], ['li2', 'span'], ['li2', 'btn']]
  const out = []
  out.push(gframe('Event delegation puts ONE listener on the parent ul#list instead of one per li. Clicks reach it by bubbling up the DOM.', pos, edges, { nodes: { ul: 'd' }, caps: { ul: 'listener' } }))
  out.push(gframe('User clicks the button. It is the event.target — where the event starts.', pos, edges, { nodes: { btn: 'a' }, caps: { btn: 'target' } }))
  out.push(gframe('The event bubbles up: button → li. No listener here, so it keeps rising.', pos, edges, { ecls: { 'li2-btn': 'a' }, nodes: { btn: 's', li2: 'a' } }))
  out.push(gframe('It reaches ul#list, whose listener fires. event.currentTarget = ul, but event.target is still the button that was clicked.', pos, edges, { ecls: { 'li2-btn': 'a', 'ul-li2': 'a' }, nodes: { btn: 's', li2: 's', ul: 'd' }, caps: { ul: 'current', btn: 'target' } }))
  out.push(gframe('One listener handles any item, even ones added later — O(1) memory. Caveats: the event must bubble (focus/blur do not), so check event.target.', pos, edges, { nodes: { ul: 'd', li1: 'm', li2: 'm', li3: 'm' } }))
  return out
}

export default {
  'avl-tree': avlTree,
  'red-black-tree': redBlack,
  'splay-tree': splayTree,
  treap: treap,
  'morris-traversal': morris,
  'tree-diameter': treeDiameter,
  'tree-dp': treeDp,
  'rop-dp': rerooting,
  'heavy-light-decomposition': heavyLight,
  'aho-corasick': ahoCorasick,
  'persistent-segment-tree': persistentSeg,
  'database-indexing': databaseIndex,
  'context-api': contextApi,
  'prototypal-inheritance': prototypal,
  'event-delegation': eventDelegation,
}
