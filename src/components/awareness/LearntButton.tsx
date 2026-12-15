interface LearntButtonProps {
  on: boolean
  onToggle: () => void
}

/** The "✓ Learnt" toggle for a question, next to its star in the question bank and the quiz. */
export default function LearntButton({ on, onToggle }: LearntButtonProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={on}
      title={on ? 'Take it back out of learnt' : 'Mark as learnt'}
      className={[
        'inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition active:scale-95',
        on
          ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300'
          : 'bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-emerald-600 dark:bg-slate-700 dark:text-slate-400',
      ].join(' ')}
    >
      {on ? '✓ Learnt' : 'Mark as learnt'}
    </button>
  )
}
