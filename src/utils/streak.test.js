import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { currentStreak, dayKey, nextStreak } from './streak.ts'

describe('streak calendar days', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 2, 8, 12))
  })

  afterEach(() => vi.useRealTimers())

  it('uses the local calendar date with zero-padded month and day', () => {
    expect(dayKey()).toBe('2026-03-08')
    expect(dayKey(new Date(2026, 0, 2, 0, 1))).toBe('2026-01-02')
  })

  it('returns the original streak when learning again on the same day', () => {
    const streak = { count: 4, last_date: '2026-03-08' }
    expect(nextStreak(streak)).toBe(streak)
    expect(currentStreak(streak)).toBe(4)
  })

  it('continues a streak from yesterday', () => {
    const streak = { count: 4, last_date: '2026-03-07' }
    expect(nextStreak(streak)).toEqual({ count: 5, last_date: '2026-03-08' })
    expect(currentStreak(streak)).toBe(4)
  })

  it('shows zero after a missed day and restarts on the next attempt', () => {
    const streak = { count: 4, last_date: '2026-03-06' }
    expect(currentStreak(streak)).toBe(0)
    expect(nextStreak(streak)).toEqual({ count: 1, last_date: '2026-03-08' })
  })

  it('handles a missing streak or date', () => {
    expect(currentStreak()).toBe(0)
    expect(currentStreak(null)).toBe(0)
    expect(currentStreak({ count: 0, last_date: null })).toBe(0)
    expect(nextStreak({ count: 0, last_date: null })).toEqual({ count: 1, last_date: '2026-03-08' })
  })
})
