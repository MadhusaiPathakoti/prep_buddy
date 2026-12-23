import { useEffect, useRef, type ReactNode } from 'react'
import Stat from '../../../components/Stat'
import { recordBankGame, type BankEntry } from '../../../lib/editorial/banks'
import { sourceLabel } from '../../../lib/editorial/games'
import { addSession } from '../../../lib/storage'

export const panel = 'rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700'
export const primaryBtn = 'w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99] disabled:opacity-50'
export const secondaryBtn = 'w-full rounded-xl bg-slate-100 dark:bg-slate-700 px-4 py-3 font-semibold text-slate-700 dark:text-slate-200 transition hover:bg-slate-200 dark:hover:bg-slate-600'

/** The bar above a game: quit, where you are, and the score. */
export function GameBar({ onQuit, middle, right }: { onQuit: () => void; middle: ReactNode; right?: ReactNode }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3 text-sm">
      <button onClick={onQuit} className="text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← Quit
      </button>
      <span className="font-semibold text-slate-700 dark:text-slate-300">{middle}</span>
      <span className="text-slate-500 dark:text-slate-400">{right}</span>
    </div>
  )
}

export function Progress({ value }: { value: number }) {
  return (
    <div className="mb-5 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
      <div className="h-full bg-indigo-500 transition-all" style={{ width: `${Math.min(100, Math.max(0, value * 100))}%` }} />
    </div>
  )
}


/** A card's facts, for the review after a game. */
export function EntryFacts({ entry, picture }: { entry: BankEntry; picture?: string }) {
  return (
    <div className="flex gap-3 rounded-2xl bg-slate-50 dark:bg-slate-900/40 px-4 py-3 text-sm">
      {picture && <img src={picture} alt="" className="h-16 w-16 shrink-0 rounded-lg object-cover" />}
      <div className="min-w-0">
        <p className="font-bold text-slate-900 dark:text-slate-100">
          {entry.term} <span className="ml-1 text-xs font-normal text-slate-500 dark:text-slate-400">{sourceLabel(entry)}</span>
        </p>
        <p className="text-slate-700 dark:text-slate-300">{entry.meaning}</p>
        {entry.synonyms.length > 0 && <p className="text-slate-500 dark:text-slate-400">Synonyms: {entry.synonyms.join(', ')}</p>}
        {entry.antonyms.length > 0 && <p className="text-slate-500 dark:text-slate-400">Antonyms: {entry.antonyms.join(', ')}</p>}
        {entry.example && <p className="mt-1 italic text-slate-500 dark:text-slate-400">{entry.example}</p>}
      </div>
    </div>
  )
}

export interface Outcome {
  entry: BankEntry
  right: boolean
}

interface ResultProps {
  gameId: string
  title: string
  outcomes: Outcome[]
  timeMs: number
  /** Extra numbers shown with the score (moves, best, ...). */
  stats?: { label: string; value: string }[]
  /** The score saved in the game's history, when it is not "right first time". */
  score?: number
  pictures?: (e: BankEntry) => string | undefined
  onAgain: () => void
  onSetup: () => void
}

/** The end of a game: saves it once (history, and what was missed for "Only ones I missed"), then shows the score and the misses. */
export function GameResult({ gameId, title, outcomes, timeMs, stats = [], score, pictures, onAgain, onSetup }: ResultProps) {
  const saved = useRef(false)
  const right = outcomes.filter((o) => o.right).length
  const missed = outcomes.filter((o) => !o.right)
  useEffect(() => {
    if (saved.current || outcomes.length === 0) return
    saved.current = true
    recordBankGame(outcomes.map((o) => ({ date: o.entry.date, itemKey: o.entry.key, right: o.right })))
    addSession(gameId, { date: new Date().toISOString(), correct: score ?? right, wrongAttempts: missed.length, skipped: 0, total: outcomes.length, timeMs })
  }, [gameId, outcomes, right, missed.length, score, timeMs])

  const accuracy = outcomes.length ? Math.round((right / outcomes.length) * 100) : 0
  return (
    <div className={panel}>
      <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{title}</h2>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Stat label="Right first time" value={`${right} / ${outcomes.length}`} accent="text-indigo-600 dark:text-indigo-400" />
        <Stat label="Accuracy" value={`${accuracy}%`} accent="text-emerald-600 dark:text-emerald-400" />
        {stats.map((s) => (
          <Stat key={s.label} label={s.label} value={s.value} accent="text-slate-900 dark:text-slate-100" />
        ))}
      </div>
      {missed.length > 0 && (
        <div className="mt-6">
          <h3 className="font-semibold text-slate-800 dark:text-slate-200">To practise again ({missed.length})</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">They are saved, so "Only ones I missed" in the word banks brings them back.</p>
          <ul className="mt-3 space-y-2">
            {[...new Map(missed.map((o) => [`${o.entry.date}|${o.entry.key}`, o.entry])).values()].map((e) => (
              <li key={`${e.date}|${e.key}`}>
                <EntryFacts entry={e} picture={pictures?.(e)} />
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        <button onClick={onAgain} className={primaryBtn}>
          Play again
        </button>
        <button onClick={onSetup} className={secondaryBtn}>
          Change days or topics
        </button>
      </div>
    </div>
  )
}
