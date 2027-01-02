import { useEffect, useMemo, useRef, useState } from 'react'
import { highlight } from '../../utils/codeHighlight.js'

/** Code with line numbers. `active` is the line (from 0) the picture next to it is showing. */
export default function CodeView({ code, language = 'python', active = -1, accent = '#60a5fa', title = 'Python' }) {
  const lines = useMemo(() => code.split('\n').map(line => highlight(line, language)), [code, language])
  const box = useRef(null)
  const [copied, setCopied] = useState(false)

  // Keep the active line in view without moving the page
  useEffect(() => {
    const el = box.current, row = el?.querySelectorAll('[data-line]')[active]
    if (!row || el.scrollHeight <= el.clientHeight) return
    const top = row.offsetTop - el.clientHeight / 2
    el.scrollTo?.({ top, behavior: 'smooth' })
  }, [active])

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="rounded-xl border border-surface-600 bg-surface-900 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-surface-700 text-xs">
        <span className="text-gray-400 font-medium">{title}</span>
        <button onClick={copy} className="text-gray-400 hover:text-white transition-colors">{copied ? 'Copied' : 'Copy'}</button>
      </div>
      <div ref={box} tabIndex={0} role="region" aria-label="Solution code" className="relative max-h-[420px] overflow-auto scrollbar-thin py-2">
        <pre className="text-[13px] leading-6 font-mono min-w-max">
          {lines.map((html, i) => (
            <div
              key={i} data-line aria-current={i === active ? 'step' : undefined}
              className="flex pr-4 border-l-[3px] transition-colors duration-200"
              style={i === active ? { background: `${accent}26`, borderColor: accent } : { borderColor: 'transparent' }}
            >
              <span aria-hidden="true" className="w-10 shrink-0 pr-3 text-right text-gray-600 select-none">{i + 1}</span>
              <code className="text-gray-200" dangerouslySetInnerHTML={{ __html: html || ' ' }} />
            </div>
          ))}
        </pre>
      </div>
    </div>
  )
}
