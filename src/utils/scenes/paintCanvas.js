/** Paints a scene's shapes (see kit.js) on a 2D canvas. `phase` (0..1) places the travelling dots. */
export function paintCanvas(ctx, shapes, { x = 0, y = 0, scale = 1, phase = 0 } = {}) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  const base = typeof ctx.globalAlpha === 'number' ? ctx.globalAlpha : 1
  const ink = (s, path) => {
    if (s.fill && s.fill !== 'none') { ctx.fillStyle = s.fill; path ? ctx.fill(path) : ctx.fill() }
    if (s.stroke && s.stroke !== 'none') {
      ctx.strokeStyle = s.stroke
      ctx.lineWidth = s.sw ?? 1
      ctx.setLineDash(s.dash ? s.dash.split(' ').map(Number) : [])
      path ? ctx.stroke(path) : ctx.stroke()
    }
  }
  for (const s of shapes) {
    ctx.globalAlpha = base * (s.op ?? 1)
    if (s.k === 'rect') {
      const { x: rx, y: ry, w, h, r } = s
      ctx.beginPath()
      ctx.moveTo(rx + r, ry)
      ctx.arcTo(rx + w, ry, rx + w, ry + h, r)
      ctx.arcTo(rx + w, ry + h, rx, ry + h, r)
      ctx.arcTo(rx, ry + h, rx, ry, r)
      ctx.arcTo(rx, ry, rx + w, ry, r)
      ctx.closePath()
      ink(s)
    } else if (s.k === 'circle') {
      ctx.beginPath()
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
      ink(s)
    } else if (s.k === 'path') {
      if (typeof Path2D === 'undefined') continue
      ctx.save()
      if (s.sc) { ctx.translate(s.tx, s.ty); ctx.scale(s.sc, s.sc) }
      ink(s, new Path2D(s.d))
      ctx.restore()
    } else if (s.k === 'text') {
      ctx.font = `${s.weight} ${s.size}px ${s.mono ? "'JetBrains Mono', monospace" : 'Inter, sans-serif'}`
      ctx.textAlign = { start: 'left', middle: 'center', end: 'right' }[s.anchor]
      if (s.halo) { ctx.setLineDash([]); ctx.strokeStyle = s.halo; ctx.lineWidth = 3; ctx.strokeText(s.s, s.x, s.y) }
      ctx.fillStyle = s.fill
      ctx.fillText(s.s, s.x, s.y)
    } else if (s.k === 'flow') {
      ctx.fillStyle = s.fill
      for (let i = 0; i < s.n; i++) {
        const [px, py] = s.at((phase + i / s.n) % 1)
        ctx.beginPath()
        ctx.arc(px, py, s.r, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }
  ctx.restore()
}
