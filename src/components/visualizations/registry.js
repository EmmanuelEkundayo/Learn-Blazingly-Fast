import SceneViz from './SceneViz.jsx'
import { hasScene } from '../../utils/scenes/index.js'

/** The component that draws a concept's `visualization`, or undefined when it has no picture. */
export const resolveViz = (visualization) => (hasScene(visualization) ? SceneViz : undefined)
