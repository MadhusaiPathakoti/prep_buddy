import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Rich from '../../components/awareness/Rich'
import Stat from '../../components/Stat'
import { basePath } from '../../lib/awareness/books'
import { useBook } from '../../lib/awareness/bookContext'
import { buildRounds, CLUES_PER_ROUND, GUESS_GAME_ID, loadClues, pointsFor, ROUND_OPTIONS, type GuessRound, type StateClues } from '../../lib/awareness/guessState'
import { addSession, getSummary } from '../../lib/storage'
import NotFound from '../NotFound'

const card = 'rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700'
const primary = 'rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99]'

export default function GuessState() {
  const book = useBook()
  return book.guessGame ? <Game /> : <NotFound />
}

function Game() {
  const book = useBook()
  const [all, setAll] = useState<StateClues[] | null>(null)
  const [count, setCount] = useState(10)
  const [rounds, setRounds] = useState<GuessRound[] | null>(null)
  const [playKey, setPlayKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    loadClues(book).then((s) => {
      if (!cancelled) setAll(s)
    })
    return () => {
      cancelled = true
    }
  }, [book])

  function start() {
    if (!all) return
    setRounds(buildRounds(all, count))
    setPlayKey((k) => k + 1)
  }

  if (rounds) return <Play key={playKey} rounds={rounds} onAgain={start} onExit={() => setRounds(null)} />

  const summary = getSummary(GUESS_GAME_ID)
  const ready = !!all && all.length >= 4
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link to={basePath(book)} className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← {book.name}
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">🕵️ Guess the State</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">Clues appear one at a time, hardest first. Name the state or union territory from as few as you can.</p>

      <div className={`mt-8 ${card}`}>
        <h2 className="font-semibold text-slate-800 dark:text-slate-200">Scoring</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          5 points if one clue is enough, then one point less for each extra clue. You get one guess per round, and a wrong guess scores nothing.
        </p>
        <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">Rounds</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {ROUND_OPTIONS.map((n) => (
            <button
              key={n}
              onClick={() => setCount(n)}
              aria-pressed={count === n}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${count === n ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300'}`}
            >
              {n}
            </button>
          ))}
        </div>
        {summary.bestAccuracy !== null && <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">Most states guessed in a game: {Math.round(summary.bestAccuracy)}%</p>}
        {all && !ready && <p className="mt-4 rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">Could not load the clues. Reload the page to try again.</p>}
        <button onClick={start} disabled={!ready} className={`mt-8 w-full ${primary} disabled:cursor-not-allowed disabled:opacity-40`}>
          {all ? 'Start' : 'Loading the clues…'}
        </button>
      </div>
    </div>
  )
}

interface Outcome {
  picked: string
  points: number
}

function Play({ rounds, onAgain, onExit }: { rounds: GuessRound[]; onAgain: () => void; onExit: () => void }) {
  const book = useBook()
  const [index, setIndex] = useState(0)
  const [shown, setShown] = useState(1)
  const [outcomes, setOutcomes] = useState<Outcome[]>([])
  const [startTime] = useState(() => Date.now())
  const savedRef = useRef(false)

  const finished = index >= rounds.length
  const correct = outcomes.filter((o, i) => o.picked === rounds[i].state.id).length
  const points = outcomes.reduce((s, o) => s + o.points, 0)

  useEffect(() => {
    if (!finished || savedRef.current) return
    savedRef.current = true
    addSession(GUESS_GAME_ID, { date: new Date().toISOString(), correct, wrongAttempts: rounds.length - correct, skipped: 0, total: rounds.length, timeMs: Date.now() - startTime })
  }, [finished, correct, rounds.length, startTime])

  if (finished) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <div className={card}>
          <h2 className="text-center text-2xl font-bold text-slate-900 dark:text-slate-100">Game over</h2>
          <div className="mt-6 grid grid-cols-2 gap-4">
            <Stat label="Points" value={`${points}/${rounds.length * CLUES_PER_ROUND}`} accent="text-indigo-600 dark:text-indigo-400" />
            <Stat label="States guessed" value={`${correct}/${rounds.length}`} accent="text-emerald-600 dark:text-emerald-400" />
          </div>
          <ul className="mt-6 space-y-2">
            {rounds.map((r, i) => {
              const ok = outcomes[i].picked === r.state.id
              return (
                <li key={r.state.id} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-2.5 text-sm dark:bg-slate-900/40">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    <span className={ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>{ok ? '✓' : '✕'}</span> {r.state.icon} {r.state.title}
                    <span className="ml-2 font-normal text-slate-500 dark:text-slate-400">{ok ? `+${outcomes[i].points}` : `you said ${r.options.find((o) => o.id === outcomes[i].picked)?.title}`}</span>
                  </span>
                  <Link to={`${basePath(book)}/book/${r.state.id}`} className="shrink-0 font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
                    Read →
                  </Link>
                </li>
              )
            })}
          </ul>
          <div className="mt-8 flex flex-col gap-3">
            <button onClick={onAgain} className={primary}>
              Play again
            </button>
            <button onClick={onExit} className="rounded-xl bg-slate-100 px-4 py-3 font-semibold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300">
              Change settings
            </button>
          </div>
        </div>
      </div>
    )
  }

  const round = rounds[index]
  const outcome = outcomes[index] as Outcome | undefined
  const visible = outcome ? round.clues.length : shown

  function pick(id: string) {
    if (outcome) return
    setOutcomes((o) => [...o, { picked: id, points: id === round.state.id ? pointsFor(shown) : 0 }])
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-6">
      <div className="mb-3 flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
        <span>
          Round <span className="font-semibold text-slate-700 dark:text-slate-300">{index + 1}</span> / {rounds.length}
        </span>
        <span className="font-semibold text-indigo-600 dark:text-indigo-400">{points} points</span>
      </div>
      <div className={card}>
        <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100">Which state or union territory is this?</h1>
        <ol className="mt-4 space-y-2" aria-live="polite">
          {round.clues.slice(0, visible).map((c, i) => (
            <li
              key={i}
              className={`flex gap-3 rounded-xl px-3 py-2.5 text-sm ${i < shown ? 'bg-amber-50 text-slate-800 dark:bg-amber-500/10 dark:text-slate-200' : 'bg-slate-50 text-slate-500 dark:bg-slate-900/40 dark:text-slate-400'}`}
            >
              <span className="font-bold text-amber-600 dark:text-amber-400">{i + 1}</span>
              <span>
                <Rich text={c} />
              </span>
            </li>
          ))}
        </ol>
        {!outcome && shown < round.clues.length && (
          <button onClick={() => setShown(shown + 1)} className="mt-3 text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
            Show another clue (a correct guess drops to {pointsFor(shown + 1)})
          </button>
        )}

        <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
          {round.options.map((o) => {
            let cls = 'border-slate-200 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-700'
            if (outcome) {
              if (o.id === round.state.id) cls = 'border-emerald-400 bg-emerald-50 text-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-200'
              else if (o.id === outcome.picked) cls = 'border-rose-400 bg-rose-50 text-rose-900 dark:bg-rose-500/10 dark:text-rose-200'
              else cls = 'border-slate-100 text-slate-400 dark:border-slate-700 dark:text-slate-600'
            }
            return (
              <button key={o.id} onClick={() => pick(o.id)} disabled={!!outcome} className={`rounded-xl border-2 px-4 py-3 text-left text-sm font-semibold transition-colors ${cls}`}>
                {o.title}
              </button>
            )
          })}
        </div>

        {outcome && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <span className={`font-bold ${outcome.points ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
              {outcome.points ? `✓ Correct! +${outcome.points}` : `✕ It was ${round.state.title}`}
            </span>
            <button
              onClick={() => {
                setIndex(index + 1)
                setShown(1)
              }}
              className={primary}
            >
              {index + 1 >= rounds.length ? 'Finish' : 'Next →'}
            </button>
          </div>
        )}
      </div>
      <div className="mt-4 text-center">
        <button onClick={onExit} className="text-sm text-slate-400 underline-offset-2 hover:text-slate-600 hover:underline dark:text-slate-500">
          End game
        </button>
      </div>
    </div>
  )
}
