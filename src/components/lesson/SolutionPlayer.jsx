import { useMemo, useState } from 'react'
import SceneViz from '../visualizations/SceneViz.jsx'
import CodeView from './CodeView.jsx'
import { traceSolution } from '../../utils/tracer/index.js'

/** A solution running: the picture, the line of code it belongs to, and a box to run it on another input. */
export default function SolutionPlayer({ problem, accent }) {
  const { config } = problem.visualization
  const example = problem.examples[0].input
  const [input, setInput] = useState(example)
  const [run, setRun] = useState(null) // { input, frames, lines, result } of the learner's own input
  const [status, setStatus] = useState({ busy: false, error: null })
  const [step, setStep] = useState(0)

  const shown = useMemo(() => (run ? { frames: run.frames, lines: run.lines } : config), [run, config])

  async function visualize(e) {
    e.preventDefault()
    setStatus({ busy: true, error: null })
    try {
      const result = await traceSolution(problem.source, input)
      setRun({ ...result, input })
      setStatus({ busy: false, error: null })
    } catch (err) {
      setStatus({ busy: false, error: err.message })
    }
  }

  function reset() {
    setInput(example); setRun(null); setStatus({ busy: false, error: null })
  }

  return (
    <div className="space-y-4">
      <SceneViz key={run?.input ?? 'example'} config={shown} primaryColor={accent} onStep={setStep} />
      <CodeView code={problem.code} active={shown.lines[step] ?? -1} accent={accent} />

      <form onSubmit={visualize} className="rounded-xl border border-surface-600 bg-surface-900 p-4 space-y-3">
        <label htmlFor="own-input" className="block text-sm font-semibold text-gray-200">Try your own input</label>
        <textarea
          id="own-input" value={input} onChange={e => setInput(e.target.value)} spellCheck="false" autoCapitalize="off" autoCorrect="off"
          rows={Math.min(8, input.split('\n').length)}
          className="w-full bg-surface-800 border border-surface-600 rounded-lg px-3 py-2 text-[13px] leading-6 font-mono text-gray-100 focus:outline-none focus:border-surface-400 resize-y"
        />
        <div className="flex flex-wrap items-center gap-3">
          <button disabled={status.busy || !input.trim()} className="px-4 py-2 rounded-lg bg-dsa-600 hover:bg-dsa-500 text-white text-sm font-semibold disabled:opacity-60 transition-colors">
            {status.busy ? 'Running…' : 'Visualize it'}
          </button>
          {(run || input !== example) && !status.busy && (
            <button type="button" onClick={reset} className="text-sm text-gray-400 hover:text-white transition-colors">Back to the example</button>
          )}
          <p role="status" className="text-sm text-gray-400 min-w-0 break-words">
            {status.busy && 'Python loads the first time, which takes a few seconds.'}
            {run && !status.busy && !status.error && <>Result: <code className="text-green-400">{run.result}</code></>}
          </p>
        </div>
        {status.error && <pre role="alert" className="text-xs text-red-400 whitespace-pre-wrap font-mono max-h-40 overflow-auto">{status.error}</pre>}
      </form>
    </div>
  )
}
