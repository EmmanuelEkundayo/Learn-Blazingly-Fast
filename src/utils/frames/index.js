import arrays from './arrays.js'
import tables from './tables.js'
import graphs from './graphs.js'
import trees from './trees.js'
import classics from './classics.js'
import forests from './forests.js'
import optimize from './optimize.js'
import nets from './nets.js'
import points from './points.js'

/** Dedicated step-by-step visuals, keyed by the concept's `visualization.config.frames`. */
export const FRAMES = { ...arrays, ...tables, ...graphs, ...trees, ...classics, ...forests, ...optimize, ...nets, ...points }

const cache = new Map()

export function hasFrames(config) {
  return Boolean(config?.frames && Object.hasOwn(FRAMES, config.frames))
}

export function getFrames(config) {
  if (!hasFrames(config)) return null
  if (!cache.has(config.frames)) cache.set(config.frames, FRAMES[config.frames]())
  return cache.get(config.frames)
}

export const frameIndex = (frames, progress) =>
  Math.min(frames.length - 1, Math.max(0, Math.floor(progress * frames.length)))
