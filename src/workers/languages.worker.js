/**
 * Runs SQL, Lua, Ruby, C and C++ in WebAssembly. One worker handles one language.
 *
 * In:   { language } first, to download that language's runtime, then { id, code } for each run
 * Out:  ready | load_error {message}
 *       started {id}                 the program itself begins (compiling is done)
 *       output {id, text, kind}
 *       done {id}
 *
 * Every run starts from a clean state, so nothing left by an earlier run can affect it.
 * Runtimes come from the CDN at pinned versions, like Pyodide and Monaco.
 */

const CDN = 'https://cdn.jsdelivr.net/npm/'
const MAX_OUTPUT = 100_000 // characters; more than this would freeze the terminal

const load = (path) => import(/* @vite-ignore */ CDN + path)

const compileWasm = async (path) => {
  const res = await fetch(CDN + path)
  if (!res.ok) throw new Error(`Could not download the language runtime (${res.status})`)
  return WebAssembly.compileStreaming(res)
}

class OutputLimitError extends Error {}

let print = () => {}
let printError = () => {}

// The Lua and Ruby runtimes write program output to the console
console.log = (...args) => print(args.join(' '))
console.warn = console.error = (...args) => printError(args.join(' '))

// ─── languages: each loader resolves with run(code, started) ───────────────

async function loadSql() {
  const { default: initSqlJs } = await load('sql.js@1.14.1/+esm')
  const SQL = await initSqlJs({ locateFile: (file) => `${CDN}sql.js@1.14.1/dist/${file}` })

  const cell = (v) => (v === null ? 'NULL' : v instanceof Uint8Array ? `<${v.length} bytes>` : String(v))
  const table = (columns, rows) => {
    const text = rows.map((row) => row.map(cell))
    const widths = columns.map((c, i) => text.reduce((w, row) => Math.max(w, row[i].length), c.length))
    const line = (cells) => cells.map((c, i) => c.padEnd(widths[i])).join(' | ').trimEnd()
    return [line(columns), widths.map((w) => '-'.repeat(w)).join('-+-'), ...text.map(line)].join('\n')
  }

  return (code, started) => {
    const db = new SQL.Database()
    let tables = 0
    started()
    try {
      for (const statement of db.iterateStatements(code)) {
        const columns = statement.getColumnNames()
        const rows = []
        while (statement.step()) rows.push(statement.get())
        if (columns.length) print(`${tables++ ? '\n' : ''}${table(columns, rows)}\n`)
      }
      if (!tables) print('Done. No SELECT, so there are no rows to show.\n')
    } finally {
      db.close()
    }
  }
}

async function loadLua() {
  const { LuaFactory } = await load('wasmoon@1.16.0/+esm')
  const factory = new LuaFactory(`${CDN}wasmoon@1.16.0/dist/glue.wasm`)
  await factory.getLuaModule()

  return async (code, started) => {
    const lua = await factory.createEngine()
    // Lua's own print goes through a line-buffered console; write straight to the output instead
    lua.global.set('__write', (text) => print(text))
    await lua.doString(`
      local write = __write
      __write = nil
      function print(...)
        local out = table.pack(...)
        for i = 1, out.n do out[i] = tostring(out[i]) end
        write(table.concat(out, "\\t") .. "\\n")
      end
      function io.write(...)
        write(table.concat({...}))
        return io.stdout
      end`)
    started()
    try {
      await lua.doString(code)
    } finally {
      lua.global.close()
    }
  }
}

async function loadRuby() {
  const [{ DefaultRubyVM }, module] = await Promise.all([
    load('@ruby/wasm-wasi@2.10.1/dist/browser/+esm'),
    compileWasm('@ruby/3.4-wasm-wasi@2.10.1/dist/ruby+stdlib.wasm'),
  ])
  return async (code, started) => {
    const { vm } = await DefaultRubyVM(module)
    started()
    try {
      vm.eval(code)
    } finally {
      vm.eval('$stdout.flush; $stderr.flush')
    }
  }
}

const CLANG = 'browsercc@0.1.1/dist/'
// The names clang gives main() in an object file. Without one the program still links, but
// crashes as soon as it starts.
const MAIN_SYMBOL = /__main_void|__main_argc_argv|__original_main/

// Not part of libc++, but common in algorithm code
const BITS_STDCPP = ['algorithm', 'array', 'bitset', 'climits', 'cmath', 'cstdint', 'cstdio', 'cstdlib', 'cstring',
  'deque', 'functional', 'iomanip', 'iostream', 'limits', 'list', 'map', 'numeric', 'optional', 'queue', 'random',
  'set', 'sstream', 'stack', 'string', 'tuple', 'unordered_map', 'unordered_set', 'utility', 'vector',
].map((h) => `#include <${h}>`).join('\n')

/**
 * Asks clang (with -###) which compiler and linker commands it would run; they are the same for
 * every program. browsercc's getCompilerInvocation does this too, but downloads clang.wasm again.
 * callMain changes the array it is given, so callers must pass a copy of `args`.
 */
async function getToolArguments(createClang, fileName, flags) {
  let commands = ''
  const clang = await createClang((line) => { commands += line + '\n' })
  // The driver looks for these paths to locate the standard library
  clang.FS.writeFile(fileName, '')
  clang.FS.mkdirTree('/lib/wasm32-wasi')
  clang.FS.mkdirTree('/include/c++/v1')
  clang.FS.writeFile('/lib/wasm32-wasi/crt1-command.o', '')
  clang.FS.writeFile('/lib/wasm32-wasi/crt1-reactor.o', '')
  if (clang.callMain([fileName, ...flags, '-###']) !== 0) throw new Error(`Could not start the compiler: ${commands}`)

  const parse = (marker) => {
    const line = commands.split('\n').find((l) => l.includes(marker))
    const args = line.match(/"[^"]*"/g).map((arg) => arg.slice(1, -1)).slice(1)
    return { args, output: args[args.indexOf('-o') + 1] }
  }
  return { compiler: parse('"-cc1"'), linker: parse('wasm-ld') }
}

function clangLoader(fileName, flags) {
  return async () => {
    const [{ Clang, LLD, setUpSysroot }, wasi, clangWasm, lldWasm, sysroot] = await Promise.all([
      load(`${CLANG}index.js`),
      load('@bjorn3/browser_wasi_shim@0.4.2/+esm'),
      compileWasm(`${CLANG}clang.wasm`),
      compileWasm(`${CLANG}lld.wasm`),
      fetch(`${CDN}${CLANG}sysroot.tar`).then((res) => {
        if (!res.ok) throw new Error(`Could not download the C/C++ standard library (${res.status})`)
        return res.arrayBuffer()
      }),
    ])

    // LLVM can't be reused after a run, so each step gets a fresh instance of the compiled module
    const tool = (factory, module, thisProgram, printErr) => factory({
      thisProgram,
      printErr,
      instantiateWasm: (imports, done) => {
        WebAssembly.instantiate(module, imports).then((instance) => done(instance, module))
        return {}
      },
    })
    const { compiler, linker } = await getToolArguments(
      (printErr) => tool(Clang, clangWasm, 'clang++', printErr), fileName, flags)

    const compile = async (code) => {
      let messages = ''
      const collect = (line) => { messages += line + '\n' }

      const clang = await tool(Clang, clangWasm, 'clang++', collect)
      setUpSysroot(clang, sysroot, { '/include/bits/stdc++.h': BITS_STDCPP })
      clang.FS.writeFile(fileName, code)
      if (clang.callMain([...compiler.args]) !== 0) return { messages }
      const object = clang.FS.readFile(compiler.output)
      if (!MAIN_SYMBOL.test(new TextDecoder('latin1').decode(object))) {
        return { messages: messages + 'Your program needs a main() function to run.\n' }
      }

      const lld = await tool(LLD, lldWasm, 'wasm-ld', collect)
      setUpSysroot(lld, sysroot)
      lld.FS.writeFile(compiler.output, object)
      if (lld.callMain([...linker.args]) !== 0) return { messages }
      return { messages, module: await WebAssembly.compile(lld.FS.readFile(linker.output)) }
    }

    return async (code, started) => {
      const { messages, module } = await compile(code)
      if (messages) printError(messages)
      if (!module) return

      const stream = (write) => {
        const decoder = new TextDecoder()
        return new wasi.ConsoleStdout((bytes) => write(decoder.decode(bytes, { stream: true })))
      }
      const program = new wasi.WASI([fileName], [], [
        new wasi.OpenFile(new wasi.File([])), // no keyboard input: reads see end of file
        stream((text) => print(text)),
        stream((text) => printError(text)),
      ])
      const instance = await WebAssembly.instantiate(module, { wasi_snapshot_preview1: program.wasiImport })
      started()
      let exitCode
      try {
        exitCode = program.start(instance)
      } catch (err) {
        if (err instanceof WebAssembly.RuntimeError || err instanceof RangeError) {
          throw new Error(`Program crashed: ${err.message}`)
        }
        throw err
      }
      if (exitCode) printError(`Program exited with code ${exitCode}\n`)
    }
  }
}

const LOADERS = {
  sql: loadSql,
  lua: loadLua,
  ruby: loadRuby,
  c: clangLoader('main.c', ['--driver-mode=gcc', '-std=c17', '-O1', '-Wall']),
  cpp: clangLoader('main.cpp', ['-std=c++20', '-O1', '-Wall', '-fno-exceptions']),
}

// ─── messages ──────────────────────────────────────────────────────────────

let run = null

async function handleRun({ id, code }) {
  let printed = 0
  const emit = (kind) => (text) => {
    if (printed > MAX_OUTPUT) throw new OutputLimitError()
    printed += text.length
    postMessage({ type: 'output', id, kind, text: text.slice(0, MAX_OUTPUT) })
    if (printed > MAX_OUTPUT) throw new OutputLimitError()
  }
  print = emit('output')
  printError = emit('error')

  let failure = null
  try {
    await run(code, () => postMessage({ type: 'started', id }))
  } catch (err) {
    failure = err?.message || String(err)
  }
  // The limit is checked by count: a runtime may wrap or swallow the error thrown above
  if (printed > MAX_OUTPUT) failure = `Output stopped after ${MAX_OUTPUT.toLocaleString('en-US')} characters`
  if (failure) postMessage({ type: 'output', id, kind: 'error', text: failure })
  postMessage({ type: 'done', id })
}

onmessage = async ({ data }) => {
  if (!data.language) return handleRun(data)
  try {
    run = await LOADERS[data.language]()
    postMessage({ type: 'ready' })
  } catch (err) {
    postMessage({ type: 'load_error', message: err?.message || String(err) })
  }
}
