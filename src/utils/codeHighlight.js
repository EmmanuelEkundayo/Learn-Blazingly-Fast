/**
 * Lightweight multi-language syntax highlighter.
 * Uses inline styles so no Tailwind safelist is needed.
 */

const T = {
  comment:   'color:#6b7280;font-style:italic',
  keyword:   'color:#a78bfa;font-weight:600',
  string:    'color:#4ade80',
  number:    'color:#facc15',
  constant:  'color:#fb923c',
  func:      'color:#60a5fa',
  builtin:   'color:#22d3ee',
  variable:  'color:#67e8f9',
  property:  'color:#93c5fd',
  attr:      'color:#fde047',
  tag:       'color:#f87171',
  selector:  'color:#c4b5fd',
  operator:  'color:#e2e8f0',
  punct:     'color:#94a3b8',
}

function esc(s) {
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
}

function span(style, text) {
  return `<span style="${style}">${esc(text)}</span>`
}

/** Apply patterns left-to-right, single pass. */
function applyPatterns(code, patterns) {
  // Named groups, so patterns can have groups of their own
  const combined = new RegExp(patterns.map((p, i) => `(?<p${i}>${p.re.source})`).join('|'), 'gs')
  let result = ''
  let last = 0
  for (const m of code.matchAll(combined)) {
    if (m.index > last) result += esc(code.slice(last, m.index))
    let pi = -1
    for (let i = 0; i < patterns.length; i++) {
      if (m.groups[`p${i}`] !== undefined) { pi = i; break }
    }
    result += pi >= 0 ? span(patterns[pi].style, m[0]) : esc(m[0])
    last = m.index + m[0].length
  }
  if (last < code.length) result += esc(code.slice(last))
  return result
}

// ─── Language patterns ─────────────────────────────────────────────────────

const DOUBLE_QUOTED = { re: /"(?:[^"\\\n]|\\.)*"/, style: T.string }
const SINGLE_QUOTED = { re: /'(?:[^'\\\n]|\\.)*'/, style: T.string }
const HASH_COMMENT = { re: /(?<![^\s])#[^\n]*/, style: T.comment }
const NUMBER = { re: /\b\d[\d_]*\.?\d*\w*\b/, style: T.number }

const words = (list) => new RegExp(`\\b(?:${list.trim().split(/\s+/).join('|')})\\b`)

/** Patterns for languages with // comments, braces and name(...) calls */
function curly({ keywords, types = '', constants = 'true false null', first = [] }) {
  return [
    { re: /\/\*[\s\S]*?\*\//, style: T.comment },
    { re: /\/\/[^\n]*/, style: T.comment },
    ...first,
    DOUBLE_QUOTED,
    SINGLE_QUOTED,
    { re: words(keywords), style: T.keyword },
    { re: words(constants), style: T.constant },
    ...(types ? [{ re: words(types), style: T.builtin }] : []),
    { re: /\b[a-zA-Z_]\w*!?(?=\()/, style: T.func },
    { re: /\b[A-Z]\w*[a-z]\w*\b/, style: T.builtin },
    NUMBER,
  ]
}

const SQL_WORDS = `select from where and or not in is as on join left right inner outer full cross lateral using
  group by order having limit offset distinct union all except intersect with recursive insert into values update set
  delete returning conflict do nothing create alter drop table index view materialized unique primary key foreign
  references constraint check default add column rename to if exists cascade grant revoke begin commit rollback
  savepoint transaction isolation level serializable explain analyze case when then else end between like ilike any
  filter over partition rows range preceding following current row generated always identity stored concurrently
  include for skip locked extension policy role database owner enable security vacuum trigger function returns
  language declare execute procedure asc desc nulls first last interval unbounded`

const LANG_PATTERNS = {
  javascript: [
    { re: /\/\*[\s\S]*?\*\//, style: T.comment },
    { re: /\/\/[^\n]*/, style: T.comment },
    { re: /`(?:[^`\\]|\\.)*`/, style: T.string },
    { re: /"(?:[^"\\\n]|\\.)*"/, style: T.string },
    { re: /'(?:[^'\\\n]|\\.)*'/, style: T.string },
    { re: /\b(const|let|var|function|return|if|else|for|while|do|class|import|export|default|from|async|await|new|this|typeof|instanceof|throw|try|catch|finally|switch|case|break|continue|of|in|delete|void|yield|extends|super|static|get|set)\b/, style: T.keyword },
    { re: /\b(true|false|null|undefined|NaN|Infinity)\b/, style: T.constant },
    { re: /\b\d+\.?\d*([eE][+-]?\d+)?\b/, style: T.number },
    { re: /\b([A-Z][a-zA-Z0-9_$]*)(?=\s*\()/, style: T.func },
    { re: /\b([a-zA-Z_$][a-zA-Z0-9_$]*)(?=\s*\()/, style: T.func },
  ],
  js: [], // alias filled below
  typescript: [], // alias
  ts: [],
  python: [
    { re: /#[^\n]*/, style: T.comment },
    { re: /"""[\s\S]*?"""|'''[\s\S]*?'''/, style: T.string },
    { re: /f"(?:[^"\\]|\\.)*"|f'(?:[^'\\]|\\.)*'/, style: T.string },
    { re: /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/, style: T.string },
    { re: /\b(def|class|import|from|return|if|elif|else|for|while|try|except|finally|with|as|lambda|yield|pass|break|continue|in|not|and|or|is|del|raise|global|nonlocal|assert|async|await)\b/, style: T.keyword },
    { re: /\b(print|len|range|type|isinstance|issubclass|list|dict|set|tuple|str|int|float|bool|bytes|complex|enumerate|zip|map|filter|sorted|reversed|sum|min|max|abs|round|any|all|open|input|repr|format|hasattr|getattr|setattr|delattr|property|staticmethod|classmethod|super)\b/, style: T.builtin },
    { re: /\b(None|True|False)\b/, style: T.constant },
    { re: /@[a-zA-Z_][a-zA-Z0-9_.]*/, style: T.keyword },
    { re: /\bself\b/, style: T.variable },
    { re: /\b\d+\.?\d*\b/, style: T.number },
  ],
  html: [
    { re: /<!--[\s\S]*?-->/, style: T.comment },
    { re: /<!DOCTYPE[^>]*>/i, style: T.keyword },
    { re: /(<\/?)([a-zA-Z][a-zA-Z0-9-]*)/, style: T.tag },  // handled specially
    { re: /\/?>/, style: T.tag },
    { re: /"[^"]*"|'[^']*'/, style: T.string },
    { re: /\b[a-z][a-z0-9-]*(?=\s*=)/, style: T.attr },
    { re: /&[a-zA-Z]+;|&#\d+;/, style: T.constant },
  ],
  css: [
    { re: /\/\*[\s\S]*?\*\//, style: T.comment },
    { re: /@[a-z-]+/, style: T.keyword },
    { re: /"[^"]*"|'[^']*'/, style: T.string },
    { re: /--[a-zA-Z][a-zA-Z0-9-]*/, style: T.variable },
    { re: /#[0-9a-fA-F]{3,8}\b/, style: T.string },
    { re: /\b(var|calc|min|max|clamp|rgb|rgba|hsl|hsla|linear-gradient|radial-gradient|url)\s*(?=\()/, style: T.builtin },
    { re: /::?[a-z-]+/, style: T.selector },
    { re: /[.#][a-zA-Z_-][a-zA-Z0-9_-]*/, style: T.selector },
    { re: /\b[a-z-]+(?=\s*:)/, style: T.property },
    { re: /-?\d+\.?\d*(%|px|em|rem|vh|vw|vmin|vmax|dvh|svh|fr|deg|rad|s|ms|ch|ex)?/, style: T.number },
  ],
  scss: [],
  bash: [
    { re: /(?<![^\s])#[^\n]*/, style: T.comment },
    { re: /"(?:[^"\\]|\\.)*"|'[^']*'/, style: T.string },
    { re: /\$[a-zA-Z_][a-zA-Z0-9_]*|\$\{[^}]+\}/, style: T.variable },
    { re: /(?<=\s|^)--?[a-zA-Z][a-zA-Z0-9-]*/, style: T.attr },
    { re: /\b(git|docker|npm|npx|yarn|pnpm|node|python|python3|pip|pip3|cd|ls|mkdir|rm|cp|mv|cat|grep|find|chmod|chown|sudo|systemctl|nginx|ssh|curl|wget|echo|export|source|set|unset|if|then|else|fi|for|while|do|done|case|esac|function|return|exit|true|false|and|or)\b/, style: T.keyword },
    { re: /\b\d+\b/, style: T.number },
  ],
  shell: [],
  sh: [],
  go: curly({
    keywords: 'break case chan const continue default defer else fallthrough for func go goto if import interface map package range return select struct switch type var',
    types: 'any bool byte error float32 float64 int int8 int16 int32 int64 rune string uint uint8 uint16 uint32 uint64 append cap clear close copy delete len make max min new panic recover',
    constants: 'true false nil iota',
    first: [{ re: /`[^`]*`/, style: T.string }],
  }),
  rust: curly({
    keywords: 'as async await break const continue crate dyn else enum extern fn for if impl in let loop match mod move mut pub ref return self Self static struct super trait type unsafe use where while',
    types: 'bool char f32 f64 i8 i16 i32 i64 i128 isize str u8 u16 u32 u64 u128 usize',
    constants: 'true false None Some Ok Err',
    first: [
      { re: /#!?\[[^\n]*\]/, style: T.attr },
      { re: /r#"[\s\S]*?"#/, style: T.string },
      { re: /'(?:[^'\\\n]|\\.)'/, style: T.string },
      { re: /'[a-z_]+\b/, style: T.attr },
    ],
  }),
  java: curly({
    keywords: 'abstract assert break case catch class continue default do else enum extends final finally for if implements import instanceof interface native new package permits private protected public record return sealed static super switch synchronized this throw throws transient try var void volatile while yield',
    types: 'boolean byte char double float int long short',
    first: [{ re: /"""[\s\S]*?"""/, style: T.string }, { re: /@\w+/, style: T.attr }],
  }),
  cpp: curly({
    keywords: 'auto break case catch class concept const consteval constexpr continue co_await co_return co_yield decltype default delete do else enum explicit export extern final for friend if inline mutable namespace new noexcept operator override private protected public requires return sizeof static static_cast dynamic_cast reinterpret_cast const_cast struct switch template this thread_local throw try typedef typename union using virtual volatile while',
    types: 'bool char double float int long short signed size_t string unsigned void vector map set pair',
    constants: 'true false nullptr NULL',
    first: [{ re: /#\s*(?:include|define|pragma|ifdef|ifndef|endif|if|else)\b[^\n]*/, style: T.attr }],
  }),
  csharp: curly({
    keywords: 'abstract and as async await base break case catch class const continue default delegate do else enum event explicit extern finally fixed for foreach get global goto if implicit in init interface internal is lock nameof namespace new not operator or out override params partial private protected public readonly record ref required return sealed set sizeof stackalloc static struct switch this throw try typeof unsafe using value var virtual volatile when where while with yield',
    types: 'bool byte char decimal double dynamic float int long object short string uint ulong ushort void',
    first: [{ re: /\$?"""[\s\S]*?"""/, style: T.string }],
  }),
  sql: [
    { re: /--[^\n]*/, style: T.comment },
    { re: /\/\*[\s\S]*?\*\//, style: T.comment },
    { re: /'(?:[^']|'')*'/, style: T.string },
    { re: /"[^"\n]*"/, style: T.variable },
    { re: words(SQL_WORDS.toUpperCase()), style: T.keyword },
    { re: words('BIGINT INT INTEGER SMALLINT SERIAL BIGSERIAL TEXT VARCHAR CHAR NUMERIC DECIMAL REAL FLOAT BOOLEAN DATE TIME TIMESTAMP TIMESTAMPTZ UUID JSON JSONB BYTEA'), style: T.builtin },
    { re: words('NULL TRUE FALSE'), style: T.constant },
    { re: /\b[a-zA-Z_]\w*(?=\()/, style: T.func },
    NUMBER,
  ],
  json: [
    { re: /\/\/[^\n]*/, style: T.comment },
    { re: /"(?:[^"\\\n]|\\.)*"(?=\s*:)/, style: T.property },
    DOUBLE_QUOTED,
    { re: words('true false null'), style: T.constant },
    { re: /-?\b\d+\.?\d*(?:[eE][+-]?\d+)?\b/, style: T.number },
  ],
  yaml: [
    HASH_COMMENT,
    { re: /[\w./$-]+(?=:(?:\s|$))/, style: T.property },
    DOUBLE_QUOTED,
    SINGLE_QUOTED,
    { re: /\$\{\{.*?\}\}/, style: T.variable },
    { re: words('true false null yes no'), style: T.constant },
    { re: /(?<![\w.:/-])\d+\.?\d*(?![\w.:/-])/, style: T.number },
  ],
  dockerfile: [
    HASH_COMMENT,
    { re: words('FROM AS RUN CMD LABEL EXPOSE ENV ADD COPY ENTRYPOINT VOLUME USER WORKDIR ARG ONBUILD STOPSIGNAL HEALTHCHECK SHELL'), style: T.keyword },
    DOUBLE_QUOTED,
    { re: /\$\w+|\$\{[^}]+\}/, style: T.variable },
    { re: /(?<=\s)--?[a-zA-Z][\w-]*/, style: T.attr },
  ],
  hcl: [
    HASH_COMMENT,
    { re: /\/\/[^\n]*/, style: T.comment },
    DOUBLE_QUOTED,
    { re: words('terraform provider resource data variable locals output module backend moved import lifecycle dynamic content validation run assert for in if'), style: T.keyword },
    { re: words('true false null'), style: T.constant },
    { re: /\b[a-z_]+(?=\()/, style: T.func },
    { re: /\b\w+(?=\s*=(?![=>]))/, style: T.property },
    { re: /\b(?:var|local|each|count|path|self)(?=\.)/, style: T.variable },
    NUMBER,
  ],
  graphql: [
    HASH_COMMENT,
    DOUBLE_QUOTED,
    { re: words('query mutation subscription fragment on type input enum interface union scalar implements extend schema directive'), style: T.keyword },
    { re: /@\w+/, style: T.attr },
    { re: /\$\w+/, style: T.variable },
    { re: words('true false null'), style: T.constant },
    { re: /\b[A-Z]\w*/, style: T.builtin },
    { re: /\b[a-z_]\w*(?=\s*[(:])/, style: T.property },
    NUMBER,
  ],
  vim: [
    { re: /(?<![^\n])\s*"[^\n]*/, style: T.comment },
    DOUBLE_QUOTED,
    { re: words('set let syntax filetype nnoremap inoremap vnoremap noremap map autocmd call function endfunction if endif colorscheme'), style: T.keyword },
    { re: /<[\w-]+>/, style: T.attr },
    { re: /\b\w+(?==)/, style: T.property },
    NUMBER,
  ],
  text: [],
  plain: [],
}

// Aliases
LANG_PATTERNS.js         = LANG_PATTERNS.javascript
LANG_PATTERNS.typescript = LANG_PATTERNS.javascript
LANG_PATTERNS.ts         = LANG_PATTERNS.javascript
LANG_PATTERNS.jsx        = [
  ...LANG_PATTERNS.javascript.slice(0, 5),
  { re: /(?<![\w)])<\/?[A-Za-z][\w.]*|(?<=[\s"'}])\/>/, style: T.tag },
  { re: /\b[a-zA-Z-]+(?==["{])/, style: T.attr },
  ...LANG_PATTERNS.javascript.slice(5),
]
LANG_PATTERNS.tsx        = LANG_PATTERNS.jsx
LANG_PATTERNS.yml        = LANG_PATTERNS.yaml
LANG_PATTERNS.scss       = LANG_PATTERNS.css
LANG_PATTERNS.shell      = LANG_PATTERNS.bash
LANG_PATTERNS.sh         = LANG_PATTERNS.bash

/**
 * highlight(code, language) → HTML string with inline-styled spans.
 * Safe to use with dangerouslySetInnerHTML.
 */
export function highlight(code, language = 'text') {
  const patterns = LANG_PATTERNS[language]
  if (!patterns || patterns.length === 0) return esc(code)
  return applyPatterns(code, patterns)
}
