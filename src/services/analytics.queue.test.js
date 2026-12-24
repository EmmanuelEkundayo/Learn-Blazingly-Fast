import { it, expect, vi } from 'vitest'

const posthog = vi.hoisted(() => ({ init: vi.fn(), capture: vi.fn() }))
vi.mock('posthog-js', () => ({ default: posthog }))

it('replays events tracked while PostHog is still loading, in order', async () => {
  vi.stubEnv('VITE_POSTHOG_KEY', 'test-key')
  const { initAnalytics, trackPageView, trackEvent } = await import('./analytics.js')

  initAnalytics()
  initAnalytics()
  trackPageView('/landing', 'Landing')
  trackEvent('clicked', { n: 1 })
  expect(posthog.capture).not.toHaveBeenCalled()

  await vi.waitFor(() => expect(posthog.capture).toHaveBeenCalledTimes(2))
  expect(posthog.init).toHaveBeenCalledTimes(1)
  expect(posthog.capture.mock.calls[0]).toEqual(['$pageview', expect.objectContaining({ path: '/landing' })])
  expect(posthog.capture.mock.calls[1]).toEqual(['clicked', { n: 1 }])
  vi.unstubAllEnvs()
})
