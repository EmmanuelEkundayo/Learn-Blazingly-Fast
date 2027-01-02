import { beforeAll, describe, expect, it } from 'vitest'
import catalog from '../data/problems/index.js'
import { useProblemStore } from '../store/problemStore.js'
import { countPassed, useProgressStore } from '../store/progressStore.js'
import { lessonKey, lessonPath, zinePath } from './lesson.js'
import { searchAllFiltered, searchProblems } from './search.js'

beforeAll(() => useProblemStore.getState().setProblems(catalog))

const first = (query) => searchProblems(query)[0]?.slug

describe('problem search', () => {
  it('finds a problem by number, name, pattern and by what people call it', () => {
    expect(first('1')).toBe('two-sum')
    expect(first('#42')).toBe('trapping-rain-water')
    expect(first('merge intervals')).toBe('merge-intervals')
    expect(searchProblems('sliding window').slice(0, 5).every((p) => p.category === 'Sliding Window')).toBe(true)
    expect(first('whatsapp')).toBe('chat-app')
    expect(first('twitter')).toBe('news-feed')
  })

  it('can be switched off by the filters', () => {
    expect(searchAllFiltered('two sum', { types: ['problem'] }).problems.length).toBeGreaterThan(0)
    expect(searchAllFiltered('two sum', { types: ['concept'] }).problems).toEqual([])
  })
})

describe('problem keys', () => {
  const problem = { slug: 'lru-cache', track: 'leetcode' }, concept = { slug: 'lru-cache' }

  it('keep a problem apart from the concept with the same name', () => {
    expect(lessonKey(problem)).not.toBe(lessonKey(concept))
    expect([lessonPath(problem), lessonPath(concept)]).toEqual(['/problem/lru-cache', '/concept/lru-cache'])
    expect([zinePath(problem), zinePath(concept)]).toEqual(['/problem/lru-cache/zine', '/zine/lru-cache'])
  })

  it("don't count as passed concepts", () => {
    useProgressStore.getState().recordAttempt(lessonKey(problem), true)
    const { progress } = useProgressStore.getState()
    expect(progress[lessonKey(problem)].exercise_passed).toBe(true)
    expect(countPassed(progress)).toBe(0)
  })
})
