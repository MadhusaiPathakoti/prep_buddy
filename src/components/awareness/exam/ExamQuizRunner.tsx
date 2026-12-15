import { useEffect, useRef, useState } from 'react'
import { examStats, pointsFor, SOURCE_LABEL, TIMED_OUT, type PracticeItem, type PracticeSource } from '../../../lib/awareness/examBank'
import { useExamMarks } from '../../../lib/awareness/useExamBank'
import { formatTime } from '../../../lib/format'
import { addSession } from '../../../lib/storage'
import Stat from '../../Stat'
import StarButton from '../StarButton'
import ExamText from './ExamText'
import { Card, LearntToggle, TopicChip } from './ExamUi'
import { chipClass } from './examStyles'

const LETTERS = ['A', 'B', 'C', 'D', 'E']

const FROM_LABEL: Record<PracticeSource, string> = { fav: '★ Favourite', learnt: '✓ Recently learnt', new: '🆕 New' }

interface Props {
  title: string
  items: PracticeItem[]
  /** The session is saved under this game once every question is answered. */
  gameId: string
  /** Answers given earlier (a resumed daily quiz): question id -> option index. */
  initialPicks?: Record<string, number>
  /** Seconds per question; 0 = no clock. */
  seconds?: number
  onAnswer?: (id: string, picked: number) => void
  onFinish?: (correct: number, total: number) => void
  onExit: () => void
  exitLabel: string
  onRestart?: () => void
}

export default function ExamQuizRunner({ title, items, gameId, initialPicks, seconds = 0, onAnswer, onFinish, onExit, exitLabel, onRestart }: Props) {
  // answers from an earlier visit; a quiz that was already complete opens on its results and is not saved a second time
  const [resumed] = useState(() => {
    const open = items.findIndex((it) => initialPicks?.[it.q.id] === undefined)
    return { index: Math.max(0, open), complete: open === -1 }
  })
  const [picks, setPicks] = useState<Record<string, number>>(() => ({ ...initialPicks }))
  const [index, setIndex] = useState(resumed.index)
  const [finished, setFinished] = useState(resumed.complete)
  const [onlyWrong, setOnlyWrong] = useState(false)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const [points, setPoints] = useState(0)
  const [startTime] = useState(() => Date.now())
  const [elapsedMs, setElapsedMs] = useState(0)
  const [left, setLeft] = useState(seconds)
  const { favorites, learned, toggleFav, toggleLearnt } = useExamMarks()

  const total = items.length
  const { q, from } = items[index]
  const picked = picks[q.id]
  const answered = picked !== undefined
  const correctCount = items.filter((it) => picks[it.q.id] === it.q.answer).length
  const answeredCount = items.filter((it) => picks[it.q.id] !== undefined).length

  useEffect(() => {
    if (finished) return
    const id = setInterval(() => setElapsedMs(Date.now() - startTime), 500)
    return () => clearInterval(id)
  }, [finished, startTime])

  function choose(i: number) {
    if (answered || finished || i >= q.options.length) return
    const right = i === q.answer
    setPicks({ ...picks, [q.id]: i })
    examStats.recordAnswer(q.id, right)
    onAnswer?.(q.id, i)
    if (right) {
      setPoints(points + pointsFor(streak))
      setStreak(streak + 1)
      setBestStreak(Math.max(bestStreak, streak + 1))
    } else setStreak(0)
  }

  function next() {
    if (!answered || finished) return
    if (index + 1 < total) {
      setIndex(index + 1)
      setLeft(seconds)
      return
    }
    const timeMs = Date.now() - startTime
    setElapsedMs(timeMs)
    setFinished(true)
    addSession(gameId, { date: new Date().toISOString(), correct: correctCount, wrongAttempts: total - correctCount, skipped: 0, total, timeMs })
    onFinish?.(correctCount, total)
  }

  // the per-question clock
  const timeUp = useRef(() => {})
  useEffect(() => {
    timeUp.current = () => choose(TIMED_OUT)
  })
  useEffect(() => {
    if (!seconds || answered || finished) return
    const deadline = Date.now() + seconds * 1000
    const id = setInterval(() => {
      const s = Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
      setLeft(s)
      if (s === 0) {
        clearInterval(id)
        timeUp.current()
      }
    }, 200)
    return () => clearInterval(id)
  }, [seconds, index, answered, finished])

  // keyboard: 1-5 / A-E answers, Enter or Space moves on
  useEffect(() => {
    if (finished) return
    function onKey(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return
      const target = e.target as HTMLElement | null
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return
      const k = e.key.toLowerCase()
      const i = k.length === 1 ? Math.max('12345'.indexOf(k), 'abcde'.indexOf(k)) : -1
      if (i >= 0) choose(i)
      else if ((e.key === 'Enter' || e.key === ' ') && answered && target?.tagName !== 'BUTTON' && target?.tagName !== 'A') {
        e.preventDefault()
        next()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (finished) {
    const accuracy = total > 0 ? Math.round((correctCount / total) * 100) : 0
    const shown = items.map((it, i) => ({ it, n: i + 1 })).filter(({ it }) => !onlyWrong || picks[it.q.id] !== it.q.answer)
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <Card>
          <div className="text-center text-5xl" aria-hidden="true">
            {accuracy >= 80 ? '🏆' : accuracy >= 50 ? '👍' : '📚'}
          </div>
          <h1 className="mt-2 text-center text-2xl font-bold text-slate-900 dark:text-slate-100">{title}: complete</h1>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Correct" value={`${correctCount}/${total}`} accent="text-emerald-600 dark:text-emerald-400" />
            <Stat label="Accuracy" value={`${accuracy}%`} accent="text-indigo-600 dark:text-indigo-400" />
            {!resumed.complete && (
              <>
                <Stat label={`Points · best streak ${bestStreak}`} value={String(points)} accent="text-amber-600 dark:text-amber-400" />
                <Stat label="Time" value={formatTime(elapsedMs)} accent="text-slate-900 dark:text-slate-100" />
              </>
            )}
          </div>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            {onRestart && (
              <button onClick={onRestart} className="flex-1 rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500">
                Play again
              </button>
            )}
            <button onClick={onExit} className="flex-1 rounded-xl bg-slate-100 px-4 py-3 font-semibold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300">
              {exitLabel}
            </button>
          </div>

          <div className="mb-3 mt-8 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Review: star it to revise, mark it learnt once you know it</h2>
            {correctCount < total && (
              <button onClick={() => setOnlyWrong(!onlyWrong)} aria-pressed={onlyWrong} className={chipClass(onlyWrong)}>
                Only wrong ({total - correctCount})
              </button>
            )}
          </div>
          <div className="space-y-3">
            {shown.map(({ it, n }) => {
              const p = picks[it.q.id]
              const ok = p === it.q.answer
              return (
                <div
                  key={it.q.id}
                  className={['rounded-2xl p-4 ring-1', ok ? 'bg-emerald-50/60 ring-emerald-200 dark:bg-emerald-500/5 dark:ring-emerald-500/30' : 'bg-rose-50/60 ring-rose-200 dark:bg-rose-500/5 dark:ring-rose-500/30'].join(' ')}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Q{n}</span>
                    <span className="flex gap-2">
                      <LearntToggle on={!!learned[it.q.id]} onToggle={() => toggleLearnt(it.q.id)} />
                      <StarButton on={favorites.has(it.q.id)} onToggle={() => toggleFav(it.q.id)} />
                    </span>
                  </div>
                  <ExamText text={it.q.q} className="mt-2 font-semibold text-slate-900 dark:text-slate-100" />
                  {!ok && <p className="mt-2 text-sm font-semibold text-rose-700 dark:text-rose-300">✕ {p === TIMED_OUT ? 'Out of time' : it.q.options[p]}</p>}
                  <p className="mt-1 text-sm font-semibold text-emerald-700 dark:text-emerald-300">✓ {it.q.options[it.q.answer]}</p>
                  {it.q.explain && (
                    <details className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                      <summary className="cursor-pointer font-semibold text-indigo-600 dark:text-indigo-400">Explanation</summary>
                      <ExamText text={it.q.explain} className="mt-2 leading-relaxed" />
                    </details>
                  )}
                </div>
              )
            })}
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <div className="mb-3 flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
        <span>
          {title} · <span className="font-semibold text-slate-700 dark:text-slate-300">{index + 1}</span> / {total}
        </span>
        <span className="font-mono tabular-nums">{formatTime(elapsedMs)}</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-600">
        <div className="h-full rounded-full bg-indigo-500 transition-all duration-300" style={{ width: `${(answeredCount / total) * 100}%` }} />
      </div>
      <div className="mt-3 flex flex-wrap justify-center gap-4 text-xs font-semibold">
        <span className="text-emerald-600 dark:text-emerald-400">✓ {correctCount}</span>
        <span className="text-rose-600 dark:text-rose-400">✕ {answeredCount - correctCount}</span>
        <span className="text-amber-600 dark:text-amber-400">⭐ {points} pts</span>
        {streak > 1 && <span className="text-orange-600 dark:text-orange-400">🔥 {streak} in a row</span>}
        {seconds > 0 && !answered && <span className={left <= 5 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-500 dark:text-slate-400'}>⏳ {left}s</span>}
      </div>

      <Card className="mt-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <TopicChip topic={q.topic} />
            {from && <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-700 dark:text-slate-300">{FROM_LABEL[from]}</span>}
          </div>
          <StarButton on={favorites.has(q.id)} onToggle={() => toggleFav(q.id)} />
        </div>
        <ExamText text={q.q} className="mt-4 font-semibold leading-snug text-slate-900 dark:text-slate-100 sm:text-lg" />

        <div className="mt-5 flex flex-col gap-2.5">
          {q.options.map((option, i) => {
            let cls = 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            if (answered) {
              if (i === q.answer) cls = 'border-emerald-400 bg-emerald-50 text-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-200 animate-pop'
              else if (i === picked) cls = 'border-rose-400 bg-rose-50 text-rose-900 dark:bg-rose-500/10 dark:text-rose-200 animate-shake'
              else cls = 'border-slate-100 bg-slate-50 text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500'
            }
            return (
              <button key={i} onClick={() => choose(i)} disabled={answered} className={`flex items-start gap-3 rounded-xl border-2 px-4 py-3 text-left text-sm font-medium transition-colors ${cls}`}>
                <span className="mt-px flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-500 dark:bg-slate-700 dark:text-slate-300">{LETTERS[i]}</span>
                <span className="flex-1">{option}</span>
                {answered && i === q.answer && <span className="font-bold text-emerald-600 dark:text-emerald-400">✓</span>}
                {answered && i === picked && i !== q.answer && <span className="font-bold text-rose-600 dark:text-rose-400">✕</span>}
              </button>
            )
          })}
        </div>

        {answered && (
          <div className="mt-5 rounded-2xl bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-700 dark:bg-slate-900/40 dark:text-slate-300">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className={['font-bold', picked === q.answer ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'].join(' ')}>
                {picked === q.answer ? '✓ Correct!' : `${picked === TIMED_OUT ? '⏳ Out of time' : '✕ Not quite'}: the answer is ${LETTERS[q.answer]}.`}
              </span>
              <LearntToggle on={!!learned[q.id]} onToggle={() => toggleLearnt(q.id)} />
            </div>
            {q.explain && <ExamText text={q.explain} className="mt-2" />}
            <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">
              {SOURCE_LABEL[q.src]}, p. {q.page}
            </p>
          </div>
        )}
      </Card>

      <div className="mt-5 flex justify-center">
        <button
          onClick={next}
          disabled={!answered}
          className="rounded-xl bg-indigo-600 px-8 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {index + 1 >= total ? 'Finish' : 'Next →'}
        </button>
      </div>
      <p className="mt-2 text-center text-xs text-slate-400 dark:text-slate-500">Press A–E (or 1–5) to answer, Enter for next.</p>
      <div className="mt-4 text-center">
        <button onClick={onExit} className="text-sm text-slate-400 underline-offset-2 hover:text-slate-600 hover:underline dark:text-slate-500">
          Leave quiz
        </button>
      </div>
    </div>
  )
}
