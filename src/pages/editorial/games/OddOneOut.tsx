import { useCallback, useState } from 'react'
import { formatTime } from '../../../lib/format'
import type { OddRound } from '../../../lib/editorial/games'
import { GameBar, panel, primaryBtn, Progress, type Outcome } from './common'
import { useElapsed } from './useElapsed'
import { sourceLabel } from '../../../lib/editorial/games'
import type { Finished } from './TypedGames'

/** Four words: three are synonyms (or antonyms) of one card's word, one is not. Tap the odd one. */
export default function OddOneOutGame({ rounds, onQuit, onDone }: { rounds: OddRound[]; onQuit: () => void; onDone: (f: Finished) => void }) {
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [outcomes, setOutcomes] = useState<Outcome[]>([])
  const [start] = useState(() => Date.now())
  const [elapsed, setElapsed] = useState(0)
  const tick = useCallback((ms: number) => setElapsed(ms), [])
  useElapsed(start, false, tick)

  const round = rounds[index]
  const right = outcomes.filter((o) => o.right).length

  function pick(word: string) {
    if (picked) return
    setPicked(word)
    setOutcomes((o) => [...o, { entry: round.entry, right: word === round.odd }])
  }

  function next() {
    if (index + 1 >= rounds.length) return onDone({ outcomes, timeMs: Date.now() - start, score: right })
    setIndex(index + 1)
    setPicked(null)
  }

  const three = round.options.filter((w) => w !== round.odd)
  const otherSide = round.group === 'synonyms' ? round.entry.antonyms : round.entry.synonyms
  const why = otherSide.includes(round.odd)
    ? `“${round.odd}” is ${round.group === 'synonyms' ? 'an antonym' : 'a synonym'} of ${round.entry.term}.`
    : `“${round.odd}” belongs to another word altogether.`

  return (
    <div>
      <GameBar onQuit={onQuit} middle={`Odd One Out · ${index + 1} / ${rounds.length}`} right={`✓ ${right} · ${formatTime(elapsed)}`} />
      <Progress value={index / rounds.length} />
      <div className={panel}>
        <p className="text-center text-xs font-semibold uppercase tracking-wide text-indigo-500 dark:text-indigo-400">Which one does not belong?</p>
        <p className="mt-2 text-center text-sm text-slate-500 dark:text-slate-400">Three of these {round.group === 'synonyms' ? 'mean nearly the same' : 'share one opposite'}.</p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          {round.options.map((w) => {
            const isOdd = w === round.odd
            const state = !picked ? 'idle' : isOdd ? 'odd' : w === picked ? 'wrong' : 'rest'
            return (
              <button
                key={w}
                onClick={() => pick(w)}
                disabled={!!picked}
                className={[
                  'rounded-2xl border-2 px-4 py-5 text-lg font-semibold transition',
                  state === 'idle' && 'border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900/30 text-slate-900 dark:text-slate-100 hover:border-indigo-400',
                  state === 'odd' && 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-200',
                  state === 'wrong' && 'border-rose-500 bg-rose-50 dark:bg-rose-500/15 text-rose-800 dark:text-rose-200',
                  state === 'rest' && 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                {w}
              </button>
            )
          })}
        </div>
        {picked && (
          <div className="mt-5 rounded-2xl bg-slate-50 dark:bg-slate-900/40 px-4 py-3 text-sm text-slate-700 dark:text-slate-300">
            <p className={picked === round.odd ? 'font-semibold text-emerald-600 dark:text-emerald-400' : 'font-semibold text-rose-600 dark:text-rose-400'}>{picked === round.odd ? 'Right! ✅' : `The odd one is “${round.odd}”.`}</p>
            <p className="mt-1">
              {three.join(', ')} are {round.group} of <span className="font-bold">{round.entry.term}</span> ({round.entry.meaning.replace(/\.$/, '')}). {why}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{sourceLabel(round.entry)}</p>
            <button autoFocus onClick={next} className={`mt-4 ${primaryBtn}`}>
              {index + 1 >= rounds.length ? 'See the score' : 'Next'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
