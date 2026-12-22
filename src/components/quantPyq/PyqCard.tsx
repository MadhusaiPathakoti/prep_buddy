import { useState } from 'react'
import StarButton from '../awareness/StarButton'
import { LearntToggle } from '../awareness/exam/ExamUi'
import { formatFavoritedDate } from '../../lib/favorites'
import { pyqStats } from '../../lib/quantPyq/store'
import { paperName, topicLabel, type PyqQuestion, type PyqTable } from '../../lib/quantPyq/types'

const LETTERS = ['A', 'B', 'C', 'D', 'E']

export function PyqTableView({ table }: { table: PyqTable }) {
  return (
    <div className="mt-3 overflow-x-auto rounded-xl ring-1 ring-slate-200 dark:ring-slate-700">
      {table.caption && <div className="bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 dark:bg-slate-900/40 dark:text-slate-300">{table.caption}</div>}
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-slate-100 text-left dark:bg-slate-900/60">
            {table.head.map((h, i) => (
              <th key={i} className="whitespace-nowrap px-3 py-1.5 font-semibold text-slate-700 dark:text-slate-200">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, r) => (
            <tr key={r} className="border-t border-slate-100 dark:border-slate-700">
              {row.map((cell, c) => (
                <td key={c} className={`whitespace-nowrap px-3 py-1.5 ${c === 0 ? 'font-medium text-slate-700 dark:text-slate-200' : 'tabular-nums text-slate-600 dark:text-slate-300'}`}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Question or passage text: one paragraph per line. */
export function Lines({ text, className = '' }: { text: string; className?: string }) {
  return (
    <div className={`space-y-1 ${className}`}>
      {text.split('\n').map((line, i) => (
        <p key={i}>{line}</p>
      ))}
    </div>
  )
}

export function SolutionView({ text }: { text: string }) {
  return (
    <div className="mt-3 space-y-1.5 rounded-xl bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-700 dark:bg-slate-900/40 dark:text-slate-300">
      <div className="text-xs font-bold uppercase tracking-wide text-slate-400 dark:text-slate-500">Solution</div>
      {text.split('\n').map((line, i) => {
        if (/^shortcut\s*:/i.test(line))
          return (
            <p key={i} className="rounded-lg bg-amber-50 px-3 py-2 text-amber-900 dark:bg-amber-500/10 dark:text-amber-200">
              ⚡ {line}
            </p>
          )
        if (line.startsWith('• '))
          return (
            <div key={i} className="flex gap-2">
              <span aria-hidden="true" className="opacity-50">
                •
              </span>
              <span className="min-w-0">{line.slice(2)}</span>
            </div>
          )
        return <p key={i}>{line}</p>
      })}
    </div>
  )
}

interface Props {
  q: PyqQuestion
  favAt: string | null | undefined
  isFav: boolean
  learntAt: string | undefined
  onFav: () => void
  onLearnt: () => void
  /** Show the answer and solution without asking first. */
  revealAll?: boolean
  /** Hide the shared DI table / passage (the list shows it once above the set). */
  hideData?: boolean
  /** Called once with whether the first pick was right. */
  onAnswered?: (right: boolean) => void
  number?: number
}

/** One previous-year question: pick an option to check it, then read the solution. */
export default function PyqCard({ q, favAt, isFav, learntAt, onFav, onLearnt, revealAll, hideData, onAnswered, number }: Props) {
  const [picked, setPicked] = useState<number | null>(null)
  const [shown, setShown] = useState(false)
  const open = revealAll || shown || picked !== null

  function pick(i: number) {
    if (picked !== null || revealAll || shown) return
    setPicked(i)
    pyqStats.recordAnswer(q.id, i === q.answer)
    onAnswered?.(i === q.answer)
  }

  return (
    <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
          {number !== undefined && <span className="rounded-full bg-slate-900 px-2 py-0.5 text-white dark:bg-slate-100 dark:text-slate-900">Q{number}</span>}
          <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">{paperName(q)}</span>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-600 dark:bg-slate-700 dark:text-slate-300">{topicLabel(q.topic)}</span>
        </div>
        <span className="flex gap-2">
          <LearntToggle on={!!learntAt} onToggle={onLearnt} />
          <StarButton on={isFav} onToggle={onFav} />
        </span>
      </div>

      {!hideData && q.passage && <Lines text={q.passage} className="mt-3 rounded-xl bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-700 dark:bg-slate-900/40 dark:text-slate-300" />}
      {!hideData && q.table && <PyqTableView table={q.table} />}

      <Lines text={q.q} className="mt-3 font-semibold leading-snug text-slate-900 dark:text-slate-100" />

      <ol className="mt-3 space-y-1.5">
        {q.options.map((o, i) => {
          const right = open && i === q.answer
          const wrong = picked === i && i !== q.answer
          return (
            <li key={i}>
              <button
                type="button"
                onClick={() => pick(i)}
                disabled={open}
                className={[
                  'flex w-full gap-3 rounded-xl border px-3 py-2 text-left text-sm transition',
                  right
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-500/50 dark:bg-emerald-500/10 dark:text-emerald-200'
                    : wrong
                      ? 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-500/50 dark:bg-rose-500/10 dark:text-rose-200'
                      : 'border-slate-200 text-slate-700 enabled:hover:border-indigo-300 enabled:hover:bg-indigo-50/50 dark:border-slate-700 dark:text-slate-300 dark:enabled:hover:bg-indigo-500/10',
                ].join(' ')}
              >
                <span className="font-bold text-slate-400 dark:text-slate-500">{LETTERS[i]}</span>
                <span>{o}</span>
                {right && <span className="ml-auto font-bold text-emerald-600 dark:text-emerald-400">✓</span>}
                {wrong && <span className="ml-auto font-bold text-rose-600 dark:text-rose-400">✕</span>}
              </button>
            </li>
          )
        })}
      </ol>

      {picked !== null && (
        <p className={`mt-3 text-sm font-semibold ${picked === q.answer ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
          {picked === q.answer ? 'Correct!' : `Not quite: the answer is ${LETTERS[q.answer]}.`}
        </p>
      )}
      {open ? (
        <SolutionView text={q.solution} />
      ) : (
        <button onClick={() => setShown(true)} className="mt-3 text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
          Show answer &amp; solution
        </button>
      )}
      {(favAt || learntAt) && (
        <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">
          {favAt && `Starred ${formatFavoritedDate(favAt)}`}
          {favAt && learntAt && ' · '}
          {learntAt && `Learnt ${formatFavoritedDate(learntAt)}`}
        </p>
      )}
    </div>
  )
}
