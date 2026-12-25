import { memo } from 'react'
import { INK } from '../../utils/scenes/kit.js'

const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** Paints a scene's shapes as SVG. With `phase` the travelling dots are frozen there, otherwise they keep moving. */
function SceneSvg({ shapes, width, height, label, phase }) {
  const frozen = phase ?? (reduced() ? 0.6 : null)
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" role="img" aria-label={label} style={{ display: 'block', background: INK.bg }}>
      {shapes.map((s, i) => <Shape key={i} s={s} frozen={frozen} />)}
    </svg>
  )
}

function Shape({ s, frozen }) {
  const op = s.op !== undefined && s.op < 1 ? +s.op.toFixed(3) : undefined
  const ink = { fill: s.fill ?? 'none', stroke: s.stroke, strokeWidth: s.stroke ? s.sw : undefined, strokeDasharray: s.dash, opacity: op }
  switch (s.k) {
    case 'rect': return <rect x={s.x} y={s.y} width={s.w} height={s.h} rx={s.r} {...ink} />
    case 'circle': return <circle cx={s.x} cy={s.y} r={s.r} {...ink} />
    case 'path': return (
      <path
        d={s.d} strokeLinecap="round" strokeLinejoin="round" {...ink}
        transform={s.sc ? `translate(${s.tx} ${s.ty}) scale(${+s.sc.toFixed(4)})` : undefined}
      />
    )
    case 'text': return (
      <text
        x={s.x} y={s.y} fontSize={s.size} fontWeight={s.weight} textAnchor={s.anchor} fill={s.fill} opacity={op} xmlSpace="preserve"
        fontFamily={s.mono ? "'JetBrains Mono', monospace" : 'Inter, sans-serif'}
        {...(s.halo ? { stroke: s.halo, strokeWidth: 3, paintOrder: 'stroke', strokeLinejoin: 'round' } : null)}
      >
        {s.s}
      </text>
    )
    case 'flow': return Array.from({ length: s.n }, (_, i) => {
      if (frozen !== null) {
        const [x, y] = s.at((frozen + i / s.n) % 1)
        return <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={s.r} fill={s.fill} />
      }
      return (
        <circle key={i} r={s.r} fill={s.fill}>
          <animateMotion path={s.d} dur={`${s.dur}s`} begin={`${(-i * s.dur) / s.n}s`} repeatCount="indefinite" />
        </circle>
      )
    })
    default: return null
  }
}

export default memo(SceneSvg)
