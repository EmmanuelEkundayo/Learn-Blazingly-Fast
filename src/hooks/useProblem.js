import { useEffect, useState } from 'react'
import { loadProblem } from '../data/problems/index.js'
import { useProblemStore } from '../store/problemStore.js'

/** A problem's full details: { problem, status: 'loading' | 'ready' | 'missing' | 'failed', retry }. */
export function useProblem(slug) {
  const entry = useProblemStore((s) => s.getBySlug(slug))
  const loaded = useProblemStore((s) => s.loaded)
  const [state, setState] = useState({ problem: null, failed: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!entry) return
    let live = true
    loadProblem(entry).then(
      (problem) => live && setState({ problem, failed: null }),
      (err) => { console.error('Failed to load problem:', err); if (live) setState({ problem: null, failed: entry.slug }) },
    )
    return () => { live = false }
  }, [entry, attempt])

  const problem = entry && state.problem?.slug === entry.slug ? state.problem : null
  const status = problem ? 'ready' : loaded && !entry ? 'missing' : entry && state.failed === entry.slug ? 'failed' : 'loading'
  return { problem, status, retry: () => { setState({ problem: null, failed: null }); setAttempt((n) => n + 1) } }
}
