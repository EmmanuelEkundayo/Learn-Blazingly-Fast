import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Blaze, CoverArt } from './Doodles.jsx'
import { VizErrorBoundary } from '../ui/AnimatedSlideVisualizer.jsx'
import { resolveViz } from '../visualizations/registry.js'
import { LIGHT_INK_FILTER } from '../../utils/lightInk.js'
import './zine.css'

const FONTS_ID = 'zine-fonts'
const FONTS_URL = 'https://fonts.googleapis.com/css2?family=Patrick+Hand&family=Permanent+Marker&display=swap'

/** The handwriting fonts load only once a zine is opened. Resolves when they are ready (or failed). */
function loadZineFonts() {
  let link = document.getElementById(FONTS_ID)
  if (!link) {
    link = Object.assign(document.createElement('link'), { id: FONTS_ID, rel: 'stylesheet', href: FONTS_URL })
    link.loaded = new Promise(done => { link.onload = link.onerror = done })
    document.head.append(link)
  }
  return link.loaded
    .then(() => Promise.all(["16px 'Patrick Hand'", "16px 'Permanent Marker'"].map(f => document.fonts?.load(f))))
    .catch(() => {})
}

export function useZineFonts() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let live = true
    loadZineFonts().then(() => live && setReady(true))
    return () => { live = false }
  }, [])
  return ready
}

/** Fills the space left on the page, stepping the text size down until everything fits. */
function FitText({ max = 19, min = 8, center = false, children, className = '' }) {
  const ref = useRef(null)
  const ready = useZineFonts()
  useLayoutEffect(() => {
    const el = ref.current
    let size = max
    el.style.fontSize = `${size}px`
    while (size > min && (el.scrollHeight > el.clientHeight || el.scrollWidth > el.clientWidth)) {
      size -= 0.5
      el.style.fontSize = `${size}px`
    }
  }, [max, min, children, ready])
  return <div ref={ref} data-fit className={`flex-1 min-h-0 overflow-hidden ${className}`} style={{ lineHeight: 1.3 }}>
    {center ? <div className="min-h-full flex flex-col justify-center">{children}</div> : children}
  </div>
}

const VIZ_W = 490
const VIZ_GAP = 14
const MAX_FRAMES = 3

/** Real frames of the lesson's animation in light colours: as many as fit on the page. */
function VizFrames({ concept, part, accent }) {
  const outer = useRef(null)
  const stack = useRef(null)
  const limit = useRef(MAX_FRAMES) // only ever goes down, so measuring can't flip back and forth
  const [count, setCount] = useState(1)
  const [scale, setScale] = useState(331 / VIZ_W)
  const Viz = resolveViz(concept.visualization)

  useLayoutEffect(() => {
    const fit = () => {
      const { clientWidth, clientHeight } = outer.current
      const room = clientHeight / (clientWidth / VIZ_W)
      limit.current = Math.max(1, Math.min(limit.current, Math.floor((room + VIZ_GAP) / (stack.current.firstChild.offsetHeight + VIZ_GAP))))
      setCount(limit.current)
      setScale(Math.min(clientWidth / VIZ_W, clientHeight / stack.current.offsetHeight))
    }
    fit()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(fit) // charts draw themselves after mounting
    observer.observe(stack.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={outer} className="flex-1 min-h-0 relative">
      <div
        ref={stack}
        className="absolute left-1/2 top-1/2 flex flex-col pointer-events-none"
        style={{ width: VIZ_W, gap: VIZ_GAP, transform: `translate(-50%, -50%) scale(${scale})` }}
      >
        {Array.from({ length: count }, (_, i) => (
          <div
            key={i} data-light-ink className="zine-viz"
            style={{ filter: LIGHT_INK_FILTER, background: '#0d0d0f', color: '#f3f4f6', fontFamily: 'Inter, sans-serif', padding: 12, border: '3px solid #e7e5e4', borderRadius: 8 }}
          >
            <VizErrorBoundary title={concept.title}>
              <Viz type={concept.visualization.type} config={concept.visualization.config ?? {}} progress={(part + (i + 1) / count) / 2 - 1e-6 /* the end of a step, not the start of the next */} readOnly primaryColor={accent} />
            </VizErrorBoundary>
          </div>
        ))}
      </div>
    </div>
  )
}

function Page({ n, zine, tint = false, children }) {
  return (
    <section data-zine-page={n} aria-label={`Page ${n}`} className="zine-page" style={tint ? { background: zine.theme.tint } : undefined}>
      {children}
      {n > 1 && n < 8 && (
        <span style={{ position: 'absolute', bottom: 7, [n % 2 ? 'right' : 'left']: 18, fontSize: 12 }}>{n}</span>
      )}
    </section>
  )
}

function Heading({ accent, children }) {
  return <h2 className="zine-title" style={{ color: accent, fontSize: 25, marginBottom: 10 }}>{children}</h2>
}

function Cover({ zine }) {
  const { accent } = zine.theme
  const longest = Math.max(...zine.title.split(/[\s-]+/).map(w => w.length))
  const size = Math.min(44, 520 / longest, zine.title.length > 34 ? 30 : zine.title.length > 20 ? 36 : 44)
  return (
    <Page n={1} zine={zine} tint>
      <p style={{ fontSize: 16 }}>a tiny zine about</p>
      <h1 className="zine-title" style={{ fontSize: size, color: accent, marginTop: 4 }}>{zine.title}</h1>
      <div className="flex-1 min-h-0 flex items-center justify-center"><CoverArt type={zine.vizType} seed={zine.slug} accent={accent} /></div>
      <div className="flex items-end justify-between">
        <div style={{ fontSize: 14, lineHeight: 1.35 }}>
          <p>{zine.domain} · {zine.category}</p>
          <p>{zine.difficulty} · 5 minute read</p>
          <p>learnblazinglyfast.tech</p>
        </div>
        <Blaze mood="happy" accent={accent} size={82} />
      </div>
    </Page>
  )
}

function BigIdea({ zine }) {
  return (
    <Page n={2} zine={zine}>
      <Heading accent={zine.theme.accent}>The big idea</Heading>
      <div className="zine-box flex-1 min-h-0 flex" style={{ padding: 16 }}>
        <FitText max={32} center>{zine.intuition}</FitText>
      </div>
      <div className="flex items-center gap-4" style={{ marginTop: 16 }}>
        <Blaze mood="thinking" accent={zine.theme.accent} size={88} />
        <p style={{ fontSize: 17, lineHeight: 1.25 }}>Read it twice.<br />The rest of this zine is that one idea, in pictures.</p>
      </div>
    </Page>
  )
}

function Analogy({ zine }) {
  return (
    <Page n={3} zine={zine} tint>
      <Heading accent={zine.theme.accent}>Think of it like this</Heading>
      <div className="zine-box flex-1 min-h-0 flex" style={{ padding: 18, borderRadius: 40 }}>
        <FitText max={30} center>{zine.analogy}</FitText>
      </div>
      {/* The bubble's tail */}
      <svg width="60" height="34" viewBox="0 0 60 34" style={{ marginTop: -3, marginLeft: 190 }} aria-hidden="true">
        <path d="M4 1Q18 18 44 32 30 14 30 1" fill="#fff" stroke="#1c1917" strokeWidth="2.5" strokeLinejoin="round" />
      </svg>
      <div className="flex justify-end" style={{ marginTop: -14 }}><Blaze mood="cool" accent={zine.theme.accent} size={92} flip /></div>
    </Page>
  )
}

function Panels({ panels, first, accent }) {
  return (
    <FitText max={21}>
      <div className="flex flex-col min-h-full" style={{ gap: 10 }}>
        {panels.map((p, i) => (
          <div key={i} className="zine-box flex-1 flex items-center" style={{ padding: '10px 12px', gap: 10 }}>
            <span className="zine-title flex items-center justify-center shrink-0" style={{ width: 30, height: 30, borderRadius: 15, background: accent, color: '#fff', fontSize: 16 }}>{first + i}</span>
            <div className="min-w-0">
              {p.title && <p className="zine-title" style={{ fontSize: '1em' }}>{p.title}</p>}
              {p.sub && <p style={{ fontSize: '0.88em', color: accent, overflowWrap: 'anywhere' }}>{p.sub}</p>}
              <p style={{ marginTop: 3 }}>{p.text}</p>
            </div>
          </div>
        ))}
      </div>
    </FitText>
  )
}

function Watch({ n, zine, concept, part }) {
  const { accent } = zine.theme
  return (
    <Page n={n} zine={zine}>
      <Heading accent={accent}>{part === 0 ? 'Watch it work' : '…and then'}</Heading>
      {zine.panels
        ? <Panels panels={zine.panels[part]} first={part ? zine.panels[0].length + 1 : 1} accent={accent} />
        : <VizFrames concept={concept} part={part} accent={accent} />}
    </Page>
  )
}

function Bullets({ items, mark, color }) {
  return (
    <ul className="flex flex-col" style={{ gap: '0.7em' }}>
      {items.map((t, i) => (
        <li key={i} className="flex" style={{ gap: 9 }}>
          <span className="zine-title shrink-0" style={{ color }}>{mark}</span><span>{t}</span>
        </li>
      ))}
    </ul>
  )
}

function WhenToUse({ zine }) {
  const { accent, tint } = zine.theme
  return (
    <Page n={6} zine={zine}>
      <Heading accent={accent}>Reach for it when…</Heading>
      <FitText max={26} center><Bullets items={zine.whenToUse} mark="✓" color={accent} /></FitText>
      <div className="zine-box shrink-0" style={{ background: tint, padding: '10px 14px', marginTop: 12, fontSize: (zine.time + zine.space).length > 160 ? 13 : 16, lineHeight: 1.3 }}>
        <p className="zine-title" style={{ fontSize: 16 }}>What does it cost?</p>
        <p style={{ marginTop: 3 }}><b>Time:</b> {zine.time}</p>
        <p style={{ marginTop: 3 }}><b>Space:</b> {zine.space}</p>
      </div>
    </Page>
  )
}

function Gotchas({ zine }) {
  return (
    <Page n={7} zine={zine} tint>
      <div className="flex items-end justify-between" style={{ marginBottom: 6 }}>
        <Heading accent={zine.theme.accent}>Watch out!</Heading>
        <Blaze mood="shocked" accent={zine.theme.accent} size={78} />
      </div>
      <div className="zine-box flex-1 min-h-0 flex" style={{ padding: 16 }}>
        <FitText max={24} center><Bullets items={zine.gotchas} mark="!" color="#dc2626" /></FitText>
      </div>
    </Page>
  )
}

function Back({ zine }) {
  const { accent } = zine.theme
  return (
    <Page n={8} zine={zine}>
      <Heading accent={accent}>Your turn</Heading>
      <p style={{ fontSize: zine.prompt.length > 130 ? 13 : 15, lineHeight: 1.25, marginBottom: 8 }}>{zine.prompt}</p>
      <div className="zine-box flex-1 min-h-0 flex" style={{ padding: 10 }}>
        <FitText max={13} min={6} center><pre>{zine.code}</pre></FitText>
      </div>
      <div style={{ transform: 'rotate(180deg)', fontSize: 12, lineHeight: 1.3, margin: '10px 0', textAlign: 'center', overflowWrap: 'anywhere' }}>
        Answer: {zine.answers.join('  ·  ')}
      </div>
      <div style={{ borderTop: '2.5px dashed #1c1917', paddingTop: 8, fontSize: 13, lineHeight: 1.35 }}>
        {zine.related.length > 0 && <p><b>Read next:</b> {zine.related.join(', ')}</p>}
        <p style={{ color: accent }}>learnblazinglyfast.tech/concept/{zine.slug}</p>
      </div>
    </Page>
  )
}

/** All eight pages, in reading order. */
export function zinePages(zine, concept) {
  return [
    <Cover key={1} zine={zine} />,
    <BigIdea key={2} zine={zine} />,
    <Analogy key={3} zine={zine} />,
    <Watch key={4} n={4} zine={zine} concept={concept} part={0} />,
    <Watch key={5} n={5} zine={zine} concept={concept} part={1} />,
    <WhenToUse key={6} zine={zine} />,
    <Gotchas key={7} zine={zine} />,
    <Back key={8} zine={zine} />,
  ]
}

/** One page scaled to `width` pixels. */
export function ScaledPage({ width, children }) {
  const scale = width / 371
  return (
    <div className="shrink-0 overflow-hidden" style={{ width, height: 525 * scale }}>
      <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left', width: 371, height: 525 }}>{children}</div>
    </div>
  )
}
