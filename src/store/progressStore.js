import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useConceptStore } from './conceptStore.js'
import { currentStreak, nextStreak } from '../utils/streak.js'
import { getLearnerName } from '../utils/learnerName.js'
import { isProblemKey } from '../utils/lesson.js'

/** Concepts passed. Solved problems are counted separately, on the Problems page. */
export const countPassed = progress => Object.entries(progress).filter(([key, p]) => p.exercise_passed && !isProblemKey(key)).length

async function post(url, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
}

/** Learners who joined before the profile was stored only have their email saved. */
function leaderboardProfile(state) {
  if (state.leaderboard_profile) return state.leaderboard_profile
  const email = localStorage.getItem('lbf_leaderboard_email')
  return email ? { name: getLearnerName().split(' ')[0] || 'Learner', email, occupation: 'Learner' } : null
}

export const useProgressStore = create(
  persist(
    (set, get) => ({
      // Record<lessonKey, ConceptProgress>: a concept's slug, or problem/<slug>
      progress: {},
      interacted_concepts: [], // persisted
      completion_dates: {},    // Record<domain, timestamp>
      show_support_modal: false, // not persisted (triggered in session)
      leaderboard_opted_in: null, // null = not asked, true = opted in, false = declined
      leaderboard_profile: null,  // { name, email, occupation } once joined
      active_roadmap_slug: null,  // slug of the currently followed roadmap
      streak: { count: 0, last_date: null },

      markViewed(slug) {
        set((state) => {
          return {
            streak: nextStreak(state.streak),
            progress: {
              ...state.progress,
              [slug]: {
                ...state.progress[slug],
                viewed: true,
                last_seen: Date.now(),
              },
            },
          }
        })
      },

      incrementInteractions() {
        // No-op: review modal is only triggered upon completing an assessment
      },

      recordAttempt(slug, passed) {
        const { progress, interacted_concepts, leaderboard_opted_in } = get()
        const prev = progress[slug] ?? {}
        const newlyPassed = passed && !prev.exercise_passed
        const nextProgress = {
          ...progress,
          [slug]: {
            ...prev,
            exercise_attempts: (prev.exercise_attempts ?? 0) + 1,
            exercise_passed: prev.exercise_passed || passed,
            last_seen: Date.now(),
          },
        }

        set({
          progress: nextProgress,
          interacted_concepts: interacted_concepts.includes(slug) ? interacted_concepts : [...interacted_concepts, slug],
          leaderboard_prompt_pending: leaderboard_opted_in === null && newlyPassed && countPassed(nextProgress) === 10,
          ...(passed && localStorage.getItem('completed_support') !== 'true' && { show_support_modal: true }),
        })

        // Best effort: the next pass sends the full totals again
        if (leaderboard_opted_in === true && newlyPassed) get().syncLeaderboard().catch(() => {})
      },

      declineLeaderboard: () => set({ leaderboard_opted_in: false, leaderboard_prompt_pending: false }),

      /** Publishes the learner's entry. Rejects, changing nothing, if the server didn't accept it. */
      async joinLeaderboard(profile) {
        await get().syncLeaderboard(profile)
        set({ leaderboard_profile: profile, leaderboard_opted_in: true, leaderboard_prompt_pending: false })
      },

      /** Rejects, leaving the learner opted in, if the server didn't remove the entry. */
      async leaveLeaderboard() {
        const email = leaderboardProfile(get())?.email
        if (email) await post('/api/v1/leaderboard/opt-out', { email })
        set({ leaderboard_profile: null, leaderboard_opted_in: false })
      },

      setActiveRoadmap: (slug) => set({ active_roadmap_slug: slug }),

      getRoadmapProgress: (roadmap) => {
        if (!roadmap) return null
        const progress = get().progress
        const allConcepts = roadmap.phases.flatMap(p => p.concepts)
        const total = allConcepts.length
        const completed = allConcepts.filter(slug => progress[slug]?.exercise_passed).length
        const percentage = total > 0 ? Math.round((completed / total) * 100) : 0
        
        let nextConcept = null
        for (const slug of allConcepts) {
          if (!progress[slug]?.exercise_passed) {
            nextConcept = slug
            break
          }
        }
        
        return { completed, total, percentage, nextConcept }
      },

      /** Sends the current totals for `profile` (default: the saved one). */
      async syncLeaderboard(profile = leaderboardProfile(get())) {
        if (!profile) return
        const { progress, streak, getCompletedDomains } = get()
        await post('/api/v1/leaderboard/submit', {
          ...profile,
          concepts_passed: countPassed(progress),
          domains_completed: getCompletedDomains(useConceptStore.getState().concepts).length,
          streak: currentStreak(streak),
          opted_in: true,
        })
      },

      dismissSupportModal() {
        set({ show_support_modal: false })
      },

      setConfidence(slug, confidence) {
        set((state) => ({
          progress: {
            ...state.progress,
            [slug]: {
              ...state.progress[slug],
              confidence,
            },
          },
        }))
      },

      getProgress(slug) {
        return get().progress[slug] ?? {}
      },

      /** Concepts seen but never exercised */
      getUnexercised() {
        const { progress } = get()
        return Object.entries(progress)
          .filter(([, p]) => p.viewed && !p.exercise_attempts)
          .map(([slug]) => slug)
      },

      /** Concepts failed on first attempt */
      getFailedFirst() {
        const { progress } = get()
        return Object.entries(progress)
          .filter(([, p]) => p.exercise_attempts === 1 && !p.exercise_passed)
          .map(([slug]) => slug)
      },

      /** Concepts not visited in 7+ days */
      getStale() {
        const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000
        const { progress } = get()
        return Object.entries(progress)
          .filter(([, p]) => p.viewed && p.last_seen < cutoff)
          .map(([slug]) => slug)
      },

      /**
       * Per-domain completion summary.
       * @param {Array<{slug:string, domain:string}>} concepts — full concept list from conceptStore
       * @returns Record<domain, { total, viewed, passed }>
       */
      getSummaryByDomain(concepts) {
        const { progress } = get()
        const summary = {}
        for (const { slug, domain } of concepts) {
          if (!summary[domain]) summary[domain] = { total: 0, viewed: 0, passed: 0 }
          summary[domain].total++
          const p = progress[slug] ?? {}
          if (p.viewed)           summary[domain].viewed++
          if (p.exercise_passed)  summary[domain].passed++
        }
        return summary
      },

      /**
       * Returns a list of domains where ALL concepts have been passed.
       * Also updates completion_dates if a new completion is detected.
       */
      getCompletedDomains(concepts) {
        const { progress, completion_dates } = get()
        const domains = [...new Set(concepts.map(c => c.domain))]
        const completed = []
        const newDates = { ...completion_dates }
        let changed = false

        for (const d of domains) {
          const domainConcepts = concepts.filter(c => c.domain === d)
          const isComplete = domainConcepts.length > 0 && domainConcepts.every(c => progress[c.slug]?.exercise_passed)
          
          if (isComplete) {
            completed.push(d)
            if (!newDates[d]) {
              newDates[d] = Date.now()
              changed = true
            }
          }
        }

        if (changed) {
          // Pages call this while rendering, when updating the store isn't allowed
          queueMicrotask(() => set({ completion_dates: newDates }))
        }

        return completed
      },
    }),
    {
      name: 'learnblazinglyfast-progress',
      partialize: ({ show_support_modal: _session, ...state }) => state,
      // Older versions stored the open review form, which then reopened on every visit
      merge: (saved, current) => ({ ...current, ...saved, show_support_modal: false }),
    }
  )
)
