import { useEffect, useMemo, useRef, useState } from 'react'
import { buildFrames, type StatementExplain } from '../lib/statementExplain'

const STEP_MS = 2300

const TONE = {
  info: 'bg-slate-100 text-slate-800 dark:bg-slate-700/60 dark:text-slate-100',
  yes: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-200',
  no: 'bg-rose-100 text-rose-900 dark:bg-rose-500/15 dark:text-rose-200',
} as const

/**
 * Walks through a Statement & Conclusions question: how separate parts join into one chain, then, for each conclusion, how the two
 * letters are connected — the walk from the first letter to the last lights up one link at a time, with what is certain so far.
 * Starts by itself when it scrolls into view; can be paused and stepped.
 */
export default function StatementExplainer({ spec }: { spec: StatementExplain }) {
  const frames = useMemo(() => buildFrames(spec), [spec])
  const [at, setAt] = useState(0)
  const [playing, setPlaying] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const started = useRef(false)

  // start playing the first time it is scrolled into view
  useEffect(() => {
    const el = root.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      (entries) => {
        if (!started.current && entries.some((e) => e.isIntersecting)) {
          started.current = true
          setPlaying(true)
        }
      },
      { threshold: 0.6 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const running = playing && at < frames.length - 1
  useEffect(() => {
    if (!running) return
    const id = setTimeout(() => setAt((a) => Math.min(frames.length - 1, a + 1)), STEP_MS)
    return () => clearTimeout(id)
  }, [running, at, frames.length])

  const f = frames[at]
  const lit = new Set(f.lit)
  const ends = new Set(f.ends)
  const walking = f.ends.length > 0
  const joining = f.lit.length > 0 && f.ends.length === 0
  const E = spec.elements
  const shared = new Set(spec.shared)
  const btn = 'rounded-lg px-2.5 py-1 text-xs font-semibold transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-40'

  return (
    <div ref={root} className="mt-2 rounded-xl bg-white p-3 ring-1 ring-slate-200 dark:bg-slate-900/60 dark:ring-slate-600">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400 dark:text-slate-500">
          How the letters connect{f.conclusion !== undefined ? ` · conclusion ${f.conclusion === 0 ? 'I' : 'II'}` : ''}
        </span>
        <span className="text-[11px] text-slate-400 dark:text-slate-500">
          step {at + 1} / {frames.length}
        </span>
      </div>

      {f.clauses ? (
        <div className="mt-2 space-y-1.5">
          {spec.clauses.map((c) => (
            <div key={c} className="rounded-lg bg-slate-50 px-2.5 py-1.5 font-mono text-sm font-bold tracking-wide text-slate-800 dark:bg-slate-800 dark:text-slate-100">
              {c.split(' ').map((tok, i) => (
                <span key={i} className={['mr-1.5 inline-block transition-colors duration-500', shared.has(E.indexOf(tok)) && tok.length === 1 && /[A-Z]/.test(tok) ? 'rounded bg-amber-300 px-1 text-slate-900' : ''].join(' ')}>
                  {tok}
                </span>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-2 flex flex-wrap items-center gap-y-2">
          {E.map((el, i) => {
            const isLit = lit.has(i)
            const dim = walking && !isLit
            const link = i < E.length - 1 ? spec.relations[i] : null
            const linkLit = walking && lit.has(i) && lit.has(i + 1)
            return (
              <span key={i} className="inline-flex items-center">
                <span
                  className={[
                    'flex h-8 w-8 items-center justify-center rounded-full font-mono text-sm font-extrabold transition-all duration-500',
                    ends.has(i) ? 'scale-110 bg-amber-400 text-slate-900 ring-2 ring-amber-600' : isLit && walking ? 'bg-indigo-600 text-white' : joining && isLit ? 'bg-amber-300 text-slate-900' : 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-100',
                    dim ? 'opacity-35' : '',
                  ].join(' ')}
                >
                  {el}
                </span>
                {link && (
                  <span className={['mx-1 w-5 text-center font-mono text-base font-bold transition-all duration-500', linkLit ? 'scale-125 text-indigo-600 dark:text-indigo-300' : dim ? 'text-slate-300 dark:text-slate-600' : 'text-slate-500 dark:text-slate-400'].join(' ')}>{link}</span>
                )}
              </span>
            )
          })}
        </div>
      )}

      <p className={['mt-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-500', TONE[f.tone]].join(' ')} aria-live="polite">
        {f.tone === 'yes' ? '✓ ' : f.tone === 'no' ? '✕ ' : ''}
        {f.caption}
      </p>

      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <button onClick={() => { setPlaying(false); setAt(0) }} disabled={at === 0} className={`${btn} bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200`}>
          ⏮
        </button>
        <button onClick={() => { setPlaying(false); setAt((a) => Math.max(0, a - 1)) }} disabled={at === 0} className={`${btn} bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200`}>
          ◀ Back
        </button>
        {running ? (
          <button onClick={() => setPlaying(false)} className={`${btn} bg-indigo-600 text-white hover:bg-indigo-500`}>
            ⏸ Pause
          </button>
        ) : (
          <button onClick={() => { if (at >= frames.length - 1) setAt(0); setPlaying(true) }} className={`${btn} bg-indigo-600 text-white hover:bg-indigo-500`}>
            ▶ {at >= frames.length - 1 ? 'Replay' : 'Play'}
          </button>
        )}
        <button onClick={() => { setPlaying(false); setAt((a) => Math.min(frames.length - 1, a + 1)) }} disabled={at >= frames.length - 1} className={`${btn} bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200`}>
          Next ▶
        </button>
      </div>
    </div>
  )
}
