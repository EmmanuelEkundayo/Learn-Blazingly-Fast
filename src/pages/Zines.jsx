import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import SEO from '../components/ui/SEO.jsx'
import { CoverArt } from '../components/zine/Doodles.jsx'
import { useZineFonts } from '../components/zine/ZinePages.jsx'
import { useConceptStore } from '../store/conceptStore.js'
import { searchConcepts } from '../utils/search.js'
import { getPageMeta } from '../utils/seo'
import { zineTheme } from '../utils/zine.js'

const BATCH = 48

export default function Zines() {
  const concepts = useConceptStore(s => s.concepts)
  const loaded = useConceptStore(s => s.loaded)
  const [query, setQuery] = useState('')
  const [domain, setDomain] = useState('All')
  const [limit, setLimit] = useState(BATCH)
  useZineFonts()

  const domains = useMemo(() => ['All', ...new Set(concepts.map(c => c.domain))], [concepts])
  const found = useMemo(
    () => searchConcepts(query).filter(c => domain === 'All' || c.domain === domain),
    [query, domain, concepts] // eslint-disable-line react-hooks/exhaustive-deps -- the catalog may arrive after mount
  )

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <SEO {...getPageMeta('/zines')} />
      <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Zines</h1>
      <p className="text-gray-400 mt-2 max-w-xl">
        {loaded ? `${concepts.length} concepts, eight little pages each.` : 'Eight little pages for every concept.'} Read one here, or print a single sheet and fold it.
      </p>

      <div className="flex flex-wrap items-center gap-2 mt-6 mb-8">
        <input
          type="search" value={query} placeholder="Find a zine…" aria-label="Find a zine"
          onChange={e => { setQuery(e.target.value); setLimit(BATCH) }}
          className="w-full sm:w-64 bg-surface-800 border border-surface-600 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-gray-400"
        />
        {domains.map(d => (
          <button
            key={d} aria-pressed={domain === d} onClick={() => { setDomain(d); setLimit(BATCH) }}
            className={`px-3 py-2 rounded-lg text-sm font-medium border transition-colors ${domain === d ? 'bg-gray-100 text-gray-900 border-gray-100' : 'bg-surface-800 text-gray-300 border-surface-600 hover:bg-surface-700'}`}
          >
            {d}
          </button>
        ))}
      </div>

      {loaded && found.length === 0 && <p className="text-gray-400 py-16 text-center">No zine matches “{query}”.</p>}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
        {found.slice(0, limit).map(c => <MiniCover key={c.slug} concept={c} />)}
      </div>

      {found.length > limit && (
        <div className="text-center mt-10">
          <button onClick={() => setLimit(limit + BATCH)} className="px-5 py-2.5 rounded-lg border border-surface-600 bg-surface-800 hover:bg-surface-700 text-sm font-medium">
            Show more ({found.length - limit} left)
          </button>
        </div>
      )}
    </div>
  )
}

function MiniCover({ concept }) {
  const { accent, tint } = zineTheme(concept.domain)
  return (
    <Link
      to={`/zine/${concept.slug}`}
      className="flex flex-col p-3.5 rounded-sm shadow-lg hover:-translate-y-1 focus-visible:-translate-y-1 transition-transform text-stone-900"
      style={{ background: tint, aspectRatio: '371 / 525', fontFamily: "'Patrick Hand', 'Comic Sans MS', cursive" }}
    >
      <h2 className="text-base sm:text-lg leading-tight [overflow-wrap:anywhere]" style={{ color: accent, fontFamily: "'Permanent Marker', 'Comic Sans MS', cursive" }}>{concept.title}</h2>
      <div className="flex-1 min-h-0 flex items-center justify-center [&>svg]:max-w-full"><CoverArt type={concept.visualization?.type} seed={concept.slug} accent={accent} width={150} /></div>
      <p className="text-xs">{concept.category}</p>
    </Link>
  )
}
