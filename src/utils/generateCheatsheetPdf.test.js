import { expect, it, vi } from 'vitest'

vi.mock('html2canvas', () => ({ default: vi.fn() }))
vi.mock('jspdf', () => ({ default: vi.fn() }))
const { sliceAtBreaks } = await import('./generateCheatsheetPdf.js')

it('cuts between blocks, moves a block to a fresh page, and covers everything once', () => {
  expect(sliceAtBreaks(250, [60, 90, 180, 250], 100, 100)).toEqual([[0, 90], [90, 180], [180, 250]])
  expect(sliceAtBreaks(80, [80], 30, 100)).toEqual([null, [0, 80]])
  expect(sliceAtBreaks(250, [250], 100, 100)).toEqual([[0, 100], [100, 200], [200, 250]])
})
