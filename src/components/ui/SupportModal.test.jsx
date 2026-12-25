import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import SupportModal from './SupportModal.jsx'
import { useProgressStore } from '../../store/progressStore.js'

beforeEach(() => {
  localStorage.clear()
  useProgressStore.setState({ show_support_modal: true })
})

it('lets the learner continue when the server rejects the review', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 503, json: async () => ({}) })))
  render(<SupportModal />)
  expect(screen.queryByText('Continue without submitting')).toBeNull()

  const fill = (placeholder, value) => fireEvent.change(screen.getByPlaceholderText(placeholder), { target: { value } })
  fill('Your name', 'Ada')
  fill('you@example.com', 'ada@example.com')
  fill('10+ digits recommended', '5550100123')
  fill('e.g. Software Engineer, Student', 'Engineer')
  fill(/What were you struggling/, 'word '.repeat(30))
  fireEvent.submit(document.querySelector('form'))

  fireEvent.click(await screen.findByText('Continue without submitting'))
  expect(useProgressStore.getState().show_support_modal).toBe(false)
})
