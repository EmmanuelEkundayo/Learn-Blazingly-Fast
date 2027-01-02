import { useEffect, useMemo, useRef } from 'react'
import { useParams, Link, useNavigate } from 'react-router'
import { motion } from 'framer-motion'
import { trackConceptView } from '../services/analytics.js'
import { useConceptStore }  from '../store/conceptStore.js'
import { useProgressStore } from '../store/progressStore.js'
import SEO from '../components/ui/SEO.jsx'
import { getConceptMeta } from '../utils/seo'
import roadmaps           from '../data/roadmaps/index.js'
import { resolveViz }    from '../components/visualizations/registry.js'
import { SectionLabel, ComplexityBadge } from '../components/lesson/atoms.jsx'
import ExerciseSection from '../components/lesson/ExerciseSection.jsx'
import PersonalNotes from '../components/lesson/PersonalNotes.jsx'
import ShareMenu from '../components/lesson/ShareMenu.jsx'
import { BookIcon } from '../components/ui/Icons.jsx'
import { DIFF_STYLE, domainAccent } from '../utils/lesson.js'
import { getInitialThemeForConcept } from '../utils/themePalettes.js'

// ─── page ──────────────────────────────────────────────────────────────────────

export default function Concept() {
  const { slug: slugParam } = useParams()
  const navigate        = useNavigate()
  const concept         = useConceptStore(s => s.getBySlug(slugParam))
  const loaded          = useConceptStore(s => s.loaded)
  // Older links used concept ids (e.g. "quicksort-01"); progress, notes and URLs all use the slug
  const slug            = concept?.slug ?? slugParam
  const markViewed          = useProgressStore(s => s.markViewed)
  const activeRoadmapSlug   = useProgressStore(s => s.active_roadmap_slug)
  const getRoadmapProgress  = useProgressStore(s => s.getRoadmapProgress)
  const getProgress          = useProgressStore(s => s.getProgress)

  const activeRoadmap = useMemo(() => roadmaps.find(r => r.slug === activeRoadmapSlug), [activeRoadmapSlug])
  // Only show if THIS concept is part of the roadmap
  const currentPhase = useMemo(() => {
    if (!activeRoadmap) return null
    return activeRoadmap.phases.find(p => p.concepts.includes(slug))
  }, [activeRoadmap, slug])

  const roadmapProgress = useMemo(() => getRoadmapProgress(activeRoadmap), [activeRoadmap, slug])
  const onScreenCardRef = useRef(null)

  useEffect(() => {
    if (concept && slugParam !== concept.slug) {
      navigate(`/concept/${concept.slug}`, { replace: true })
    }
  }, [concept, slugParam, navigate])

  useEffect(() => {
    if (concept) {
      markViewed(concept.slug)
      trackConceptView(concept)
    }
  }, [concept, markViewed])

  // ── loading / not found ──
  if (!concept) {
    if (!loaded) {
      return (
        <div className="max-w-7xl mx-auto px-4 py-6 space-y-6 animate-pulse">
          <div className="h-4 w-48 bg-surface-700 rounded" />
          <div className="h-8 w-2/3 bg-surface-700 rounded" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="h-4 w-24 bg-surface-700 rounded" />
              <div className="h-20 bg-surface-700 rounded" />
              <div className="h-16 bg-surface-700 rounded" />
            </div>
            <div className="h-64 bg-surface-700 rounded-lg" />
          </div>
        </div>
      )
    }
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <p className="text-gray-400 font-mono text-sm mb-3">/{slug}</p>
        <h1 className="text-2xl font-bold mb-4">Concept not found</h1>
        <Link to="/browse" className="text-gray-400 hover:underline text-sm">
          ← Browse all concepts
        </Link>
      </div>
    )
  }

  const { id, title, domain, category, difficulty, card, visualization, related, tags, prerequisites } = concept
  const accent       = domainAccent(domain)
  const VizComp      = resolveViz(visualization)

  return (
    <>
    <SEO {...getConceptMeta(concept)} />
    <motion.div
      key={slug}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="max-w-7xl mx-auto px-4 py-6 space-y-0"
    >
      {/* Roadmap Banner */}
      {activeRoadmap && currentPhase && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-8 bg-gradient-to-r from-blue-600/10 to-purple-600/10 border border-blue-500/20 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl"
        >
          <div className="flex items-center gap-4">
             <div className="w-12 h-12 rounded-xl bg-surface-900 flex items-center justify-center text-2xl shadow-inner border border-surface-700">
               {activeRoadmap.icon}
             </div>
             <div>
               <p className="text-[10px] font-black uppercase tracking-widest text-blue-400 mb-0.5">Following Roadmap</p>
               <p className="text-sm font-bold text-white">
                 {activeRoadmap.title} <span className="text-gray-400 mx-1">•</span> 
                 <span className="text-gray-400 font-normal">Phase {activeRoadmap.phases.indexOf(currentPhase) + 1} of {activeRoadmap.phases.length}</span>
               </p>
             </div>
          </div>
          <div className="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-start border-t sm:border-t-0 border-surface-700 pt-3 sm:pt-0">
             <div className="text-right">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none mb-1">Path Progress</p>
                <div className="flex items-center gap-2">
                   <div className="w-20 h-1.5 bg-black/40 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500" style={{ width: `${roadmapProgress.percentage}%` }} />
                   </div>
                   <span className="text-xs font-bold text-gray-300">{roadmapProgress.percentage}%</span>
                </div>
             </div>
             <Link 
               to={`/roadmaps/${activeRoadmap.slug}`}
               className="px-4 py-2 bg-surface-900 text-gray-100 text-xs font-black rounded-xl transition-all hover:scale-105 active:scale-95 shadow-lg"
             >
               View Path
             </Link>
          </div>
        </motion.div>
      )}

      {/* ══════════════════════════════════════════
          HEADER
      ══════════════════════════════════════════ */}
      <header className="flex items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-1.5 min-w-0 text-sm overflow-hidden">
          <Link
            to="/browse"
            className="text-gray-400 hover:text-gray-300 transition-colors flex items-center gap-1 shrink-0 font-medium"
          >
            ← Back
          </Link>
          <span className="text-gray-600 select-none shrink-0">|</span>
          <span className={`font-semibold shrink-0 ${accent.text}`}>{domain}</span>
          <span className="text-gray-600 select-none text-xs shrink-0">›</span>
          <span className="text-gray-400 truncate">{category}</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className={`text-xs px-2 py-0.5 rounded border font-medium ${DIFF_STYLE[difficulty]}`}>
            {difficulty}
          </span>
          <Link
            to={`/zine/${slug}`}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface-700 hover:bg-surface-600 border border-surface-600 text-gray-200 transition-colors text-xs font-semibold"
          >
            <BookIcon className="w-3.5 h-3.5" />
            Zine
          </Link>
          <ShareMenu concept={concept} accent={accent} targetRef={onScreenCardRef} />
        </div>
      </header>

      {/* ══════════════════════════════════════════
          ON-SCREEN CAPTURABLE CONCEPT CARD & LIVE VISUALIZATION
      ══════════════════════════════════════════ */}
      <div
        id="concept-screen-card"
        ref={onScreenCardRef}
        className="rounded-xl border border-surface-600 bg-surface-800 p-5 sm:p-7 shadow-xl mb-8 space-y-6"
      >
        {/* Top bar with Domain, Category, Difficulty, Title & Branding */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-surface-700">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-gray-400 font-mono mb-1.5">
              <span className={`font-semibold ${accent.text}`}>{domain}</span>
              <span>›</span>
              <span className="text-gray-300">{category}</span>
              <span className={`px-1.5 py-0.2 rounded border text-[10px] font-medium ${DIFF_STYLE[difficulty]}`}>
                {difficulty}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">{title}</h1>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-400 font-mono shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
            <span className="text-gray-300 font-semibold">learnblazinglyfast.tech</span>
          </div>
        </div>

        {/* ROW 1 — CARD  +  VISUALIZATION */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* ── CARD ─────────────────────────────── */}
          <section className="space-y-6">

            {/* Intuition */}
            <div>
              <SectionLabel>Intuition</SectionLabel>
              <p className="text-gray-100 leading-relaxed">{card.intuition}</p>
            </div>

          {/* Analogy */}
          <blockquote className={`px-4 py-3 rounded-r bg-surface-700 border-l-[3px] ${accent.border} text-gray-300 text-sm leading-relaxed`}>
            {card.analogy}
          </blockquote>

          {/* Complexity grid */}
          <div className="grid grid-cols-2 gap-3">
            <ComplexityBadge label="Time"  value={card.time_complexity}  />
            <ComplexityBadge label="Space" value={card.space_complexity} />
          </div>

          {/* When to use */}
          <div>
            <SectionLabel>When to use</SectionLabel>
            <ul className="space-y-2 mt-2">
              {card.when_to_use.map((item, i) => (
                <li key={i} className="flex gap-2 text-sm text-gray-300 leading-snug">
                  <span className={`shrink-0 mt-[3px] ${accent.text}`}>›</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Gotchas */}
          <div>
            <SectionLabel>Gotchas</SectionLabel>
            <ul className="space-y-3 mt-2">
              {card.gotchas.map((g, i) => (
                <li key={i} className="flex gap-2 text-sm text-amber-200/80 leading-snug">
                  <span className="shrink-0 mt-[2px] text-amber-500 font-bold">›</span>
                  {g}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── VISUALIZATION ────────────────────── */}
        <section id="concept-visualization-section" data-visualization-container>
          <SectionLabel className="mb-3">Visualization</SectionLabel>

          {VizComp ? (
            <VizComp key={id} type={visualization.type} config={visualization.config ?? {}} primaryColor={getInitialThemeForConcept(concept).primary} />
          ) : (
            <VizPlaceholder type={visualization?.type} />
          )}
        </section>
        </div>
      </div>

      <ExerciseSection key={slug} lesson={concept} />

      {/* ══════════════════════════════════════════
          ROW 2.5 — PERSONAL NOTES
      ══════════════════════════════════════════ */}
      <PersonalNotes slug={slug} />

      {/* ══════════════════════════════════════════
          ROW 2.5 — PREREQUISITES
      ══════════════════════════════════════════ */}
      {prerequisites?.length > 0 && (
        <section className="mb-8">
          <SectionLabel className="mb-3">Prerequisites</SectionLabel>
          <div className="space-y-2">
            {prerequisites.map((prereqSlug) => (
              <PrerequisiteCard
                key={prereqSlug}
                slug={prereqSlug}
                getProgress={getProgress}
              />
            ))}
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════
          ROW 3 — RELATED + TAGS
      ══════════════════════════════════════════ */}
      {(related?.length > 0 || tags?.length > 0) && (
        <section className="border-t border-surface-700 pt-6 space-y-4 pb-8">
          {related?.length > 0 && (
            <div>
              <SectionLabel className="mb-2">Related</SectionLabel>
              <div className="flex flex-wrap gap-2">
                {related.map((relSlug) => (
                  <RelatedChip key={relSlug} slug={relSlug} currentDomain={domain} />
                ))}
              </div>
            </div>
          )}

          {tags?.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs px-2 py-0.5 rounded-full bg-surface-700 text-gray-400 font-mono border border-surface-600"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </section>
      )}

    </motion.div>
    </>
  )
}

// ─── Prerequisite card ──────────────────────────────────────────────────────────

function PrerequisiteCard({ slug, getProgress }) {
  const navigate    = useNavigate()
  const concept     = useConceptStore(s => s.getBySlug(slug))
  const completed   = !!getProgress(slug)?.exercise_passed
  const accent      = domainAccent(concept?.domain)

  return (
    <button
      onClick={() => navigate(`/concept/${slug}`)}
      className={`w-full text-left bg-surface-800 border border-surface-600 rounded-xl p-4 flex items-center gap-3 transition-colors ${accent.ring} ${concept ? '' : 'opacity-50 pointer-events-none'}`}
    >
      <div className="w-8 h-8 shrink-0 rounded-lg bg-surface-700 flex items-center justify-center">
        {completed ? (
          <svg className="w-5 h-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        ) : (
          <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-100 truncate">
          {concept?.title ?? prettifySlug(slug)}
        </p>
        <p className={`text-xs font-medium mt-0.5 ${accent.text}`}>
          {concept?.domain ?? 'Unknown'}
        </p>
      </div>
      <span className="text-gray-400 text-xs shrink-0">
        {completed ? 'Completed' : 'Not done'}
      </span>
    </button>
  )
}

// ─── sub-components ────────────────────────────────────────────────────────────

/**
 * Chip that resolves a related slug → title from the store.
 * Falls back to a prettified slug if the concept isn't loaded yet.
 */
function RelatedChip({ slug, currentDomain }) {
  const concept = useConceptStore(s => s.getBySlug(slug))
  const domain  = concept?.domain
  const title   = concept?.title ?? prettifySlug(slug)
  const accent  = domainAccent(domain ?? currentDomain)

  return (
    <Link
      to={`/concept/${slug}`}
      className={`
        flex items-center gap-1.5 px-3 py-1 rounded-full border border-surface-600 text-sm
        text-gray-300 transition-colors ${accent.ring}
        ${!concept ? 'opacity-50 pointer-events-none' : ''}
      `}
      title={concept ? undefined : 'Concept not loaded yet'}
    >
      {domain && (
        <span
          className={`w-1.5 h-1.5 rounded-full shrink-0 ${domainDot(domain)}`}
        />
      )}
      {title}
    </Link>
  )
}

function domainDot(domain) {
  return {
    DSA:                  'bg-dsa-400',
    ML:                   'bg-ml-400',
    AI:                   'bg-ai-400',
    Frontend:             'bg-frontend-400',
    Backend:              'bg-backend-400',
    'Software Engineering': 'bg-se-400',
    'Business Logic':       'bg-blue-400',
  }[domain] ?? 'bg-gray-400'
}

function prettifySlug(slug) {
  return slug
    .replace(/-\d+$/, '')          // strip trailing -01 etc.
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
}
