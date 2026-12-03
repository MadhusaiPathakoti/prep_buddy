import { useEffect, useMemo, useState } from 'react'
import type { WordExplain } from '../lib/wordExplain'
import { useAutoStart } from './useAutoStart'

const STEP_MS = 2800
const CHIP = 26
const GAP = 3

const btn = 'rounded-lg px-2.5 py-1 text-xs font-semibold transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-40'
const soft = `${btn} bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200`
const strong = `${btn} bg-indigo-600 text-white hover:bg-indigo-500`

type Phase = 'rearrange' | 'answer'

/**
 * Explains a Word Rearrangement question in two parts: how the word is rearranged (letters slide to their new places, the ones that
 * just moved are lit) and how the answer comes out of the new word (each letter that is being counted is looked at in turn, with
 * its neighbour ringed, and turns green when it counts and red when it does not).
 */
export default function WordExplainer({ spec }: { spec: WordExplain }) {
  const [phase, setPhase] = useState<Phase>('rearrange')
  const [at, setAt] = useState(0)
  const [playing, setPlaying] = useState(false)
  const root = useAutoStart(() => setPlaying(true))

  const frames = useMemo(() => spec.frames.filter((f) => f.phase === phase), [spec, phase])
  const last = frames.length - 1
  const running = playing && at < last
  useEffect(() => {
    if (!running) return
    const id = setTimeout(() => setAt((a) => Math.min(last, a + 1)), STEP_MS)
    return () => clearTimeout(id)
  }, [running, at, last])

  const f = frames[Math.min(at, last)]
  const n = spec.letters.length
  const width = n * (CHIP + GAP) - GAP
  const hot = new Set(f.hot ?? [])
  const yes = new Set(f.yes ?? [])
  const no = new Set(f.no ?? [])
  const ring = new Set(f.ring ?? [])

  const choose = (p: Phase) => {
    setPhase(p)
    setAt(0)
    setPlaying(true)
  }
  const tab = (p: Phase) => ['rounded-lg px-2.5 py-1.5 text-xs font-bold transition active:scale-95', phase === p ? 'bg-indigo-600 text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200'].join(' ')

  const chipClass = (id: number) => {
    if (hot.has(id) && yes.has(id)) return 'scale-110 border-emerald-600 bg-emerald-400 text-slate-900'
    if (hot.has(id) && no.has(id)) return 'scale-110 border-rose-600 bg-rose-400 text-white'
    if (hot.has(id)) return 'scale-110 border-amber-500 bg-amber-300 text-slate-900'
    if (yes.has(id)) return 'border-emerald-500 bg-emerald-100 text-emerald-900 dark:bg-emerald-500/25 dark:text-emerald-100'
    if (no.has(id)) return 'border-rose-400 bg-rose-100 text-rose-900 dark:bg-rose-500/25 dark:text-rose-100'
    if (ring.has(id)) return 'border-indigo-500 bg-indigo-100 text-indigo-900 ring-2 ring-indigo-400 dark:bg-indigo-500/25 dark:text-indigo-100'
    return 'border-slate-300 bg-white text-slate-800 dark:border-slate-500 dark:bg-slate-800 dark:text-slate-100'
  }

  return (
    <div ref={root} className="mt-2 rounded-xl bg-white p-3 ring-1 ring-slate-200 dark:bg-slate-900/60 dark:ring-slate-600">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400 dark:text-slate-500">Solve it step by step</span>
        <span className="text-[11px] text-slate-400 dark:text-slate-500">
          step {Math.min(at, last) + 1} / {frames.length}
        </span>
      </div>

      <div className="mt-2 flex flex-wrap gap-1.5" role="tablist" aria-label="Choose a part">
        <button role="tab" aria-selected={phase === 'rearrange'} onClick={() => choose('rearrange')} className={tab('rearrange')}>
          1 · Rearrange the word
        </button>
        <button role="tab" aria-selected={phase === 'answer'} onClick={() => choose('answer')} className={tab('answer')}>
          2 · Answer the question
        </button>
      </div>

      {/* the letters: each slides to its place; the places are numbered under them */}
      <div className="mt-3 overflow-x-auto pb-1">
        <div className="relative mx-auto" style={{ width, height: CHIP + 40 }}>
          {spec.letters.map((ch, id) => {
            const place = f.order.indexOf(id)
            return (
              <div key={id} className={['absolute top-0 flex items-center justify-center rounded-md border-2 font-mono text-sm font-extrabold transition-all duration-700 ease-in-out motion-reduce:transition-none', chipClass(id)].join(' ')} style={{ width: CHIP, height: CHIP, transform: `translateX(${place * (CHIP + GAP)}px)` }}>
                {ch}
              </div>
            )
          })}
          {Array.from({ length: n }, (_, p) => (
            <span key={p} className="absolute text-center text-[10px] font-semibold text-slate-400 dark:text-slate-500" style={{ left: p * (CHIP + GAP), top: CHIP + 4, width: CHIP }}>
              {p + 1}
            </span>
          ))}
          {f.tags &&
            f.order.map((id, p) => {
              const vowel = 'AEIOU'.includes(spec.letters[id])
              return (
                <span key={p} className={['absolute text-center text-[11px] font-bold transition-opacity duration-500', vowel ? 'text-amber-600 dark:text-amber-300' : 'text-slate-500 dark:text-slate-400'].join(' ')} style={{ left: p * (CHIP + GAP), top: CHIP + 20, width: CHIP }}>
                  {vowel ? 'V' : 'C'}
                </span>
              )
            })}
        </div>
      </div>

      <div className="mt-1 rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium text-slate-800 dark:bg-slate-700/60 dark:text-slate-100" aria-live="polite">
        {f.caption}
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <button onClick={() => { setPlaying(false); setAt(0) }} disabled={at === 0} className={soft}>
          ⏮
        </button>
        <button onClick={() => { setPlaying(false); setAt((a) => Math.max(0, a - 1)) }} disabled={at === 0} className={soft}>
          ◀ Back
        </button>
        {running ? (
          <button onClick={() => setPlaying(false)} className={strong}>
            ⏸ Pause
          </button>
        ) : (
          <button onClick={() => { if (at >= last) setAt(0); setPlaying(true) }} className={strong}>
            ▶ {at >= last ? 'Replay' : 'Play'}
          </button>
        )}
        <button onClick={() => { setPlaying(false); setAt((a) => Math.min(last, a + 1)) }} disabled={at >= last} className={soft}>
          Next ▶
        </button>
        {phase === 'rearrange' && at >= last && (
          <button onClick={() => choose('answer')} className={strong}>
            Answer the question ▶
          </button>
        )}
      </div>
    </div>
  )
}
