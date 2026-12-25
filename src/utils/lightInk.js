// The site is dark; paper is not. Inverting and then rotating hues by 180° turns dark panels light
// while blue stays blue. Same result as CSS `filter: invert(1) hue-rotate(180deg)`, which
// html2canvas ignores and Safari's canvas does not support.
export const LIGHT_INK_FILTER = 'invert(1) hue-rotate(180deg)'

const clamp = v => (v < 0 ? 0 : v > 255 ? 255 : v)

/** Inverts lightness in place. `data` is RGBA bytes. */
export function lightenPixels(data) {
  for (let i = 0; i < data.length; i += 4) {
    const r = 255 - data[i], g = 255 - data[i + 1], b = 255 - data[i + 2]
    data[i] = clamp(-0.574 * r + 1.43 * g + 0.144 * b)
    data[i + 1] = clamp(0.426 * r + 0.43 * g + 0.144 * b)
    data[i + 2] = clamp(0.426 * r + 1.43 * g - 0.856 * b)
  }
  return data
}

/** Lightens one rectangle of a canvas (the whole canvas by default). */
export function lightenCanvas(canvas, x = 0, y = 0, w = canvas.width, h = canvas.height) {
  const left = Math.max(0, Math.round(x)), top = Math.max(0, Math.round(y))
  const width = Math.min(canvas.width - left, Math.round(w)), height = Math.min(canvas.height - top, Math.round(h))
  if (width <= 0 || height <= 0) return
  const ctx = canvas.getContext('2d')
  const image = ctx.getImageData(left, top, width, height)
  lightenPixels(image.data)
  ctx.putImageData(image, left, top)
}
