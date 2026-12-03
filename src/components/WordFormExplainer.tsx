import { useEffect, useMemo, useState } from 'react'
import type { WordFormExplain } from '../lib/wordFormExplain'
import { useAutoStart } from './useAutoStart'

const STEP_MS = 3000

const btn = 'rounded-lg px-2.5 py-1 text-xs font-semibold transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-40'
const soft = `${btn} bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200`
const strong = `${btn} bg-indigo-600 text-white hover:bg-indigo-500`

interface Frame {
  /** index of the group being shown, or -1 for the opening and closing pictures */
  group: number
  caption: string
  /** the meaningful words found by the end of this picture */
  found: string[]
}

function framesFor(spec: WordFormExplain): Frame[] {
  const n = spec.letters.length
  const distinct = new Set(spec.letters).size === n
  const product = Array.from({ length: n }, (_, i) => n - i).join(' × ')
  const frames: Frame[] = [
    {
      group: -1,
      found: [],
      caption: `The letters are ${spec.letters.join(', ')}. A word must use all ${n} of them, once each, so we try every arrangement: ${distinct ? `${product} = ${spec.total}` : `${spec.total} different arrangements (a repeated letter makes some arrangements the same)`}. We go through them one starting letter at a time.`,
    },
  ]
  const found: string[] = []
  spec.groups.forEach((g, i) => {
    found.push(...g.words)
    frames.push({
      group: i,
      found: [...found],
      caption:
        `Starting with ${g.first}: ${g.arrangements.length} arrangement${g.arrangements.length === 1 ? '' : 's'}. ` +
        (g.words.length ? `${g.words.join(', ')} ${g.words.length === 1 ? 'is a meaningful word' : 'are meaningful words'} (${found.length} so far).` : 'None of them is a meaningful word.'),
    })
  })
  frames.push({
    group: -1,
    found: [...found],
    caption: spec.target
      ? `The meaningful words are ${spec.words.join(', ')}. ${spec.target} is the one among the options, and the other options need different letters.`
      : `All ${spec.total} arrangements are checked. The meaningful words are ${spec.words.join(', ')}: ${spec.words.length} in all.`,
  })
  return frames
}

/**
 * Explains a Meaningful Words question the way to do it on paper: fix a starting letter and write every arrangement of the rest, then
 * move to the next starting letter. Each group of arrangements is shown in turn with the meaningful words lit in green.
 */
export default function WordFormExplainer({ spec }: { spec: WordFormExplain }) {
  const frames = useMemo(() => framesFor(spec), [spec])
  const [at, setAt] = useState(0)
  const [playing, setPlaying] = useState(false)
  const root = useAutoStart(() => setPlaying(true))
  const last = frames.length - 1
  const running = playing && at < last
  useEffect(() => {
    if (!running) return
    const id = setTimeout(() => setAt((a) => Math.min(last, a + 1)), STEP_MS)
    return () => clearTimeout(id)
  }, [running, at, last])

  const f = frames[at]
  const group = f.group >= 0 ? spec.groups[f.group] : null

  return (
    <div ref={root} className="mt-2 rounded-xl bg-white p-3 ring-1 ring-slate-200 dark:bg-slate-900/60 dark:ring-slate-600">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400 dark:text-slate-500">Try every arrangement</span>
        <span className="text-[11px] text-slate-400 dark:text-slate-500">
          step {at + 1} / {frames.length}
        </span>
      </div>

      {/* the letters, with the starting letter lit */}
      <div className="mt-2 flex flex-wrap gap-1.5">
        {spec.letters.map((c, i) => (
          <span key={i} className={['flex h-8 w-8 items-center justify-center rounded-md border-2 font-mono text-sm font-extrabold transition-all duration-500', group && group.first === c ? 'scale-110 border-amber-500 bg-amber-300 text-slate-900' : 'border-slate-300 bg-white text-slate-800 dark:border-slate-500 dark:bg-slate-800 dark:text-slate-100'].join(' ')}>
            {c}
          </span>
        ))}
      </div>

      {/* the arrangements that start with that letter */}
      {group && (
        <div className="mt-2 max-h-40 overflow-y-auto rounded-lg bg-slate-50 p-2 dark:bg-slate-800">
          <div className="flex flex-wrap gap-1">
            {group.arrangements.map((a) => {
              const word = group.words.includes(a)
              return (
                <span key={a} className={['rounded px-1.5 py-0.5 font-mono text-xs transition-colors duration-500', word ? 'bg-emerald-400 font-extrabold text-slate-900 ring-2 ring-emerald-600' : 'bg-white text-slate-500 dark:bg-slate-700 dark:text-slate-300'].join(' ')}>
                  {a}
                </span>
              )
            })}
          </div>
        </div>
      )}

      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Meaningful words found:</span>
        {f.found.length ? (
          f.found.map((w) => (
            <span key={w} className="rounded-full bg-emerald-100 px-2 py-0.5 font-mono text-xs font-bold text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200">
              {w}
            </span>
          ))
        ) : (
          <span className="text-xs text-slate-400 dark:text-slate-500">none yet</span>
        )}
      </div>

      <div className="mt-2 rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium text-slate-800 dark:bg-slate-700/60 dark:text-slate-100" aria-live="polite">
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
      </div>
    </div>
  )
}
