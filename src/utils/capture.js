import html2canvas from 'html2canvas'

/**
 * The code editor leaves about 800 colour variables on the page after you visit a concept.
 * html2canvas copies every one onto every element, which made exports four times slower.
 */
function pauseEditorStyles() {
  const paused = [...document.styleSheets].filter(sheet => !sheet.disabled &&
    (sheet.ownerNode?.classList?.contains('monaco-colors') || sheet.href?.includes('/monaco-editor')))
  paused.forEach(sheet => { sheet.disabled = true })
  return () => paused.forEach(sheet => { sheet.disabled = false })
}

/**
 * For elements without a code editor inside.
 * html2canvas with text at the right height. It finds each font's baseline by measuring an inline
 * image it adds to <body>, but Tailwind makes images `display: block`, which shifts all text down.
 */
export async function captureElement(element, options) {
  const style = document.createElement('style')
  style.textContent = 'body > div > img { display: inline !important }'
  document.head.append(style)
  const resumeEditorStyles = pauseEditorStyles()
  try {
    return await html2canvas(element, { logging: false, ...options })
  } finally {
    style.remove()
    resumeEditorStyles()
  }
}
