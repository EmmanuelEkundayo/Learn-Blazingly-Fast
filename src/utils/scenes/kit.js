/**
 * Drawing kit for scenes. A scene draws with a Pen, which only records plain shapes.
 * The page paints that list as SVG (SceneSvg.jsx) and the video export paints it on a canvas (paintCanvas.js).
 */
import { ICONS } from './icons.js'

export const INK = {
  bg: '#0d0d11', panel: '#15161c', raised: '#1d1f27', line: '#2c2f3a', wire: '#3b404d',
  faint: '#5d6574', sub: '#98a2b3', text: '#e8ebf1', white: '#ffffff',
  ok: '#34d399', bad: '#f87171', warn: '#fbbf24',
}
/** Colours that tell parties, lanes or categories apart. */
export const HUES = ['#60a5fa', '#f59e0b', '#a78bfa', '#34d399', '#f472b6', '#22d3ee', '#fb923c', '#a3e635']
export const TONES = { ok: INK.ok, bad: INK.bad, warn: INK.warn, dim: INK.faint }

export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))
export const lerp = (a, b, t) => a + (b - a) * t
export const ease = (t) => 1 - (1 - clamp(t)) ** 3
/** Progress of item i when n items start one after another within t. */
export const stagger = (t, i, n, overlap = 0.5) => {
  const span = 1 / (1 + (n - 1) * (1 - overlap))
  return ease((t - i * span * (1 - overlap)) / span)
}
const r1 = (v) => Math.round(v * 10) / 10

export function alpha(hex, a) {
  const v = parseInt(hex.slice(1), 16)
  return `rgba(${v >> 16},${(v >> 8) & 255},${v & 255},${a})`
}

/** Estimated text width; there is no DOM to measure with in tests or on the server. */
export function textWidth(s, size = 12, mono = false, weight = 500) {
  const str = String(s)
  if (mono) return str.length * size * 0.6
  let w = 0
  for (const ch of str) w += /[iljtf.,:;'|!()[\] ]/.test(ch) ? 0.31 : /[A-Z@%&mwMW#→←×]/.test(ch) ? 0.72 : 0.56
  return w * size * (weight >= 700 ? 1.05 : 1)
}

/** Shrinks a little, then truncates, so the text never runs past `max`. */
function fitText(s, max, size, mono, weight) {
  let text = String(s)
  if (!max) return [text, size]
  const w = textWidth(text, size, mono, weight)
  if (w <= max) return [text, size]
  const small = Math.max(size * 0.8, 9.5, (size * max) / w)
  while (text.length > 1 && textWidth(text + '…', small, mono, weight) > max) text = text.slice(0, -1)
  return [textWidth(String(s), small, mono, weight) <= max ? String(s) : text.trimEnd() + '…', small]
}

/** Splits a play entry at ` ; `; an empty middle field stays empty. */
export const fields = (s) => String(s).split(/(?:^| );(?= |$)/).map((x) => x.trim())
/** Lines of a text, broken at a newline or a written-out \n. */
export const rowsOf = (s) => String(s).split(/\\n|\n/)

export function wrap(s, max, size = 12, mono = false, lines = 3) {
  const out = []
  for (const para of rowsOf(s)) {
    let line = ''
    for (const word of para.split(' ')) {
      const next = line ? `${line} ${word}` : word
      if (line && textWidth(next, size, mono) > max) { out.push(line); line = word } else line = next
    }
    out.push(line)
  }
  if (out.length > lines) { out.length = lines; out[lines - 1] += '…' }
  return out
}

/** A curve between two points; `bend` pushes the middle sideways. */
export function curve(x1, y1, x2, y2, bend = 0) {
  const len = Math.hypot(x2 - x1, y2 - y1) || 1
  const cx = (x1 + x2) / 2 - ((y2 - y1) / len) * bend * 2
  const cy = (y1 + y2) / 2 + ((x2 - x1) / len) * bend * 2
  return {
    d: `M${r1(x1)},${r1(y1)}Q${r1(cx)},${r1(cy)} ${r1(x2)},${r1(y2)}`,
    at: (t) => {
      const u = 1 - t
      return [u * u * x1 + 2 * u * t * cx + t * t * x2, u * u * y1 + 2 * u * t * cy + t * t * y2]
    },
    /** The part from the start up to t. */
    upTo(t) {
      const [mx, my] = this.at(t)
      return `M${r1(x1)},${r1(y1)}Q${r1(lerp(x1, cx, t))},${r1(lerp(y1, cy, t))} ${r1(mx)},${r1(my)}`
    },
    angle: Math.atan2(y2 - cy, x2 - cx),
  }
}

/** Where a line from the middle of a box towards (tx, ty) leaves it. */
export function boxEdge(cx, cy, w, h, tx, ty, pad = 4) {
  const dx = tx - cx, dy = ty - cy
  const s = Math.min(dx ? (w / 2 + pad) / Math.abs(dx) : Infinity, dy ? (h / 2 + pad) / Math.abs(dy) : Infinity, 1)
  return [cx + dx * s, cy + dy * s]
}

export const polar = (cx, cy, r, deg) => [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)]
export function arcPath(cx, cy, r, a0, a1) {
  const [x0, y0] = polar(cx, cy, r, a0)
  const [x1, y1] = polar(cx, cy, r, a1)
  return `M${r1(x0)},${r1(y0)}A${r1(r)},${r1(r)} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${r1(x1)},${r1(y1)}`
}

export class Pen {
  constructor() { this.shapes = []; this.op = 1 }

  add(shape) {
    if (this.op < 1) shape.op = (shape.op ?? 1) * this.op
    if ((shape.op ?? 1) > 0.01) this.shapes.push(shape)
  }

  /** Draws everything in fn at reduced opacity. */
  fade(op, fn) {
    const before = this.op
    this.op = before * clamp(op)
    if (this.op > 0.01) fn()
    this.op = before
  }

  rect(x, y, w, h, { r = 8, ...style } = {}) {
    if (w > 0 && h > 0) this.add({ k: 'rect', x: r1(x), y: r1(y), w: r1(w), h: r1(h), r: Math.min(r, w / 2, h / 2), ...style })
  }
  circle(x, y, r, style = {}) { if (r > 0) this.add({ k: 'circle', x: r1(x), y: r1(y), r: r1(r), ...style }) }
  path(d, style = {}) { this.add({ k: 'path', d, ...style }) }
  line(x1, y1, x2, y2, style = {}) { this.path(`M${r1(x1)},${r1(y1)}L${r1(x2)},${r1(y2)}`, style) }

  text(s, x, y, { size = 12, fill = INK.text, weight = 500, anchor = 'middle', mono = false, max, op = 1, halo } = {}) {
    if (s === undefined || s === null || s === '') return
    const [text, px] = fitText(s, max, size, mono, weight)
    this.add({ k: 'text', s: text, x: r1(x), y: r1(y), size: r1(px), fill, weight, anchor, mono, op, halo })
  }
  /** Wrapped text. Returns the height used. */
  block(s, x, y, { max = 120, lines = 3, size = 12, lh = 1.35, ...style } = {}) {
    const rows = wrap(s, max, size, style.mono, lines)
    rows.forEach((row, i) => this.text(row, x, y + i * size * lh, { size, max, ...style }))
    return rows.length * size * lh
  }

  /** An icon by Lucide name, or `=x` for a literal glyph. */
  icon(name, x, y, size, { stroke = INK.text, op = 1, sw = 1.8 } = {}) {
    if (name?.startsWith('=')) {
      this.text(name.slice(1), x, y + size * 0.32, { size: size * (name.length > 3 ? 0.62 : 0.92), fill: stroke, weight: 700, mono: true, op })
    } else {
      this.add({ k: 'path', d: ICONS[name] ?? ICONS['circle-dot'], tx: r1(x - size / 2), ty: r1(y - size / 2), sc: size / 24, stroke, sw, op })
    }
  }

  arrowHead(x, y, angle, size, fill, op = 1) {
    const tip = (da, s) => `${r1(x + Math.cos(angle + da) * s)},${r1(y + Math.sin(angle + da) * s)}`
    this.path(`M${r1(x)},${r1(y)}L${tip(Math.PI - 0.45, size)}L${tip(Math.PI + 0.45, size)}Z`, { fill, op })
  }

  /** Dots that keep travelling along a curve while the step is on screen. */
  flow(c, { fill, r = 3, n = 1, dur = 1.6 } = {}) { this.add({ k: 'flow', d: c.d, at: c.at, fill, r, n, dur }) }

  /** A soft halo: a few wide, faint outlines, because SVG blur filters are slow and canvas lacks them. */
  glow(x, y, w, h, color, r = 10) {
    for (const [grow, op] of [[10, 0.05], [6, 0.08], [3, 0.12]]) {
      this.rect(x - grow, y - grow, w + grow * 2, h + grow * 2, { r: r + grow, fill: color, op })
    }
  }

  chip(s, x, y, { color = INK.sub, size = 11, mono = true, fill = INK.panel, max = 160, weight = 600, op = 1 } = {}) {
    const [text, px] = fitText(s, max - 14, size, mono, weight)
    const w = textWidth(text, px, mono, weight) + 14
    this.rect(x - w / 2, y - 10, w, 20, { r: 6, fill, stroke: alpha(color, 0.55), sw: 1, op })
    this.text(text, x, y + px * 0.35, { size: px, fill: color, mono, weight, op })
    return w
  }

  /** The labelled icon tile used for people, machines and stores. */
  tile(icon, x, y, { size = 42, color = INK.sub, hot = false, round = false, label, sub, max = 96, op = 1 } = {}) {
    const half = size / 2
    this.fade(op, () => {
      if (hot) this.glow(x - half, y - half, size, size, color, round ? half : 11)
      this.rect(x - half, y - half, size, size, {
        r: round ? half : 11, fill: hot ? '#171922' : INK.panel, stroke: hot ? color : INK.wire, sw: hot ? 2 : 1.2,
      })
      this.icon(icon, x, y, size * 0.5, { stroke: hot ? color : INK.sub })
      this.text(label, x, y + half + 15, { size: 12, weight: 600, fill: hot ? INK.white : INK.sub, max, halo: INK.bg })
      this.text(sub, x, y + half + 28, { size: 10, mono: true, fill: hot ? color : INK.faint, max, halo: INK.bg })
    })
  }
}

/** `icon:Label|sub@x,y` with every part but the label optional. */
export function parseNode(str) {
  const [, icon, label, sub, x, y] = String(str).match(/^(?:(=[^:]+|[a-z][a-z0-9-]*):)?([^|@]*)(?:\|([^@]*))?(?:@([\d.]+),([\d.]+))?$/) ?? [null, null, str]
  return { icon: icon || guessIcon(label), label: label.trim(), sub: sub?.trim(), x: x === undefined ? undefined : +x, y: y === undefined ? undefined : +y }
}

const GUESSES = [
  [/browser|client app|spa|web app|ui\b|view/i, 'app-window'], [/mobile|phone/i, 'smartphone'], [/user|client|shopper|customer|author|reader|rider|human|you\b/i, 'user'],
  [/attack|evil|malicious/i, 'skull'], [/redis|cache/i, 'zap'], [/db|database|store|sql|storage|ledger/i, 'database'], [/queue|broker|topic|inbox/i, 'inbox'],
  [/gateway|router|proxy|balancer/i, 'router'], [/auth|token|secret|jwt|key/i, 'key'], [/cloud|cdn|edge|provider/i, 'cloud'], [/mail|email/i, 'mail'],
  [/pay|charge|card/i, 'credit-card'], [/log|event|journal/i, 'scroll-text'], [/test|check|valid/i, 'clipboard-check'], [/deploy|release|ship/i, 'rocket'],
  [/worker|job|process/i, 'settings'], [/server|service|api|app|node|host|origin/i, 'server'], [/model|agent|llm/i, 'bot'], [/file|doc|spec/i, 'file-text'],
  [/code|source|script/i, 'file-code'], [/lock|secur|tls|encrypt/i, 'lock'], [/error|fail|reject/i, 'circle-alert'], [/search|query|find/i, 'search'],
  [/monitor|metric|dashboard|observ/i, 'activity'], [/pod|container|docker/i, 'container'], [/build|compile|bundle/i, 'hammer'], [/retry|again|repeat|loop/i, 'repeat'],
  [/start|begin|init|open/i, 'play'], [/done|commit|success|return|finish/i, 'check'], [/time|wait|delay|cool/i, 'timer'], [/message|notify|publish|emit/i, 'send'],
]
export const guessIcon = (label = '') => GUESSES.find(([re]) => re.test(label))?.[1] ?? 'box'
