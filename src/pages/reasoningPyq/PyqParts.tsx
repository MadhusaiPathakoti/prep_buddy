// Pieces shared by the Reasoning PYQ bank and its practice game: tags, star / learnt buttons, the passage and the
// step-by-step solution.
import { setLearnt, solutionLines, toggleFavourite, type Marks } from '../../lib/reasoningPyq/store'
import { rPaperName, rTopicLabel, type RPyqQuestion } from '../../lib/reasoningPyq/types'

export function PaperTags({ q }: { q: RPyqQuestion }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">{rPaperName(q)}</span>
      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-600 dark:bg-slate-700 dark:text-slate-300">{rTopicLabel(q.topic)}</span>
    </div>
  )
}

export function MarkButtons({ q, marks, compact = false }: { q: RPyqQuestion; marks: Marks; compact?: boolean }) {
  const fav = marks.favourites.has(q.id)
  const learnt = !!marks.learnt[q.id]
  const base = 'inline-flex items-center gap-1 rounded-full border text-xs font-semibold transition ' + (compact ? 'px-2 py-1' : 'px-3 py-1.5')
  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          toggleFavourite(q.id)
        }}
        aria-pressed={fav}
        title={fav ? 'Remove from favourites' : 'Add to favourites'}
        className={
          base +
          (fav
            ? ' border-amber-400 bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
            : ' border-slate-200 text-slate-500 hover:border-amber-400 hover:text-amber-600 dark:border-slate-600 dark:text-slate-400')
        }
      >
        {fav ? '★' : '☆'}
        {!compact && <span>Favourite</span>}
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          setLearnt(q.id, !learnt)
        }}
        aria-pressed={learnt}
        title={learnt ? 'Marked as learnt — click to undo' : 'Mark as learnt'}
        className={
          base +
          (learnt
            ? ' border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
            : ' border-slate-200 text-slate-500 hover:border-emerald-500 hover:text-emerald-600 dark:border-slate-600 dark:text-slate-400')
        }
      >
        {learnt ? '✓' : '○'}
        {!compact && <span>{learnt ? 'Learnt' : 'Mark learnt'}</span>}
      </button>
    </div>
  )
}

export function Passage({ text }: { text: string }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700 ring-1 ring-slate-200 dark:bg-slate-900/60 dark:text-slate-300 dark:ring-slate-700">
      <div className="mb-1 text-xs font-bold uppercase tracking-wide text-slate-400">Directions</div>
      {text.split('\n').map((line, i) => (
        <p key={i} className={line.trim().startsWith('•') ? 'pl-3' : 'mt-1 first:mt-0'}>
          {line}
        </p>
      ))}
    </div>
  )
}

export function QuestionText({ text }: { text: string }) {
  return (
    <div className="text-base font-medium leading-relaxed text-slate-900 dark:text-slate-100 sm:text-lg">
      {text.split('\n').map((line, i) => (
        <p key={i} className={/^(statements?|conclusions?|input|step)\b/i.test(line.trim()) ? 'mt-2 font-semibold first:mt-0' : ''}>
          {line}
        </p>
      ))}
    </div>
  )
}

/** The worked solution: numbered steps, bullets indented, and the exam tip in its own box; then the final arrangement. */
export function Solution({ q }: { q: RPyqQuestion }) {
  const lines = solutionLines(q.solution)
  let n = 0
  return (
    <div className="rounded-2xl bg-white p-5 ring-1 ring-indigo-200 dark:bg-slate-800 dark:ring-indigo-500/30">
      <h3 className="text-sm font-bold uppercase tracking-wide text-indigo-600 dark:text-indigo-300">Step-by-step solution</h3>
      <ol className="mt-3 space-y-2.5">
        {lines.map((l, i) => {
          if (l.kind === 'tip')
            return (
              <li key={i} className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:bg-amber-500/10 dark:text-amber-200">
                <span className="font-bold">💡 Exam tip: </span>
                {l.text}
              </li>
            )
          if (l.kind === 'bullet')
            return (
              <li key={i} className="ml-9 list-disc text-sm text-slate-700 dark:text-slate-300">
                {l.text}
              </li>
            )
          n++
          return (
            <li key={i} className="flex gap-3 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">{n}</span>
              <span>{l.text}</span>
            </li>
          )
        })}
      </ol>
      {q.grid && (
        <div className="mt-4">
          <div className="text-xs font-bold uppercase tracking-wide text-slate-400">Final arrangement</div>
          <pre className="mt-1 overflow-x-auto rounded-xl bg-slate-900 p-3 text-xs leading-relaxed text-emerald-200 sm:text-sm">{q.grid}</pre>
        </div>
      )}
    </div>
  )
}
