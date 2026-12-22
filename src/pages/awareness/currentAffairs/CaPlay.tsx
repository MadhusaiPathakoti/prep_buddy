import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Stat from '../../../components/Stat'
import { shuffle } from '../../../lib/awareness/data'
import { formatTime } from '../../../lib/format'
import { addSession } from '../../../lib/storage'
import {
  categoryStyle,
  clock,
  formatDay,
  GAME_ID,
  getProgress,
  loadDays,
  recordAnswer,
  topicKey,
  topicPath,
  videoAt,
  type CaDay,
  type CaItem,
  type CaQuestion,
} from '../../../lib/currentAffairs/store'

const LETTERS = ['A', 'B', 'C', 'D']

interface Round {
  day: CaDay
  item: CaItem
  q: CaQuestion
  options: string[]
  answer: number
}

/**
 * Picks `n` questions (0 = all) so that topics are spread out: first one question from every topic (in random order), then
 * a second from each, and so on.
 */
function buildRounds(days: CaDay[], n: number): Round[] {
  const perTopic = shuffle(days.flatMap((day) => day.items.map((item) => ({ day, item, qs: shuffle(item.questions) }))))
  const picked: Omit<Round, 'options' | 'answer'>[] = []
  for (let pass = 0; ; pass++) {
    let added = false
    for (const t of perTopic) {
      if (pass < t.qs.length) {
        picked.push({ day: t.day, item: t.item, q: t.qs[pass] })
        added = true
      }
    }
    if (!added) break
  }
  const chosen = n > 0 ? picked.slice(0, n) : picked
  return shuffle(chosen).map((r) => {
    const options = shuffle(r.q.options)
    return { ...r, options, answer: options.indexOf(r.q.options[r.q.answer]) }
  })
}

export default function CaPlay() {
  const [params] = useSearchParams()
  const from = params.get('from') ?? ''
  const to = params.get('to') ?? from
  const n = Math.max(0, Number(params.get('n') ?? 20) || 0)
  const cats = useMemo(() => (params.get('cats') ?? '').split('|').filter(Boolean), [params])
  const wrongOnly = params.get('wrong') === '1'

  const [pool, setPool] = useState<CaDay[] | null>(null)
  useEffect(() => {
    let live = true
    loadDays().then((all) => {
      if (!live) return
      const progress = getProgress()
      setPool(
        all
          .filter((d) => (!from || d.date >= from) && (!to || d.date <= to))
          .map((d) => ({
            ...d,
            items: d.items.filter((it) => (!cats.length || cats.includes(it.category)) && (!wrongOnly || (progress[topicKey(d.date, it.id)]?.wrong ?? 0) > 0)),
          })),
      )
    })
    return () => {
      live = false
    }
  }, [from, to, cats, wrongOnly])

  const [rounds, setRounds] = useState<Round[] | null>(null)
  const [game, setGame] = useState(0)
  useEffect(() => {
    if (pool) setRounds(buildRounds(pool, n))
  }, [pool, n])

  const back = (
    <Link to="/general-awareness/current-affairs" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
      ← Current Affairs
    </Link>
  )
  const label = from === to ? formatDay(from) : `${formatDay(from, { day: 'numeric', month: 'short' })} – ${formatDay(to, { day: 'numeric', month: 'short', year: 'numeric' })}`

  if (!rounds) return <div className="mx-auto max-w-2xl px-4 py-10">{back}</div>
  if (!rounds.length)
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        {back}
        <p className="mt-6 text-slate-500">No questions for {label}{wrongOnly ? ' among the topics you got wrong' : ''}.</p>
      </div>
    )
  return (
    <Runner
      key={game}
      rounds={rounds}
      label={label}
      back={back}
      onReplay={(rs) => {
        setRounds(rs)
        setGame((g) => g + 1)
      }}
    />
  )
}

function Runner({ rounds, label, back, onReplay }: { rounds: Round[]; label: string; back: React.ReactNode; onReplay: (rounds: Round[]) => void }) {
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [answers, setAnswers] = useState<(number | null)[]>([])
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
  const choose = useCallback(
    (i: number) => {
      if (picked !== null || finished) return
      setPicked(i)
      setAnswers((a) => [...a, i])
      recordAnswer(topicKey(round.day.date, round.item.id), i === round.answer)
    },
    [picked, finished, round],
  )
  const next = useCallback(() => {
    if (picked === null) return
    if (index + 1 >= rounds.length) setFinished(true)
    else {
      setIndex(index + 1)
      setPicked(null)
    }
  }, [picked, index, rounds.length])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return
      const k = e.key.toLowerCase()
      const i = ['1', '2', '3', '4'].indexOf(k) >= 0 ? Number(k) - 1 : ['a', 'b', 'c', 'd'].indexOf(k)
      if (i >= 0 && picked === null) choose(i)
      else if ((e.key === 'Enter' || e.key === ' ') && picked !== null) {
        e.preventDefault()
        next()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [choose, next, picked])

  const correct = answers.filter((a, i) => a === rounds[i].answer).length
  const wrongRounds = rounds.filter((r, i) => answers[i] !== undefined && answers[i] !== r.answer)

  useEffect(() => {
    if (!finished || saved.current) return
    saved.current = true
    addSession(GAME_ID, { date: new Date().toISOString(), correct, wrongAttempts: rounds.length - correct, skipped: 0, total: rounds.length, timeMs: Date.now() - started })
  }, [finished, correct, rounds.length, started])

  if (finished) {
    const pct = Math.round((correct / rounds.length) * 100)
    // one revise link per topic, even if two of its questions were missed
    const topics = [...new Map(wrongRounds.map((r) => [topicKey(r.day.date, r.item.id), r])).values()]
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        {back}
        <h1 className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-slate-100">Done · {label}</h1>
        <div className="mt-5 grid grid-cols-3 gap-3">
          <Stat label="Score" value={`${correct}/${rounds.length}`} accent="text-indigo-600" />
          <Stat label="Accuracy" value={`${pct}%`} accent={pct >= 70 ? 'text-emerald-600' : 'text-amber-600'} />
          <Stat label="Time" value={formatTime(elapsed)} accent="text-slate-700 dark:text-slate-200" />
        </div>

        {topics.length > 0 ? (
          <>
            <h2 className="mt-8 text-lg font-bold text-slate-900 dark:text-slate-100">Revise these {topics.length} topics</h2>
            <ul className="mt-3 space-y-3">
              {wrongRounds.map((r, i) => (
                <li key={i} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
                  <div className="text-xs font-semibold text-slate-400">
                    {formatDay(r.day.date, { day: 'numeric', month: 'short' })} · {categoryStyle(r.item.category).icon} {r.item.category}
                  </div>
                  <div className="mt-1 font-semibold text-slate-900 dark:text-slate-100">{r.q.q}</div>
                  <div className="mt-1 text-sm text-emerald-700 dark:text-emerald-400">✓ {r.options[r.answer]}</div>
                  <div className="mt-3 flex flex-wrap gap-2 text-sm">
                    <Link to={topicPath(r.day.date, r.item.id)} className="rounded-lg bg-amber-50 px-3 py-1.5 font-semibold text-amber-800 hover:bg-amber-100 dark:bg-amber-500/10 dark:text-amber-300">
                      📖 Revise: {r.item.headline}
                    </Link>
                    <a href={videoAt(r.day, r.item.startSec)} target="_blank" rel="noreferrer" className="rounded-lg bg-rose-50 px-3 py-1.5 font-semibold text-rose-700 hover:bg-rose-100 dark:bg-rose-500/10 dark:text-rose-300">
                      ▶ {clock(r.item.startSec)}
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="mt-8 rounded-2xl bg-emerald-50 p-4 font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">Perfect round — every answer right! 🎉</p>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          {wrongRounds.length > 0 && (
            <button type="button" onClick={() => onReplay(shuffle(wrongRounds))} className="rounded-xl bg-amber-500 px-5 py-2.5 font-semibold text-white hover:bg-amber-600">
              Replay the {wrongRounds.length} I missed
            </button>
          )}
          <button type="button" onClick={() => onReplay(shuffle(rounds))} className="rounded-xl bg-indigo-600 px-5 py-2.5 font-semibold text-white hover:bg-indigo-700">
            Play again
          </button>
          <Link to="/general-awareness/current-affairs" className="rounded-xl bg-slate-100 px-5 py-2.5 font-semibold text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200">
            Change days
          </Link>
        </div>
      </div>
    )
  }

  const wasRight = picked !== null && picked === round.answer
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      {back}
      <div className="mt-3 flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
        <span>
          {index + 1} / {rounds.length} · {correct} right
        </span>
        <span>{formatTime(elapsed)}</span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
        <div className="h-full bg-indigo-500 transition-all" style={{ width: `${(index / rounds.length) * 100}%` }} />
      </div>

      <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className={`rounded-full px-2.5 py-0.5 ${categoryStyle(round.item.category).tone}`}>
            {categoryStyle(round.item.category).icon} {round.item.category}
          </span>
          <span className="text-slate-400">{formatDay(round.day.date, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
        </div>
        <h2 className="mt-3 text-xl font-bold text-slate-900 dark:text-slate-100">{round.q.q}</h2>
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
          <div className={`mt-5 rounded-2xl p-4 ${wasRight ? 'bg-emerald-50 dark:bg-emerald-500/10' : 'bg-amber-50 dark:bg-amber-500/10'}`}>
            <div className={`font-bold ${wasRight ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-800 dark:text-amber-300'}`}>{wasRight ? 'Correct!' : `Answer: ${round.options[round.answer]}`}</div>
            {round.q.explain && <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{round.q.explain}</p>}
            {!wasRight && (
              <div className="mt-3 flex flex-wrap gap-2 text-sm">
                <Link to={topicPath(round.day.date, round.item.id)} target="_blank" className="rounded-lg bg-white px-3 py-1.5 font-semibold text-amber-800 ring-1 ring-amber-200 hover:bg-amber-100 dark:bg-slate-900 dark:text-amber-300 dark:ring-amber-500/30">
                  📖 Revise this topic ↗
                </Link>
                <a href={videoAt(round.day, round.item.startSec)} target="_blank" rel="noreferrer" className="rounded-lg bg-white px-3 py-1.5 font-semibold text-rose-700 ring-1 ring-rose-200 hover:bg-rose-50 dark:bg-slate-900 dark:text-rose-300 dark:ring-rose-500/30">
                  ▶ Watch from {clock(round.item.startSec)}
                </a>
              </div>
            )}
            <button type="button" onClick={next} className="mt-4 w-full rounded-xl bg-indigo-600 py-2.5 font-semibold text-white hover:bg-indigo-700">
              {index + 1 >= rounds.length ? 'See results' : 'Next →'} <span className="text-xs font-normal opacity-70">(Enter)</span>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
