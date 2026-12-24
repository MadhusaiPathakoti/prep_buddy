import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Stat from '../../../components/Stat'
import { buildRounds, GAMES, shuffle, type GameId, type Round } from '../../../lib/currentAffairs/games'
import { CA_BASE, categoryStyle, formatDay, GAME_ID, getStats, loadDays, recordAnswer, topicKey, topicPath, type CaDay } from '../../../lib/currentAffairs/store'
import { formatTime } from '../../../lib/format'
import { addSession } from '../../../lib/storage'
import ChecklistShell from '../../checklist/ChecklistShell'

const LETTERS = ['A', 'B', 'C', 'D']

export default function CaPlay() {
  const [params] = useSearchParams()
  const game = (GAMES.find((g) => g.id === params.get('game'))?.id ?? 'quiz') as GameId
  const meta = GAMES.find((g) => g.id === game)!
  return (
    <ChecklistShell backTo={CA_BASE} backLabel="Current Affairs" title={`${meta.icon} ${meta.name}`} intro="" signInTitle="Sign in to play your current affairs">
      {(uid) => <Play uid={uid} game={game} />}
    </ChecklistShell>
  )
}

function Play({ uid, game }: { uid: string; game: GameId }) {
  const [params] = useSearchParams()
  const dates = useMemo(() => (params.get('dates') ?? '').split(',').filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)), [params])
  const n = Math.max(0, Number(params.get('n') ?? 20) || 0)
  const wrongOnly = params.get('wrong') === '1'
  const [days, setDays] = useState<CaDay[] | null>(null)
  const [error, setError] = useState('')
  const [rounds, setRounds] = useState<Round[] | null>(null)
  const [gen, setGen] = useState(0)

  useEffect(() => {
    let live = true
    loadDays(uid, dates)
      .then((d) => live && setDays(d))
      .catch((e: unknown) => live && setError(e instanceof Error ? e.message : 'Could not load the days.'))
    return () => {
      live = false
    }
  }, [uid, dates])

  useEffect(() => {
    if (!days) return
    const stats = getStats()
    setRounds(buildRounds(game, days, n, (date, t) => !wrongOnly || (stats[topicKey(date, t.id)]?.wrong ?? 0) > 0))
  }, [days, game, n, wrongOnly])

  if (error) return <p className="rounded-xl bg-rose-50 px-4 py-2 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">{error}</p>
  if (!rounds) return <p className="text-slate-400">Loading…</p>
  const label = !days?.length ? '' : days.length === 1 ? formatDay(days[0].date) : `${days.length} PDFs`
  if (!rounds.length)
    return (
      <p className="text-slate-500">
        Nothing to play for {label || 'this choice'}
        {wrongOnly ? ' among the topics you got wrong' : ''}. {game === 'quiz' && 'Open the day and use “Write quiz”, or try Fact Fill.'}{' '}
        <Link to={CA_BASE} className="font-semibold text-indigo-600">
          Back
        </Link>
      </p>
    )
  return (
    <Runner
      key={gen}
      rounds={rounds}
      label={label}
      onReplay={(rs) => {
        setRounds(rs)
        setGen((g) => g + 1)
      }}
    />
  )
}

function Runner({ rounds, label, onReplay }: { rounds: Round[]; label: string; onReplay: (rounds: Round[]) => void }) {
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [flipped, setFlipped] = useState(false)
  const [results, setResults] = useState<boolean[]>([])
  const [finished, setFinished] = useState(false)
  const [started] = useState(() => Date.now())
  const [elapsed, setElapsed] = useState(0)
  const saved = useRef(false)

  useEffect(() => {
    if (finished) return
    const id = setInterval(() => setElapsed(Date.now() - started), 500)
    return () => clearInterval(id)
  }, [finished, started])

  const round = rounds[index]
  const answered = round.kind === 'mcq' ? picked !== null : results.length > index

  const settle = useCallback(
    (right: boolean) => {
      setResults((r) => [...r, right])
      recordAnswer(topicKey(round.date, round.topic.id), right)
    },
    [round],
  )
  const choose = useCallback(
    (i: number) => {
      if (round.kind !== 'mcq' || picked !== null) return
      setPicked(i)
      settle(i === round.answer)
    },
    [round, picked, settle],
  )
  const next = useCallback(() => {
    if (!answered) return
    if (index + 1 >= rounds.length) setFinished(true)
    else {
      setIndex(index + 1)
      setPicked(null)
      setFlipped(false)
    }
  }, [answered, index, rounds.length])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (finished || e.target instanceof HTMLInputElement) return
      const k = e.key.toLowerCase()
      if (round.kind === 'mcq' && picked === null) {
        const i = ['1', '2', '3', '4'].includes(k) ? Number(k) - 1 : ['a', 'b', 'c', 'd'].indexOf(k)
        if (i >= 0) choose(i)
      } else if (round.kind === 'flash' && !flipped && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault()
        setFlipped(true)
      } else if (answered && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault()
        next()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [round, picked, flipped, answered, choose, next, finished])

  const correct = results.filter(Boolean).length
  const missed = rounds.filter((_, i) => results[i] === false)

  useEffect(() => {
    if (!finished || saved.current) return
    saved.current = true
    addSession(GAME_ID, { date: new Date().toISOString(), correct, wrongAttempts: rounds.length - correct, skipped: 0, total: rounds.length, timeMs: Date.now() - started })
  }, [finished, correct, rounds.length, started])

  if (finished) {
    const pct = Math.round((correct / rounds.length) * 100)
    return (
      <div>
        <p className="text-slate-500 dark:text-slate-400">{label}</p>
        <div className="mt-3 grid grid-cols-3 gap-3">
          <Stat label={rounds[0].kind === 'flash' ? 'Knew' : 'Score'} value={`${correct}/${rounds.length}`} accent="text-indigo-600" />
          <Stat label="Accuracy" value={`${pct}%`} accent={pct >= 70 ? 'text-emerald-600' : 'text-amber-600'} />
          <Stat label="Time" value={formatTime(elapsed)} accent="text-slate-700 dark:text-slate-200" />
        </div>
        {missed.length ? (
          <>
            <h2 className="mt-8 text-lg font-bold text-slate-900 dark:text-slate-100">Revise these</h2>
            <ul className="mt-3 space-y-3">
              {missed.map((r, i) => (
                <li key={i} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
                  <div className="text-xs font-semibold text-slate-400">
                    {formatDay(r.date, { day: 'numeric', month: 'short' })} · {categoryStyle(r.topic.category).icon} {r.topic.category}
                  </div>
                  <div className="mt-1 font-semibold text-slate-900 dark:text-slate-100">{r.kind === 'mcq' ? r.prompt : r.front}</div>
                  <div className="mt-1 text-sm text-emerald-700 dark:text-emerald-400">✓ {r.kind === 'mcq' ? r.options[r.answer] : r.back}</div>
                  <Link to={topicPath(r.date, r.topic.id)} className="mt-2 inline-block rounded-lg bg-amber-50 px-3 py-1.5 text-sm font-semibold text-amber-800 hover:bg-amber-100 dark:bg-amber-500/10 dark:text-amber-300">
                    📖 Revise: {r.topic.headline}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="mt-8 rounded-2xl bg-emerald-50 p-4 font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">Perfect round — every one right! 🎉</p>
        )}
        <div className="mt-8 flex flex-wrap gap-3">
          {missed.length > 0 && (
            <button type="button" onClick={() => onReplay(shuffle(missed))} className="rounded-xl bg-amber-500 px-5 py-2.5 font-semibold text-white hover:bg-amber-600">
              Replay the {missed.length} I missed
            </button>
          )}
          <button type="button" onClick={() => onReplay(shuffle(rounds))} className="rounded-xl bg-indigo-600 px-5 py-2.5 font-semibold text-white hover:bg-indigo-700">
            Play again
          </button>
          <Link to={CA_BASE} className="rounded-xl bg-slate-100 px-5 py-2.5 font-semibold text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200">
            Change game or PDFs
          </Link>
        </div>
      </div>
    )
  }

  const right = results[index]
  const reviseLink = (
    <Link to={topicPath(round.date, round.topic.id)} target="_blank" className="rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-amber-800 ring-1 ring-amber-200 hover:bg-amber-100 dark:bg-slate-900 dark:text-amber-300 dark:ring-amber-500/30">
      📖 Revise this topic ↗
    </Link>
  )
  return (
    <div>
      <div className="flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
        <span>
          {index + 1} / {rounds.length} · {correct} right · {label}
        </span>
        <span>{formatTime(elapsed)}</span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
        <div className="h-full bg-indigo-500 transition-all" style={{ width: `${(index / rounds.length) * 100}%` }} />
      </div>

      <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className={`rounded-full px-2.5 py-0.5 ${categoryStyle(round.topic.category).tone}`}>
            {categoryStyle(round.topic.category).icon} {round.topic.category}
          </span>
          <span className="text-slate-400">{formatDay(round.date, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
        </div>

        {round.kind === 'mcq' ? (
          <>
            {round.context && <div className="mt-3 text-sm font-semibold text-slate-500 dark:text-slate-400">{round.context}</div>}
            <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">{round.prompt}</h2>
            <div className="mt-5 grid gap-3">
              {round.options.map((opt, i) => {
                const state = picked === null ? 'idle' : i === round.answer ? 'right' : i === picked ? 'wrong' : 'dim'
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => choose(i)}
                    disabled={picked !== null}
                    className={[
                      'flex items-center gap-3 rounded-xl px-4 py-3 text-left font-medium ring-1 transition',
                      state === 'idle' && 'bg-white ring-slate-200 hover:bg-indigo-50 hover:ring-indigo-300 dark:bg-slate-900 dark:ring-slate-700 dark:hover:bg-slate-700',
                      state === 'right' && 'bg-emerald-50 text-emerald-800 ring-emerald-400 dark:bg-emerald-500/10 dark:text-emerald-300',
                      state === 'wrong' && 'bg-rose-50 text-rose-800 ring-rose-400 dark:bg-rose-500/10 dark:text-rose-300',
                      state === 'dim' && 'bg-white text-slate-400 ring-slate-100 dark:bg-slate-900 dark:ring-slate-800',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-sm font-bold text-slate-500 dark:bg-slate-700 dark:text-slate-300">{LETTERS[i]}</span>
                    {opt}
                  </button>
                )
              })}
            </div>
            {picked !== null && (
              <div className={`mt-5 rounded-2xl p-4 ${right ? 'bg-emerald-50 dark:bg-emerald-500/10' : 'bg-amber-50 dark:bg-amber-500/10'}`}>
                <div className={`font-bold ${right ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-800 dark:text-amber-300'}`}>{right ? 'Correct!' : `Answer: ${round.options[round.answer]}`}</div>
                {round.explain && <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{round.explain}</p>}
                {!right && <div className="mt-3">{reviseLink}</div>}
                <button type="button" onClick={next} className="mt-4 w-full rounded-xl bg-indigo-600 py-2.5 font-semibold text-white hover:bg-indigo-700">
                  {index + 1 >= rounds.length ? 'See results' : 'Next →'} <span className="text-xs font-normal opacity-70">(Enter)</span>
                </button>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="mt-3 text-sm font-semibold text-slate-500 dark:text-slate-400">{round.topic.headline}</div>
            <h2 className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">{round.front}</h2>
            {!flipped ? (
              <button type="button" onClick={() => setFlipped(true)} className="mt-6 w-full rounded-xl bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700">
                Show answer <span className="text-xs font-normal opacity-70">(Space)</span>
              </button>
            ) : (
              <>
                <div className="mt-5 rounded-2xl bg-indigo-50 p-4 text-lg font-semibold text-indigo-900 dark:bg-indigo-500/10 dark:text-indigo-200">{round.back}</div>
                {!answered ? (
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <button type="button" onClick={() => settle(false)} className="rounded-xl bg-amber-100 py-2.5 font-semibold text-amber-900 hover:bg-amber-200 dark:bg-amber-500/20 dark:text-amber-200">
                      Didn't know
                    </button>
                    <button type="button" onClick={() => settle(true)} className="rounded-xl bg-emerald-600 py-2.5 font-semibold text-white hover:bg-emerald-700">
                      Knew it ✓
                    </button>
                  </div>
                ) : (
                  <>
                    {!right && <div className="mt-3">{reviseLink}</div>}
                    <button type="button" onClick={next} className="mt-4 w-full rounded-xl bg-indigo-600 py-2.5 font-semibold text-white hover:bg-indigo-700">
                      {index + 1 >= rounds.length ? 'See results' : 'Next →'} <span className="text-xs font-normal opacity-70">(Enter)</span>
                    </button>
                  </>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}
