import { useEffect, useRef, useState } from 'react'
import type { BankEntry } from '../../../lib/editorial/banks'
import { buildGame, type EdQuestion } from '../../../lib/editorial/questions'
import type { EditorialDay, EdKind } from '../../../lib/editorial/types'
import { ladderBest } from '../../../lib/editorial/games'
import { GameBar, panel } from './common'
import type { Finished } from './TypedGames'

const RUNGS = 10
/** Reaching the top rung is worth this many extra points; the climb then starts again. */
const TOP_BONUS = 5

/** Quick questions against the clock. A right answer climbs a rung, a wrong one slides two down. */
export default function WordLadderGame({ days, kinds, entries, seconds, section, onQuit, onDone }: { days: EditorialDay[]; kinds: EdKind[]; entries: BankEntry[]; seconds: number; section?: string; onQuit: () => void; onDone: (f: Finished) => void }) {
  const deal = () => buildGame(days, {}, { topic: 'all', count: 400, kinds: kinds.length ? kinds : undefined }).filter((q) => q.options.length >= 3)
  const [queue, setQueue] = useState<EdQuestion[]>(deal)
  const [index, setIndex] = useState(0)
  const [rung, setRung] = useState(0)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [flash, setFlash] = useState<{ chosen: string; right: boolean } | null>(null)
  const [left, setLeft] = useState(seconds)
  const [outcomes, setOutcomes] = useState<{ key: string; right: boolean }[]>([])
  const [start] = useState(() => Date.now())
  const [best] = useState(() => ladderBest(seconds, section))
  const ended = useRef(false)

  // the clock; the game ends the moment it runs out
  useEffect(() => {
    const id = setInterval(() => setLeft(Math.max(0, seconds - Math.floor((Date.now() - start) / 1000))), 200)
    return () => clearInterval(id)
  }, [seconds, start])

  useEffect(() => {
    if (left > 0 || ended.current) return
    ended.current = true
    const byKey = new Map(entries.map((e) => [`${e.date}|${e.key}`, e]))
    onDone({ outcomes: outcomes.flatMap((o) => (byKey.has(o.key) ? [{ entry: byKey.get(o.key)!, right: o.right }] : [])), timeMs: seconds * 1000, score })
  }, [left, outcomes, score, entries, seconds, onDone])

  const q = queue[index % Math.max(1, queue.length)]

  function answer(option: string) {
    if (flash || left <= 0 || !q) return
    const right = option === q.correctMeaning
    setFlash({ chosen: option, right })
    setOutcomes((o) => [...o, { key: `${q.date}|${q.itemKey}`, right }])
    if (right) {
      const top = rung + 1 >= RUNGS
      setScore((s) => s + 1 + (top ? TOP_BONUS : 0))
      setRung(top ? 0 : rung + 1)
      setStreak((s) => s + 1)
    } else {
      setRung((x) => Math.max(0, x - 2))
      setStreak(0)
    }
    setTimeout(
      () => {
        setFlash(null)
        if (index + 1 >= queue.length) {
          setQueue(deal())
          setIndex(0)
        } else setIndex(index + 1)
      },
      right ? 350 : 1100,
    )
  }

  if (!q) return <p className="text-sm text-slate-500">Not enough cards for a ladder.</p>
  return (
    <div>
      <GameBar onQuit={onQuit} middle={<span className={left <= 10 ? 'text-rose-600 dark:text-rose-400' : ''}>⏱ {left}s</span>} right={`${score} ${score === 1 ? "pt" : "pts"}${best ? ` · best ${best}` : ''}`} />
      <div className="flex gap-4">
        <ol className="flex w-10 shrink-0 flex-col-reverse gap-1" aria-label={`Rung ${rung} of ${RUNGS}`}>
          {Array.from({ length: RUNGS }, (_, i) => (
            <li
              key={i}
              className={[
                'h-6 rounded-md text-center text-[10px] font-bold leading-6 transition-all',
                i < rung ? 'bg-emerald-500 text-white' : i === rung ? 'bg-indigo-500 text-white ring-2 ring-indigo-300' : 'bg-slate-200 text-slate-400 dark:bg-slate-700',
              ].join(' ')}
            >
              {i === RUNGS - 1 ? '★' : i + 1}
            </li>
          ))}
        </ol>
        <div className={`${panel} min-w-0 flex-1`}>
          {streak >= 3 && <p className="mb-2 text-center text-xs font-bold text-amber-600 dark:text-amber-400">🔥 {streak} in a row</p>}
          {q.instruction && <p className="text-center text-xs font-semibold uppercase tracking-wide text-indigo-500 dark:text-indigo-400">{q.instruction}</p>}
          <p className={['mt-2 text-center font-bold text-slate-900 dark:text-slate-100', q.termSmall ? 'text-base sm:text-lg' : 'text-2xl'].join(' ')}>{q.term}</p>
          <div className="mt-5 grid gap-2">
            {q.options.map((o) => {
              const state = !flash ? 'idle' : o === q.correctMeaning ? 'right' : o === flash.chosen ? 'wrong' : 'rest'
              return (
                <button
                  key={o}
                  onClick={() => answer(o)}
                  className={[
                    'rounded-xl border-2 px-4 py-3 text-left text-sm transition',
                    state === 'idle' && 'border-slate-200 dark:border-slate-600 hover:border-indigo-400 text-slate-800 dark:text-slate-200',
                    state === 'right' && 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-200',
                    state === 'wrong' && 'border-rose-500 bg-rose-50 dark:bg-rose-500/15 text-rose-800 dark:text-rose-200',
                    state === 'rest' && 'border-slate-200 dark:border-slate-700 text-slate-400',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  {o}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
