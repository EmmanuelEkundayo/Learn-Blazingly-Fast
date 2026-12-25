import { getPlaygroundLanguage } from '../data/playgroundLanguages.js'
import { getPyodideStatus, initPyodide, runPython } from './pyodide.js'
import { runSandboxedJS } from './sandbox.js'
import { runTypeScript } from './typescript.js'
import { isWasmLanguageLoaded, runWasmLanguage } from './wasmLanguages.js'

/**
 * Runs `code` in any language the browser can run.
 *
 * `onStatus` is called with a message when a runtime has to be downloaded first.
 * Resolves with { lines: [{ text, kind: 'output'|'error' }], ms }. `ms` leaves out downloads and
 * compiling, and is null if the program never started. Rejects if the runtime can't be loaded.
 */
export async function runCode(language, code, onStatus = () => {}) {
  if (language === 'python') {
    if (getPyodideStatus() !== 'ready') onStatus('Loading Python runtime...')
    await initPyodide()
    const start = performance.now()
    const { stdout, stderr, error } = await runPython(code)
    const lines = [
      { text: error, kind: 'error' },
      { text: stderr, kind: 'error' },
      { text: stdout, kind: 'output' },
    ].filter((l) => l.text)
    return { lines, ms: Math.round(performance.now() - start) }
  }

  if (language === 'javascript') {
    const start = performance.now()
    const lines = await runSandboxedJS(code)
    return { lines, ms: Math.round(performance.now() - start) }
  }

  if (language === 'typescript') return runTypeScript(code)

  const { name, download } = getPlaygroundLanguage(language)
  if (!isWasmLanguageLoaded(language)) onStatus(`Loading ${name} (${download} the first time)...`)
  return runWasmLanguage(language, code)
}

/** The last line a program printed: where challenge harnesses put their result. */
export const lastOutputLine = (lines) =>
  lines.filter((l) => l.kind === 'output').map((l) => l.text).join('\n').trim().split('\n').pop()
