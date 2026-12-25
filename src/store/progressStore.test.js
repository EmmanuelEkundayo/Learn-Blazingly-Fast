import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useProgressStore } from './progressStore.js'
import { currentStreak, dayKey, nextStreak } from '../utils/streak.ts'

const initial = useProgressStore.getState()
const profile = { name: 'Ada', email: 'ada@example.com', occupation: 'Engineer' }
const body = () => JSON.parse(fetch.mock.calls.at(-1)[1].body)
const daysAgo = n => { const d = new Date(); d.setDate(d.getDate() - n); return dayKey(d) }

beforeEach(() => {
  localStorage.clear()
  useProgressStore.setState(initial, true)
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, status: 200 })))
})

describe('leaderboard', () => {
  it('sends new passes after joining, but not repeats', async () => {
    const store = useProgressStore.getState()
    await store.joinLeaderboard(profile)
    store.recordAttempt('quicksort', true)
    expect(fetch).toHaveBeenCalledTimes(2)
    expect(body()).toMatchObject({ ...profile, concepts_passed: 1, opted_in: true })
    store.recordAttempt('quicksort', true)
    expect(fetch).toHaveBeenCalledTimes(2)
  })

  it('keeps syncing learners who joined before profiles were stored', () => {
    localStorage.setItem('lbf_leaderboard_email', 'old@example.com')
    useProgressStore.setState({ leaderboard_opted_in: true })
    useProgressStore.getState().recordAttempt('quicksort', true)
    expect(body().email).toBe('old@example.com')
  })

  it('stays joined or not joined when the server fails', async () => {
    fetch.mockResolvedValue({ ok: false, status: 503 })
    await expect(useProgressStore.getState().joinLeaderboard(profile)).rejects.toThrow()
    expect(useProgressStore.getState().leaderboard_opted_in).toBeNull()
    useProgressStore.setState({ leaderboard_opted_in: true, leaderboard_profile: profile })
    await expect(useProgressStore.getState().leaveLeaderboard()).rejects.toThrow()
    expect(useProgressStore.getState().leaderboard_opted_in).toBe(true)
  })

  it('invites on the tenth new pass only', () => {
    const { recordAttempt } = useProgressStore.getState()
    for (let i = 0; i < 9; i++) recordAttempt(`c${i}`, true)
    recordAttempt('c0', true)
    expect(useProgressStore.getState().leaderboard_prompt_pending).toBe(false)
    recordAttempt('c9', true)
    expect(useProgressStore.getState().leaderboard_prompt_pending).toBe(true)
  })
})

describe('streak', () => {
  it('continues from yesterday, restarts after a gap, and shows 0 once broken', () => {
    expect(nextStreak({ count: 4, last_date: daysAgo(1) })).toEqual({ count: 5, last_date: dayKey() })
    expect(nextStreak({ count: 4, last_date: daysAgo(3) }).count).toBe(1)
    expect(currentStreak({ count: 4, last_date: daysAgo(1) })).toBe(4)
    expect(currentStreak({ count: 4, last_date: daysAgo(2) })).toBe(0)
  })
})
