import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import ClusterPlot from './ClusterPlot.jsx'

const NEIGHBOR = '#fbbf24'

describe('ClusterPlot KNN lesson', () => {
  it('highlights the points that are really nearest and predicts their majority class', () => {
    // progress 0.6 → step 3 of 4: neighbors highlighted
    const { container } = render(<ClusterPlot config={{ mode: 'knn' }} progress={0.6} />)
    const [, qx, qy] = container.querySelector('polygon').getAttribute('transform').match(/translate\(([\d.]+),([\d.]+)\)/).map(Number)
    const points = [...container.querySelectorAll('circle')].map(c => ({
      highlighted: c.getAttribute('stroke') === NEIGHBOR,
      // Axes share one domain but differ in pixel scale, so compare in data units
      distance: Math.hypot((c.getAttribute('cx') - qx) / 420, (c.getAttribute('cy') - qy) / 284),
    })).sort((a, b) => a.distance - b.distance)

    expect(points).toHaveLength(36)
    expect(points.slice(0, 5).every(p => p.highlighted)).toBe(true)
    expect(points.slice(5).some(p => p.highlighted)).toBe(false)
    expect(screen.getByText(/2 from class 0, 3 from class 1\. Majority vote → Class 1/)).toBeTruthy()
  })
})
