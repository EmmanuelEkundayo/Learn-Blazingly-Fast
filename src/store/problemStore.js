import { create } from 'zustand'

/** Problem store — the problem catalog (see src/data/problems/index.js). Pages load a problem's details themselves. */
export const useProblemStore = create((set, get) => ({
  problems: [],
  loaded: false,

  setProblems: (problems) => set({ problems, loaded: true }),

  getBySlug: (slug) => get().problems.find((p) => p.slug === slug?.toLowerCase().trim()) ?? null,
}))
