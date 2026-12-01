import { useCallback, useEffect, useRef, useState } from 'react'
import type { PracticeQuestion } from '../../lib/arithmetic/chapters'
import { formatTime } from '../../lib/format'

const LETTERS = 'ABCDE'

export interface RunnerResult {
  /** The option index picked for each question, or null when it was left unanswered. */
  answers: (number | null)[]
  /** Milliseconds spent on each question (all visits added together). */
  timesMs: number[]
  totalMs: number
}

interface PracticeRunnerProps {
  title: string
  questions: PracticeQuestion[]
  onFinish: (result: RunnerResult) => void
  onExit: () => void
}

/** The practice round: one question at a time, pick an option, move on. Nothing is revealed until the end. */
export default function PracticeRunner({ title, questions, onFinish, onExit }: PracticeRunnerProps) {
  const total = questions.length
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<(number | null)[]>(() => Array(total).fill(null))
  const [startedAt] = useState(() => Date.now())
  const [now, setNow] = useState(() => Date.now())
  const timesRef = useRef<number[]>(Array(total).fill(0))
  const shownAtRef = useRef(0)

  useEffect(() => {
    shownAtRef.current = Date.now()
    const id = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(id)
  }, [])

  /** Adds the time spent on the question being left to its total. */
  const bankTime = useCallback(() => {
    const t = Date.now()
    timesRef.current[index] += t - shownAtRef.current
    shownAtRef.current = t
  }, [index])

  const go = useCallback(
    (to: number) => {
      if (to < 0 || to >= total || to === index) return
      bankTime()
      setIndex(to)
    },
    [bankTime, index, total],
  )

  const finish = useCallback(() => {
    bankTime()
    onFinish({ answers, timesMs: [...timesRef.current], totalMs: Date.now() - startedAt })
  }, [answers, bankTime, onFinish, startedAt])

  const pick = useCallback(
    (option: number) => setAnswers((list) => list.map((a, i) => (i === index ? (a === option ? null : option) : a))),
    [index],
  )

  // A to E choose an option, Enter or the right arrow moves on, the left arrow goes back.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const k = e.key.toUpperCase()
      if (k.length === 1 && LETTERS.includes(k)) pick(LETTERS.indexOf(k))
      else if (e.key === 'ArrowLeft') go(index - 1)
      else if (e.key === 'ArrowRight' || (e.key === 'Enter' && !e.repeat)) {
        if (index + 1 < total) go(index + 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, index, pick, total])

  const q = questions[index]
  const chosen = answers[index]
  const answered = answers.filter((a) => a !== null).length
  const last = index + 1 >= total

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <div className="mb-3 flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
        <span>
          {title} · Question <span className="font-semibold text-slate-700 dark:text-slate-300">{index + 1}</span> / {total}
        </span>
        <span className="font-mono tabular-nums">{formatTime(now - startedAt)}</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-600">
        <div className="h-full rounded-full bg-indigo-500 transition-all duration-300" style={{ width: `${((index + 1) / total) * 100}%` }} />
      </div>

      <div className="mt-5 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700 sm:p-8">
        <p className="whitespace-pre-wrap text-lg font-medium leading-relaxed text-slate-900 dark:text-slate-100">{q.stem}</p>
        <div className="mt-6 space-y-2.5" role="group" aria-label="Answer options">
          {q.options.map((option, i) => (
            <button
              key={i}
              type="button"
              onClick={() => pick(i)}
              aria-pressed={chosen === i}
              className={[
                'flex w-full items-center gap-3 rounded-xl border-2 px-4 py-3 text-left text-base transition',
                chosen === i
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-900 dark:bg-indigo-500/15 dark:text-indigo-100'
                  : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200',
              ].join(' ')}
            >
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${chosen === i ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300'}`}>{LETTERS[i]}</span>
              <span className="min-w-0 flex-1">{option}</span>
            </button>
          ))}
        </div>
        <p className="mt-4 text-xs text-slate-400 dark:text-slate-500">Tip: press A–E to answer and Enter for the next question. Tap your choice again to clear it.</p>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => go(index - 1)}
          disabled={index === 0}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-40 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          ← Back
        </button>
        <span className="text-xs text-slate-400 dark:text-slate-500">
          {answered} of {total} answered
        </span>
        {last ? (
          <button type="button" onClick={finish} className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-500">
            Finish and see results
          </button>
        ) : (
          <button type="button" onClick={() => go(index + 1)} className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500">
            {chosen === null ? 'Skip →' : 'Next →'}
          </button>
        )}
      </div>

      {!last && answered > 0 && (
        <div className="mt-4 text-center">
          <button type="button" onClick={finish} className="text-sm text-slate-500 underline-offset-2 hover:text-slate-700 hover:underline dark:text-slate-400">
            Finish now
          </button>
        </div>
      )}
      <div className="mt-4 text-center">
        <button type="button" onClick={onExit} className="text-sm text-slate-400 underline-offset-2 hover:text-slate-600 hover:underline dark:text-slate-500">
          End session without results
        </button>
      </div>
    </div>
  )
}
