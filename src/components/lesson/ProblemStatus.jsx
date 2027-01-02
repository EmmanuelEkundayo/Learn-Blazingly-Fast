import { Link } from 'react-router'

/** What a problem page shows while its problem isn't there. */
export default function ProblemStatus({ slug, status, retry }) {
  if (status === 'loading') return <p role="status" className="py-32 text-center text-gray-400">Loading…</p>
  return (
    <div className="max-w-3xl mx-auto px-4 py-24 text-center">
      <p className="text-gray-400 font-mono text-sm mb-3">/problem/{slug}</p>
      <h1 className="text-2xl font-bold mb-4">{status === 'failed' ? "This problem didn't load" : 'Problem not found'}</h1>
      {status === 'failed'
        ? <button onClick={retry} className="px-4 py-2 rounded-lg bg-dsa-600 hover:bg-dsa-500 text-white text-sm font-semibold">Try again</button>
        : <Link to="/problems" className="text-blue-400 hover:underline text-sm">← All problems</Link>}
    </div>
  )
}
