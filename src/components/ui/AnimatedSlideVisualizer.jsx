import { Component } from 'react'
import ArrayBars from '../visualizations/ArrayBars.jsx'
import { resolveViz } from '../visualizations/registry.js'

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
 * Slide 2 Concept Visualizer for TikTok & Shorts Exporter.
 * Renders the exact same visualization component as on the site,
 * scaled to fit the slide frame, with compressed playback time.
 */
export default function AnimatedSlideVisualizer({
  concept,
  progress = 1.0,
  capturedVisualUrl,
  isExportResolution = false,
  isVideoMode = false,
  fallback,
  theme,
}) {
  const VizComp = resolveViz(concept?.visualization) ?? ArrayBars

  // If user has a captured snapshot and is in static carousel mode, use captured image
  if (capturedVisualUrl && progress === 1.0 && !isVideoMode) {
    return (
      <img
        src={capturedVisualUrl}
        alt={concept?.title || 'Concept Visualization'}
        className="max-h-full max-w-full object-contain filter drop-shadow-sm"
      />
    )
  }

  // Scale to fit Slide 2 frame
  // - In export resolution (540x675 card), scale is 0.85 to fit container perfectly
  // - In preview mode (320-360px card), scale is 0.58
  const scale = isExportResolution ? 0.85 : 0.58

  return (
    <div className="w-full h-full flex items-center justify-center p-2 relative overflow-hidden bg-[#0b0e14] select-none pointer-events-none">
      <div
        className="shrink-0 transition-transform duration-75 origin-center pointer-events-none"
        style={{
          width: '520px',
          transform: `scale(${scale})`,
        }}
      >
        <VizErrorBoundary fallback={fallback} title={concept?.title}>
          <VizComp
            config={concept?.visualization?.config ?? {}}
            data={concept?.visualization?.data}
            progress={progress}
            compact={true}
            readOnly={true}
            theme={theme}
            primaryColor={theme?.primary}
          />
        </VizErrorBoundary>
      </div>
    </div>
  )
}
