export const LBF_DARK_THEME = {
  base: 'vs-dark',
  inherit: true,
  rules: [
    { token: 'comment', foreground: '6b7280' },
    { token: 'keyword', foreground: '60a5fa' },
    { token: 'string',  foreground: '86efac' },
    { token: 'string.sql', foreground: '86efac' }, // vs-dark has its own red for this one
    { token: 'number',  foreground: 'fde68a' },
  ],
  colors: {
    'editor.background':              '#0d0d0f',
    'editor.lineHighlightBackground': '#1c1c22',
    'editorLineNumber.foreground':    '#4b5563',
    'editorCursor.foreground':        '#60a5fa',
    'editor.selectionBackground':     '#1d4ed850',
  },
}

export function monacoBeforeMount(monaco) {
  monaco.editor.defineTheme('lbf-dark', LBF_DARK_THEME)

  // The playground compiles TypeScript with these too, so the editor and the output agree on errors
  const { typescriptDefaults, ScriptTarget, ModuleKind } = monaco.languages.typescript
  typescriptDefaults.setCompilerOptions({
    target: ScriptTarget.ESNext,
    module: ModuleKind.ESNext,
    moduleDetection: 3, // force: each file is its own module, so names in two editors don't clash
    strict: true,
    allowNonTsExtensions: true,
  })
}

export const EDITOR_OPTIONS = {
  fontFamily: '"JetBrains Mono", "Fira Code", monospace',
  fontSize: 14,
  lineHeight: 22,
  minimap:            { enabled: false },
  scrollBeyondLastLine: false,
  padding:            { top: 14, bottom: 14 },
  wordWrap:           'on',
  renderWhitespace:   'selection',
  overviewRulerLanes: 0,
  hideCursorInOverviewRuler: true,
  scrollbar:          { verticalScrollbarSize: 6, horizontalScrollbarSize: 6 },
  renderLineHighlight:'gutter',
}
