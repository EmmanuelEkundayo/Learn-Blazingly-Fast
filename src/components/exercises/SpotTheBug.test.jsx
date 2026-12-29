import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import concepts from '../../data/concepts/index.js'
import SpotTheBug from './SpotTheBug.jsx'

// These click lines, so they cover the exercises without multiple-choice options
const bugHunts = concepts
  .filter(c => c.exercise.type === 'spot-the-bug' && !c.exercise.options?.length)
  .map(c => [c.slug, c.exercise])

function answer(exercise, line) {
  const onPass = vi.fn()
  const onFail = vi.fn()
  render(<SpotTheBug exercise={exercise} onPass={onPass} onFail={onFail} />)
  expect(screen.queryByText(exercise.explanation)).toBeNull()
  fireEvent.click(screen.getByText(String(line), { selector: 'span' }))
  fireEvent.click(screen.getByRole('button', { name: /verify bug/i }))
  expect(screen.getByText(exercise.explanation)).toBeTruthy()
  return { onPass, onFail }
}

describe.each(bugHunts)('%s bug hunt', (_, exercise) => {
  it('passes on the bug line', () => {
    const { onPass, onFail } = answer(exercise, exercise.bug_line)
    expect(onPass).toHaveBeenCalledOnce()
    expect(onFail).not.toHaveBeenCalled()
  })

  it('fails on another line and lets the learner retry', async () => {
    const { onPass, onFail } = answer(exercise, exercise.bug_line === 1 ? 2 : 1)
    expect(onFail).toHaveBeenCalledOnce()
    expect(onPass).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: /try again/i }))
    expect(screen.getByRole('button', { name: /verify bug/i }).disabled).toBe(true)
    // The result panel fades out before it is removed
    await waitFor(() => expect(screen.queryByText(exercise.explanation)).toBeNull())
  })

  it('shows every hint on request', () => {
    render(<SpotTheBug exercise={exercise} />)
    fireEvent.click(screen.getByRole('button', { name: 'Hint' }))
    for (const hint of exercise.hints) expect(screen.getByText(hint, { exact: false })).toBeTruthy()
  })
})
