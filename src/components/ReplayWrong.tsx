/** Small pieces shared by every results screen that can replay the questions you got wrong. */

export function ReplayWrongButton({ count, onClick }: { count: number; onClick: () => void }) {
  if (count <= 0) return null
  return (
    <button
      onClick={onClick}
      className="w-full rounded-xl bg-amber-500 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-amber-400 active:scale-[0.99]"
    >
      ↻ Replay the {count === 1 ? 'wrong answer' : `${count} wrong answers`}
    </button>
  )
}

/** Shown beside the question counter while only the missed questions are being replayed. */
export function ReplayBadge({ show }: { show?: boolean }) {
  if (!show) return null
  return (
    <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
      Replay
    </span>
  )
}
