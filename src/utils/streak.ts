interface Streak {
  count: number
  last_date: string | null
}

/** Calendar day in the learner's own timezone, as YYYY-MM-DD. */
export function dayKey(date: Date = new Date()): string {
  const pad = (n: number): string => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function yesterdayKey(): string {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  return dayKey(d)
}

/** Streak after learning something today. */
export function nextStreak(streak: Streak): Streak {
  const today = dayKey()
  if (streak.last_date === today) return streak
  return { count: streak.last_date === yesterdayKey() ? streak.count + 1 : 1, last_date: today }
}

/** The streak to show: 0 once a whole day has been missed. */
export function currentStreak(streak?: Streak | null): number {
  if (!streak?.last_date) return 0
  return streak.last_date === dayKey() || streak.last_date === yesterdayKey() ? streak.count : 0
}
