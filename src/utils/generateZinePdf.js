import jsPDF from 'jspdf'
import { captureElement } from './capture.js'
import { lightenCanvas } from './lightInk.js'
import { FOLD_LAYOUT, PAGE_H, PAGE_W } from './zine.js'

const SCALE = 3 // about 380 dpi at A7

async function capturePage(page) {
  const canvas = await captureElement(page, { scale: SCALE, backgroundColor: '#ffffff', width: PAGE_W, height: PAGE_H })
  const box = page.getBoundingClientRect()
  for (const el of page.querySelectorAll('[data-light-ink]')) {
    const r = el.getBoundingClientRect()
    lightenCanvas(canvas, (r.left - box.left) * SCALE, (r.top - box.top) * SCALE, r.width * SCALE, r.height * SCALE)
  }
  return canvas
}

function rotated(canvas) {
  const out = document.createElement('canvas')
  out.width = canvas.width
  out.height = canvas.height
  const ctx = out.getContext('2d')
  ctx.translate(out.width, out.height)
  ctx.rotate(Math.PI)
  ctx.drawImage(canvas, 0, 0)
  return out
}

/**
 * Saves the zine whose eight `[data-zine-page]` elements are inside `container`.
 * - `booklet`: eight A6 pages in reading order
 * - `fold`: one A4 sheet to print, cut once and fold
 */
export async function generateZinePdf(container, slug, format, onProgress = () => {}) {
  await document.fonts.ready
  const pages = []
  for (const el of container.querySelectorAll('[data-zine-page]')) {
    onProgress(pages.length + 1)
    pages.push(await capturePage(el))
  }
  const jpeg = canvas => canvas.toDataURL('image/jpeg', 0.92)

  if (format === 'fold') {
    const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
    const w = 297 / 4, h = 210 / 2
    FOLD_LAYOUT.top.forEach((n, i) => pdf.addImage(jpeg(rotated(pages[n - 1])), 'JPEG', i * w, 0, w, h))
    FOLD_LAYOUT.bottom.forEach((n, i) => pdf.addImage(jpeg(pages[n - 1]), 'JPEG', i * w, h, w, h))
    // Dotted folds, and a dashed cut along the two middle panels
    pdf.setDrawColor(190).setLineWidth(0.15).setLineDashPattern([0.5, 1.5], 0)
    for (const x of [w, 2 * w, 3 * w]) pdf.line(x, 0, x, 210)
    pdf.line(0, h, w, h).line(3 * w, h, 297, h)
    pdf.setDrawColor(40).setLineWidth(0.35).setLineDashPattern([3, 1.5], 0)
    pdf.line(w, h, 3 * w, h)
    pdf.save(`${slug}-zine-print-and-fold.pdf`)
    return
  }

  const size = [105, 148.5]
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: size })
  pages.forEach((canvas, i) => {
    if (i) pdf.addPage(size, 'portrait')
    pdf.addImage(jpeg(canvas), 'JPEG', 0, 0, ...size)
  })
  pdf.save(`${slug}-zine.pdf`)
}
