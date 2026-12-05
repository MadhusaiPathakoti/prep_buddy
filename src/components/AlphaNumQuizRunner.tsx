import { useEffect, useRef, useState } from 'react'
import type { AlphaNumQuestion } from '../lib/generators'
import type { CheckResult } from '../lib/types'
import { addSession } from '../lib/storage'
import { formatTime } from '../lib/format'
import Stat from './Stat'
import ReviewList, { type ReviewItem } from './ReviewList'
import withReplayWrong, { type ReplayProps } from './withReplayWrong'
import { ReplayBadge, ReplayWrongButton } from './ReplayWrong'

type Feedback = 'idle' | 'correct' | 'wrong'

interface AlphaNumQuizRunnerProps {
  gameId: string
  questions: AlphaNumQuestion[]
  onExit: () => void
  onRestart: () => void
}

/**
 * Checks a typed answer against the question's target — a single letter for num->alpha
 * questions, or a (possibly negative) number for alpha->num ones. For numbers, waits until
 * as many digits are typed as the target has before judging, so "-2" on the way to "-24"
 * isn't flagged wrong the instant it forms a valid but different number — the same digit-count
 * gate used elsewhere (validateInteger, RatioQuizRunner) for the same reason.
 */
function checkAlphaNum(raw: string, question: AlphaNumQuestion): CheckResult {
  const trimmed = raw.trim()
  if (trimmed === '') return 'incomplete'

  if (question.kind !== 'alpha-to-num') {
    return trimmed.toUpperCase() === question.answer ? 'correct' : 'wrong'
  }

  if (!/^-?\d+$/.test(trimmed)) return 'incomplete'
  const expectedDigits = question.answer.replace('-', '').length
  const typedDigits = trimmed.replace('-', '').length
  if (typedDigits < expectedDigits) return 'incomplete'
  return trimmed === question.answer ? 'correct' : 'wrong'
}

function AlphaNumQuizRunnerBase({ gameId, questions, onExit, onRestart, isReplay = false, onReplayWrong }: AlphaNumQuizRunnerProps & ReplayProps) {
  const [index, setIndex] = useState(0)
  const [input, setInput] = useState('')
  const [correct, setCorrect] = useState(0)
  const [wrongAttempts, setWrongAttempts] = useState(0)
  const [skipped, setSkipped] = useState(0)
  const [feedback, setFeedback] = useState<Feedback>('idle')
  const [revealAnswer, setRevealAnswer] = useState<string | null>(null)
  const [finished, setFinished] = useState(false)
  const [startTime] = useState(() => Date.now())
  const [elapsedMs, setElapsedMs] = useState(0)
  const [reviewItems, setReviewItems] = useState<ReviewItem[]>([])

  const inputRef = useRef<HTMLInputElement>(null)
  const savedRef = useRef(false)

  useEffect(() => {
    if (finished) return
    const id = setInterval(() => setElapsedMs(Date.now() - startTime), 250)
    return () => clearInterval(id)
  }, [finished, startTime])

  useEffect(() => {
    if (!finished && revealAnswer === null) {
      inputRef.current?.focus()
    }
  }, [index, finished, revealAnswer])

  useEffect(() => {
    if (finished && !savedRef.current) {
      savedRef.current = true
      // a replay of the missed questions is practice, not a new session for the stats
      if (isReplay) return
      addSession(gameId, {
        date: new Date().toISOString(),
        correct,
        wrongAttempts,
        skipped,
        total: questions.length,
        timeMs: elapsedMs,
      })
    }
  }, [finished, gameId, isReplay, correct, wrongAttempts, skipped, questions.length, elapsedMs])

  const total = questions.length
  const current = questions[index]

  function recordMiss(skipped: boolean) {
    setReviewItems((items) =>
      items.some((i) => i.id === current.id)
        ? items
        : [...items, { id: current.id, prompt: current.prompt, displayAnswer: current.displayAnswer, skipped }],
    )
  }

  function advance() {
    setInput('')
    setFeedback('idle')
    setRevealAnswer(null)
    if (index + 1 >= total) {
      setFinished(true)
    } else {
      setIndex((i) => i + 1)
    }
  }

  function submit(raw: string) {
    if (feedback !== 'idle' || revealAnswer !== null) return
    const result = checkAlphaNum(raw, current)
    if (result === 'correct') {
      setFeedback('correct')
      setCorrect((c) => c + 1)
      setTimeout(advance, 260)
    } else if (result === 'wrong') {
      setFeedback('wrong')
      setWrongAttempts((w) => w + 1)
      recordMiss(false)
      setTimeout(() => {
        setInput('')
        setFeedback('idle')
      }, 380)
    }
  }

  function handleChange(raw: string) {
    if (feedback !== 'idle' || revealAnswer !== null) return
    const cleaned = current.kind !== 'alpha-to-num' ? raw.replace(/[^a-zA-Z]/g, '').slice(0, 1).toUpperCase() : raw.replace(/[^0-9-]/g, '')
    setInput(cleaned)
    submit(cleaned)
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key !== 'Enter') return
    e.preventDefault()
    if (input.trim() === '') return
    submit(input)
  }

  function handleSkip() {
    if (revealAnswer !== null) return
    setSkipped((s) => s + 1)
    recordMiss(true)
    setRevealAnswer(current.displayAnswer)
    setTimeout(advance, 900)
  }

  if (finished) {
    const accuracy = total > 0 ? Math.round((correct / total) * 1000) / 10 : 0
    const avgMs = total > 0 ? elapsedMs / total : 0
    return (
      <div className="mx-auto max-w-md px-4 py-10">
        <div className="rounded-3xl bg-white dark:bg-slate-800 p-8 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{isReplay ? 'Replay complete' : 'Session complete'}</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{isReplay ? "Here's how you did on the questions you got wrong." : "Here's how you did."}</p>

          <div className="mt-6 grid grid-cols-2 gap-4">
            <Stat label="Accuracy" value={`${accuracy}%`} accent="text-indigo-600 dark:text-indigo-400" />
            <Stat label="Time taken" value={formatTime(elapsedMs)} accent="text-slate-900 dark:text-slate-100" />
            <Stat label="Correct" value={String(correct)} accent="text-emerald-600 dark:text-emerald-400" />
            <Stat label="Skipped" value={String(skipped)} accent="text-amber-600 dark:text-amber-400" />
            <Stat label="Mistakes" value={String(wrongAttempts)} accent="text-rose-600 dark:text-rose-400" />
            <Stat label="Avg / question" value={`${(avgMs / 1000).toFixed(1)}s`} accent="text-slate-900 dark:text-slate-100" />
          </div>

          <ReviewList items={reviewItems} />

          <div className="mt-8 flex flex-col gap-3">
            {onReplayWrong && <ReplayWrongButton count={reviewItems.length} onClick={() => onReplayWrong(reviewItems.map((i) => i.id))} />}
            <button
              onClick={onRestart}
              className="w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99]"
            >
              Practice again
            </button>
            <button
              onClick={onExit}
              className="w-full rounded-xl bg-slate-100 dark:bg-slate-700 px-4 py-3 font-semibold text-slate-700 dark:text-slate-300 transition hover:bg-slate-200 active:scale-[0.99]"
            >
              Change settings
            </button>
          </div>
        </div>
      </div>
    )
  }

  const progressPct = total > 0 ? (index / total) * 100 : 0

  return (
    <div className="mx-auto max-w-md px-4 py-6">
      <div className="mb-4 flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
        <span>
          Question <span className="font-semibold text-slate-700 dark:text-slate-300">{index + 1}</span> / {total}
          <ReplayBadge show={isReplay} />
        </span>
        <span className="font-mono tabular-nums">{formatTime(elapsedMs)}</span>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-600">
        <div
          className="h-full rounded-full bg-indigo-500 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="mt-4 flex justify-center gap-4 text-xs font-medium text-slate-500 dark:text-slate-400">
        <span className="text-emerald-600 dark:text-emerald-400">✓ {correct}</span>
        <span className="text-amber-600 dark:text-amber-400">⏭ {skipped}</span>
        <span className="text-rose-600 dark:text-rose-400">✕ {wrongAttempts}</span>
      </div>

      <div
        className={[
          'mt-8 rounded-3xl bg-white dark:bg-slate-800 p-10 text-center shadow-sm ring-1 transition-colors',
          feedback === 'correct' ? 'ring-emerald-400 animate-pop' : '',
          feedback === 'wrong' ? 'ring-rose-400 animate-shake' : '',
          feedback === 'idle' ? 'ring-slate-200 dark:ring-slate-700' : '',
        ].join(' ')}
      >
        <div className="font-mono text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-4xl">
          {current.prompt}
          {current.kind !== 'opposite' && <span className="text-slate-300 dark:text-slate-600"> = </span>}
        </div>

        {revealAnswer !== null ? (
          <div className="mt-6 text-2xl font-semibold text-amber-600 dark:text-amber-400">{revealAnswer}</div>
        ) : (
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => handleChange(e.target.value)}
            onKeyDown={handleKeyDown}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder={current.kind !== 'alpha-to-num' ? 'A-Z' : 'e.g. -24'}
            className={[
              'mt-6 w-40 rounded-xl border-2 bg-slate-50 dark:bg-slate-800 px-4 py-3 text-center font-mono text-3xl font-bold uppercase text-slate-900 dark:text-slate-100 outline-none transition-colors',
              feedback === 'correct' ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-500/10' : '',
              feedback === 'wrong' ? 'border-rose-400 bg-rose-50 dark:bg-rose-500/10' : '',
              feedback === 'idle' ? 'border-slate-200 dark:border-slate-700 focus:border-indigo-400' : '',
            ].join(' ')}
          />
        )}
      </div>

      <div className="mt-6 flex justify-center">
        <button
          onClick={handleSkip}
          disabled={revealAnswer !== null}
          className="rounded-full bg-slate-100 dark:bg-slate-700 px-6 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300 transition hover:bg-slate-200 disabled:opacity-50"
        >
          Skip →
        </button>
      </div>

      <div className="mt-6 text-center">
        <button onClick={onExit} className="text-sm text-slate-400 dark:text-slate-500 underline-offset-2 hover:text-slate-600 hover:underline">
          End session
        </button>
      </div>
    </div>
  )
}

const AlphaNumQuizRunner = withReplayWrong<AlphaNumQuestion, AlphaNumQuizRunnerProps>(AlphaNumQuizRunnerBase)
export default AlphaNumQuizRunner
