// A small "watch how it is played" player shared by the Timepass games: it steps through a scripted sample play, showing the mini board
// for each step with a caption, and loops. It autoplays only while it is on screen and the tab is visible, and never autoplays for
// people who asked their system for reduced motion (they can still step through with the buttons).
import { useEffect, useRef, useState, type ReactNode } from 'react'

interface Props {
  /** One caption per step. */
  captions: string[]
  /** Draws the mini board for step `i`. */
  render: (i: number) => ReactNode
  /** Accessible name of the demo, e.g. "Sudoku sample play". */
  label: string
}

const prefersReducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** How long a step stays up: long enough to read its caption, a little longer on the last one before the loop restarts. */
const dwell = (caption: string, last: boolean) => Math.max(2600, caption.length * 55) + (last ? 1800 : 0)

export default function DemoPlayer({ captions, render, label }: Props) {
  const [i, setI] = useState(0)
  const [playing, setPlaying] = useState(() => !prefersReducedMotion())
  const [onScreen, setOnScreen] = useState(true)
  const [tabVisible, setTabVisible] = useState(() => typeof document === 'undefined' || !document.hidden)
  const root = useRef<HTMLDivElement>(null)
  const last = captions.length - 1

  useEffect(() => {
    const el = root.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.3 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const onVis = () => setTabVisible(!document.hidden)
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])

  const running = playing && onScreen && tabVisible
  useEffect(() => {
    if (!running) return
    const t = window.setTimeout(() => setI((x) => (x >= last ? 0 : x + 1)), dwell(captions[i], i === last))
    return () => window.clearTimeout(t)
  }, [running, i, last, captions])

  const go = (n: number) => {
    setPlaying(false)
    setI(Math.max(0, Math.min(last, n)))
  }
  const btn = 'flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-600 ring-1 ring-slate-200 transition hover:bg-slate-50 disabled:opacity-40 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700 dark:hover:bg-slate-700'

  return (
    <div ref={root} role="group" aria-label={label} className="rounded-3xl bg-slate-50 p-4 ring-1 ring-slate-200 dark:bg-slate-900/60 dark:ring-slate-700">
      <div className="flex min-h-[15rem] items-center justify-center py-1">{render(i)}</div>

      <p aria-live="polite" className="mt-3 min-h-[5.5rem] rounded-2xl bg-indigo-50 px-4 py-3 text-sm leading-relaxed text-slate-700 dark:bg-indigo-500/10 dark:text-slate-200">
        <span className="mr-2 inline-block rounded-full bg-indigo-600 px-2 py-0.5 text-xs font-bold text-white">
          {i + 1}/{captions.length}
        </span>
        {captions[i]}
      </p>

      <div className="mt-3 flex items-center justify-between gap-2">
        <div className="flex gap-2">
          <button type="button" className={btn} onClick={() => go(0)} aria-label="Restart from the first step" title="Restart">
            ⟲
          </button>
          <button type="button" className={btn} onClick={() => go(i - 1)} disabled={i === 0} aria-label="Previous step">
            ◀
          </button>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-1.5" role="tablist" aria-label="Steps">
          {captions.map((_, n) => (
            <button
              key={n}
              type="button"
              role="tab"
              aria-selected={n === i}
              aria-label={`Step ${n + 1}`}
              onClick={() => go(n)}
              className={`h-2 rounded-full transition-all ${n === i ? 'w-5 bg-indigo-600' : n < i ? 'w-2 bg-indigo-300 dark:bg-indigo-400/60' : 'w-2 bg-slate-300 dark:bg-slate-600'}`}
            />
          ))}
        </div>
        <div className="flex gap-2">
          <button type="button" className={btn} onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Pause the demo' : 'Play the demo'} title={playing ? 'Pause' : 'Play'}>
            {playing ? '⏸' : '▶'}
          </button>
          <button type="button" className={btn} onClick={() => go(i + 1)} disabled={i === last} aria-label="Next step">
            ▶▶
          </button>
        </div>
      </div>
    </div>
  )
}
