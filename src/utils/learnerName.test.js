import { describe, expect, it, vi } from 'vitest'
import { getLearnerName, setLearnerName } from './learnerName.ts'

describe('learner name storage', () => {
  it('uses the existing storage key and keeps the previous value for empty names', () => {
    expect(getLearnerName()).toBe('')
    setLearnerName('Synthetic Name')
    expect(localStorage.getItem('lbf_learner_name')).toBe('Synthetic Name')
    setLearnerName('')
    setLearnerName(null)
    setLearnerName()
    expect(getLearnerName()).toBe('Synthetic Name')
  })

  it('does not throw when storage access fails', () => {
    const get = vi.spyOn(localStorage, 'getItem').mockImplementation(() => { throw new Error('unavailable') })
    const set = vi.spyOn(localStorage, 'setItem').mockImplementation(() => { throw new Error('unavailable') })
    try {
      expect(getLearnerName()).toBe('')
      expect(() => setLearnerName('Synthetic Name')).not.toThrow()
    } finally {
      get.mockRestore()
      set.mockRestore()
    }
  })
})
