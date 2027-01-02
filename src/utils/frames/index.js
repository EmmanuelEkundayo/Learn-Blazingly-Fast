import arrays from './arrays.js'
import tables from './tables.js'
import graphs from './graphs.js'
import trees from './trees.js'
import classics from './classics.js'
import forests from './forests.js'
import optimize from './optimize.js'
import nets from './nets.js'
import points from './points.js'

/**
 * Dedicated step-by-step visuals. `visualization.config.frames` is a key of this table, or the frames themselves:
 * problems carry a recording of their solution made by utils/tracer.
 */
export const FRAMES = { ...arrays, ...tables, ...graphs, ...trees, ...classics, ...forests, ...optimize, ...nets, ...points }

const cache = new Map()

export function hasFrames(config) {
  return Array.isArray(config?.frames) ? config.frames.length > 0 : Boolean(config?.frames && Object.hasOwn(FRAMES, config.frames))
}

export function getFrames(config) {
  if (!hasFrames(config)) return null
  if (Array.isArray(config.frames)) return config.frames
  if (!cache.has(config.frames)) cache.set(config.frames, FRAMES[config.frames]())
  return cache.get(config.frames)
}
