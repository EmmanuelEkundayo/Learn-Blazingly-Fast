import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

const PAGE = { width: 210, height: 297, margin: 10 } // A4 portrait, mm
const MAX_CANVAS_PX = 16000 // browsers return a blank canvas somewhere above this height

/**
 * Splits `height` into slices of at most `maxSlice`, cutting at the last of `breaks` that fits.
 * A block taller than a whole page is cut mid-block.
 */
export function sliceAtBreaks(height, breaks, firstMax, maxSlice) {
  const slices = []
  let start = 0
  let room = firstMax
  while (height - start > 0.5) {
    let end = start + room
    if (end >= height) end = height
    else {
      const fit = breaks.filter(b => b > start + 1 && b <= end).pop()
      if (fit) end = fit
      else if (room < maxSlice) { slices.push(null); room = maxSlice; continue } // start on a fresh page
    }
    slices.push([start, end])
    start = end
    room = maxSlice
  }
  return slices
}

/** Exports every `[data-pdf-section]` in `element`, keeping each `[data-pdf-block]` on one page where it fits. */
export async function generateCheatsheetPdf(element, title) {
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const contentWidth = PAGE.width - PAGE.margin * 2
  const contentHeight = PAGE.height - PAGE.margin * 2
  let y = 0
  const paintPage = () => { pdf.setFillColor('#0d0d0f'); pdf.rect(0, 0, PAGE.width, PAGE.height, 'F') }
  const newPage = () => { pdf.addPage(); paintPage(); y = 0 }
  paintPage()

  for (const section of element.querySelectorAll('[data-pdf-section]')) {
    let breaks = []
    let cssHeight = 0
    let cssWidth = 0
    const canvas = await html2canvas(section, {
      backgroundColor: '#0d0d0f',
      scale: Math.min(2, MAX_CANVAS_PX / (section.scrollHeight * 1.5)),
      logging: false,
      onclone: (_doc, clone) => {
        // The entrance animation may still be running; long code lines wrap instead of being cut off
        clone.style.opacity = '1'
        clone.style.transform = 'none'
        clone.querySelectorAll('pre').forEach(pre => { pre.style.whiteSpace = 'pre-wrap'; pre.style.overflowWrap = 'anywhere' })
        const box = clone.getBoundingClientRect()
        cssHeight = box.height
        cssWidth = box.width
        breaks = [...clone.querySelectorAll('[data-pdf-block]')].map(b => b.getBoundingClientRect().bottom - box.top + 4)
      },
    })

    const mmPerCss = contentWidth / cssWidth
    const pxPerCss = canvas.width / cssWidth
    const maxSlice = contentHeight / mmPerCss
    for (const slice of sliceAtBreaks(cssHeight, breaks, maxSlice - y / mmPerCss, maxSlice)) {
      if (!slice) { newPage(); continue }
      const [from, to] = slice
      if (y > 0 && y + (to - from) * mmPerCss > contentHeight + 0.5) newPage()
      const part = document.createElement('canvas')
      part.width = canvas.width
      part.height = Math.max(1, Math.round((to - from) * pxPerCss))
      part.getContext('2d').drawImage(canvas, 0, -Math.round(from * pxPerCss))
      const height = (to - from) * mmPerCss
      pdf.addImage(part.toDataURL('image/jpeg', 0.92), 'JPEG', PAGE.margin, PAGE.margin + y, contentWidth, height)
      y += height
    }
  }

  pdf.save(`${title || 'cheatsheet'}.pdf`)
}
