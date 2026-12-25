/**
 * TypeScript support, using the compiler that Monaco already loads for the editor.
 */
import { loader } from '@monaco-editor/react'
import { runSandboxedJS } from './sandbox.js'

let fileCount = 0

const flatten = (message) =>
  typeof message === 'string'
    ? message
    : [message.messageText, ...(message.next || []).map(flatten)].join('\n  ')

/** Type-checks and compiles `code`. Resolves with { js, errors: string[], canRun }. */
export async function compileTypeScript(code) {
  const monaco = await loader.init()
  const uri = monaco.Uri.parse(`file:///run-${++fileCount}/main.ts`)
  const model = monaco.editor.createModel(code, 'typescript', uri)
  try {
    const getWorker = await monaco.languages.typescript.getTypeScriptWorker()
    const worker = await getWorker(uri)
    const file = uri.toString()
    const [syntax, semantic, emitted] = await Promise.all([
      worker.getSyntacticDiagnostics(file),
      worker.getSemanticDiagnostics(file),
      worker.getEmitOutput(file),
    ])
    const errors = [...syntax, ...semantic]
      .filter((d) => d.category === 1) // errors only, no hints
      .map((d) => {
        const { lineNumber, column } = model.getPositionAt(d.start ?? 0)
        return `main.ts:${lineNumber}:${column} - error TS${d.code}: ${flatten(d.messageText)}`
      })
    // Every file is compiled as a module; the sandbox runs plain scripts, so drop the marker
    const js = (emitted.outputFiles[0]?.text ?? '').replace(/^export \{\s*\};?\s*$/gm, '')
    return { js, errors, canRun: syntax.length === 0 }
  } finally {
    model.dispose()
  }
}

/** Like tsc, reports type errors but still runs the program; only syntax errors stop it. */
export async function runTypeScript(code) {
  const { js, errors, canRun } = await compileTypeScript(code)
  const start = performance.now()
  const printed = canRun ? await runSandboxedJS(js) : []
  return {
    lines: [...errors.map((text) => ({ text, kind: 'error' })), ...printed],
    ms: canRun ? Math.round(performance.now() - start) : null,
  }
}
