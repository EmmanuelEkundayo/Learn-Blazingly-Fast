/**
 * Runs SQL, Lua, Ruby, C and C++ in a Web Worker (src/workers/languages.worker.js).
 *
 * Only the language used last stays loaded: the compilers are too large to keep several in
 * memory, and the browser cache makes switching back quick. A run that takes too long is
 * stopped by killing the worker; the next run starts a new one.
 */

const TIMEOUT_MS = 10000

let current = null // { language, worker, ready }
let runId = 0
let queue = Promise.resolve()

function stop() {
  current?.worker.terminate()
  current = null
}

function start(language) {
  if (current?.language === language) return current
  stop()

  const worker = new Worker(new URL('../workers/languages.worker.js', import.meta.url), { type: 'module' })
  const ready = new Promise((resolve, reject) => {
    const fail = (message) => {
      if (current?.worker === worker) stop()
      reject(new Error(message))
    }
    worker.onerror = (e) => fail(e.message || 'The language runtime could not start.')
    worker.onmessage = ({ data }) => {
      if (data.type === 'ready') resolve()
      else if (data.type === 'load_error') fail(data.message)
    }
  })
  worker.postMessage({ language })
  current = { language, worker, ready }
  return current
}

export const isWasmLanguageLoaded = (language) => current?.language === language

async function runNow(language, code) {
  const { worker, ready } = start(language)
  await ready

  return new Promise((resolve) => {
    const id = ++runId
    const lines = []
    let timer
    let startTime = null

    const finish = () => {
      clearTimeout(timer)
      worker.onmessage = worker.onerror = null
      resolve({ lines, ms: startTime === null ? null : Math.round(performance.now() - startTime) })
    }
    const crash = (text) => {
      lines.push({ kind: 'error', text })
      stop()
      finish()
    }

    worker.onerror = (e) => crash(e.message || 'The language runtime crashed.')
    worker.onmessage = ({ data }) => {
      if (data.id !== id) return
      if (data.type === 'started') {
        // Compiling isn't part of the program's time or its limit
        startTime = performance.now()
        timer = setTimeout(() => crash(`Execution timed out (${TIMEOUT_MS / 1000} second limit)`), TIMEOUT_MS)
      } else if (data.type === 'output') {
        const last = lines[lines.length - 1]
        if (last?.kind === data.kind) last.text += data.text
        else lines.push({ kind: data.kind, text: data.text })
      } else if (data.type === 'done') {
        finish()
      }
    }
    worker.postMessage({ id, code })
  })
}

/** Resolves with { lines: [{ text, kind: 'output'|'error' }], ms }; ms is null if the program never started. */
export function runWasmLanguage(language, code) {
  const task = () => runNow(language, code)
  const result = queue.then(task, task)
  queue = result
  return result
}
