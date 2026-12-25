import { useState, useCallback, useId } from 'react'
import StepControls from './StepControls.jsx'
import { useInterval } from '../../hooks/useInterval.js'
import { getFrames, frameIndex } from '../../utils/frames/index.js'

const SPEED_MS = { 0.5: 3200, 1: 1600, 1.5: 1067, 2: 800, 3: 533 }

// a = active, s = source/compared, d = done, x = rejected, m = muted
const CLS = {
  a: { bg: '#451a03', border: '#f59e0b', text: '#fcd34d' },
  s: { bg: '#172554', border: '#3b82f6', text: '#bfdbfe' },
  d: { bg: '#14532d', border: '#22c55e', text: '#bbf7d0' },
  x: { bg: '#450a0a', border: '#ef4444', text: '#fecaca' },
  m: { bg: '#111114', border: '#26262d', text: '#6b7280' },
}
const BASE = { bg: '#1c1c22', border: '#374151', text: '#d1d5db' }
const LEGEND = { a: 'Active', s: 'Compared / source', d: 'Done / chosen', x: 'Rejected / conflict' }
const look = (cls) => CLS[cls] ?? BASE
const cellStyle = (cls) => {
  const c = look(cls)
  return { backgroundColor: c.bg, borderColor: c.border, color: c.text, transition: 'all 200ms' }
}

function Rows({ rows }) {
  return (
    <div className="space-y-2">
      {rows.map((r, i) => (
        <div key={i} className="flex items-start gap-3">
          {r.label && <span className="w-20 shrink-0 pt-1.5 text-right text-[11px] font-mono text-gray-400">{r.label}</span>}
          <div className="flex flex-wrap gap-1 min-w-0">
            {r.cells.map((v, j) => (
              <div key={j} className="flex flex-col items-center">
                <span
                  className="min-w-[2rem] h-8 px-1.5 flex items-center justify-center rounded border text-xs font-mono font-semibold"
                  style={cellStyle(r.hl?.[j])}
                >
                  {v}
                </span>
                {r.ptr && Object.keys(r.ptr).length > 0 && (
                  <span className="h-3.5 text-[10px] leading-[14px] font-mono text-amber-400">{r.ptr[j] ?? ''}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function Table({ table }) {
  return (
    <div className="overflow-x-auto scrollbar-thin">
      <table className="border-separate border-spacing-0.5 text-xs font-mono mx-auto">
        <thead>
          <tr>
            <th className="px-2 py-1 text-[10px] font-normal text-gray-500">{table.corner}</th>
            {table.cols.map((c, i) => <th key={i} className="px-2 py-1 font-normal text-gray-400">{c}</th>)}
          </tr>
        </thead>
        <tbody>
          {table.data.map((r, i) => (
            <tr key={i}>
              <th className="px-2 py-1 font-normal text-right text-gray-400 whitespace-nowrap">{table.rows[i]}</th>
              {r.map((v, j) => (
                <td
                  key={j}
                  className={`min-w-[2.25rem] h-7 px-2 rounded border whitespace-pre ${typeof v === 'string' && v.length > 12 ? 'text-left' : 'text-center'}`}
                  style={cellStyle(table.hl?.[`${i},${j}`])}
                >
                  {v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Bars({ bars }) {
  const max = Math.max(...bars.vals.map(Math.abs), 1)
  return (
    <div className="flex items-end justify-center gap-3 h-40">
      {bars.vals.map((v, i) => (
        <div key={i} className="flex flex-col items-center justify-end h-full w-12">
          <span className="text-xs font-mono text-gray-300">{v}</span>
          <div className="w-full rounded-t border" style={{ ...cellStyle(bars.hl?.[i] ?? 's'), height: `${Math.max(3, (Math.abs(v) / max) * 75)}%` }} />
          <span className="mt-1 text-[11px] font-mono text-gray-400">{bars.labels?.[i] ?? i}</span>
        </div>
      ))}
    </div>
  )
}

const nodeWidth = (label) => Math.max(8, String(label).length * 1.75 + 3.5)

/** Where the segment from (x2,y2) towards (x1,y1) leaves the target's box. */
function edgeEnd(x1, y1, x2, y2, w, h) {
  const dx = x1 - x2, dy = y1 - y2
  const t = Math.min(1, Math.min(dx ? (w / 2 + 0.8) / Math.abs(dx) : Infinity, dy ? (h / 2 + 0.8) / Math.abs(dy) : Infinity))
  return [x2 + dx * t, y2 + dy * t]
}

function Graph({ graph }) {
  const uid = useId().replace(/:/g, '')
  const at = Object.fromEntries(graph.nodes.map((n) => [n.id, n]))
  const pairs = new Set(graph.edges.map((e) => `${e.u}-${e.v}`))
  const edgeColor = (cls) => (cls === 'm' ? '#26262d' : cls ? look(cls).border : '#4b5563')
  return (
    <svg viewBox="0 0 100 60" className="w-full" style={{ maxHeight: 360 }} role="img">
      <defs>
        {['n', 'a', 's', 'd', 'x', 'm'].map((k) => (
          <marker key={k} id={`${uid}-${k}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="2.6" markerHeight="2.6" markerUnits="userSpaceOnUse" orient="auto">
            <path d="M0,0 L10,5 L0,10 z" fill={edgeColor(k === 'n' ? undefined : k)} />
          </marker>
        ))}
      </defs>
      {graph.edges.map((e, i) => {
        const a = at[e.u], b = at[e.v]
        if (!a || !b) return null
        // Opposite directed edges bend apart so both stay visible
        const bend = graph.directed && pairs.has(`${e.v}-${e.u}`) ? 4 : 0
        const len = Math.hypot(b.x - a.x, b.y - a.y) || 1
        const mx = (a.x + b.x) / 2 - ((b.y - a.y) / len) * bend
        const my = (a.y + b.y) / 2 + ((b.x - a.x) / len) * bend
        const [x1, y1] = edgeEnd(mx, my, a.x, a.y, nodeWidth(a.label), 7)
        const [x2, y2] = edgeEnd(mx, my, b.x, b.y, nodeWidth(b.label), 7)
        return (
          <g key={i}>
            <path
              d={`M${x1},${y1} Q${mx},${my} ${x2},${y2}`} fill="none" stroke={edgeColor(e.cls)}
              strokeWidth={e.cls && e.cls !== 'm' ? 0.8 : 0.4} strokeDasharray={e.cls === 'x' ? '1.5 1' : undefined}
              markerEnd={graph.directed ? `url(#${uid}-${e.cls ?? 'n'})` : undefined}
            />
            {e.w !== undefined && e.w !== '' && (
              <text
                x={mx} y={my + 0.9} textAnchor="middle" fontSize="2.7" fontWeight="700" fontFamily="monospace"
                fill={e.cls && e.cls !== 'm' ? look(e.cls).text : '#9ca3af'} stroke="#16161a" strokeWidth="1.1" paintOrder="stroke"
              >
                {e.w}
              </text>
            )}
          </g>
        )
      })}
      {graph.nodes.map((n) => {
        const c = look(n.cls), w = nodeWidth(n.label)
        return (
          <g key={n.id}>
            <rect x={n.x - w / 2} y={n.y - 3.5} width={w} height="7" rx="2.6" fill={c.bg} stroke={c.border} strokeWidth="0.5" />
            <text x={n.x} y={n.y + 1} textAnchor="middle" fontSize="2.9" fontWeight="700" fontFamily="monospace" fill={c.text}>{n.label}</text>
            {n.cap !== undefined && n.cap !== '' && (
              <text x={n.x} y={n.y + 6.6} textAnchor="middle" fontSize="2.4" fontFamily="monospace" fill="#fcd34d" stroke="#16161a" strokeWidth="0.8" paintOrder="stroke">{n.cap}</text>
            )}
          </g>
        )
      })}
    </svg>
  )
}

function usedClasses(frames) {
  const used = new Set()
  for (const { rows = [], table, bars, graph } of frames) {
    for (const hl of [...rows.map((r) => r.hl), table?.hl, bars?.hl]) Object.values(hl ?? {}).forEach((c) => used.add(c))
    for (const item of [...(graph?.nodes ?? []), ...(graph?.edges ?? [])]) if (item.cls) used.add(item.cls)
  }
  return Object.keys(LEGEND).filter((k) => used.has(k))
}

/** Renders the dedicated frames named by config.frames (see utils/frames). */
export default function FrameViz({ config = {}, progress, readOnly = false, theme, primaryColor }) {
  const frames = getFrames(config)
  const [internalStep, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)

  const step = progress !== undefined ? frameIndex(frames, progress) : Math.min(internalStep, frames.length - 1)
  const { note, vars, rows, table, bars, graph } = frames[step]

  useInterval(
    () => { if (step < frames.length - 1) setStep(step + 1); else setPlaying(false) },
    playing ? SPEED_MS[speed] : null
  )
  const go = useCallback((s) => { setPlaying(false); setStep(s) }, [])

  return (
    <div className="flex flex-col gap-3">
      {vars?.length > 0 && (
        <div className="flex flex-wrap gap-2 text-xs font-mono">
          {vars.map(([k, v]) => (
            <span key={k} className="px-2 py-0.5 rounded bg-surface-700 border border-surface-600 text-gray-400">
              {k}: <span className="text-amber-300 font-semibold">{String(v)}</span>
            </span>
          ))}
        </div>
      )}
      <div className="rounded-lg border border-surface-600 bg-surface-800 p-3 space-y-4">
        {graph && <Graph graph={graph} />}
        {bars && <Bars bars={bars} />}
        {table && <Table table={table} />}
        {rows && <Rows rows={rows} />}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-400">
        {usedClasses(frames).map((k) => (
          <span key={k} className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm border" style={cellStyle(k)} />
            {LEGEND[k]}
          </span>
        ))}
      </div>
      <StepControls
        step={step} totalSteps={frames.length} playing={playing} speed={speed} annotation={note}
        onPrev={() => go(Math.max(0, step - 1))}
        onNext={() => go(Math.min(frames.length - 1, step + 1))}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onReset={() => go(0)}
        onSpeedChange={setSpeed} readOnly={readOnly || progress !== undefined}
        primaryColor={primaryColor || theme?.primary} theme={theme}
      />
    </div>
  )
}
