import { useEffect, useRef, useState } from 'react'
import type { MCQQuestion } from '../lib/generators'
import { addSession } from '../lib/storage'
import { formatTime } from '../lib/format'
import Stat from './Stat'
import { Phonetic, SpeakerButton } from './Pronounce'
import ReviewList, { type ReviewItem } from './ReviewList'
import withReplayWrong, { type ReplayProps } from './withReplayWrong'
import { ReplayBadge, ReplayWrongButton } from './ReplayWrong'

/** Everything needed to put a quiz back exactly where it was (used when the player leaves to look something up and returns). */
export interface RunnerSnapshot {
  index: number
  eliminated: string[]
  correct: number
  wrongAttempts: number
  skipped: number
  reviewItems: ReviewItem[]
  correctItems: ReviewItem[]
  hintShown: boolean
  /** Time on the clock when the player left — the time spent away is not counted. */
  elapsedMs: number
}

/** How a finished quiz went. */
export interface RunnerResult {
  /** Ids of the questions that were answered wrong at first, or skipped. */
  missedIds: string[]
}

interface MCQQuizRunnerProps {
  gameId: string
  questions: MCQQuestion[]
  onExit: () => void
  onRestart: () => void
  /** When true, a question answered correctly (with no prior wrong attempt) is also listed in the review, below the wrong/skipped ones. */
  showCorrectInReview?: boolean
  /** Adds speaker buttons: `term` next to the question word (with its IPA), `options` next to each answer that is itself a single word. */
  pronounce?: { term?: boolean; options?: boolean }
  /** Resume a quiz from a snapshot instead of starting at question 1. */
  initial?: RunnerSnapshot | null
  /** Adds a button at the top right of each question that hands the question (and a snapshot of the quiz) to the caller. */
  onCheckWithSolver?: (question: MCQQuestion, snapshot: RunnerSnapshot) => void
  solverLabel?: string
  /** Told once when the quiz is finished (not for a replay of the wrong answers). */
  onFinish?: (result: RunnerResult) => void
}

function MCQQuizRunnerBase({ gameId, questions, onExit, onRestart, showCorrectInReview = false, pronounce, initial, onCheckWithSolver, solverLabel = 'Check with solver', onFinish, isReplay = false, onReplayWrong }: MCQQuizRunnerProps & ReplayProps) {
  const [index, setIndex] = useState(() => Math.max(0, Math.min(initial?.index ?? 0, questions.length - 1)))
  const [eliminated, setEliminated] = useState<Set<string>>(() => new Set(initial?.eliminated ?? []))
  const [justCorrect, setJustCorrect] = useState<string | null>(null)
  const [flashWrong, setFlashWrong] = useState<string | null>(null)
  const [hintShown, setHintShown] = useState(initial?.hintShown ?? false)
  const [revealAnswer, setRevealAnswer] = useState(false)
  const [locked, setLocked] = useState(false)
  const [correct, setCorrect] = useState(initial?.correct ?? 0)
  const [wrongAttempts, setWrongAttempts] = useState(initial?.wrongAttempts ?? 0)
  const [skipped, setSkipped] = useState(initial?.skipped ?? 0)
  const [finished, setFinished] = useState(false)
  const [startTime] = useState(() => Date.now() - (initial?.elapsedMs ?? 0))
  const [elapsedMs, setElapsedMs] = useState(initial?.elapsedMs ?? 0)
  const [reviewItems, setReviewItems] = useState<ReviewItem[]>(initial?.reviewItems ?? [])
  const [correctItems, setCorrectItems] = useState<ReviewItem[]>(initial?.correctItems ?? [])

  const savedRef = useRef(false)

  useEffect(() => {
    if (finished) return
    const id = setInterval(() => setElapsedMs(Date.now() - startTime), 250)
    return () => clearInterval(id)
  }, [finished, startTime])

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
      onFinish?.({ missedIds: reviewItems.map((i) => i.id) })
    }
  }, [finished, gameId, isReplay, correct, wrongAttempts, skipped, questions.length, elapsedMs, reviewItems, onFinish])

  const total = questions.length
  const current = questions[index]

  const reviewPrompt = current.instruction ? `${current.instruction}: ${current.term}` : current.term
  // a question with a map (Direction Sense) is reviewed with its story and the drawing
  const reviewMap = { ...(current.map ? { map: current.map, context: current.context } : {}), ...(current.explain ? { explain: current.explain } : {}), ...(current.rankExplain ? { rankExplain: current.rankExplain } : {}), ...(current.ioExplain ? { ioExplain: current.ioExplain } : {}), ...(current.wordExplain ? { wordExplain: current.wordExplain } : {}), ...(current.formExplain ? { formExplain: current.formExplain } : {}) }

  function recordMiss(skipped: boolean) {
    setReviewItems((items) =>
      items.some((i) => i.id === current.id)
        ? items
        : [...items, { id: current.id, prompt: reviewPrompt, displayAnswer: current.correctMeaning, skipped, note: current.explanation, ...reviewMap }],
    )
  }

  /** Only logs a correct-first-try question — one already shown as wrong/skipped stays there rather than also appearing here. */
  function recordCorrect() {
    if (!showCorrectInReview || reviewItems.some((i) => i.id === current.id)) return
    setCorrectItems((items) =>
      items.some((i) => i.id === current.id)
        ? items
        : [...items, { id: current.id, prompt: reviewPrompt, displayAnswer: current.correctMeaning, skipped: false, correct: true, note: current.explanation, ...reviewMap }],
    )
  }

  function advance() {
    if (index + 1 >= total) {
      setFinished(true)
      return
    }
    setIndex((i) => i + 1)
    setEliminated(new Set())
    setJustCorrect(null)
    setFlashWrong(null)
    setHintShown(false)
    setRevealAnswer(false)
    setLocked(false)
  }

  function handleOptionClick(option: string) {
    if (locked || revealAnswer || eliminated.has(option)) return
    if (option === current.correctMeaning) {
      setLocked(true)
      setJustCorrect(option)
      // only a first-try answer counts as correct: one found after eliminating wrong options is already a miss
      if (!reviewItems.some((i) => i.id === current.id)) setCorrect((c) => c + 1)
      recordCorrect()
      setTimeout(advance, 500)
    } else {
      setEliminated((prev) => new Set(prev).add(option))
      setWrongAttempts((w) => w + 1)
      recordMiss(false)
      setFlashWrong(option)
      setTimeout(() => setFlashWrong(null), 300)
    }
  }

  function checkWithSolver() {
    if (!onCheckWithSolver || locked || revealAnswer) return
    onCheckWithSolver(current, { index, eliminated: [...eliminated], correct, wrongAttempts, skipped, reviewItems, correctItems, hintShown, elapsedMs: Date.now() - startTime })
  }

  function handleSkip() {
    if (locked || revealAnswer) return
    setLocked(true)
    setSkipped((s) => s + 1)
    recordMiss(true)
    setRevealAnswer(true)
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
            <Stat label="Correct first try" value={`${correct} / ${total}`} accent="text-emerald-600 dark:text-emerald-400" />
            <Stat label="Skipped" value={String(skipped)} accent="text-amber-600 dark:text-amber-400" />
            <Stat label="Mistakes" value={String(wrongAttempts)} accent="text-rose-600 dark:text-rose-400" />
            <Stat label="Avg / question" value={`${(avgMs / 1000).toFixed(1)}s`} accent="text-slate-900 dark:text-slate-100" />
          </div>

          <ReviewList items={[...reviewItems, ...correctItems]} />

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
    <div className={['mx-auto px-4 py-6', current.context ? 'max-w-xl' : 'max-w-md'].join(' ')}>
      <div className="mb-4 flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
        <span>
          Question <span className="font-semibold text-slate-700 dark:text-slate-300">{index + 1}</span> / {total}
          <ReplayBadge show={isReplay} />
        </span>
        <span className="font-mono tabular-nums">{formatTime(elapsedMs)}</span>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-600">
        <div className="h-full rounded-full bg-indigo-500 transition-all duration-300" style={{ width: `${progressPct}%` }} />
      </div>

      <div className="mt-4 flex justify-center gap-4 text-xs font-medium text-slate-500 dark:text-slate-400">
        <span className="text-emerald-600 dark:text-emerald-400">✓ {correct}</span>
        <span className="text-amber-600 dark:text-amber-400">⏭ {skipped}</span>
        <span className="text-rose-600 dark:text-rose-400">✕ {wrongAttempts}</span>
      </div>

      <div className="mt-8 rounded-3xl bg-white dark:bg-slate-800 p-8 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
        {onCheckWithSolver && (
          <div className="-mt-3 mb-4 flex justify-end">
            <button
              onClick={checkWithSolver}
              disabled={locked || revealAnswer}
              className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200 transition hover:bg-indigo-100 disabled:opacity-50 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-500/40"
            >
              🔍 {solverLabel}
            </button>
          </div>
        )}
        {current.context && (
          <div
            className={[
              'mb-6 whitespace-pre-line rounded-xl bg-slate-50 dark:bg-slate-900/40 px-4 py-3 text-slate-700 dark:text-slate-300',
              current.contextBig
                ? 'break-words text-center font-mono text-xl font-bold leading-loose tracking-widest text-slate-900 dark:text-slate-100 [word-spacing:0.35em]'
                : 'text-left text-sm leading-relaxed',
            ].join(' ')}
          >
            {current.context}
          </div>
        )}
        <div className="text-center">
          {current.image && <img key={current.id} src={current.image} alt="" className="mx-auto mb-4 max-h-60 max-w-full rounded-xl object-contain shadow-sm ring-1 ring-slate-200 dark:ring-slate-700" />}
          {current.instruction && (
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-indigo-500 dark:text-indigo-400">{current.instruction}</div>
          )}
          {pronounce?.term && !current.noPronounce ? (
            <>
              <div className="flex items-center justify-center gap-3">
                <div className="whitespace-pre-line text-2xl font-bold leading-snug tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">{current.term}</div>
                <SpeakerButton key={current.id} word={current.term} />
              </div>
              <Phonetic key={current.id} word={current.term} className="mt-1" />
            </>
          ) : (
            <div
              className={
                current.termLeft
                  ? 'whitespace-pre-line text-left text-base font-medium leading-relaxed text-slate-900 dark:text-slate-100 sm:text-lg'
                  : current.termSmall
                    ? 'whitespace-pre-line text-lg font-semibold leading-relaxed text-slate-900 dark:text-slate-100 sm:text-xl'
                    : 'whitespace-pre-line text-2xl font-bold leading-snug tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl'
              }
            >
              {current.term}
            </div>
          )}

          {!hintShown && !revealAnswer && (
            <button
              onClick={() => setHintShown(true)}
              className="mt-3 rounded-full bg-amber-50 dark:bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300 transition hover:bg-amber-100"
            >
              💡 Show a hint
            </button>
          )}
          {hintShown && <p className="mt-3 text-sm italic text-amber-700 dark:text-amber-300">Hint: {current.hint}</p>}
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          {current.options.map((option) => {
            const isEliminated = eliminated.has(option)
            const isCorrectAnswer = option === current.correctMeaning
            const showAsCorrect = justCorrect === option || (revealAnswer && isCorrectAnswer)
            const showAsWrong = flashWrong === option
            const optionButton = (
              <button
                key={option}
                onClick={() => handleOptionClick(option)}
                disabled={isEliminated || locked || revealAnswer}
                className={[
                  'rounded-xl border-2 px-4 py-3 text-left text-sm font-medium transition-colors',
                  pronounce?.options ? 'min-w-0 flex-1' : '',
                  showAsCorrect ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 animate-pop' : '',
                  showAsWrong ? 'border-rose-400 bg-rose-50 dark:bg-rose-500/10 text-rose-800 dark:text-rose-300 animate-shake' : '',
                  !showAsCorrect && !showAsWrong && isEliminated ? 'border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-300 dark:text-slate-600 line-through' : '',
                  !showAsCorrect && !showAsWrong && !isEliminated ? 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:border-indigo-300 hover:bg-indigo-50' : '',
                ].join(' ')}
              >
                {option}
              </button>
            )
            if (!pronounce?.options) return optionButton
            // The speaker is a sibling (not nested) so hearing a word never counts as picking it.
            return (
              <div key={option} className="flex items-center gap-2">
                {optionButton}
                <SpeakerButton word={option} />
              </div>
            )
          })}
        </div>
      </div>

      <div className="mt-6 flex justify-center">
        <button
          onClick={handleSkip}
          disabled={locked || revealAnswer}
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

/** Pass `replayWrong` to offer a replay of the wrong answers on the results screen. */
const MCQQuizRunner = withReplayWrong<MCQQuestion, MCQQuizRunnerProps>(MCQQuizRunnerBase, false)
export default MCQQuizRunner
