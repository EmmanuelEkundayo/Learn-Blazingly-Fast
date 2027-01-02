import { runPython } from '../pyodide.js'

const MARK = '@@frames@@'

/**
 * Runs a problem's solution on the learner's own input, in the browser, and returns the pictures it makes:
 * { frames, lines, result }. Rejects with a message the learner can act on.
 */
export async function traceSolution(source, demo) {
  const { default: tracer } = await import('./tracer.py?raw')
  const given = JSON.stringify(JSON.stringify([source, demo])) // JSON twice gives a valid Python string literal
  const { stdout, error } = await runPython(`${tracer}\nprint("${MARK}" + trace_json(*json.loads(${given})))`)
  const line = stdout.split('\n').find((l) => l.startsWith(MARK))
  if (!line) throw new Error(error || 'Python stopped without an answer.')
  const run = JSON.parse(line.slice(MARK.length))
  if (run.error) throw new Error(run.error)
  if (!run.frames.length) throw new Error('That input finishes before there is anything to draw. Try a bigger one.')
  return run
}
