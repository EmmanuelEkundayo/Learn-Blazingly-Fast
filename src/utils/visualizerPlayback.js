import { drawScene, getScene, sceneAt, sceneSize } from './scenes/index.js'
import { paintCanvas } from './scenes/paintCanvas.js'
import { INK } from './scenes/kit.js'
import { getInitialThemeForConcept } from './themePalettes.js'

const WIDTH = 480 // everything below is laid out on a card this wide, then scaled to the real box
const PAD = 14
const STRIP = 30
const LINE = 18
const SANS = 'Inter, sans-serif'
const MONO = "'JetBrains Mono', monospace"

function wrap(ctx, text, width) {
  const lines = ['']
  for (const word of text.split(' ')) {
    const next = lines.at(-1) ? `${lines.at(-1)} ${word}` : word
    if (lines.at(-1) && ctx.measureText(next).width > width) lines.push(word)
    else lines[lines.length - 1] = next
  }
  return lines
}

/** The wide or the narrow drawing, whichever ends up easier to read in this space. */
function fitScene(scene, width, height) {
  const [wide, narrow] = [false, true].map((isNarrow) => {
    const { W, H } = sceneSize(scene, isNarrow)
    return { narrow: isNarrow, W, H, scale: Math.min(width / W, height / H) }
  })
  return narrow.scale > wide.scale * 1.15 ? narrow : wide
}

/**
 * Draws a concept's visualization on a canvas: the same scene as the lesson page, its explanation and a progress strip.
 * `box` is { x, y, width, height }, `progress` runs 0..1 over all steps. `bare` leaves only the picture (slide covers).
 */
export function drawCanvasVizFrame(ctx, concept, box, progress = 0, theme, { bare = false } = {}) {
  const scene = getScene(concept?.visualization)
  if (!scene) return
  const accent = (typeof theme === 'string' ? theme : (theme ?? getInitialThemeForConcept(concept))?.primary) || '#38bdf8'
  const { i, ...clock } = sceneAt(scene, progress)
  const { t, phase } = bare ? { t: 1, phase: 0.6 } : clock // a cover never catches a step half drawn
  const { label, sub } = scene.steps[i]
  const unit = box.width / WIDTH, height = box.height / unit

  ctx.save()
  ctx.translate(box.x, box.y)
  ctx.scale(unit, unit)
  ctx.beginPath()
  ctx.moveTo(12, 0)
  ctx.arcTo(WIDTH, 0, WIDTH, height, 12)
  ctx.arcTo(WIDTH, height, 0, height, 12)
  ctx.arcTo(0, height, 0, 0, 12)
  ctx.arcTo(0, 0, WIDTH, 0, 12)
  ctx.closePath()
  ctx.fillStyle = INK.bg
  ctx.fill()
  ctx.clip()

  let room = height
  if (!bare) {
    ctx.textBaseline = 'alphabetic'
    ctx.font = `500 13.5px ${SANS}`
    // Room for the longest explanation, so the picture stays where it is from step to step
    const notes = scene.steps.map((s) => wrap(ctx, s.note, WIDTH - PAD * 2 - 10))
    const title = scene.steps.some((s) => s.label) ? 22 : 0
    const caption = title + Math.max(...notes.map((n) => n.length)) * LINE + 20
    room = height - STRIP - caption

    ctx.fillStyle = INK.panel
    ctx.fillRect(0, room, WIDTH, caption)
    ctx.fillStyle = accent
    ctx.fillRect(0, room, 3, caption)
    ctx.textAlign = 'left'
    ctx.fillStyle = '#e5e7eb'
    notes[i].forEach((line, n) => ctx.fillText(line, PAD, room + title + 24 + n * LINE))
    if (label) {
      ctx.font = `700 15px ${SANS}`
      ctx.fillStyle = '#ffffff'
      ctx.fillText(label, PAD, room + 23)
      const after = PAD + ctx.measureText(label).width + 9
      ctx.font = `500 11px ${MONO}`
      ctx.fillStyle = accent
      if (sub && after + ctx.measureText(sub).width < WIDTH - PAD) ctx.fillText(sub, after, room + 23)
    }

    const base = height - STRIP
    ctx.fillStyle = INK.bg
    ctx.fillRect(0, base, WIDTH, STRIP)
    ctx.fillStyle = INK.line
    ctx.fillRect(0, base, WIDTH, 3)
    ctx.fillStyle = accent
    ctx.fillRect(0, base, WIDTH * Math.min(1, Math.max(0, progress)), 3)
    ctx.beginPath()
    ctx.arc(PAD + 4, base + 17, 3, 0, Math.PI * 2)
    ctx.fill()
    ctx.font = `700 10px ${MONO}`
    ctx.fillText('LIVE SIMULATION', PAD + 14, base + 20.5)
    ctx.textAlign = 'right'
    ctx.fillStyle = '#9ca3af'
    const two = (n) => String(n).padStart(2, '0')
    ctx.fillText(`STAGE ${two(i + 1)} / ${two(scene.steps.length)}`, WIDTH - PAD, base + 20.5)
  }

  const { narrow, W, H, scale } = fitScene(scene, WIDTH, room)
  paintCanvas(ctx, drawScene(scene, i, t, { accent, narrow }), { x: (WIDTH - W * scale) / 2, y: (room - H * scale) / 2, scale, phase })
  ctx.restore()
}
