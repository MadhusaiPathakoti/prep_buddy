import { useEffect, useMemo, useRef, useState } from 'react'
import { buildFrames, type StatementExplain } from '../lib/statementExplain'

const STEP_MS = 2300

const TONE = {
  info: 'bg-slate-100 text-slate-800 dark:bg-slate-700/60 dark:text-slate-100',
  yes: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-200',
  no: 'bg-rose-100 text-rose-900 dark:bg-rose-500/15 dark:text-rose-200',
} as const

/**
 * Walks through a Statement & Conclusions question on the statements as written. A button for each conclusion (and one for the
 * answer) picks what to watch: the walk from the conclusion's first letter to its last, one link at a time, moving into the next
 * statement at shared letters, turning red where it is blocked. Starts by itself when it scrolls into view; can be paused and stepped.
 */
export default function StatementExplainer({ spec }: { spec: StatementExplain }) {
  const all = useMemo(() => buildFrames(spec), [spec])
  // 0 = conclusion I, 1 = conclusion II, 2 = the answer
  const [view, setView] = useState<0 | 1 | 2>(0)
  const frames = useMemo(() => (view === 2 ? [all[all.length - 1]] : all.filter((x) => x.conclusion === view)), [all, view])
  const verdicts = [0, 1].map((k) => all.filter((x) => x.conclusion === k).at(-1)?.tone ?? 'info')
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
  const red = new Set(f.red ?? [])
  const green = new Set(f.green ?? [])
  const walking = f.ends.length > 0
  const E = spec.elements
  const broken = spec.clauses.length > 1
  const btn = 'rounded-lg px-2.5 py-1 text-xs font-semibold transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-40'

  /** how a letter looks: red = blocked / not proved, green = proved, amber = where the walk is, indigo = visited, ringed = the letter being looked for */
  const letterClass = (i: number) => {
    if (red.has(i)) return 'scale-110 bg-rose-500 text-white ring-2 ring-rose-300'
    if (green.has(i)) return 'scale-110 bg-emerald-500 text-white ring-2 ring-emerald-300'
    if (f.cur === i) return 'scale-110 bg-amber-400 text-slate-900 ring-2 ring-amber-600'
    if (lit.has(i)) return 'bg-indigo-600 text-white'
    if (ends.has(i)) return 'bg-slate-100 text-slate-800 ring-2 ring-amber-400 dark:bg-slate-700 dark:text-slate-100'
    return walking ? 'bg-slate-100 text-slate-700 opacity-35 dark:bg-slate-700 dark:text-slate-100' : 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-100'
  }

  return (
    <div ref={root} className="mt-2 rounded-xl bg-white p-3 ring-1 ring-slate-200 dark:bg-slate-900/60 dark:ring-slate-600">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400 dark:text-slate-500">
          Follow the statements
        </span>
        <span className="text-[11px] text-slate-400 dark:text-slate-500">
          step {at + 1} / {frames.length}
        </span>
      </div>

      {/* which conclusion to watch */}
      <div className="mt-2 flex flex-wrap gap-1.5" role="tablist" aria-label="Choose what to explain">
        {([0, 1] as const).map((k) => {
          const c = spec.conclusions[k]
          const active = view === k
          return (
            <button
              key={k}
              role="tab"
              aria-selected={active}
              onClick={() => { setView(k); setAt(0); setPlaying(true) }}
              className={['rounded-lg px-2.5 py-1.5 text-xs font-bold transition active:scale-95', active ? 'bg-indigo-600 text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200'].join(' ')}
            >
              Conclusion {k === 0 ? 'I' : 'II'}: <span className="font-mono">{E[c.a]} {c.relation} {E[c.b]}</span>
              <span className={['ml-1.5', active ? 'text-white' : verdicts[k] === 'yes' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'].join(' ')}>{verdicts[k] === 'yes' ? '✓' : '✕'}</span>
            </button>
          )
        })}
        <button
          role="tab"
          aria-selected={view === 2}
          onClick={() => { setView(2); setAt(0); setPlaying(false) }}
          className={['rounded-lg px-2.5 py-1.5 text-xs font-bold transition active:scale-95', view === 2 ? 'bg-indigo-600 text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200'].join(' ')}
        >
          Answer
        </button>
      </div>

      {/* the statements exactly as written */}
      <div className="mt-2 space-y-1.5">
        {spec.clauses.map((clause, ci) => {
          const toks = clause.split(' ')
          return (
            <div key={ci} className={['flex flex-wrap items-center gap-y-1.5 rounded-lg px-2 py-1.5 ring-1 transition-all duration-500', f.active === ci ? 'bg-indigo-50 ring-indigo-400 dark:bg-indigo-500/10' : 'bg-slate-50 ring-transparent dark:bg-slate-800'].join(' ')}>
              {broken && <span className="mr-2 w-6 shrink-0 text-[10px] font-bold text-slate-400 dark:text-slate-500">{ci + 1}.</span>}
              {toks.map((tok, ti) => {
                if (ti % 2 === 0) {
                  const i = E.indexOf(tok)
                  return (
                    <span key={ti} className={['flex h-8 w-8 items-center justify-center rounded-full font-mono text-sm font-extrabold transition-all duration-500', letterClass(i)].join(' ')}>
                      {tok}
                    </span>
                  )
                }
                const x = E.indexOf(toks[ti - 1])
                const y = E.indexOf(toks[ti + 1])
                const walked = lit.has(x) && lit.has(y) && !red.has(x) && !red.has(y)
                const blockedLink = !!f.redLink && ((f.redLink[0] === x && f.redLink[1] === y) || (f.redLink[0] === y && f.redLink[1] === x))
                return (
                  <span key={ti} className={['mx-1 w-5 text-center font-mono text-base font-bold transition-all duration-500', blockedLink ? 'scale-125 text-rose-500' : walked ? 'scale-125 text-indigo-600 dark:text-indigo-300' : 'text-slate-500 dark:text-slate-400'].join(' ')}>
                    {tok}
                  </span>
                )
              })}
            </div>
          )
        })}
      </div>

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
