import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import StepControls from './StepControls.jsx'
import SceneSvg from './SceneSvg.jsx'
import { drawScene, getScene, sceneAt, sceneSize } from '../../utils/scenes/index.js'

const prefersStill = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
/** Long explanations stay up longer. */
const dwell = (note, { enter, pace: [least, perLetter] }) => enter + Math.max(least, note.length * perLetter)

/** 0..1 through the entrance of `step`, restarting whenever the step changes. */
function useEntrance(step, ms, off) {
  const [now, setNow] = useState({ step: -1, t: 0 })
  useEffect(() => {
    if (off) return
    if (prefersStill()) { setNow({ step, t: 1 }); return }
    let frame
    const start = performance.now()
    const tick = (time) => {
      const t = Math.min(1, Math.max(0, (time - start) / ms))
      setNow({ step, t })
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    // Background tabs get no animation frames; make sure the finished picture still arrives
    const settle = setTimeout(() => setNow({ step, t: 1 }), ms + 150)
    return () => { cancelAnimationFrame(frame); clearTimeout(settle) }
  }, [step, ms, off])
  return now.step === step ? now.t : 0
}

function useNarrow() {
  const ref = useRef(null)
  const [narrow, setNarrow] = useState(false)
  useLayoutEffect(() => {
    if (typeof ResizeObserver === 'undefined') return
    const measure = () => setNarrow(ref.current.clientWidth > 0 && ref.current.clientWidth < 440)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])
  return [ref, narrow]
}

/** Draws any concept that has a scene (see utils/scenes). `progress` hands the clock to a video or a printed page; `onStep` hears which step is showing. */
export default function SceneViz({ config = {}, type = 'timeline-step', progress, readOnly = false, theme, primaryColor, onStep }) {
  const scene = useMemo(() => getScene({ type, config }), [type, config])
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [ref, narrow] = useNarrow()
  const accent = primaryColor || theme?.primary || '#60a5fa'

  const driven = progress !== undefined
  const entered = useEntrance(step, scene.enter, driven)
  const { i, t, phase } = driven ? sceneAt(scene, progress) : { i: step, t: entered }
  const { label, sub, note } = scene.steps[i]
  const last = scene.steps.length - 1

  useEffect(() => {
    if (!playing || driven) return
    const id = setTimeout(() => (step < last ? setStep(step + 1) : setPlaying(false)), dwell(note, scene) / speed)
    return () => clearTimeout(id)
  }, [playing, driven, step, last, note, scene, speed])

  useEffect(() => { onStep?.(i) }, [onStep, i])

  const go = (s) => { setPlaying(false); setStep(Math.min(last, Math.max(0, s))) }
  const { W, H } = sceneSize(scene, narrow)

  return (
    <div ref={ref} className="flex flex-col gap-3">
      <div className="rounded-xl border border-surface-600 overflow-hidden">
        <SceneSvg shapes={drawScene(scene, i, t, { accent, narrow })} width={W} height={H} label={label ? `${label}: ${note}` : note} phase={phase} />
      </div>
      <StepControls
        step={i} totalSteps={scene.steps.length} playing={playing} speed={speed}
        title={label} sub={sub} annotation={note} hint={scene.hint} labels={scene.steps.map((s) => s.label)}
        onSeek={go} onPrev={() => go(step - 1)} onNext={() => go(step + 1)} onReset={() => go(0)}
        onPlay={() => { if (step === last) setStep(0); setPlaying(true) }} onPause={() => setPlaying(false)}
        onSpeedChange={setSpeed} readOnly={readOnly || driven} theme={theme} primaryColor={accent}
      />
    </div>
  )
}
