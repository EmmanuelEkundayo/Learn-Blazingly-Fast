import { complexityColor } from '../../utils/complexity.js'

export function SectionLabel({ children, className = '' }) {
  return (
    <p className={`text-xs font-semibold text-gray-500 uppercase tracking-wider ${className}`}>
      {children}
    </p>
  )
}

export function ComplexityBadge({ label, value }) {
  return (
    <div className="px-3 py-2.5 rounded-lg bg-surface-700 border border-surface-600">
      <p className="text-[10px] text-gray-400 uppercase tracking-wider mb-1">{label}</p>
      <p className={`font-mono font-semibold text-sm leading-tight break-words ${complexityColor(value)}`}>
        {value}
      </p>
    </div>
  )
}

/** A list with a coloured mark in front of every line. */
export function Bullets({ items, mark = '›', markClass = 'text-gray-400', className = 'text-gray-300' }) {
  return (
    <ul className="space-y-2 mt-2">
      {items.map((item, i) => (
        <li key={i} className={`flex gap-2 text-sm leading-snug ${className}`}>
          <span className={`shrink-0 mt-[2px] font-bold ${markClass}`}>{mark}</span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  )
}
