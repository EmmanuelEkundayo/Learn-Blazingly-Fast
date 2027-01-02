import {
  FillInBlank,
  SpotTheBug,
  ComplexityQuiz,
  OrderSteps,
  TraceOutput,
} from '../exercises/index.js'
import { useProgressStore } from '../../store/progressStore.js'
import { trackExerciseAttempt } from '../../services/analytics.js'
import { lessonKey } from '../../utils/lesson.js'
import { SectionLabel } from './atoms.jsx'

const EXERCISE_MAP = {
  'fill-in-the-blank': FillInBlank,
  'spot-the-bug':      SpotTheBug,
  'complexity-quiz':   ComplexityQuiz,
  'order-the-steps':   OrderSteps,
  'order-steps':       OrderSteps,
  'trace-the-output':  TraceOutput,
  'trace-output':      TraceOutput,
  'multiple-choice':   ComplexityQuiz,
}

/** A lesson's exercise. Every attempt is recorded in the learner's progress. */
export default function ExerciseSection({ lesson, title = 'Exercise' }) {
  const { domain, exercise } = lesson
  const recordAttempt = useProgressStore(s => s.recordAttempt)
  const setConfidence = useProgressStore(s => s.setConfidence)
  const key = lessonKey(lesson)
  const ExComp = EXERCISE_MAP[exercise?.type]

  function record(passed) {
    recordAttempt(key, passed)
    trackExerciseAttempt({ slug: key, title: lesson.title, domain, passed, exerciseType: exercise?.type })
  }

  return (
    <section className="rounded-xl border border-surface-600 bg-surface-800 overflow-hidden mb-8">
      <div className="flex items-center justify-between px-5 py-3 border-b border-surface-600 bg-surface-700">
        <SectionLabel className="mb-0">{title}</SectionLabel>
        <ExerciseTypeBadge type={exercise?.type} />
      </div>

      <div className="px-3 py-3 sm:px-5 sm:py-5">
        {ExComp ? (
          <ExComp
            exercise={exercise}
            concept={lesson}
            domain={domain}
            onPass={() => record(true)}
            onFail={() => record(false)}
            onConfidence={level => setConfidence(key, level)}
          />
        ) : (
          <p className="text-gray-400 text-sm font-mono">
            Exercise type <code className="text-gray-400">{exercise?.type}</code> — coming soon.
          </p>
        )}
      </div>
    </section>
  )
}

function ExerciseTypeBadge({ type }) {
  const labels = {
    'fill-in-the-blank': 'Fill in the blank',
    'spot-the-bug':      'Spot the bug',
    'trace-output':      'Trace the output',
    'order-steps':       'Order the steps',
    'complexity-quiz':   'Complexity quiz',
  }
  return (
    <span className="text-xs px-2 py-0.5 rounded bg-surface-700 text-gray-400 font-medium border border-surface-600">
      {labels[type] ?? type}
    </span>
  )
}

function VizPlaceholder({ type }) {
  return (
    <div className="rounded-lg border border-surface-600 bg-surface-800 min-h-[400px] flex flex-col items-center justify-center gap-2">
      <span className="text-2xl opacity-30">⬡</span>
      <span className="text-gray-400 text-sm font-mono">{type}</span>
      <span className="text-gray-400 text-xs">visualization — coming in Step 3 expansion</span>
    </div>
  )
}
