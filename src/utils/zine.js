import { countBlanks } from './blanks.js'

/** Every zine has eight pages, so one sheet of paper folds into the whole booklet. */
export const PAGE_COUNT = 8

/** Page size in CSS pixels: a quarter of A4's long side by half its short side (A7). */
export const PAGE_W = 371
export const PAGE_H = 525

/**
 * Where each page goes on the printed sheet, left to right. The top row is printed upside down.
 * Following the numbers walks around the sheet, which is what lets one cut turn it into a booklet.
 */
export const FOLD_LAYOUT = { top: [5, 4, 3, 2], bottom: [6, 7, 8, 1] }

const THEMES = {
  'DSA':                  { accent: '#2563eb', tint: '#dbeafe' },
  'ML':                   { accent: '#c2680a', tint: '#fdebc8' },
  'AI':                   { accent: '#0e7f98', tint: '#cff3f8' },
  'Frontend':             { accent: '#7c3aed', tint: '#e9e1fd' },
  'Backend':              { accent: '#0b7f5a', tint: '#d0f3e2' },
  'Software Engineering': { accent: '#d02a4c', tint: '#fedde2' },
  'Business Logic':       { accent: '#c2500c', tint: '#ffe3d0' },
}

export const zineTheme = domain => THEMES[domain] ?? THEMES.DSA

/** Small deterministic random generator, so a concept's cover art never changes between visits. */
export function seededRandom(text) {
  let h = 2166136261
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    h ^= h >>> 16
    return (h >>> 0) / 4294967296
  }
}

/** The lesson's written steps as comic panels, or [] when the lesson is an animation instead. */
export function getPanels(visualization) {
  const { steps = [], layers, states, frames } = visualization?.config ?? {}
  if (frames) return []
  return steps
    // "System overview" steps have no active layer and say nothing on their own
    .filter(s => s.annotation && s.active_layer !== -1)
    .map(s => {
      const layer = layers?.[s.active_layer]
      const state = states?.find(x => x.id === s.active_state)
      return {
        title: s.label ?? layer?.label ?? state?.label ?? '',
        sub: s.sub ?? layer?.items?.join(', ') ?? state?.sub ?? '',
        text: s.annotation,
      }
    })
}

const MAX_CODE_LINES = 16

/** The exercise's code, shortened to the part around one line (by default its first blank) when it is long. */
export function excerptCode(code, max = MAX_CODE_LINES, focus) {
  const lines = code.replace(/\s+$/, '').split('\n')
  if (lines.length <= max) return lines.join('\n')
  const center = focus ?? Math.max(0, lines.findIndex(l => /_{3,}/.test(l)))
  const start = Math.min(Math.max(0, center - Math.floor(max / 2)), lines.length - max)
  return [start > 0 && '…', ...lines.slice(start, start + max), start + max < lines.length && '…'].filter(Boolean).join('\n')
}

/** Everything the zine's pages print, taken from the concept's own lesson. */
export function buildZine(concept, titleOf = () => null) {
  const { card, exercise, visualization, related = [] } = concept
  const panels = getPanels(visualization)
  const half = Math.ceil(panels.length / 2)
  const bugIndex = exercise.type === 'spot-the-bug' ? exercise.bug_line - 1 : undefined
  const code = excerptCode(exercise.starter_code, MAX_CODE_LINES, bugIndex)
  // A bug hunt's answer quotes both lines, because the printed code has no line numbers
  const solution = bugIndex === undefined
    ? exercise.answers?.map(a => a[0]) ?? exercise.solution.split('\n')
    : [`${exercise.starter_code.split('\n')[bugIndex].trim()} → ${exercise.solution.trim()}`]
  return {
    slug: concept.slug,
    title: concept.title,
    domain: concept.domain,
    category: concept.category,
    difficulty: concept.difficulty,
    theme: zineTheme(concept.domain),
    vizType: visualization?.type,
    intuition: card.intuition,
    analogy: card.analogy,
    time: card.time_complexity,
    space: card.space_complexity,
    whenToUse: card.when_to_use,
    gotchas: card.gotchas,
    panels: panels.length >= 2 ? [panels.slice(0, half), panels.slice(half)] : null,
    prompt: exercise.prompt,
    code,
    // Only the blanks that are visible in the excerpt
    answers: solution.map(s => s.trim()).filter(Boolean).slice(0, exercise.answers ? countBlanks(code) : undefined),
    related: related.map(titleOf).filter(Boolean).slice(0, 3),
  }
}
