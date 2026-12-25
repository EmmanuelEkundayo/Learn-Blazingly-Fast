import { test, expect } from '@playwright/test'

const review = { id: 'r1', first_name: 'Ada', occupation: 'Engineer', review_text: 'Clear and quick.', submitted_at: '2026-01-01T00:00:00Z', concepts_seen_count: 12 }

for (const path of ['/', '/testimonials']) {
  test(`testimonials on ${path} show the review without an invented rating`, async ({ page }) => {
    await page.route('**/api/v1/reviews', route => route.fulfill({ json: [review] }))
    await page.goto(path)
    await expect(page.getByText(review.review_text)).toBeVisible()
    await expect(page.getByText('★')).toHaveCount(0)
  })
}
