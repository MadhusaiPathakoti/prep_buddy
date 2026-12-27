import type { MissedItem } from '../lib/missedStore'

interface MissedQuestionsProps {
  missed: MissedItem[]
  /** How many the player chose to play in one go. */
  count: number
  secondsEach: number
  disabled: boolean
  onPlay: () => void
}

/** The part of a game's start screen that plays wrong and timed-out questions again; nothing when there are none. */
export default function MissedQuestions({ missed, count, secondsEach, disabled, onPlay }: MissedQuestionsProps) {
  if (missed.length === 0) return null
  const timedOut = missed.filter((m) => m.timedOut).length
  const replayCount = Math.min(count, missed.length)
  return (
    <div className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-700">
      <h2 className="font-semibold text-slate-800 dark:text-slate-200">Missed questions ({missed.length})</h2>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        {missed.length - timedOut} wrong, {timedOut} timed out, from any genre and difficulty. A question leaves this list when you get it right.
      </p>
      <button
        onClick={onPlay}
        disabled={disabled}
        className="mt-3 w-full rounded-xl bg-amber-100 px-4 py-3 font-semibold text-amber-900 transition hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-amber-500/20 dark:text-amber-200 dark:hover:bg-amber-500/30"
      >
        Play {replayCount} missed {replayCount === 1 ? 'question' : 'questions'} · {secondsEach}s each
      </button>
    </div>
  )
}
