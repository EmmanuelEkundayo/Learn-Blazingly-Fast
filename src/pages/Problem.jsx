import { useEffect, useMemo, useRef } from 'react'
import { Link, useParams } from 'react-router'
import { ExternalLink } from 'lucide-react'
import SEO from '../components/ui/SEO.jsx'
import { BookIcon } from '../components/ui/Icons.jsx'
import { resolveViz } from '../components/visualizations/registry.js'
import { Bullets, ComplexityBadge, SectionLabel } from '../components/lesson/atoms.jsx'
import DesignSections from '../components/lesson/DesignSections.jsx'
import ExerciseSection from '../components/lesson/ExerciseSection.jsx'
import ProblemStatus from '../components/lesson/ProblemStatus.jsx'
import PersonalNotes from '../components/lesson/PersonalNotes.jsx'
import ShareMenu from '../components/lesson/ShareMenu.jsx'
import SolutionPlayer from '../components/lesson/SolutionPlayer.jsx'
import { LEVELS, TRACKS } from '../data/problems/groups.js'
import { useProblem } from '../hooks/useProblem.js'
import { trackConceptView } from '../services/analytics.js'
import { useConceptStore } from '../store/conceptStore.js'
import { useProblemStore } from '../store/problemStore.js'
import { useProgressStore } from '../store/progressStore.js'
import { DIFF_STYLE, domainAccent, lessonKey, lessonPath, zinePath } from '../utils/lesson.js'
import { getProblemMeta } from '../utils/seo'
import { getInitialThemeForConcept } from '../utils/themePalettes.js'

export default function Problem() {
  const { slug } = useParams()
  const { problem, status, retry } = useProblem(slug)

  if (!problem) return <ProblemStatus slug={slug} status={status} retry={retry} />
  return <ProblemLesson key={problem.slug} problem={problem} />
}

function ProblemLesson({ problem }) {
  const { title, number, category, difficulty, card, statement, examples, approaches, lessons, related, tags, track } = problem
  const isCode = track === 'leetcode'
  const markViewed = useProgressStore(s => s.markViewed)
  const passed = useProgressStore(s => s.progress[lessonKey(problem)]?.exercise_passed)
  const cardRef = useRef(null)
  const accent = domainAccent(problem.domain)
  const color = getInitialThemeForConcept(problem).primary
  const Viz = resolveViz(problem.visualization)

  useEffect(() => {
    markViewed(lessonKey(problem))
    trackConceptView({ ...problem, slug: lessonKey(problem) })
  }, [problem, markViewed])

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <SEO {...getProblemMeta(problem)} />

      <header className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 min-w-0 text-sm">
          <Link to={isCode ? '/problems' : '/problems?track=system-design'} className="text-gray-400 hover:text-gray-200 transition-colors shrink-0 font-medium">← {TRACKS[track].label}</Link>
          <span aria-hidden="true" className="text-gray-600 shrink-0">›</span>
          <span className={`font-semibold truncate ${accent.text}`}>{category}</span>
        </nav>
        <div className="flex items-center gap-2 shrink-0">
          {passed && <span className="text-xs font-semibold text-green-400">✓ Solved</span>}
          {isCode && (
            <a href={`https://leetcode.com/problems/${problem.slug}/`} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface-700 hover:bg-surface-600 border border-surface-600 text-gray-200 transition-colors text-xs font-semibold">
              <ExternalLink className="w-3.5 h-3.5" />
              LeetCode{problem.premium && ' (Premium)'}
            </a>
          )}
          <Link to={zinePath(problem)} className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface-700 hover:bg-surface-600 border border-surface-600 text-gray-200 transition-colors text-xs font-semibold">
            <BookIcon className="w-3.5 h-3.5" />
            Zine
          </Link>
          <ShareMenu concept={problem} accent={accent} targetRef={cardRef} />
        </div>
      </header>

      <div id="concept-screen-card" ref={cardRef} className="rounded-xl border border-surface-600 bg-surface-800 p-5 sm:p-7 shadow-xl mb-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-surface-700">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            {isCode ? <><span className="text-gray-500 font-semibold">{number}.</span> {title}</> : `Design ${title}`}
          </h1>
          <span className={`mt-1 text-xs px-2 py-0.5 rounded border font-medium ${DIFF_STYLE[difficulty]}`}>{LEVELS[difficulty]}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          <div className="space-y-6 min-w-0">
            <section>
              <SectionLabel>{isCode ? 'The problem' : 'The brief'}</SectionLabel>
              <p className="text-gray-100 leading-relaxed mt-1">{statement}</p>
              {isCode && examples.map(e => (
                <div key={e.input} className="mt-3 rounded-lg bg-surface-900 border border-surface-700 px-4 py-3 font-mono text-[13px] leading-6 overflow-x-auto">
                  <pre className="text-gray-300">{e.input}</pre>
                  <pre className="text-green-400">→ {e.output}</pre>
                </div>
              ))}
            </section>

            <section>
              <SectionLabel>Explain it like I'm 5</SectionLabel>
              <blockquote className={`mt-2 px-4 py-3 rounded-r bg-surface-700 border-l-[3px] ${accent.border} text-gray-200 leading-relaxed`}>{card.analogy}</blockquote>
            </section>

            <section>
              <SectionLabel>The key idea</SectionLabel>
              <p className="text-gray-100 leading-relaxed mt-1">{card.intuition}</p>
            </section>

            <div className="grid grid-cols-2 gap-3">
              <ComplexityBadge label="Time" value={card.time_complexity} />
              <ComplexityBadge label="Space" value={card.space_complexity} />
            </div>

            <section>
              <SectionLabel>{isCode ? 'Spot this pattern when' : 'You will meet this when'}</SectionLabel>
              <Bullets items={card.when_to_use} markClass={accent.text} />
            </section>

            <section>
              <SectionLabel>Easy to get wrong</SectionLabel>
              <Bullets items={card.gotchas} markClass="text-amber-500" className="text-amber-200/80" />
            </section>
          </div>

          <section id="concept-visualization-section" data-visualization-container className="min-w-0">
            <SectionLabel className="mb-3">{isCode ? 'Watch the solution run' : 'Watch a request move through it'}</SectionLabel>
            {isCode
              ? <SolutionPlayer problem={problem} accent={color} />
              : <Viz type={problem.visualization.type} config={problem.visualization.config} primaryColor={color} />}
          </section>
        </div>
      </div>

      {isCode ? <Approaches approaches={approaches} /> : <DesignSections design={problem} />}

      <ExerciseSection lesson={problem} title="Your turn" />
      <PersonalNotes slug={lessonKey(problem)} kind="problem" />
      <More problem={problem} lessons={lessons} related={related} tags={tags} accent={accent} />
    </div>
  )
}

/** From the first idea most people have to the one worth remembering. */
function Approaches({ approaches }) {
  return (
    <section className="mb-8">
      <SectionLabel className="mb-3">From slow to fast</SectionLabel>
      <ol className="grid md:grid-cols-2 gap-4">
        {approaches.map(a => (
          <li key={a.name} className={`rounded-xl border bg-surface-800 p-5 ${a.best ? 'border-green-800' : 'border-surface-600'}`}>
            <h3 className="font-semibold text-gray-100">{a.name}</h3>
            <p className="text-sm text-gray-300 leading-relaxed mt-1.5">{a.idea}</p>
            <p className="text-xs font-mono text-gray-400 mt-3">Time <span className={a.best ? 'text-green-400' : 'text-amber-300'}>{a.time}</span> · Space <span className={a.best ? 'text-green-400' : 'text-amber-300'}>{a.space}</span></p>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Chips({ label, items, accent }) {
  if (!items.length) return null
  return (
    <div>
      <SectionLabel className="mb-2">{label}</SectionLabel>
      <div className="flex flex-wrap gap-2">
        {items.map(item => (
          <Link key={item.slug} to={lessonPath(item)} className={`px-3 py-1 rounded-full border border-surface-600 text-sm text-gray-300 transition-colors ${accent.ring}`}>
            {item.number ? `${item.number}. ${item.title}` : item.title}
          </Link>
        ))}
      </div>
    </div>
  )
}

function More({ problem, lessons, related, tags, accent }) {
  const concepts = useConceptStore(s => s.concepts)
  const problems = useProblemStore(s => s.problems)
  const find = (list, slugs) => slugs.map(slug => list.find(x => x.slug === slug)).filter(Boolean)
  // The next one in the order the Problems page lists them
  const next = useMemo(() => {
    const names = TRACKS[problem.track].groups.map(g => g.name), levels = Object.keys(LEVELS)
    const order = problems.filter(p => p.track === problem.track).sort((a, b) => names.indexOf(a.category) - names.indexOf(b.category) || levels.indexOf(a.difficulty) - levels.indexOf(b.difficulty) || (a.number ?? 0) - (b.number ?? 0))
    return order[order.findIndex(p => p.slug === problem.slug) + 1]
  }, [problems, problem])

  return (
    <section className="border-t border-surface-700 pt-6 space-y-5 pb-8">
      {next && (
        <Link to={lessonPath(next)} className="flex items-center justify-between gap-4 rounded-xl border border-surface-600 bg-surface-800 hover:bg-surface-700 px-5 py-4 transition-colors">
          <span className="min-w-0"><span className="block text-xs text-gray-400">Next problem</span><span className="block font-semibold text-gray-100 truncate">{next.title}</span></span>
          <span aria-hidden="true" className="text-gray-400">→</span>
        </Link>
      )}
      <Chips label="Learn the ideas behind it" items={find(concepts, lessons)} accent={accent} />
      <Chips label={problem.track === 'leetcode' ? 'More with the same pattern' : 'Related designs'} items={find(problems, related)} accent={accent} />
      <div className="flex flex-wrap gap-1.5">
        {tags.map(tag => <span key={tag} className="text-xs px-2 py-0.5 rounded-full bg-surface-700 text-gray-400 font-mono border border-surface-600">{tag}</span>)}
      </div>
    </section>
  )
}
