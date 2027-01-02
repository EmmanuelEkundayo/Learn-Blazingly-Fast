import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import SEO from '../components/ui/SEO.jsx'
import { BookIcon } from '../components/ui/Icons.jsx'
import { LEVELS, TRACKS } from '../data/problems/groups.js'
import { LISTS } from '../data/problems/lists.js'
import { useConceptStore } from '../store/conceptStore.js'
import { useProblemStore } from '../store/problemStore.js'
import { useProgressStore } from '../store/progressStore.js'
import { searchProblems } from '../utils/search.js'
import { DIFF_STYLE, lessonKey, lessonPath, zinePath } from '../utils/lesson.js'
import { getPageMeta } from '../utils/seo'

const STATUS = { all: 'Any status', todo: 'To do', solved: 'Solved' }
const LIST_NAMES = { all: 'Any list', ...Object.fromEntries(Object.entries(LISTS).map(([id, l]) => [id, l.label])) }
const ORDER = Object.keys(LEVELS)

export default function Problems() {
  const [params, setParams] = useSearchParams()
  const problems = useProblemStore(s => s.problems)
  const loaded = useProblemStore(s => s.loaded)
  const progress = useProgressStore(s => s.progress)
  const [query, setQuery] = useState('')
  const [level, setLevel] = useState('all')
  const [status, setStatus] = useState('all')

  const track = params.get('track') === 'system-design' ? 'system-design' : 'leetcode'
  const list = track === 'leetcode' && Object.hasOwn(LISTS, params.get('list') ?? '') ? params.get('list') : 'all'
  const setList = id => setParams(id === 'all' ? {} : { list: id }, { replace: true })
  const solved = p => Boolean(progress[lessonKey(p)]?.exercise_passed)
  const count = t => problems.filter(p => p.track === t).length
  const mine = problems.filter(p => p.track === track && (list === 'all' || LISTS[list].numbers.includes(p.number)))
  const done = mine.filter(solved).length

  const found = useMemo(
    () => searchProblems(query).filter(p => p.track === track && (list === 'all' || LISTS[list].numbers.includes(p.number)) && (level === 'all' || p.difficulty === level)),
    [query, level, track, list, problems] // eslint-disable-line react-hooks/exhaustive-deps -- the catalog may arrive after mount
  )
  const shown = found.filter(p => status === 'all' || solved(p) === (status === 'solved'))
  const groups = TRACKS[track].groups
    .map(g => ({ ...g, all: mine.filter(p => p.category === g.name), items: shown.filter(p => p.category === g.name).sort((a, b) => ORDER.indexOf(a.difficulty) - ORDER.indexOf(b.difficulty) || (a.number ?? 0) - (b.number ?? 0)) }))
    .filter(g => g.items.length)

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <SEO {...getPageMeta('/problems')} />
      <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Problems</h1>
      <p className="text-gray-400 mt-2 max-w-2xl leading-relaxed">
        Watch a real solution run line by line, on our example or your own input. Every problem comes with a simple explanation, an exercise and a zine.
      </p>

      <div role="tablist" aria-label="Kind of problem" className="flex gap-6 mt-8 border-b border-surface-600">
        {Object.entries(TRACKS).map(([id, t]) => (
          <button
            key={id} role="tab" aria-selected={track === id} onClick={() => setParams(id === 'leetcode' ? {} : { track: id }, { replace: true })}
            className={`pb-3 -mb-px border-b-2 font-semibold transition-colors ${track === id ? 'border-dsa-500 text-white' : 'border-transparent text-gray-400 hover:text-gray-200'}`}
          >
            {t.label} {loaded && <span className="text-sm font-normal text-gray-400 tabular-nums">{count(id)}</span>}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3 mt-6">
        <input
          type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Name, number or topic" aria-label="Search problems"
          className="flex-1 min-w-[200px] bg-surface-800 border border-surface-600 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-surface-400"
        />
        {track === 'leetcode' && <Select label="List" value={list} onChange={setList} options={LIST_NAMES} />}
        <Select label="Difficulty" value={level} onChange={setLevel} options={{ all: 'Any difficulty', ...LEVELS }} />
        <Select label="Status" value={status} onChange={setStatus} options={STATUS} />
        {loaded && (
          <p className="w-full sm:w-auto sm:ml-auto text-sm text-gray-400 tabular-nums">{done} of {mine.length} solved</p>
        )}
      </div>

      {!loaded && <p role="status" className="py-24 text-center text-gray-400">Loading…</p>}
      {loaded && groups.length === 0 && (
        <div className="py-20 text-center">
          <p className="text-gray-300 font-medium">No problem matches.</p>
          <button onClick={() => { setQuery(''); setLevel('all'); setStatus('all'); if (list !== 'all') setList('all') }} className="mt-2 text-sm text-blue-400 hover:underline">Clear the filters</button>
        </div>
      )}

      <div className="mt-8 space-y-10">
        {groups.map(g => <Group key={g.name} group={g} solved={solved} progress={progress} />)}
      </div>
    </div>
  )
}

function Select({ label, value, onChange, options }) {
  return (
    <select aria-label={label} value={value} onChange={e => onChange(e.target.value)} className="bg-surface-800 border border-surface-600 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-surface-400 cursor-pointer">
      {Object.entries(options).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
    </select>
  )
}

function Group({ group, solved, progress }) {
  const lesson = useConceptStore(s => s.getBySlug(group.lesson))
  const done = group.all.filter(solved).length
  return (
    <section aria-label={group.name}>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-3">
        <h2 className="text-lg font-bold text-white">{group.name}</h2>
        <p className="text-sm text-gray-400">{group.about}</p>
        <span className={`ml-auto text-sm tabular-nums ${done === group.all.length ? 'text-green-400' : 'text-gray-400'}`}>{done}/{group.all.length}</span>
      </div>
      <ul className="rounded-xl border border-surface-600 bg-surface-800 divide-y divide-surface-700 overflow-hidden">
        {group.items.map(p => (
          <li key={p.slug} className="flex items-center hover:bg-surface-700 transition-colors">
            <Link to={lessonPath(p)} className="flex-1 min-w-0 flex items-center gap-3 px-4 py-3">
              <Mark solved={solved(p)} viewed={progress[lessonKey(p)]?.viewed} />
              {p.number && <span className="w-10 shrink-0 text-right text-sm text-gray-500 tabular-nums">{p.number}</span>}
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-gray-100 truncate">{p.title}</span>
                <span className="hidden sm:block text-xs text-gray-400 truncate">{p.summary}</span>
              </span>
              <span className={`shrink-0 w-[68px] text-center text-xs px-2 py-0.5 rounded border font-medium ${DIFF_STYLE[p.difficulty]}`}>{LEVELS[p.difficulty]}</span>
            </Link>
            <Link to={zinePath(p)} aria-label={`Zine: ${p.title}`} title="Zine" className="p-3 mr-1 text-gray-400 hover:text-white transition-colors"><BookIcon className="w-4 h-4" /></Link>
          </li>
        ))}
      </ul>
      {lesson && <p className="mt-2 text-sm text-gray-400">New to this? Start with the lesson: <Link to={lessonPath(lesson)} className="text-blue-400 hover:underline">{lesson.title}</Link></p>}
    </section>
  )
}

function Mark({ solved, viewed }) {
  const name = solved ? 'Solved' : viewed ? 'Started' : 'Not started'
  return (
    <span role="img" aria-label={name} title={name} className={`w-5 h-5 shrink-0 rounded-full border flex items-center justify-center text-xs font-bold ${solved ? 'bg-green-600 border-green-600 text-white' : viewed ? 'border-dsa-500' : 'border-surface-500'}`}>
      {solved ? '✓' : viewed ? <span className="w-2 h-2 rounded-full bg-dsa-500" /> : ''}
    </span>
  )
}
