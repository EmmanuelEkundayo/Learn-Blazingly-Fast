import { seededRandom } from '../../utils/zine.js'

const INK = '#1c1917'
const pen = { stroke: INK, strokeWidth: 2.6, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' }

// ─── Blaze, the narrator ──────────────────────────────────────────────────────

const FACES = {
  happy:    <><path d="M39 63q2-4 5 0M57 63q2-4 5 0" /><path d="M42 73q8 8 17 0" /></>,
  thinking: <><circle cx="42" cy="61" r="1.6" fill={INK} /><circle cx="60" cy="61" r="1.6" fill={INK} /><path d="M46 76q5-4 11 0" /><path d="M37 53q4-3 8-1M57 50q5-2 8 2" /></>,
  shocked:  <><circle cx="42" cy="62" r="3" /><circle cx="60" cy="62" r="3" /><ellipse cx="51" cy="77" rx="4" ry="5" /><path d="M36 52l7 2M66 52l-7 2" /></>,
  cool:     <><path d="M35 59h32M37 59q0 8 6 8t6-8M53 59q0 8 6 8t6-8" fill={INK} /><path d="M45 77q8 3 13-3" /></>,
}
const ARMS = {
  happy:    'M25 72q-12-4-15-17M77 72q12-4 15-17',
  thinking: 'M25 76q-10 4-12 12M77 78q8 8-4 8t-13-3',
  shocked:  'M26 70q-14-10-12-24M76 70q14-10 12-24',
  cool:     'M25 74q-12 2-10 14M77 72q10-2 18-10',
}

export function Blaze({ mood = 'happy', accent, size = 90, flip = false }) {
  return (
    <svg width={size} height={size * 1.12} viewBox="0 0 102 114" aria-hidden="true" style={{ transform: flip ? 'scaleX(-1)' : undefined, overflow: 'visible', flexShrink: 0 }}>
      <g {...pen}>
        <path d={ARMS[mood]} />
        <path d="M41 94l-3 15-7 1M61 94l3 15 7 1" />
        <path d="M50 5c4 14 12 17 13 27 3-3 5-6 5-10 9 11 14 24 13 41-1 20-14 32-30 32S21 84 20 64c-1-14 6-22 12-29 1 6 3 9 6 11 0-16 8-25 12-41z" fill={accent} fillOpacity="0.9" />
        <path d="M51 48c12 6 20 12 19 23-1 11-9 17-19 17s-18-6-19-17c0-10 9-14 19-23z" fill="#fffdf5" strokeWidth="1.8" />
        {FACES[mood]}
      </g>
    </svg>
  )
}

// ─── Cover art: one drawing per kind of lesson, varied by the concept's name ──

const ART = {
  bars(r, a) {
    return Array.from({ length: 8 }, (_, i) => {
      const h = 25 + r() * 105
      return <path key={i} d={`M${18 + i * 34} 165l1-${h} 24-2 1 ${h + 2}z`} fill={r() > 0.45 ? a : '#fffdf5'} />
    })
  },
  pointers(r, a) {
    const hit = 1 + Math.floor(r() * 5)
    return <>
      {Array.from({ length: 7 }, (_, i) => <g key={i}>
        <path d={`M${15 + i * 39} 70l37-1 1 38-38 1z`} fill={i === hit ? a : '#fffdf5'} />
        <text x={34 + i * 39} y="96" textAnchor="middle" fontSize="19" fontFamily="'Patrick Hand', cursive" fill={i === hit ? '#fff' : INK} stroke="none">{Math.floor(i * 9 + 2 + r() * 7)}</text>
      </g>)}
      {[0, hit, 6].map((i, k) => <path key={k} d={`M${34 + i * 39} ${k === 1 ? 20 : 160}v${k === 1 ? 38 : -40}m-7 ${k === 1 ? -9 : 9}l7 ${k === 1 ? 9 : -9} 7 ${k === 1 ? -9 : 9}`} />)}
    </>
  },
  tree(r, a) {
    const at = [[150, 28], [85, 84], [215, 84], [48, 146], [120, 146], [182, 146], [250, 146]]
    return <>
      {at.slice(1).map(([x, y], i) => { const [px, py] = at[Math.floor(i / 2)]; return <path key={i} d={`M${px} ${py}L${x} ${y}`} /> })}
      {at.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={17 + r() * 4} fill={r() > 0.5 ? a : '#fffdf5'} />)}
    </>
  },
  graph(r, a) {
    const at = Array.from({ length: 7 }, (_, i) => {
      const t = (i / 7) * Math.PI * 2
      return [150 + Math.cos(t) * (85 + r() * 40), 92 + Math.sin(t) * (48 + r() * 20)]
    })
    return <>
      {at.map(([x, y], i) => [1, 2 + Math.floor(r() * 2)].map(d => { const [u, v] = at[(i + d) % 7]; return (d === 1 || r() > 0.5) && <path key={`${i}${d}`} d={`M${x} ${y}L${u} ${v}`} /> }))}
      {at.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="14" fill={r() > 0.55 ? a : '#fffdf5'} />)}
    </>
  },
  grid(r, a) {
    return Array.from({ length: 28 }, (_, i) => (
      <rect key={i} x={32 + (i % 7) * 34} y={22 + Math.floor(i / 7) * 34} width="31" height="31" rx="3" fill={a} fillOpacity={[0.06, 0.25, 0.55, 0.95][Math.floor(r() * 4)]} />
    ))
  },
  steps(r, a) {
    return <>
      {[0, 1, 2, 3].map(i => {
        const x = 12 + i * 72, y = 116 - i * 28 + r() * 8
        return <g key={i}>
          <path d={`M${x} ${y}l56-2 1 42-57 2z`} fill={i === 3 ? a : '#fffdf5'} />
          <path d={`M${x + 12} ${y + 15}h${20 + r() * 14}M${x + 12} ${y + 27}h${12 + r() * 18}`} stroke={i === 3 ? '#fff' : INK} />
          {i < 3 && <path d={`M${x + 34} ${y - 8}q6-22 28-23m-8-6l9 6-7 8`} />}
        </g>
      })}
    </>
  },
  layers(r, a) {
    return [0, 1, 2].map(i => {
      const y = 14 + i * 56
      return <g key={i}>
        <path d={`M42 ${y}l216-1 1 38-218 2z`} fill={i === 1 ? a : '#fffdf5'} />
        {[0, 1, 2].map(j => <rect key={j} x={58 + j * 66} y={y + 10} width={34 + r() * 18} height="18" rx="4" fill="#fffdf5" />)}
        {i < 2 && <path d={`M${110 + r() * 80} ${y + 40}v13m-5-5l5 5 5-5`} />}
      </g>
    })
  },
  hills(r, a) {
    const dip = 175 + r() * 40
    return <>
      <path d={`M12 40Q50 ${120 + r() * 30} 85 105T130 70 ${dip} 150Q235 175 288 30`} />
      {[0.1, 0.4, 0.75].map((t, i) => <path key={i} d={`M${135 + t * 55} ${62 + t * 78}l9 11`} strokeDasharray="3 5" />)}
      <circle cx={dip + 8} cy="143" r="12" fill={a} /><path d={`M${dip + 8} 18v96m-7-10l7 10 7-10`} />
    </>
  },
  dots(r, a) {
    return [[80, 60], [210, 55], [145, 135]].flatMap(([cx, cy], c) => [
      <ellipse key={c} cx={cx} cy={cy} rx={48 + r() * 8} ry="37" strokeDasharray="6 7" />,
      ...Array.from({ length: 8 }, (_, i) => <circle key={`${c}${i}`} cx={cx + (r() - 0.5) * 62} cy={cy + (r() - 0.5) * 44} r="5.5" fill={[a, '#fffdf5', INK][c]} />),
    ])
  },
  boundary(r, a) {
    return <>
      <path d="M28 12v152h250M34 150Q120 130 150 88T270 24" />
      {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={50 + r() * 75} cy={25 + r() * 70} r="6" fill={a} />)}
      {Array.from({ length: 9 }, (_, i) => <path key={`x${i}`} d={`M${180 + r() * 85} ${100 + r() * 50}l9 9m0-9l-9 9`} />)}
    </>
  },
  neurons(r, a) {
    const cols = [3, 4, 4, 2].map((n, c) => Array.from({ length: n }, (_, i) => [40 + c * 73, 92 + (i - (n - 1) / 2) * 43]))
    return <>
      {cols.slice(1).flatMap((col, c) => col.flatMap(([x, y], i) => cols[c].map(([u, v], j) => <path key={`${c}${i}${j}`} d={`M${u} ${v}L${x} ${y}`} strokeWidth="1.1" />)))}
      {cols.flatMap((col, c) => col.map(([x, y], i) => <circle key={`n${c}${i}`} cx={x} cy={y} r="13" fill={r() > 0.5 ? a : '#fffdf5'} />))}
    </>
  },
  states(r, a) {
    return <>
      <path d="M95 60q55-38 108 0m-12-1l12 1-2-12M226 88q-8 44-52 58m5-11l-6 11 12 2M112 146q-46-14-46-54m-7 10l7-11 8 9" />
      {[[68, 66], [230, 66], [143, 146]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={31 + r() * 6} ry="22" fill={i === 1 ? a : '#fffdf5'} />)}
    </>
  },
}

const ART_FOR = {
  'array-bars': 'bars', 'array-pointers': 'pointers', 'tree-canvas': 'tree', 'graph-traversal': 'graph',
  'matrix-grid': 'grid', 'heatmap-grid': 'grid', 'timeline-step': 'steps', 'code-flow': 'steps',
  'architecture-diagram': 'layers', 'loss-landscape': 'hills', 'cluster-plot': 'dots', 'vector-space': 'dots',
  'decision-boundary': 'boundary', 'neural-net-diagram': 'neurons', 'state-diagram': 'states',
}

export function CoverArt({ type, seed, accent, width = 300 }) {
  return (
    <svg width={width} height={width * 0.6} viewBox="0 0 300 180" aria-hidden="true">
      <g {...pen}>{ART[ART_FOR[type] ?? 'steps'](seededRandom(seed), accent)}</g>
    </svg>
  )
}
