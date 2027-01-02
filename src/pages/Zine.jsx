import { Link, useParams } from 'react-router'
import ZineReader from '../components/zine/ZineReader.jsx'
import { useConceptStore } from '../store/conceptStore.js'
import { getZineMeta } from '../utils/seo'

const titleOf = slug => useConceptStore.getState().concepts.find(c => c.slug === slug)?.title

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
  return <ZineReader key={concept.slug} concept={concept} titleOf={titleOf} meta={getZineMeta(concept)} back={{ to: '/zines', label: 'All zines' }} />
}
