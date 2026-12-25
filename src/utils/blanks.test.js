import { describe, it, expect } from 'vitest'
import { checkBlanks, countBlanks, extractBlanks } from './blanks.js'

const ex = {
  starter_code: '____ TRANSACTION;\n# (all or nothing)\n______;',
  answers: [['BEGIN', 'START'], ['COMMIT']],
}
const fill = (a, b) => `${a} TRANSACTION;\n# (all or nothing)\n${b};`

describe('blanks', () => {
  it('counts blanks of any length but ignores dunders', () => {
    expect(countBlanks('def __init__(self, ___): x = __________')).toBe(2)
  })
  it('extracts typed values and tolerates whitespace changes', () => {
    expect(extractBlanks(ex.starter_code, `  BEGIN  TRANSACTION;\n\n# (all or nothing)\nCOMMIT;\n`)).toEqual(['BEGIN', 'COMMIT'])
  })
  it('accepts alternatives, case and quotes', () => {
    expect(checkBlanks(ex, fill('start', '"commit"')).passed).toBe(true)
  })
  it('reports which blank is wrong', () => {
    expect(checkBlanks(ex, fill('BEGIN', 'zzz'))).toEqual({ passed: false, results: [true, false] })
  })
  it('fails untouched starters and edited surroundings', () => {
    expect(checkBlanks(ex, ex.starter_code).passed).toBe(false)
    expect(checkBlanks(ex, 'COMMIT').results).toBeNull()
  })
  it('is case-sensitive for JavaScript', () => {
    const js = { language: 'javascript', starter_code: 'w.______(1)', answers: [['postMessage']] }
    expect(checkBlanks(js, 'w.postmessage(1)').passed).toBe(false)
    expect(checkBlanks(js, 'w.postMessage(1)').passed).toBe(true)
  })
})
