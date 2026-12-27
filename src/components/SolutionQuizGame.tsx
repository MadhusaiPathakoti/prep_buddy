import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { StatsStore } from '../lib/bankStudy'
import { pickLeastPlayed, playPool, type PlaySource } from '../lib/leastPlayed'
import SolutionQuizRunner, { type SolutionQuestion } from './SolutionQuizRunner'

const COUNTS = [5, 10, 15, 20, 30]
const TIMES = [0, 30, 45, 60, 90]

const chip = (on: boolean) =>
  [
    'rounded-lg px-4 py-2 text-sm font-semibold transition',
    on ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200',
  ].join(' ')

interface SolutionQuizGameProps<T extends { id: string }, Q extends SolutionQuestion> {
  gameId: string
  title: string
  intro: string
  bank: readonly T[]
  /** Optional difficulty levels; the player can also mix them. */
  levels?: { label: string; hint: string; includes: (item: T) => boolean }[]
  /** A question's id must be the id of its bank item. */
  buildQuestion: (item: T) => Q
  stats: StatsStore
  renderQuestion: (question: Q) => ReactNode
  renderSolution: (question: Q, answer: string, inReview: boolean) => ReactNode
  /** A way to get new questions. What `load` returns must also be in `bank` from then on; it is played at once. */
  more?: { label: string; loadingLabel: string; note: string; load: () => Promise<readonly T[]> }
}

/** A whole English game over a bank of questions: setup screen, then the quiz with full solutions. Unplayed questions come first. */
export default function SolutionQuizGame<T extends { id: string }, Q extends SolutionQuestion>({
  gameId,
  title,
  intro,
  bank: fullBank,
  levels = [],
  buildQuestion,
  stats,
  renderQuestion,
  renderSolution,
  more,
}: SolutionQuizGameProps<T, Q>) {
  const [level, setLevel] = useState<number | null>(null)
  const [source, setSource] = useState<PlaySource>('all')
  const [count, setCount] = useState(10)
  const [timeLimit, setTimeLimit] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [session, setSession] = useState<{ questions: Q[]; key: number } | null>(null)

  const bank = level === null ? fullBank : fullBank.filter(levels[level].includes)
  // read on every render, so a finished session is counted when the player comes back to this screen
  const played = stats.getStats()
  const available = playPool(bank, source, played).length
  const asked = Math.min(count, available)

  const begin = (items: readonly T[]) => {
    if (items.length === 0) return setSession(null)
    setSession((s) => ({ questions: items.map(buildQuestion), key: (s?.key ?? 0) + 1 }))
    window.scrollTo(0, 0)
  }
  async function loadMore() {
    if (!more || loading) return
    setLoading(true)
    setError('')
    try {
      const items = await more.load()
      // a game started while waiting goes on; the new questions are then in the bank for the next one
      setSession((s) => s ?? { questions: items.map(buildQuestion), key: 0 })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not get new questions.')
    } finally {
      setLoading(false)
    }
  }
  const start = () => begin(pickLeastPlayed(bank, source, stats.getStats(), count))

  if (session) {
    return (
      <SolutionQuizRunner
        key={session.key}
        gameId={gameId}
        questions={session.questions}
        timeLimit={timeLimit}
        onAnswer={(q, right) => stats.recordAnswer(q.id, right)}
        renderQuestion={renderQuestion}
        renderSolution={renderSolution}
        onRestart={start}
        onReplay={(missed) => begin(fullBank.filter((item) => missed.some((q) => q.id === item.id)))}
        onExit={() => setSession(null)}
      />
    )
  }

  const sources: { id: PlaySource; label: string }[] = [
    { id: 'all', label: 'All questions' },
    { id: 'missed', label: '✗ Missed last time' },
  ]
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link to="/english" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← English
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">{title}</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">{intro}</p>

      <div className="mt-8 rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
        {levels.length > 0 && (
          <div className="mb-6">
            <h2 className="font-semibold text-slate-800 dark:text-slate-200">Difficulty</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              <button onClick={() => setLevel(null)} aria-pressed={level === null} className={chip(level === null)}>
                All levels
              </button>
              {levels.map((l, i) => (
                <button key={l.label} onClick={() => setLevel(i)} aria-pressed={level === i} className={chip(level === i)}>
                  {l.label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{level === null ? 'A mix of every level.' : levels[level].hint}</p>
          </div>
        )}

        <h2 className="font-semibold text-slate-800 dark:text-slate-200">Questions</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {sources.map((s) => (
            <button key={s.id} onClick={() => setSource(s.id)} aria-pressed={source === s.id} className={chip(source === s.id)}>
              {s.label} ({playPool(bank, s.id, played).length})
            </button>
          ))}
        </div>

        <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">Number of questions</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {COUNTS.map((c) => (
            <button key={c} onClick={() => setCount(c)} aria-pressed={count === c} className={chip(count === c)}>
              {c}
            </button>
          ))}
        </div>

        <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">Time per question</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {TIMES.map((t) => (
            <button key={t} onClick={() => setTimeLimit(t)} aria-pressed={timeLimit === t} className={chip(timeLimit === t)}>
              {t === 0 ? 'No limit' : `${t}s`}
            </button>
          ))}
        </div>

        <button
          onClick={start}
          disabled={available === 0}
          className="mt-8 w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {available === 0 ? 'No missed questions' : `Start · ${asked} ${asked === 1 ? 'question' : 'questions'}`}
        </button>

        {more && (
          <div className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-700" aria-live="polite">
            <button
              onClick={loadMore}
              disabled={loading}
              className="w-full rounded-xl bg-violet-100 px-4 py-3 font-semibold text-violet-800 transition hover:bg-violet-200 disabled:cursor-wait disabled:opacity-70 dark:bg-violet-500/20 dark:text-violet-200 dark:hover:bg-violet-500/30"
            >
              {loading ? more.loadingLabel : more.label}
            </button>
            {error && <p className="mt-2 text-sm text-rose-600 dark:text-rose-400">{error}</p>}
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{more.note}</p>
          </div>
        )}
      </div>
    </div>
  )
}
