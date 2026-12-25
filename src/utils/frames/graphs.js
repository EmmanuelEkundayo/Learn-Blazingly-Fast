import { f, graph, inf } from './helpers.js'

/* Shared helpers ---------------------------------------------------------- */
// All-nodes-done class map
const allDone = (pos) => Object.fromEntries(Object.keys(pos).map((k) => [k, 'd']))
// Pop the index of the min-key entry from a [key, ...] array queue
const popMin = (q, key) => {
  let bi = 0
  for (let i = 1; i < q.length; i++) if (key(q[i]) < key(q[bi])) bi = i
  return q.splice(bi, 1)[0]
}

/* A* ---------------------------------------------------------------------- */
function astar() {
  const pos = { S: [12, 30, 'S'], A: [38, 13, 'A'], B: [38, 47, 'B'], C: [64, 13, 'C'], D: [64, 47, 'D'], T: [88, 30, 'T'] }
  const E = [['S', 'A', 2], ['S', 'B', 3], ['A', 'B', 2], ['A', 'C', 4], ['B', 'D', 1], ['C', 'D', 2], ['C', 'T', 3], ['D', 'T', 5]]
  const H = { S: 8, A: 6, B: 5, C: 3, D: 4, T: 0 }
  const adj = {}; Object.keys(pos).forEach((k) => (adj[k] = []))
  E.forEach(([u, v, w]) => { adj[u].push([v, w]); adj[v].push([u, w]) })
  const G = graph(pos, E, false)
  const dist = { S: 0 }, done = {}, prev = {}
  const caps = () => Object.fromEntries(Object.keys(pos).map((k) => [k, k in dist ? `f=${dist[k] + H[k]}` : `h=${H[k]}`]))
  const out = [f(`A* orders the frontier by f = g + h: g is the known cost from S, h an admissible estimate to T (shown h=). Start g(S)=0, f=${H.S}.`,
    { graph: G({ S: 'a' }, {}, caps()) })]
  const pq = [['S', H.S]]
  let path = null
  while (pq.length) {
    const [u] = popMin(pq, (e) => e[1])
    if (done[u]) continue
    done[u] = true
    if (u === 'T') { path = ['T']; let c = 'T'; while (prev[c] !== undefined) { c = prev[c]; path.unshift(c) } break }
    const relaxed = []
    for (const [v, w] of adj[u]) {
      if (done[v]) continue
      const ng = dist[u] + w
      if (!(v in dist) || ng < dist[v]) { dist[v] = ng; prev[v] = u; pq.push([v, ng + H[v]]); relaxed.push(v) }
    }
    const nc = Object.fromEntries(Object.keys(done).map((k) => [k, 'd'])); nc[u] = 'a'; relaxed.forEach((v) => (nc[v] = 's'))
    out.push(f(`Settle ${u} (f=${dist[u] + H[u]}, g=${dist[u]}). ${relaxed.length ? 'Relax ' + relaxed.map((v) => `${v}: f=${dist[v] + H[v]}`).join(', ') + '.' : 'No neighbour improves.'}`,
      { graph: G(nc, {}, caps()) }))
  }
  const pe = {}; for (let i = 0; i < path.length - 1; i++) pe[`${path[i]}-${path[i + 1]}`] = 'd'
  const nc = {}; path.forEach((k) => (nc[k] = 'd'))
  out.push(f(`T settled: shortest path ${path.join(' → ')} with cost ${dist.T}. A good heuristic steers the search at the goal, visiting far fewer nodes than Dijkstra. O(E log V).`,
    { graph: G(nc, pe, caps()) }))
  return out
}

/* Bellman-Ford ------------------------------------------------------------ */
function bellmanFord() {
  const pos = { S: [12, 30, 'S'], A: [38, 14, 'A'], B: [38, 46, 'B'], C: [66, 30, 'C'], D: [90, 30, 'D'] }
  const E = [['S', 'A', 4], ['S', 'B', 2], ['B', 'A', -1], ['A', 'C', 3], ['B', 'C', 7], ['C', 'D', 2]]
  const V = Object.keys(pos)
  const G = graph(pos, E, true)
  const d = { S: 0 }; V.forEach((k) => { if (!(k in d)) d[k] = Infinity })
  const caps = () => Object.fromEntries(V.map((k) => [k, `d=${inf(d[k])}`]))
  const out = [f('Bellman-Ford relaxes every edge V−1 = 4 times. After pass k, every shortest path using ≤ k edges is final. d(S)=0, the rest ∞.',
    { graph: G({ S: 'd' }, {}, caps()), vars: [['pass', 0]] })]
  for (let p = 1; p <= V.length - 1; p++) {
    let changed = false
    for (const [u, v, w] of E) {
      if (d[u] + w < d[v]) {
        const old = d[v]; d[v] = d[u] + w; changed = true
        out.push(f(`Pass ${p}: edge ${u}→${v} (w=${w}) lowers d(${v}) from ${inf(old)} to ${d[v]}.`,
          { graph: G({ [u]: 's', [v]: 'a' }, { [`${u}-${v}`]: 'a' }, caps()), vars: [['pass', p]] }))
      }
    }
    if (!changed) { out.push(f(`Pass ${p}: no edge improves, so all distances are final — stop early.`, { graph: G(allDone(pos), {}, caps()), vars: [['pass', p]] })); break }
  }
  out.push(f(`Result: A=${d.A} via S→B→A (beats the direct S→A=4), C=${d.C}, D=${d.D}. A relaxation on a V-th pass would reveal a negative cycle. O(VE).`,
    { graph: G(allDone(pos), {}, caps()), vars: [['pass', 'done']] }))
  return out
}

/* Bipartite check (2-colouring) ------------------------------------------ */
function bipartiteCheck() {
  const pos = { A: [20, 15, 'A'], B: [80, 15, 'B'], C: [80, 45, 'C'], D: [20, 45, 'D'], E: [50, 30, 'E'] }
  const E = [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['E', 'A'], ['E', 'C']]
  const adj = {}; Object.keys(pos).forEach((k) => (adj[k] = []))
  E.forEach(([u, v]) => { adj[u].push(v); adj[v].push(u) })
  const G = graph(pos, E, false)
  const color = {}
  const cls = () => Object.fromEntries(Object.keys(color).map((k) => [k, color[k] === 0 ? 's' : 'd']))
  const caps = () => Object.fromEntries(Object.keys(color).map((k) => [k, color[k] === 0 ? 'set 0' : 'set 1']))
  const out = [f('A graph is bipartite if its nodes split into two sets with every edge crossing between them. BFS-colour: each node gets the opposite colour of its parent.',
    { graph: G({}, {}) })]
  const q = ['A']; color.A = 0
  out.push(f('Start at A, put it in set 0.', { graph: G({ A: 'a' }, {}, caps()) }))
  while (q.length) {
    const u = q.shift()
    for (const v of adj[u]) {
      if (!(v in color)) {
        color[v] = color[u] ^ 1; q.push(v)
        const c = cls(); c[v] = 'a'
        out.push(f(`${u} is set ${color[u]}, so neighbour ${v} becomes set ${color[v]}.`, { graph: G(c, { [`${u}-${v}`]: 'a' }, caps()) }))
      }
    }
  }
  out.push(f('Every edge joins set 0 to set 1 — no two neighbours share a colour, so the graph is bipartite. A same-colour edge would mean an odd cycle. O(V+E).',
    { graph: G(cls(), {}, caps()) }))
  return out
}

/* Bipartite matching (augmenting paths) ----------------------------------- */
function bipartiteMatching() {
  const pos = { L1: [25, 13, 'L1'], L2: [25, 30, 'L2'], L3: [25, 47, 'L3'], R1: [75, 13, 'R1'], R2: [75, 30, 'R2'], R3: [75, 47, 'R3'] }
  const E = [['L1', 'R1'], ['L1', 'R2'], ['L2', 'R1'], ['L3', 'R2'], ['L3', 'R3']]
  const adj = { L1: ['R1', 'R2'], L2: ['R1'], L3: ['R2', 'R3'] }
  const G = graph(pos, E, false)
  const matchR = {} // right -> left
  const out = [f('Bipartite matching pairs left nodes with right nodes, each used once. We grow it with augmenting paths: DFS from a free left node to a free right node.',
    { graph: G({}, {}) })]
  const matchEdges = () => { const m = {}; Object.entries(matchR).forEach(([r, l]) => (m[`${l}-${r}`] = 'd')); return m }
  const nodeCls = () => { const n = {}; Object.entries(matchR).forEach(([r, l]) => { n[r] = 'd'; n[l] = 'd' }); return n }
  const tryAug = (u, seen) => {
    for (const v of adj[u]) {
      if (seen[v]) continue
      seen[v] = true
      if (!(v in matchR) || tryAug(matchR[v], seen)) { matchR[v] = u; return true }
    }
    return false
  }
  for (const u of ['L1', 'L2', 'L3']) {
    const before = { ...matchR }
    const ok = tryAug(u, {})
    const n = nodeCls(); n[u] = 'a'
    const moved = Object.keys(matchR).filter((r) => matchR[r] !== before[r])
    out.push(f(`Augment from ${u}: ${ok ? 'found a path, matching grows to ' + Object.keys(matchR).length + '. ' + (moved.length > 1 ? 'An earlier match was re-routed to free a slot.' : `Paired ${u}.`) : 'no free path, matching unchanged.'}`,
      { graph: G(n, matchEdges()) }))
  }
  out.push(f(`Maximum matching has ${Object.keys(matchR).length} edges: ${Object.entries(matchR).map(([r, l]) => `${l}-${r}`).join(', ')}. Each augmenting path adds one edge. O(VE).`,
    { graph: G(nodeCls(), matchEdges()) }))
  return out
}

/* Git branching strategies (commit DAG) ----------------------------------- */
function branchStrategies() {
  const pos = { m0: [12, 16, 'm0'], m1: [34, 16, 'm1'], m2: [56, 16, 'm2'], mg: [84, 16, 'mg'], f1: [45, 45, 'f1'], f2: [67, 45, 'f2'] }
  const all = [['m1', 'm0'], ['m2', 'm1'], ['f1', 'm1'], ['f2', 'f1'], ['mg', 'm2'], ['mg', 'f2']]
  const G = (ns, es, edges) => graph(pos, edges, true)(ns, es, { m0: 'main', m1: 'main', m2: 'main', mg: 'main', f1: 'feat', f2: 'feat' })
  const out = []
  out.push(f('A branching strategy coordinates how a team integrates code. main is the protected, always-deployable line; direct commits to it are blocked.',
    { graph: G({ m0: 'd', m1: 'd' }, {}, [['m1', 'm0']]) }))
  out.push(f('A developer branches a short-lived feature branch off main (git checkout -b). Edges point from a commit to its parent.',
    { graph: G({ m0: 'd', m1: 'd', f1: 'a' }, { 'f1-m1': 'a' }, [['m1', 'm0'], ['f1', 'm1']]) }))
  out.push(f('Work happens as isolated commits on the feature branch, while main keeps moving independently (m2).',
    { graph: G({ m0: 'd', m1: 'd', m2: 's', f1: 'a', f2: 'a' }, { 'f2-f1': 'a' }, [['m1', 'm0'], ['m2', 'm1'], ['f1', 'm1'], ['f2', 'f1']]) }))
  out.push(f('A pull request opens: CI runs and the team reviews the feature commits before they can reach main.',
    { graph: G({ m2: 's', f1: 's', f2: 's' }, { 'f1-m1': 's', 'f2-f1': 's' }, [['m1', 'm0'], ['m2', 'm1'], ['f1', 'm1'], ['f2', 'f1']]) }))
  out.push(f('On approval the branch merges into main. The merge commit mg has two parents (m2 and f2), recording both histories.',
    { graph: G({ mg: 'a' }, { 'mg-m2': 'a', 'mg-f2': 'a' }, all) }))
  out.push(f('Result: main stays linear and deployable while features develop in parallel. Short-lived branches + PR review keep integration cheap: O(C) commits to merge.',
    { graph: G(allDone(pos), { 'mg-m2': 'd', 'mg-f2': 'd' }, all) }))
  return out
}

/* Bridges & articulation points ------------------------------------------- */
function bridges() {
  const pos = { 0: [15, 15, '0'], 1: [15, 45, '1'], 2: [40, 30, '2'], 3: [65, 30, '3'], 4: [88, 15, '4'], 5: [88, 45, '5'] }
  const E = [['0', '1'], ['1', '2'], ['2', '0'], ['2', '3'], ['3', '4'], ['4', '5'], ['5', '3']]
  const adj = {}; Object.keys(pos).forEach((k) => (adj[k] = []))
  E.forEach(([u, v]) => { adj[u].push(v); adj[v].push(u) })
  const G = graph(pos, E, false)
  const disc = {}, low = {}, bridgesF = [], arts = new Set()
  let t = 0
  const out = [f('Tarjan-style DFS records disc[u] (discovery time) and low[u] (earliest node reachable from u\'s subtree via a back-edge). Shown as disc/low.',
    { graph: G({}, {}) })]
  const caps = () => Object.fromEntries(Object.keys(disc).map((k) => [k, `${disc[k]}/${low[k]}`]))
  const dfs = (u, parent) => {
    disc[u] = low[u] = ++t
    let kids = 0
    out.push(f(`Visit ${u}: set disc=low=${t}.`, { graph: G({ ...Object.fromEntries(Object.keys(disc).map((k) => [k, 'd'])), [u]: 'a' }, {}, caps()) }))
    for (const v of adj[u]) {
      if (!(v in disc)) {
        kids++; dfs(v, u); low[u] = Math.min(low[u], low[v])
        if (low[v] > disc[u]) { bridgesF.push(`${u}-${v}`); out.push(f(`Edge ${u}–${v} is a bridge: low[${v}]=${low[v]} > disc[${u}]=${disc[u]}, so no back-edge bypasses it.`, { graph: G({ [u]: 'a', [v]: 'a' }, { [`${u}-${v}`]: 'd' }, caps()) })) }
        if ((parent !== null && low[v] >= disc[u])) arts.add(u)
      } else if (v !== parent) {
        low[u] = Math.min(low[u], disc[v])
        out.push(f(`Back-edge ${u}→${v}: low[${u}] = min(low, disc[${v}]=${disc[v]}) = ${low[u]}.`, { graph: G({ [u]: 'a', [v]: 's' }, { [`${u}-${v}`]: 's' }, caps()) }))
      }
    }
    if (parent === null && kids >= 2) arts.add(u)
  }
  dfs('0', null)
  const be = {}; bridgesF.forEach((e) => (be[e] = 'd'))
  const nc = allDone(pos); arts.forEach((a) => (nc[a] = 'a'))
  out.push(f(`Bridges: ${bridgesF.join(', ')}. Articulation points: ${[...arts].sort().join(', ')}. Removing either disconnects the graph. One DFS finds all of them: O(V+E).`,
    { graph: G(nc, be, caps()) }))
  return out
}

/* Consistent hashing ------------------------------------------------------ */
function consistentHashing() {
  const ids = ['S1', 'k1', 'k2', 'S2', 'k3', 'S3', 'k4', 'S4']
  const isSrv = (id) => id[0] === 'S'
  const pos = {}
  ids.forEach((id, i) => { const a = (-90 + i * 45) * Math.PI / 180; pos[id] = [+(50 + 22 * Math.cos(a)).toFixed(1), +(30 + 22 * Math.sin(a)).toFixed(1), id] })
  const ring = ids.map((id, i) => [id, ids[(i + 1) % ids.length]])
  // clockwise = increasing index; a key maps to the first server at a higher index (wrap)
  const target = (key, servers) => {
    const i = ids.indexOf(key)
    for (let s = 1; s <= ids.length; s++) { const c = ids[(i + s) % ids.length]; if (servers.includes(c)) return c }
  }
  const S3set = ['S1', 'S2', 'S3']
  const G = (ns, caps) => graph(pos, ring, false)(ns, {}, caps)
  const base = () => { const n = {}; ids.forEach((id) => (n[id] = isSrv(id) ? 'd' : 's')); n.S4 = 'm'; return n }
  const capsFor = (servers) => Object.fromEntries(ids.filter((id) => !isSrv(id)).map((k) => [k, servers.includes('S4') || k !== undefined ? `→${target(k, servers)}` : '']))
  const out = [f('Keys and servers hash onto one ring. A key is owned by the first server found walking clockwise. S4 (dashed) will join later.',
    { graph: G(base(), capsFor(S3set)) })]
  for (const k of ['k1', 'k2', 'k3', 'k4']) {
    const n = base(); n[k] = 'a'
    out.push(f(`${k} hashes onto the ring; the next server clockwise is ${target(k, S3set)}, so ${k} lives on ${target(k, S3set)}.`, { graph: G(n, capsFor(S3set)) }))
  }
  const all4 = ['S1', 'S2', 'S3', 'S4']
  const n = {}; ids.forEach((id) => (n[id] = isSrv(id) ? 'd' : 's')); n.S4 = 'a'
  out.push(f('Add server S4 onto the ring between k4 and S1. Only keys in the arc just before S4 can change owner.', { graph: G(n, capsFor(all4)) }))
  const moved = ['k1', 'k2', 'k3', 'k4'].filter((k) => target(k, S3set) !== target(k, all4))
  const n2 = {}; ids.forEach((id) => (n2[id] = isSrv(id) ? 'd' : 's')); n2.S4 = 'd'; moved.forEach((k) => (n2[k] = 'a'))
  out.push(f(`Only ${moved.join(', ')} remaps — from ${target(moved[0], S3set)} to S4. Every other key keeps its server.`, { graph: G(n2, capsFor(all4)) }))
  out.push(f('Adding or removing a server moves only the keys in one arc, about K/S of them, instead of rehashing everything. Lookup is O(log S) on the ring.',
    { graph: G({ ...base(), S4: 'd' }, capsFor(all4)) }))
  return out
}

/* Cycle detection — directed (3-colour DFS) ------------------------------- */
function cycleDirected() {
  const pos = { 0: [20, 30, '0'], 1: [50, 13, '1'], 2: [50, 47, '2'], 3: [85, 47, '3'] }
  const E = [['0', '1'], ['1', '2'], ['2', '0'], ['2', '3']]
  const adj = { 0: ['1'], 1: ['2'], 2: ['0', '3'], 3: [] }
  const G = graph(pos, E, true)
  const C = {} // W(absent)=white, G=gray, B=black
  const caps = () => Object.fromEntries(Object.keys(pos).map((k) => [k, C[k] || 'W']))
  const cls = () => Object.fromEntries(Object.keys(C).map((k) => [k, C[k] === 'G' ? 'a' : 'd']))
  const out = [f('3-colour DFS on a directed graph: WHITE unvisited, GRAY on the current path, BLACK fully done. An edge to a GRAY node is a back-edge → a cycle.',
    { graph: G({}, {}, caps()) })]
  let found = null
  const dfs = (u) => {
    C[u] = 'G'
    out.push(f(`Enter ${u}: mark GRAY (it is on the current DFS path).`, { graph: G({ ...cls(), [u]: 'a' }, {}, caps()) }))
    for (const v of adj[u]) {
      if (found) return
      if (!C[v]) { out.push(f(`${u}→${v}: ${v} is WHITE, recurse into it.`, { graph: G({ ...cls(), [u]: 'a', [v]: 's' }, { [`${u}-${v}`]: 'a' }, caps()) })); dfs(v) }
      else if (C[v] === 'G') { found = `${u}→${v}`; out.push(f(`${u}→${v}: ${v} is GRAY — a back-edge. The graph has a cycle 0→1→2→0.`, { graph: G({ ...cls(), [u]: 'a', [v]: 'a' }, { [`${u}-${v}`]: 'd' }, caps()) })); return }
    }
    if (!found) { C[u] = 'B'; out.push(f(`Finish ${u}: mark BLACK.`, { graph: G(cls(), {}, caps()) })) }
  }
  dfs('0')
  out.push(f('A back-edge to a GRAY ancestor proves a directed cycle exists. With no GRAY hit the graph would be a DAG. Single DFS: O(V+E).',
    { graph: G({ ...cls(), 0: 'a', 1: 'a', 2: 'a' }, { '2-0': 'd' }, caps()) }))
  return out
}

/* Cycle detection — undirected (DFS + parent) ----------------------------- */
function cycleUndirected() {
  const pos = { 0: [15, 30, '0'], 1: [40, 30, '1'], 2: [62, 15, '2'], 3: [62, 45, '3'], 4: [88, 45, '4'] }
  const E = [['0', '1'], ['1', '2'], ['2', '3'], ['3', '1'], ['3', '4']]
  const adj = {}; Object.keys(pos).forEach((k) => (adj[k] = []))
  E.forEach(([u, v]) => { adj[u].push(v); adj[v].push(u) })
  const G = graph(pos, E, false)
  const seen = {}, par = {}
  const out = [f('DFS an undirected graph tracking each node\'s parent. If DFS meets an already-visited node that is NOT the parent, that edge closes a cycle.',
    { graph: G({}, {}) })]
  let found = null
  const dfs = (u, p) => {
    seen[u] = true; par[u] = p
    out.push(f(`Visit ${u}${p ? ` (came from ${p})` : ' (root)'}.`, { graph: G({ ...Object.fromEntries(Object.keys(seen).map((k) => [k, 'd'])), [u]: 'a' }, {}) }))
    for (const v of adj[u]) {
      if (found) return
      if (!seen[v]) dfs(v, u)
      else if (v !== p) { found = `${u}-${v}`; out.push(f(`From ${u} we reach ${v}, already visited and not the parent (${p}) — edge ${u}–${v} closes cycle 1→2→3→1.`, { graph: G({ [u]: 'a', [v]: 'a' }, { [`${u}-${v}`]: 'd' }) })) }
    }
  }
  dfs('0', null)
  out.push(f('The non-tree edge 3–1 reaches an ancestor, so a cycle exists. Union-Find gives the same answer by unioning edge endpoints: O(V+E).',
    { graph: G({ 1: 'a', 2: 'a', 3: 'a' }, { '3-1': 'd', '1-2': 's', '2-3': 's' }) }))
  return out
}

/* Dijkstra ---------------------------------------------------------------- */
function dijkstra() {
  const pos = { S: [12, 30, 'S'], A: [40, 15, 'A'], B: [40, 45, 'B'], C: [68, 30, 'C'], T: [90, 30, 'T'] }
  const E = [['S', 'A', 2], ['S', 'B', 5], ['A', 'B', 1], ['A', 'C', 7], ['B', 'C', 3], ['C', 'T', 2]]
  const adj = {}; Object.keys(pos).forEach((k) => (adj[k] = []))
  E.forEach(([u, v, w]) => { adj[u].push([v, w]); adj[v].push([u, w]) })
  const G = graph(pos, E, false)
  const dist = { S: 0 }, done = {}, prev = {}
  const caps = () => Object.fromEntries(Object.keys(pos).map((k) => [k, `d=${k in dist ? dist[k] : '∞'}`]))
  const out = [f('Dijkstra settles the closest unsettled node each step, using a min-heap keyed on distance. d(S)=0, the rest ∞. Needs non-negative weights.',
    { graph: G({ S: 'a' }, {}, caps()) })]
  const pq = [['S', 0]]
  while (pq.length) {
    const [u] = popMin(pq, (e) => e[1])
    if (done[u]) continue
    done[u] = true
    const relaxed = []
    for (const [v, w] of adj[u]) {
      if (done[v]) continue
      const ng = dist[u] + w
      if (!(v in dist) || ng < dist[v]) { dist[v] = ng; prev[v] = u; pq.push([v, ng]); relaxed.push([v, w]) }
    }
    const nc = Object.fromEntries(Object.keys(done).map((k) => [k, 'd'])); nc[u] = 'a'; relaxed.forEach(([v]) => (nc[v] = 's'))
    out.push(f(`Settle ${u} at distance ${dist[u]} — now final. ${relaxed.length ? 'Relax ' + relaxed.map(([v, w]) => `${v}=${dist[u]}+${w}=${dist[v]}`).join(', ') + '.' : 'Nothing to relax.'}`,
      { graph: G(nc, {}, caps()) }))
  }
  const path = ['T']; let c = 'T'; while (prev[c] !== undefined) { c = prev[c]; path.unshift(c) }
  const pe = {}; for (let i = 0; i < path.length - 1; i++) pe[`${path[i]}-${path[i + 1]}`] = 'd'
  out.push(f(`Shortest S→T = ${dist.T} along ${path.join(' → ')}. Once settled a node is never cheaper later — which is why negative edges break Dijkstra. O((V+E) log V).`,
    { graph: G(allDone(pos), pe, caps()) }))
  return out
}

/* DP on DAG --------------------------------------------------------------- */
function dpOnGraphs() {
  const pos = { A: [12, 30, 'A'], B: [40, 15, 'B'], C: [40, 45, 'C'], D: [68, 30, 'D'], E: [90, 45, 'E'] }
  const E = [['A', 'B', 3], ['A', 'C', 2], ['B', 'D', 4], ['C', 'D', 1], ['C', 'E', 5], ['D', 'E', 2]]
  const order = ['A', 'B', 'C', 'D', 'E']
  const pre = {}; order.forEach((k) => (pre[k] = []))
  E.forEach(([u, v, w]) => pre[v].push([u, w]))
  const G = graph(pos, E, true)
  const dp = {}, from = {}
  const caps = () => Object.fromEntries(order.map((k) => [k, `dp=${k in dp ? dp[k] : '?'}`]))
  const out = [f('On a DAG, process nodes in topological order so every predecessor is final first. dp[v] = longest-path cost that ends at v. dp[A]=0.',
    { graph: G({ A: 'a' }, {}, { ...caps(), A: 'dp=0' }) })]
  dp.A = 0
  for (const v of order) {
    if (v === 'A') continue
    let best = -Infinity, bu = null
    for (const [u, w] of pre[v]) if (dp[u] + w > best) { best = dp[u] + w; bu = u }
    dp[v] = best; from[v] = bu
    out.push(f(`dp[${v}] = max over predecessors: ${pre[v].map(([u, w]) => `dp[${u}]+${w}=${dp[u] + w}`).join(', ')} = ${dp[v]} (via ${bu}).`,
      { graph: G({ [v]: 'a', [bu]: 's' }, { [`${bu}-${v}`]: 'a' }, caps()) }))
  }
  const path = ['E']; let c = 'E'; while (from[c]) { c = from[c]; path.unshift(c) }
  const pe = {}; for (let i = 0; i < path.length - 1; i++) pe[`${path[i]}-${path[i + 1]}`] = 'd'
  out.push(f(`Longest path ends at E with cost ${dp.E}: ${path.join(' → ')}. Topological order makes each dp[v] a single pass over in-edges. O(V+E).`,
    { graph: G(allDone(pos), pe, caps()) }))
  return out
}

/* Eulerian path / circuit (Hierholzer) ------------------------------------ */
function eulerPath() {
  const pos = { 0: [15, 15, '0'], 1: [15, 45, '1'], 2: [45, 30, '2'], 3: [75, 15, '3'], 4: [75, 45, '4'] }
  const E = [['0', '1'], ['1', '2'], ['2', '0'], ['2', '3'], ['3', '4'], ['4', '2']]
  const deg = {}; Object.keys(pos).forEach((k) => (deg[k] = 0))
  E.forEach(([u, v]) => { deg[u]++; deg[v]++ })
  const G = graph(pos, E, false)
  const out = [f('An Eulerian circuit uses every edge exactly once and returns to start. It exists iff the graph is connected and every vertex has even degree.',
    { graph: G({}, {}, Object.fromEntries(Object.keys(pos).map((k) => [k, `deg ${deg[k]}`]))) })]
  out.push(f(`Degrees: ${Object.entries(deg).map(([k, d]) => `${k}=${d}`).join(', ')}. All even (node 2 has degree 4), so a circuit exists; pick start 0.`,
    { graph: G({ 2: 's' }, {}, Object.fromEntries(Object.keys(pos).map((k) => [k, `deg ${deg[k]}`]))) }))
  // Hierholzer
  const adj = {}; Object.keys(pos).forEach((k) => (adj[k] = []))
  E.forEach(([u, v], i) => { adj[u].push([v, i]); adj[v].push([u, i]) })
  const used = Array(E.length).fill(false), stack = ['0'], circuit = []
  while (stack.length) {
    const u = stack[stack.length - 1]; let adv = false
    while (adj[u].length) { const [w, ei] = adj[u].pop(); if (!used[ei]) { used[ei] = true; stack.push(String(w)); adv = true; break } }
    if (!adv) circuit.push(stack.pop())
  }
  circuit.reverse()
  const ec = {}
  for (let i = 0; i < circuit.length - 1; i++) {
    ec[`${circuit[i]}-${circuit[i + 1]}`] = 'd'
    out.push(f(`Hierholzer walks edges, splicing sub-tours. Step ${i + 1}: traverse ${circuit[i]}–${circuit[i + 1]}.`,
      { graph: G({ [circuit[i]]: 'd', [circuit[i + 1]]: 'a' }, { ...ec }, Object.fromEntries(Object.keys(pos).map((k) => [k, `deg ${deg[k]}`]))) }))
  }
  out.push(f(`Circuit ${circuit.join('→')} uses all ${E.length} edges once and returns to 0. Exactly two odd-degree vertices would give an open Eulerian path instead. O(V+E).`,
    { graph: G(allDone(pos), ec, {}) }))
  return out
}

/* Git internals: the DAG -------------------------------------------------- */
function gitDag() {
  const pos = { C1: [15, 18, 'a1f'], C2: [38, 18, 'b2e'], C3: [61, 18, 'c3d'], CM: [84, 18, 'd4c'], C4: [50, 45, 'e5b'], C5: [73, 45, 'f6a'] }
  const E = [['C2', 'C1'], ['C3', 'C2'], ['C4', 'C2'], ['C5', 'C4'], ['CM', 'C3'], ['CM', 'C5']]
  const caps = { C1: 'main', C2: 'main', C3: 'main', CM: 'main', C4: 'feat', C5: 'feat' }
  const G = (ns, es, edges) => graph(pos, edges, true)(ns, es, caps)
  const out = []
  out.push(f('Git stores history as a DAG of objects. Each commit (labelled by its SHA-1) points to its parent commit — arrows run backwards in time.',
    { graph: G({ C1: 'd', C2: 'd' }, { 'C2-C1': 'd' }, [['C2', 'C1']]) }))
  out.push(f('New commits on main append to the tip: c3d\'s parent is b2e. A commit\'s SHA is a hash of its content plus its parent, so history is tamper-evident.',
    { graph: G({ C1: 'd', C2: 'd', C3: 'a' }, { 'C3-C2': 'a' }, [['C2', 'C1'], ['C3', 'C2']]) }))
  out.push(f('A feature branch commits off b2e: e5b and f6a share ancestor b2e but form a separate line — no data is copied, just new parent pointers.',
    { graph: G({ C4: 'a', C5: 'a' }, { 'C4-C2': 'a', 'C5-C4': 'a' }, [['C2', 'C1'], ['C3', 'C2'], ['C4', 'C2'], ['C5', 'C4']]) }))
  out.push(f('A merge commit d4c has TWO parents — c3d (main) and f6a (feature) — tying the branches together while keeping both histories intact.',
    { graph: G({ CM: 'a', C3: 's', C5: 's' }, { 'CM-C3': 'a', 'CM-C5': 'a' }, E) }))
  out.push(f('The result is an acyclic graph: follow parents to replay any history, and a SHA names a commit and everything reachable from it. Commit creation is O(1).',
    { graph: G(allDone(pos), { 'CM-C3': 'd', 'CM-C5': 'd' }, E) }))
  return out
}

/* Johnson's algorithm ----------------------------------------------------- */
function johnsons() {
  const pos = { q: [12, 30, 'q'], A: [40, 14, 'A'], B: [72, 14, 'B'], C: [72, 46, 'C'] }
  const real = [['A', 'B', 4], ['B', 'C', -2], ['A', 'C', 3]]
  const qEdges = [['q', 'A', 0], ['q', 'B', 0], ['q', 'C', 0]]
  const G = (edges) => graph(pos, edges, true)
  // Bellman-Ford from q
  const V = ['q', 'A', 'B', 'C']
  const h = { q: 0, A: Infinity, B: Infinity, C: Infinity }
  const allE = [...qEdges, ...real]
  for (let i = 0; i < V.length - 1; i++) for (const [u, v, w] of allE) if (h[u] + w < h[v]) h[v] = h[u] + w
  const hcaps = Object.fromEntries(['A', 'B', 'C'].map((k) => [k, `h=${h[k]}`]))
  const out = []
  out.push(f('Johnson finds all-pairs shortest paths with one negative edge (B→C = −2). Dijkstra alone can\'t handle negatives, so first reweight them away.',
    { graph: G(real)({ A: 'd', B: 'd', C: 'd' }, { 'B-C': 's' }) }))
  out.push(f('Add a virtual node q with a 0-weight edge to every vertex. q can\'t create a negative cycle, so Bellman-Ford from q is safe.',
    { graph: G(allE)({ q: 'a' }, { 'q-A': 'a', 'q-B': 'a', 'q-C': 'a' }) }))
  out.push(f(`Bellman-Ford from q gives potentials h: h(A)=${h.A}, h(B)=${h.B}, h(C)=${h.C} (the cheapest cost q can reach each node).`,
    { graph: G(allE)({ q: 'd', A: 'd', B: 'd', C: 'd' }, {}, hcaps) }))
  const rl = Object.fromEntries(real.map(([u, v, w]) => [`${u}-${v}`, `${w + h[u] - h[v]}`]))
  out.push(f(`Reweight each edge w(u,v)+h(u)−h(v): A→B=${4 + h.A - h.B}, B→C=${-2 + h.B - h.C}, A→C=${3 + h.A - h.C}. All ≥ 0 now, and shortest paths are preserved.`,
    { graph: graph(pos, real, true)({ A: 'd', B: 'd', C: 'd' }, { 'B-C': 'd' }, hcaps, rl) }))
  out.push(f('Run Dijkstra from every vertex on the non-negative graph, then undo the shift: dist(u,v) = dist\'(u,v) − h(u) + h(v). O(V·E + V² log V).',
    { graph: graph(pos, real, true)({ A: 'a', B: 'd', C: 'd' }, { 'A-B': 'd', 'B-C': 'd' }, hcaps, rl) }))
  return out
}

/* Kosaraju's SCC ---------------------------------------------------------- */
function kosaraju() {
  const pos = { A: [18, 15, 'A'], B: [18, 45, 'B'], C: [42, 30, 'C'], D: [68, 30, 'D'], E: [90, 30, 'E'] }
  const E = [['A', 'B'], ['B', 'C'], ['C', 'A'], ['C', 'D'], ['D', 'E'], ['E', 'D']]
  const adj = {}, radj = {}; Object.keys(pos).forEach((k) => { adj[k] = []; radj[k] = [] })
  E.forEach(([u, v]) => { adj[u].push(v); radj[v].push(u) })
  const G = graph(pos, E, true)
  const out = [f('Kosaraju finds strongly connected components (SCCs) with two DFS passes. Pass 1: DFS the graph and push nodes by finish time.',
    { graph: G({}, {}) })]
  const seen = {}, orderStack = []
  const dfs1 = (u) => { seen[u] = true; for (const v of adj[u]) if (!seen[v]) dfs1(v); orderStack.push(u) }
  for (const s of Object.keys(pos)) if (!seen[s]) dfs1(s)
  out.push(f(`Pass 1 finish order (last finished on top): ${[...orderStack].reverse().join(', ')}.`,
    { graph: G(allDone(pos), {}) }))
  const seen2 = {}, comp = {}
  let ci = 0
  const palette = ['a', 's', 'd']
  for (let i = orderStack.length - 1; i >= 0; i--) {
    const s = orderStack[i]
    if (seen2[s]) continue
    const members = []
    const dfs2 = (u) => { seen2[u] = true; comp[u] = ci; members.push(u); for (const v of radj[u]) if (!seen2[v]) dfs2(v) }
    dfs2(s)
    const ns = {}; Object.keys(comp).forEach((k) => (ns[k] = palette[comp[k] % 3]))
    out.push(f(`Pass 2 on the transposed graph from ${s}: this DFS tree is one SCC = {${members.join(', ')}}.`,
      { graph: G(ns, {}) }))
    ci++
  }
  const ns = {}; Object.keys(comp).forEach((k) => (ns[k] = palette[comp[k] % 3]))
  out.push(f(`Found ${ci} SCCs: {A,B,C} (a 3-cycle) and {D,E} (D⇄E). Reversing edges keeps SCCs but splits the cross-links, so each pass-2 tree is exactly one SCC. O(V+E).`,
    { graph: G(ns, {}) }))
  return out
}

/* Kruskal's MST ----------------------------------------------------------- */
function kruskals() {
  const pos = { A: [15, 30, 'A'], B: [42, 14, 'B'], C: [42, 46, 'C'], D: [70, 30, 'D'], E: [92, 30, 'E'] }
  const E = [['A', 'B', 1], ['A', 'C', 4], ['B', 'C', 3], ['B', 'D', 2], ['C', 'D', 5], ['D', 'E', 6]]
  const G = graph(pos, E, false)
  const sorted = [...E].sort((a, b) => a[2] - b[2])
  const par = {}; Object.keys(pos).forEach((k) => (par[k] = k))
  const find = (x) => (par[x] === x ? x : (par[x] = find(par[x])))
  const out = [f(`Kruskal sorts every edge by weight, then adds each one unless it would form a cycle (checked with Union-Find). Sorted: ${sorted.map((e) => e[2]).join(' ≤ ')}.`,
    { graph: G({}, {}) })]
  const accepted = {}, rejected = {}
  let w = 0, cnt = 0
  for (const [u, v, wt] of sorted) {
    const ru = find(u), rv = find(v)
    if (ru !== rv) { par[ru] = rv; accepted[`${u}-${v}`] = 'd'; w += wt; cnt++
      out.push(f(`Edge ${u}–${v} (w=${wt}): endpoints in different components → add it. MST now has ${cnt} edge${cnt > 1 ? 's' : ''}, weight ${w}.`,
        { graph: G(allDone(pos), { ...accepted, [`${u}-${v}`]: 'a' }) }))
    } else { rejected[`${u}-${v}`] = 'x'
      out.push(f(`Edge ${u}–${v} (w=${wt}): both ends already connected → skip, it would make a cycle.`,
        { graph: G(allDone(pos), { ...accepted, ...rejected, [`${u}-${v}`]: 'x' }) }))
    }
  }
  out.push(f(`MST = ${Object.keys(accepted).join(', ')}, total weight ${w}, using V−1 = 4 edges. Sorting dominates the cost: O(E log E).`,
    { graph: G(allDone(pos), accepted) }))
  return out
}

/* Network flow — Ford-Fulkerson / Edmonds-Karp ---------------------------- */
function networkFlow() {
  const pos = { S: [12, 30, 'S'], A: [45, 15, 'A'], B: [45, 45, 'B'], T: [88, 30, 'T'] }
  const capE = [['S', 'A', 4], ['S', 'B', 2], ['A', 'B', 3], ['A', 'T', 3], ['B', 'T', 4]]
  const cap = {}, res = {}
  Object.keys(pos).forEach((k) => { cap[k] = {}; res[k] = {} })
  capE.forEach(([u, v, c]) => { cap[u][v] = c; res[u][v] = c; res[v][u] = res[v][u] || 0 })
  const G = graph(pos, capE, true)
  const labels = () => Object.fromEntries(capE.map(([u, v, c]) => [`${u}-${v}`, `${c - res[u][v]}/${c}`]))
  const out = [f('Max-flow pushes as much from S to T as capacities allow. Labels read flow/capacity, all starting 0/c. Repeatedly find an augmenting path with spare room.',
    { graph: G({ S: 'a', T: 'a' }, {}, {}, labels()) })]
  const bfs = () => {
    const prev = { S: null }, q = ['S']
    while (q.length) { const u = q.shift(); for (const v in res[u]) if (!(v in prev) && res[u][v] > 0) { prev[v] = u; if (v === 'T') { q.length = 0; break } q.push(v) } }
    if (!('T' in prev)) return null
    const path = ['T']; let c = 'T'; while (prev[c] !== null) { c = prev[c]; path.unshift(c) }
    return path
  }
  let total = 0, path
  while ((path = bfs())) {
    let bottle = Infinity
    for (let i = 0; i < path.length - 1; i++) bottle = Math.min(bottle, res[path[i]][path[i + 1]])
    for (let i = 0; i < path.length - 1; i++) { res[path[i]][path[i + 1]] -= bottle; res[path[i + 1]][path[i]] += bottle }
    total += bottle
    const ec = {}; for (let i = 0; i < path.length - 1; i++) ec[`${path[i]}-${path[i + 1]}`] = 'a'
    const nc = {}; path.forEach((k) => (nc[k] = 'a'))
    out.push(f(`Augmenting path ${path.join('→')} has spare ${bottle}; push ${bottle} units. Total flow = ${total}.`,
      { graph: G(nc, ec, {}, labels()) }))
  }
  out.push(f(`No augmenting path remains: max flow = ${total}, matching the min cut (S→A plus S→B = 4+2). Edmonds-Karp uses BFS paths: O(VE²).`,
    { graph: G({ S: 'd', T: 'd' }, {}, {}, labels()) }))
  return out
}

/* Prim's MST -------------------------------------------------------------- */
function prims() {
  const pos = { A: [15, 30, 'A'], B: [42, 14, 'B'], C: [42, 46, 'C'], D: [70, 30, 'D'], E: [92, 46, 'E'] }
  const E = [['A', 'B', 2], ['A', 'C', 3], ['B', 'C', 1], ['B', 'D', 4], ['C', 'D', 5], ['D', 'E', 2], ['C', 'E', 6]]
  const adj = {}; Object.keys(pos).forEach((k) => (adj[k] = []))
  E.forEach(([u, v, w]) => { adj[u].push([v, w]); adj[v].push([u, w]) })
  const G = graph(pos, E, false)
  const inTree = { A: true }
  const treeEdges = {}
  const out = [f('Prim grows one MST from a start node, repeatedly taking the cheapest edge that crosses from the tree to a node outside it. Start with just A.',
    { graph: G({ A: 'a' }, {}) })]
  let w = 0
  const key = (e) => e[2]
  while (Object.keys(inTree).length < Object.keys(pos).length) {
    // gather crossing edges
    const crossing = []
    for (const u of Object.keys(inTree)) for (const [v, wt] of adj[u]) if (!inTree[v]) crossing.push([u, v, wt])
    const [cu, cv, cw] = crossing.reduce((a, b) => (key(b) < key(a) ? b : a))
    inTree[cv] = true; treeEdges[`${cu}-${cv}`] = 'd'; w += cw
    const se = {}; crossing.forEach(([u, v]) => (se[`${u}-${v}`] = 's'))
    const nc = Object.fromEntries(Object.keys(inTree).map((k) => [k, 'd'])); nc[cv] = 'a'
    out.push(f(`Cheapest crossing edge is ${cu}–${cv} (w=${cw}); add ${cv} to the tree. Tree weight ${w}.`,
      { graph: G(nc, { ...se, ...treeEdges, [`${cu}-${cv}`]: 'a' }) }))
  }
  out.push(f(`MST complete: ${Object.keys(treeEdges).join(', ')}, total weight ${w}. A min-heap of crossing edges makes each step fast: O((V+E) log V).`,
    { graph: G(allDone(pos), treeEdges) }))
  return out
}

/* Tarjan's SCC ------------------------------------------------------------ */
function tarjans() {
  const pos = { A: [18, 15, 'A'], B: [18, 45, 'B'], C: [42, 30, 'C'], D: [68, 30, 'D'], E: [90, 30, 'E'] }
  const E = [['A', 'B'], ['B', 'C'], ['C', 'A'], ['C', 'D'], ['D', 'E'], ['E', 'D']]
  const adj = { A: ['B'], B: ['C'], C: ['A', 'D'], D: ['E'], E: ['D'] }
  const G = graph(pos, E, true)
  const disc = {}, low = {}, onStack = {}, stack = []
  let t = 0, ci = 0
  const palette = ['a', 's', 'd']
  const comp = {}
  const caps = () => Object.fromEntries(Object.keys(disc).map((k) => [k, `${disc[k]}/${low[k]}`]))
  const out = [f('Tarjan finds SCCs in ONE DFS. Each node gets disc (discovery time) and low (smallest disc reachable via its subtree + back-edges). Shown disc/low.',
    { graph: G({}, {}) })]
  const dfs = (u) => {
    disc[u] = low[u] = ++t; stack.push(u); onStack[u] = true
    out.push(f(`Visit ${u}: disc=low=${t}, push to stack.`, { graph: G({ ...Object.fromEntries(Object.keys(disc).map((k) => [k, 'd'])), [u]: 'a' }, {}, caps()) }))
    for (const v of adj[u]) {
      if (!(v in disc)) { dfs(v); low[u] = Math.min(low[u], low[v]) }
      else if (onStack[v]) { low[u] = Math.min(low[u], disc[v]); out.push(f(`Back-edge ${u}→${v}: low[${u}] = min(low, disc[${v}]=${disc[v]}) = ${low[u]}.`, { graph: G({ [u]: 'a', [v]: 's' }, { [`${u}-${v}`]: 's' }, caps()) })) }
    }
    if (low[u] === disc[u]) {
      const members = []
      let x
      do { x = stack.pop(); onStack[x] = false; comp[x] = ci; members.push(x) } while (x !== u)
      const ns = {}; Object.keys(comp).forEach((k) => (ns[k] = palette[comp[k] % 3]))
      out.push(f(`low[${u}]=disc[${u}]=${disc[u]} → ${u} is an SCC root. Pop the stack down to ${u}: SCC = {${members.join(', ')}}.`, { graph: G(ns, {}, caps()) }))
      ci++
    }
  }
  for (const s of Object.keys(pos)) if (!(s in disc)) dfs(s)
  const ns = {}; Object.keys(comp).forEach((k) => (ns[k] = palette[comp[k] % 3]))
  out.push(f(`${ci} SCCs found in a single pass: {D,E} closes first, then {A,B,C}. The stack + low-link test marks each component root. O(V+E).`,
    { graph: G(ns, {}, caps()) }))
  return out
}

/* Topological sort — DFS -------------------------------------------------- */
function topoDfs() {
  const pos = { A: [12, 30, 'A'], B: [40, 15, 'B'], C: [40, 45, 'C'], D: [68, 30, 'D'], E: [92, 30, 'E'] }
  const E = [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E']]
  const adj = { A: ['B', 'C'], B: ['D'], C: ['D'], D: ['E'], E: [] }
  const G = graph(pos, E, true)
  const seen = {}, order = []
  const caps = () => Object.fromEntries(order.map((k, i) => [k, `#${order.length - i}`]))
  const out = [f('Topological sort orders a DAG so every edge points forward. DFS version: finish a node (all descendants done), then prepend it to the output.',
    { graph: G({}, {}) })]
  const dfs = (u) => {
    seen[u] = true
    out.push(f(`Enter ${u}; recurse into unvisited out-neighbours first.`, { graph: G({ ...Object.fromEntries(Object.keys(seen).map((k) => [k, 's'])), [u]: 'a' }, {}, caps()) }))
    for (const v of adj[u]) if (!seen[v]) dfs(v)
    order.unshift(u)
    out.push(f(`Finish ${u}: all its descendants are placed, so prepend ${u}. Order so far: ${order.join(' → ')}.`, { graph: G({ ...Object.fromEntries(order.map((k) => [k, 'd'])) }, {}, caps()) }))
  }
  for (const s of Object.keys(pos)) if (!seen[s]) dfs(s)
  out.push(f(`Topological order: ${order.join(' → ')}. The last node to finish has no outgoing edges, so reading finishes in reverse gives a valid order. O(V+E).`,
    { graph: G(allDone(pos), {}, caps()) }))
  return out
}

/* Topological sort — Kahn's ----------------------------------------------- */
function topoKahn() {
  const pos = { A: [12, 30, 'A'], B: [40, 15, 'B'], C: [40, 45, 'C'], D: [68, 30, 'D'], E: [92, 30, 'E'] }
  const E = [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E']]
  const adj = { A: ['B', 'C'], B: ['D'], C: ['D'], D: ['E'], E: [] }
  const indeg = { A: 0, B: 1, C: 1, D: 2, E: 1 }
  const G = graph(pos, E, true)
  const caps = () => Object.fromEntries(Object.keys(pos).map((k) => [k, `in=${indeg[k]}`]))
  const order = []
  const out = [f('Kahn\'s method uses in-degrees (number of prerequisites). Start by queueing every node with in-degree 0 — nothing must come before it.',
    { graph: G({ A: 's' }, {}, caps()) })]
  let q = Object.keys(pos).filter((k) => indeg[k] === 0)
  out.push(f(`In-degree 0: {${q.join(', ')}} is ready. Queue = [${q.join(', ')}].`, { graph: G(Object.fromEntries(q.map((k) => [k, 's'])), {}, caps()) }))
  while (q.length) {
    const u = q.shift(); order.push(u)
    const freed = []
    for (const v of adj[u]) { indeg[v]--; if (indeg[v] === 0) { freed.push(v); q.push(v) } }
    out.push(f(`Output ${u}; drop its edges, lowering neighbours' in-degrees.${freed.length ? ` ${freed.join(', ')} hit 0 → enqueue.` : ''} Order: ${order.join(' → ')}.`,
      { graph: G({ ...Object.fromEntries(order.map((k) => [k, 'd'])), [u]: 'a', ...Object.fromEntries(freed.map((k) => [k, 's'])) }, {}, caps()) }))
  }
  out.push(f(`Topological order: ${order.join(' → ')}. All ${order.length} nodes emerged; if fewer had, the leftover nodes would form a cycle. O(V+E).`,
    { graph: G(allDone(pos), {}, caps()) }))
  return out
}

/* Union-Find (DSU) -------------------------------------------------------- */
function unionFind() {
  const pos = { 1: [30, 14, '1'], 2: [14, 40, '2'], 3: [50, 40, '3'], 4: [70, 40, '4'], 5: [88, 16, '5'], 6: [70, 16, '6'] }
  const par = { 1: '1', 2: '2', 3: '3', 4: '4', 5: '5', 6: '6' }
  const find = (x) => (par[x] === x ? x : find(par[x]))
  const edges = () => Object.entries(par).filter(([c, p]) => c !== p).map(([c, p]) => [c, p])
  const caps = () => Object.fromEntries(Object.keys(par).map((k) => [k, par[k] === k ? 'root' : '']))
  const G = (ns, es) => graph(pos, edges(), true)(ns, es, caps())
  const out = [f('Union-Find keeps disjoint sets as parent-pointer trees. find(x) climbs to the root (the set\'s id); union links one root under another. Start: 6 singletons.',
    { graph: G(Object.fromEntries(Object.keys(par).map((k) => [k, 'd'])), {}) })]
  const uni = (a, b, note) => {
    const ra = find(a), rb = find(b)
    par[ra] = rb
    out.push(f(note, { graph: G({ [ra]: 'a', [rb]: 'a' }, { [`${ra}-${rb}`]: 'a' }) }))
  }
  uni('2', '1', 'union(2,1): find roots 2 and 1, point 2 → 1. Set {1,2}.')
  uni('4', '3', 'union(4,3): point 4 → 3. Set {3,4}.')
  uni('3', '1', 'union(3,1): roots are 3 and 1; point 3 → 1. Sets merge into {1,2,3,4}.')
  uni('6', '5', 'union(6,5): point 6 → 5. Set {5,6}, separate from the first.')
  // find(4) with path compression
  out.push(f('find(4): walk 4 → 3 → 1 to reach root 1.', { graph: G({ 4: 'a', 3: 's', 1: 'd' }, { '4-3': 'a', '3-1': 'a' }) }))
  par['4'] = '1'
  out.push(f('Path compression: re-point 4 straight at root 1, so the next find(4) is O(1).', { graph: G({ 4: 'a', 1: 'd' }, { '4-1': 'd' }) }))
  out.push(f('Union by rank + path compression keep the trees almost flat, so each operation is O(α(n)) — inverse Ackermann, effectively constant.',
    { graph: G({ 1: 'd', 2: 'd', 3: 'd', 4: 'd', 5: 's', 6: 's' }, {}) }))
  return out
}

export default {
  astar,
  'bellman-ford': bellmanFord,
  'bipartite-check': bipartiteCheck,
  'bipartite-matching': bipartiteMatching,
  'branch-strategies': branchStrategies,
  'bridges-articulation-points': bridges,
  'consistent-hashing-system': consistentHashing,
  'cycle-detection-directed': cycleDirected,
  'cycle-detection-undirected': cycleUndirected,
  dijkstra,
  'dp-on-graphs': dpOnGraphs,
  'euler-path': eulerPath,
  'git-internals-dag': gitDag,
  'johnsons-algorithm': johnsons,
  kosarajus: kosaraju,
  kruskals,
  'network-flow-ford-fulkerson': networkFlow,
  prims,
  'tarjans-scc': tarjans,
  'topological-sort-dfs': topoDfs,
  'topological-sort-kahns': topoKahn,
  'union-find': unionFind,
}
