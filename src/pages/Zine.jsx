import { createElement, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useParams } from 'react-router'
import toast from 'react-hot-toast'
import { Download, Printer } from 'lucide-react'
import SEO from '../components/ui/SEO.jsx'
import { ScaledPage, useZineFonts, zinePages } from '../components/zine/ZinePages.jsx'
import { useConceptStore } from '../store/conceptStore.js'
import { getZineMeta } from '../utils/seo'
import { buildZine, PAGE_COUNT, PAGE_H, PAGE_W } from '../utils/zine.js'

/** Spreads as a reader sees them: the cover alone, facing pages, the back alone. */
const SPREADS = [[1], [2, 3], [4, 5], [6, 7], [8]]
const SINGLES = Array.from({ length: PAGE_COUNT }, (_, i) => [i + 1])

export default function Zine() {
  const { slug } = useParams()
  const concept = useConceptStore(s => s.getBySlug(slug))
  const loaded = useConceptStore(s => s.loaded)

  if (!concept) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center" role="status">
        {loaded ? <>
          <h1 className="text-2xl font-bold mb-4">Zine not found</h1>
          <Link to="/zines" className="text-blue-400 hover:underline">← All zines</Link>
        </> : <p className="text-gray-400">Loading…</p>}
      </div>
    )
  }
  return <Reader key={concept.slug} concept={concept} />
}

function Reader({ concept }) {
  const concepts = useConceptStore(s => s.concepts)
  const zine = useMemo(() => buildZine(concept, slug => concepts.find(c => c.slug === slug)?.title), [concept, concepts])
  const pages = useMemo(() => zinePages(zine, concept), [zine, concept])
  useZineFonts()

  const [page, setPage] = useState(1)
  const [width, setWidth] = useState(0)
  const [exporting, setExporting] = useState(null) // { format, page }
  const stage = useRef(null)

  // Layout effect: its cleanup runs before the ref is cleared, so no late resize callback sees null
  useLayoutEffect(() => {
    const measure = () => setWidth(stage.current.clientWidth)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(stage.current)
    return () => observer.disconnect()
  }, [])

  const spreads = width >= 640 ? SPREADS : SINGLES
  const index = spreads.findIndex(s => s.includes(page))
  const go = i => setPage(spreads[Math.min(spreads.length - 1, Math.max(0, i))][0])

  useEffect(() => {
    function onKey(e) {
      if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return
      if (e.key === 'ArrowRight') go(index + 1)
      if (e.key === 'ArrowLeft') go(index - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const pageWidth = width >= 640 ? Math.min(width / 2, 460) : Math.min(width, 420)
  const arrow = 'px-4 py-2 rounded-lg border border-surface-600 bg-surface-800 text-sm font-medium text-gray-200 hover:bg-surface-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors'

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <SEO {...getZineMeta(concept)} />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 mb-6">
        <div className="min-w-0 mr-auto">
          <Link to="/zines" className="text-sm text-gray-400 hover:text-gray-200">← All zines</Link>
          <h1 className="text-xl sm:text-2xl font-bold mt-1">{concept.title}</h1>
          <Link to={`/concept/${concept.slug}`} className="text-sm text-blue-400 hover:underline">Open the interactive lesson</Link>
        </div>
        <ExportButton icon={Download} label="Booklet PDF" busy={exporting?.format === 'booklet' && exporting.page} disabled={!!exporting} onClick={() => setExporting({ format: 'booklet', page: 1 })} />
        <ExportButton icon={Printer} label="Print & fold PDF" busy={exporting?.format === 'fold' && exporting.page} disabled={!!exporting} onClick={() => setExporting({ format: 'fold', page: 1 })} />
      </div>

      <div ref={stage} className="flex justify-center" style={{ minHeight: pageWidth * PAGE_H / PAGE_W }}>
        {width > 0 && (
          <div className="flex rounded-md overflow-hidden shadow-2xl divide-x divide-black/20">
            {spreads[index].map(n => <ScaledPage key={n} width={pageWidth}>{pages[n - 1]}</ScaledPage>)}
          </div>
        )}
      </div>

      <div className="flex items-center justify-center gap-4 mt-5">
        <button className={arrow} onClick={() => go(index - 1)} disabled={index === 0}>← Previous</button>
        <span className="text-sm text-gray-400 tabular-nums w-24 text-center" aria-live="polite">
          {spreads[index].join('–')} of {PAGE_COUNT}
        </span>
        <button className={arrow} onClick={() => go(index + 1)} disabled={index === spreads.length - 1}>Next →</button>
      </div>

      <details className="mt-10 max-w-2xl mx-auto rounded-xl border border-surface-600 bg-surface-800 px-5 py-4 text-sm text-gray-300">
        <summary className="cursor-pointer font-semibold text-gray-100">How to fold the printed zine</summary>
        <ol className="list-decimal pl-5 mt-3 space-y-1.5 leading-relaxed">
          <li>Print the “Print &amp; fold” PDF on one side of a single sheet, landscape, with scaling set to “Fit to page”.</li>
          <li>Fold along every dotted line, then open the sheet again.</li>
          <li>Fold it in half so the short edges meet, and cut the dashed line from the fold to the next crease.</li>
          <li>Open it, fold it in half the long way, and push the two ends together until the cut opens into a cross.</li>
          <li>Wrap the pages around so the cover is on the front.</li>
        </ol>
      </details>

      {exporting && (
        <ExportStage
          pages={pages} slug={concept.slug} format={exporting.format}
          onProgress={n => setExporting({ format: exporting.format, page: n })}
          onDone={() => setExporting(null)}
        />
      )}
    </div>
  )
}

function ExportButton({ icon, label, busy, ...props }) {
  return (
    <button {...props} className="flex items-center gap-2 px-3.5 py-2 rounded-lg border border-surface-600 bg-surface-800 hover:bg-surface-700 text-sm font-medium text-gray-200 disabled:opacity-60 disabled:cursor-wait transition-colors">
      {createElement(icon, { className: 'w-4 h-4' })}
      {busy ? `Drawing page ${busy} of ${PAGE_COUNT}…` : label}
    </button>
  )
}

/** Draws all eight pages at full size, out of sight, and saves them as a PDF. */
function ExportStage({ pages, slug, format, onProgress, onDone }) {
  const ref = useRef(null)
  const fontsReady = useZineFonts()
  const started = useRef(false)

  useEffect(() => {
    if (!fontsReady || started.current) return
    started.current = true
    async function run() {
      try {
        const [{ generateZinePdf }] = await Promise.all([
          import('../utils/generateZinePdf.js'),
          new Promise(r => setTimeout(r, 900)), // let the drawings finish animating in
        ])
        if (ref.current) await generateZinePdf(ref.current, slug, format, onProgress)
      } catch (err) {
        console.error('Zine export failed:', err)
        toast.error("Couldn't create the zine. Please try again.")
      } finally {
        onDone()
      }
    }
    run()
  }, [fontsReady]) // eslint-disable-line react-hooks/exhaustive-deps -- runs once per export

  return createPortal(
    <div ref={ref} aria-hidden="true" style={{ position: 'fixed', left: -10000, top: 0, width: PAGE_W }}>{pages}</div>,
    document.body
  )
}
