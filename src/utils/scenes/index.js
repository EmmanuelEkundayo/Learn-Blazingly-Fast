/**
 * Scenes: the picture for concepts that are a process, a system or an idea rather than an algorithm run.
 *
 * `visualization.config.scene = { kind, …, play: ["step 1", "step 2", …] }` picks one of the kinds below;
 * `play` has one entry per step of `config.steps`, in that kind's own shorthand (documented above each kind and
 * in docs/CONCEPT_SCHEMA.md). Without a scene the concept gets the default for its type.
 */
import flows from './flows.js'
import data from './data.js'
import shapes from './shapes.js'
import { framesScene } from './frames.js'
import { hasFrames } from '../frames/index.js'
import { Pen, clamp } from './kit.js'

/** The rose theme would make every arrow look like an error, so scenes swap it for pink. */
const READABLE = { '#f43f5e': '#f472b6' }

export const KINDS = { ...flows, ...data, ...shapes }
const DEFAULT_KIND = {
  'timeline-step': 'road', 'code-flow': 'road', 'architecture-diagram': 'racks', 'arch-diagram': 'racks', 'state-diagram': 'fsm',
}
export const WIDE = { W: 560, H: 340 }
export const NARROW = { W: 360, H: 400 }

const kindOf = (visualization) => visualization?.config?.scene?.kind ?? DEFAULT_KIND[visualization?.type]

export function hasScene(visualization) {
  const { config } = visualization ?? {}
  if (hasFrames(config)) return true
  return Boolean(config?.steps?.length) && Object.hasOwn(KINDS, kindOf(visualization) ?? '')
}

/** Steps carry their own label, or borrow it from the layer or state they light up. */
function stepsOf({ steps, layers, states }) {
  return steps.map((s) => {
    const source = s.label ? s : layers?.[s.active_layer] ?? states?.find((x) => x.id === s.active_state)
    return { label: source?.label ?? 'Overview', sub: source?.sub ?? '', note: s.annotation ?? '' }
  })
}

const cache = new WeakMap()

/** A concept's parsed scene, or null when it has none. */
export function getScene(visualization) {
  if (!hasScene(visualization)) return null
  const { config } = visualization
  if (!cache.has(config) && hasFrames(config)) cache.set(config, framesScene(config))
  if (!cache.has(config)) {
    const kind = KINDS[kindOf(visualization)]
    const steps = stepsOf(config)
    const spec = config.scene ?? {}
    if (spec.play && spec.play.length !== steps.length) throw new Error(`scene has ${spec.play.length} play entries for ${steps.length} steps`)
    const model = kind.parse(spec, config)
    cache.set(config, { kind: kindOf(visualization), hint: spec.hint ?? kind.hint, enter: kind.enter ?? 750, pace: [2200, 45], steps, model, draw: kind.draw, size: kind.size && ((narrow) => kind.size(model, narrow)) })
  }
  return cache.get(config)
}

/** The canvas a scene draws on. */
export const sceneSize = (scene, narrow) => scene.size?.(narrow) ?? (narrow ? NARROW : WIDE)

/** Shapes for step i, t (0..1) of the way through its entrance. */
export function drawScene(scene, i, t, { accent = '#60a5fa', narrow = false } = {}) {
  const pen = new Pen()
  scene.draw(pen, { ...sceneSize(scene, narrow), narrow, i, t: clamp(t), n: scene.steps.length, steps: scene.steps, m: scene.model, accent: READABLE[accent] ?? accent })
  return pen.shapes
}

/** A clip lasts seconds, so longer runs show this many evenly spaced steps, the first and the last included. */
const CLIP_STEPS = 8

/** Video and slides run on one 0..1 clock: which step, how far into its entrance, and where the dots are. */
export function sceneAt(scene, progress) {
  const last = scene.steps.length - 1, n = Math.min(CLIP_STEPS, last + 1), x = clamp(progress) * n
  const k = Math.min(n - 1, Math.floor(x))
  return { i: Math.round((k * last) / Math.max(1, n - 1)), t: clamp((x - k) * 2.2), phase: ((x - k) * 2) % 1 }
}
