const KEY = 'lbf_learner_name'

export function getLearnerName(): string {
  try {
    return localStorage.getItem(KEY) || ''
  } catch {
    return ''
  }
}

export function setLearnerName(name?: string | null): void {
  try {
    if (name) localStorage.setItem(KEY, name)
  } catch {
    /* storage unavailable */
  }
}