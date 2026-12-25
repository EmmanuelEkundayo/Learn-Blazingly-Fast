import { Component, useEffect, useRef } from 'react'
import { drawCanvasVizFrame } from '../../utils/visualizerPlayback.js'
import { getScene } from '../../utils/scenes/index.js'

const SHARP = 3 // canvas pixels per CSS pixel, so exported slides stay crisp

export class VizErrorBoundary extends Component {
  state = { hasError: false }
  static getDerivedStateFromError() { return { hasError: true } }
  componentDidCatch(err) {
    console.warn('[VizErrorBoundary] Caught visualizer render error:', err)
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center text-slate-400 text-xs">
          <span className="font-mono text-blue-400 font-bold mb-1">{this.props.title || 'Interactive Visualization'}</span>
          <span>Simulation ready for execution flow</span>
        </div>
      )
    }
    return this.props.children
  }
}

/**
 * The concept's picture on a slide, painted by the same code as the video, filling its (positioned) parent.
 * `cover` shows the picture alone, at a step in the middle of the action.
 */
export default function AnimatedSlideVisualizer({ concept, progress = 1, theme, cover = false }) {
  const ref = useRef(null)
  const steps = getScene(concept?.visualization)?.steps ?? []
  const at = cover ? 0.7 : progress

  useEffect(() => {
    const canvas = ref.current
    const paint = () => {
      const { clientWidth: width, clientHeight: height } = canvas
      const ctx = width && height && canvas.getContext('2d')
      if (!ctx) return
      canvas.width = width * SHARP
      canvas.height = height * SHARP
      drawCanvasVizFrame(ctx, concept, { x: 0, y: 0, width: canvas.width, height: canvas.height }, at, theme, { bare: cover })
    }
    paint()
    document.fonts?.ready.then(() => { if (ref.current) paint() })
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(paint)
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [concept, at, theme, cover])

  return <canvas ref={ref} className="absolute inset-0 w-full h-full pointer-events-none" role="img" aria-label={steps.at(-1)?.note ?? concept?.title} />
}
