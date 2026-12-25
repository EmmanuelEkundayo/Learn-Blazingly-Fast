import GraphCanvas       from './GraphCanvas.jsx'
import ArrayBars         from './ArrayBars.jsx'
import MatrixGrid        from './MatrixGrid.jsx'
import ArrayPointers     from './ArrayPointers.jsx'
import TreeCanvas        from './TreeCanvas.jsx'
import LossLandscape     from './LossLandscape.jsx'
import ClusterPlot       from './ClusterPlot.jsx'
import HeatmapGrid       from './HeatmapGrid.jsx'
import TimelineStep      from './TimelineStep.jsx'
import DecisionBoundary  from './DecisionBoundary.jsx'
import NeuralNetDiagram  from './NeuralNetDiagram.jsx'
import VectorSpace       from './VectorSpace.jsx'
import ArchDiagram       from './ArchDiagram.jsx'
import StateDiagram      from './StateDiagram.jsx'
import FrameViz          from './FrameViz.jsx'
import { hasFrames }     from '../../utils/frames/index.js'

const VIZ_MAP = {
  'array-bars':           ArrayBars,
  'array-pointers':       ArrayPointers,
  'graph-canvas':         GraphCanvas,
  'graph-traversal':      GraphCanvas,
  'matrix-grid':          MatrixGrid,
  'tree-canvas':          TreeCanvas,
  'loss-landscape':       LossLandscape,
  'cluster-plot':         ClusterPlot,
  'heatmap-grid':         HeatmapGrid,
  'timeline-step':        TimelineStep,
  'code-flow':            TimelineStep,
  'decision-boundary':    DecisionBoundary,
  'neural-net':           NeuralNetDiagram,
  'neural-net-diagram':   NeuralNetDiagram,
  'vector-space':         VectorSpace,
  'arch-diagram':         ArchDiagram,
  'architecture-diagram': ArchDiagram,
  'state-diagram':        StateDiagram,
}

/** The component that draws a concept's `visualization`, or undefined for an unknown type. */
export function resolveViz(visualization) {
  return hasFrames(visualization?.config) ? FrameViz : VIZ_MAP[visualization?.type]
}
