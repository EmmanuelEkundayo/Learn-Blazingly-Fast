/**
 * Fill-in-the-blank helpers.
 *
 * Exercises come in two flavours:
 *  - runnable Python, graded by `exercise.test_code` in Pyodide
 *  - "blanks" exercises (`exercise.check === 'blanks'`), used for vocabulary and for
 *    HTML/CSS/JS/SQL snippets Pyodide cannot run. These are graded by comparing what the
 *    learner typed in each blank with `exercise.answers[i]`, a list of accepted answers.
 */

const BLANK = /_{3,}/g

export function countBlanks(code) {
  return (code.match(BLANK) ?? []).length
}

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Text typed into each blank, or null when the code around the blanks was changed. */
export function extractBlanks(starter, code) {
  const parts = starter.trim().split(BLANK).map((part) =>
    part.split(/\s+/).map(escapeRegex).join('\\s+')
  )
  const match = code.trim().match(new RegExp(`^${parts.join('([\\s\\S]*?)')}$`))
  return match ? match.slice(1).map((s) => s.trim()) : null
}

function normalize(answer, caseSensitive) {
  const s = answer.trim().replace(/^(["'`])(.*)\1$/s, '$2').replace(/\s+/g, ' ')
  return caseSensitive ? s : s.toLowerCase()
}

/** Grade a blanks exercise. Returns { passed, results: boolean[] | null }. */
export function checkBlanks(exercise, code) {
  const typed = extractBlanks(exercise.starter_code, code)
  if (!typed) return { passed: false, results: null }

  // Identifiers are case-sensitive in JavaScript; prose, HTML, CSS and SQL are not
  const caseSensitive = exercise.language === 'javascript'
  const results = typed.map((value, i) =>
    (exercise.answers[i] ?? []).some(
      (accepted) => normalize(accepted, caseSensitive) === normalize(value, caseSensitive)
    )
  )
  return { passed: results.length > 0 && results.every(Boolean), results }
}
