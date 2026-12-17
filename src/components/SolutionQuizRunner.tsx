import { useEffect, useRef, useState, type ReactNode } from 'react'
import { addSession } from '../lib/storage'
import Stat from './Stat'

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E']
const primary = 'w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50'
const secondary = 'w-full rounded-xl bg-slate-100 dark:bg-slate-700 px-4 py-3 font-semibold text-slate-700 dark:text-slate-300 transition hover:bg-slate-200 active:scale-[0.99]'

export interface SolutionQuestion {
  id: string
  options: string[]
  correctIndex: number
}

interface Result<Q> {
  question: Q
  /** Chosen option, or null when the time ran out. */
  picked: number | null
  /** Time taken to answer; reading the solution is not counted. */
  ms: number
}

const totalMs = (results: { ms: number }[]) => results.reduce((sum, r) => sum + r.ms, 0)

interface SolutionQuizRunnerProps<Q extends SolutionQuestion> {
  /** Sessions are saved under this id. */
  gameId: string
  questions: Q[]
  /** Seconds per question; 0 = no limit. */
  timeLimit: number
  onAnswer: (question: Q, right: boolean) => void
  renderQuestion: (question: Q) => ReactNode
  /** `inReview`: shown in the list at the end, where the question itself is not on screen. */
  renderSolution: (question: Q, answer: string, inReview: boolean) => ReactNode
  /** Buttons under each solution, e.g. add to favourites. */
  renderActions?: (question: Q) => ReactNode
  onRestart: () => void
  onReplay: (missed: Q[]) => void
  onExit: () => void
}

/** Multiple-choice quiz that stops after every answer to show the full solution, then reviews the whole session. */
export default function SolutionQuizRunner<Q extends SolutionQuestion>({
  gameId,
  questions,
  timeLimit,
  onAnswer,
  renderQuestion,
  renderSolution,
  renderActions,
  onRestart,
  onReplay,
  onExit,
}: SolutionQuizRunnerProps<Q>) {
  const [results, setResults] = useState<Result<Q>[]>([])
  const [index, setIndex] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(timeLimit)
  const shownAt = useRef(0)

  const finished = index >= questions.length
  const question = questions[Math.min(index, questions.length - 1)]
  const answered: Result<Q> | undefined = results[index]
  const waiting = !finished && !answered

  function answer(picked: number | null) {
    if (!waiting) return
    const right = picked === question.correctIndex
    onAnswer(question, right)
    const next = [...results, { question, picked, ms: Date.now() - shownAt.current }]
    setResults(next)
    if (next.length === questions.length) {
      const correct = next.filter((r) => r.picked === r.question.correctIndex).length
      const skipped = next.filter((r) => r.picked === null).length
      addSession(gameId, { date: new Date().toISOString(), correct, wrongAttempts: next.length - correct - skipped, skipped, total: next.length, timeMs: totalMs(next) })
    }
  }

  const answerRef = useRef(answer)
  useEffect(() => {
    answerRef.current = answer
  })

  useEffect(() => {
    if (!waiting) return
    shownAt.current = Date.now()
    if (timeLimit === 0) return
    const id = setInterval(() => {
      const left = timeLimit - (Date.now() - shownAt.current) / 1000
      setSecondsLeft(Math.max(0, Math.ceil(left)))
      if (left <= 0) {
        clearInterval(id)
        answerRef.current(null)
      }
    }, 200)
    return () => clearInterval(id)
  }, [index, waiting, timeLimit])

  function next() {
    setIndex((i) => i + 1)
    setSecondsLeft(timeLimit)
    window.scrollTo(0, 0)
  }

  if (finished) {
    const missed = results.filter((r) => r.picked !== r.question.correctIndex)
    const correct = results.length - missed.length
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <div className="rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Session complete</h1>
          <div className="mt-4 grid grid-cols-3 gap-3">
            <Stat label="Correct" value={`${correct} / ${results.length}`} accent="text-emerald-600 dark:text-emerald-400" />
            <Stat label="Accuracy" value={`${Math.round((correct / results.length) * 100)}%`} accent="text-slate-900 dark:text-slate-100" />
            <Stat label="Avg / question" value={`${(totalMs(results) / results.length / 1000).toFixed(1)}s`} accent="text-slate-900 dark:text-slate-100" />
          </div>
          <div className="mt-6 flex flex-col gap-3">
            {missed.length > 0 && (
              <button onClick={() => onReplay(missed.map((r) => r.question))} className={primary}>
                Replay the {missed.length} you missed
              </button>
            )}
            <button onClick={onRestart} className={missed.length > 0 ? secondary : primary}>
              Play again
            </button>
            <button onClick={onExit} className={secondary}>
              Change settings
            </button>
          </div>
        </div>

        <h2 className="mt-8 font-semibold text-slate-800 dark:text-slate-200">Review</h2>
        <div className="mt-3 grid gap-4">
          {[...missed, ...results.filter((r) => !missed.includes(r))].map((r) => {
            const right = r.picked === r.question.correctIndex
            const { id, options, correctIndex } = r.question
            return (
              <div key={id} className="rounded-2xl bg-white dark:bg-slate-800 p-5 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
                <p className={['mb-2 text-sm font-semibold', right ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'].join(' ')}>
                  {right ? '✓ You got it right' : r.picked === null ? '✗ Time ran out' : `✗ You chose: (${OPTION_LETTERS[r.picked]}) ${options[r.picked]}`}
                </p>
                {renderSolution(r.question, `(${OPTION_LETTERS[correctIndex]}) ${options[correctIndex]}`, true)}
                {renderActions && <div className="mt-4">{renderActions(r.question)}</div>}
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  const { options, correctIndex } = question
  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <div className="mb-3 flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
        <span>
          Question <span className="font-semibold text-slate-700 dark:text-slate-300">{index + 1}</span> / {questions.length}
        </span>
        {timeLimit > 0 && waiting && (
          <span className={['font-semibold tabular-nums', secondsLeft <= timeLimit * 0.2 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-700 dark:text-slate-300'].join(' ')}>{secondsLeft}s</span>
        )}
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-600">
        <div className="h-full rounded-full bg-indigo-500 transition-all duration-300" style={{ width: `${(results.length / questions.length) * 100}%` }} />
      </div>

      <div className="mt-6 rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
        {renderQuestion(question)}

        <div className="mt-6 flex flex-col gap-2.5">
          {options.map((option, i) => {
            const isKey = !!answered && i === correctIndex
            const isWrongPick = !!answered && i === answered.picked && i !== correctIndex
            return (
              <button
                key={option}
                onClick={() => answer(i)}
                disabled={!!answered}
                className={[
                  'rounded-xl border-2 px-4 py-3 text-left text-sm font-medium transition-colors',
                  isKey ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-300' : '',
                  isWrongPick ? 'border-rose-400 bg-rose-50 dark:bg-rose-500/10 text-rose-800 dark:text-rose-300' : '',
                  !isKey && !isWrongPick ? 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300' : '',
                  !answered ? 'hover:border-indigo-400' : !isKey && !isWrongPick ? 'opacity-50' : '',
                ].join(' ')}
              >
                <span className="mr-1 font-semibold">({OPTION_LETTERS[i]})</span> {option}
              </button>
            )
          })}
        </div>

        {answered && (
          <div className="mt-5">
            {answered.picked === null && <p className="mb-2 text-sm font-semibold text-amber-700 dark:text-amber-400">Time ran out on this one.</p>}
            <div className="rounded-xl bg-indigo-50 dark:bg-indigo-500/10 px-4 py-3">
              {renderSolution(question, `(${OPTION_LETTERS[correctIndex]}) ${options[correctIndex]}`, false)}
            </div>
            {renderActions && <div className="mt-3">{renderActions(question)}</div>}
            <button onClick={next} className={`mt-4 ${primary}`}>
              {index + 1 === questions.length ? 'See results' : 'Next question'}
            </button>
          </div>
        )}
      </div>

      <div className="mt-6 text-center">
        <button onClick={onExit} className="text-sm text-slate-500 dark:text-slate-400 underline-offset-2 hover:underline">
          End session
        </button>
      </div>
    </div>
  )
}
