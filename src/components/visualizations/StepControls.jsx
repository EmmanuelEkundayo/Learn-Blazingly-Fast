const SPEEDS = [0.5, 1, 1.5, 2, 3]
const MAX_TICKS = 24 // beyond this, one tick per step is too small to hit, so the bar becomes a slider

/**
 * Explanation and playback for every visualization.
 * title/sub name the step, hint says how to read the picture, labels name the ticks, onSeek makes them clickable.
 */
export default function StepControls({
  step, totalSteps, playing, speed, annotation, title, sub, hint, labels,
  onPrev, onNext, onPlay, onPause, onReset, onSeek, onSpeedChange,
  readOnly = false, theme, primaryColor,
}) {
  const still = readOnly || !onPlay || !onPrev
  const accent = primaryColor || theme?.primary || '#3b82f6'
  const last = totalSteps - 1
  const pct = last > 0 ? (step / last) * 100 : 0

  const onKeyDown = (e) => {
    const move = { ArrowRight: onNext, ArrowLeft: onPrev, Home: onReset }[e.key]
    if (!move || e.target.tagName === 'INPUT') return
    e.preventDefault()
    move()
  }

  return (
    <div className="flex flex-col gap-3" onKeyDown={still ? undefined : onKeyDown}>
      <div
        className="rounded-lg bg-surface-700 border border-surface-600 px-3.5 py-3 min-h-[4.25rem] flex flex-col justify-center"
        style={{ boxShadow: `inset 3px 0 0 ${accent}` }}
        aria-live={still ? undefined : 'polite'}
      >
        {title && (
          <p className="flex flex-wrap items-baseline gap-x-2 mb-1">
            <span className="text-sm font-bold text-white">{title}</span>
            {sub && <span className="text-xs font-mono" style={{ color: accent }}>{sub}</span>}
          </p>
        )}
        <p className="text-sm text-gray-200 leading-relaxed">{annotation || '—'}</p>
      </div>

      {still ? (
        <>
          <div data-step-hud className="h-1 rounded-full bg-surface-600 overflow-hidden">
            <div className="h-full rounded-full transition-all duration-75" style={{ width: `${pct}%`, backgroundColor: accent }} />
          </div>
          <div data-step-hud className="flex items-center justify-between px-1 text-xs font-mono text-gray-400 select-none">
            <span className="font-semibold flex items-center gap-1.5" style={{ color: accent }}>
              <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: accent }} />
              Step {step + 1} / {totalSteps}
            </span>
            <span className="text-slate-400 text-[10px] uppercase tracking-wider font-semibold">Live Simulation</span>
          </div>
        </>
      ) : (
        <>
          {onSeek && last > 0 && (totalSteps <= MAX_TICKS ? (
            <div className="flex gap-1" role="group" aria-label="Jump to a step">
              {Array.from({ length: totalSteps }, (_, i) => (
                <button
                  key={i} type="button" onClick={() => onSeek(i)} aria-current={i === step ? 'step' : undefined}
                  title={labels?.[i] ?? `Step ${i + 1}`} aria-label={`Step ${i + 1}${labels?.[i] ? `: ${labels[i]}` : ''}`}
                  className="group flex-1 py-2 -my-1 focus-visible:outline-none"
                >
                  <span
                    className="block h-1.5 rounded-full bg-surface-500 transition-all group-hover:h-2.5 group-hover:-my-0.5 group-focus-visible:ring-2 ring-white"
                    style={i <= step ? { backgroundColor: accent, opacity: i === step ? 1 : 0.45 } : undefined}
                  />
                </button>
              ))}
            </div>
          ) : (
            <input
              type="range" min={0} max={last} value={step} onChange={(e) => onSeek(+e.target.value)}
              aria-label="Jump to a step" className="w-full h-4 cursor-pointer" style={{ accentColor: accent }}
            />
          ))}

          <div className="flex flex-wrap items-center justify-between gap-y-2 gap-x-1 sm:gap-2">
            <div className="flex items-center gap-1 sm:gap-1.5">
              <IconButton onClick={onReset} title="Reset"><ResetIcon /></IconButton>
              <IconButton onClick={onPrev} disabled={step === 0} title="Previous step"><PrevIcon /></IconButton>
              <button
                type="button" onClick={playing ? onPause : onPlay} disabled={!onSeek && step === last}
                className="flex items-center justify-center w-10 h-10 rounded-full text-surface-900 transition-transform hover:scale-105 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
                style={{ backgroundColor: accent }}
                title={playing ? 'Pause' : 'Play'} aria-label={playing ? 'Pause' : 'Play'}
              >
                {playing ? <PauseIcon /> : <PlayIcon />}
              </button>
              <IconButton onClick={onNext} disabled={step === last} title="Next step"><NextIcon /></IconButton>
              <span className="ml-1 text-xs text-gray-400 font-mono tabular-nums">{step + 1} / {totalSteps}</span>
            </div>
            <div className="flex items-center gap-1 sm:gap-1.5">
              <span className="hidden sm:inline text-xs text-gray-400">Speed</span>
              <div className="flex items-center bg-surface-700 p-0.5 rounded-lg border border-surface-600">
                {SPEEDS.map((s) => (
                  <button
                    key={s} type="button" onClick={() => onSpeedChange(s)} aria-pressed={speed === s}
                    className={`text-[11px] sm:text-xs px-1.5 py-0.5 rounded font-mono transition-colors ${speed === s ? 'text-surface-900 font-bold' : 'text-gray-400 hover:text-white hover:bg-surface-600'}`}
                    style={speed === s ? { backgroundColor: accent } : undefined}
                  >
                    {s}×
                  </button>
                ))}
              </div>
            </div>
          </div>
          {hint && <p className="text-xs text-gray-400 leading-snug"><span className="text-gray-300 font-semibold">How to read it:</span> {hint}</p>}
        </>
      )}
    </div>
  )
}

function IconButton({ children, title, ...props }) {
  return (
    <button
      type="button" title={title} aria-label={title} {...props}
      className="p-2 rounded text-gray-400 hover:text-white hover:bg-surface-600 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
    >
      {children}
    </button>
  )
}

const PlayIcon = () => <svg className="w-5 h-5" viewBox="0 0 16 16" fill="currentColor"><path d="M6 3.5l7 4.5-7 4.5V3.5z" /></svg>
const PauseIcon = () => <svg className="w-5 h-5" viewBox="0 0 16 16" fill="currentColor"><rect x="3.5" y="3" width="3.5" height="10" rx="1" /><rect x="9" y="3" width="3.5" height="10" rx="1" /></svg>
const PrevIcon = () => <svg className="w-4 h-4" viewBox="0 0 16 16" fill="currentColor"><path d="M10 12L5 8l5-4v8z" /></svg>
const NextIcon = () => <svg className="w-4 h-4" viewBox="0 0 16 16" fill="currentColor"><path d="M6 4l5 4-5 4V4z" /></svg>
const ResetIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 8a6 6 0 1 0 1.5-4L2 2" /><path d="M2 2v4h4" />
  </svg>
)
