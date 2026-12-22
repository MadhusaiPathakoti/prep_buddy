import { useState } from 'react'
import ExamText from '../awareness/exam/ExamText'
import { LearntToggle } from '../awareness/exam/ExamUi'
import StarButton from '../awareness/StarButton'
import { formatFavoritedDate } from '../../lib/favorites'
import { isRight } from '../../lib/gaPyq/filters'
import { gaPyqStats } from '../../lib/gaPyq/store'
import { gaPaperName, gaTopic, type GaQuestion } from '../../lib/gaPyq/types'

export const LETTERS = ['A', 'B', 'C', 'D', 'E']

/** Exam-and-year and topic chips. */
export function GaPyqChips({ q, number }: { q: GaQuestion; number?: number }) {
  const t = gaTopic(q.topic)
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
      {number !== undefined && <span className="rounded-full bg-slate-900 px-2 py-0.5 text-white dark:bg-slate-100 dark:text-slate-900">Q{number}</span>}
      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">{gaPaperName(q)}</span>
      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-600 dark:bg-slate-700 dark:text-slate-300">
        <span aria-hidden="true">{t.icon}</span> {t.label}
      </span>
    </div>
  )
}

/** The options as answer buttons: right / wrong colouring once `picked` is set or `open`. */
export function GaOptions({ q, picked, open, onPick }: { q: GaQuestion; picked: number | null; open: boolean; onPick?: (i: number) => void }) {
  return (
    <ol className="mt-3 space-y-1.5">
      {q.options.map((o, i) => {
        const right = open && i === q.answer
        const wrong = open && picked === i && i !== q.answer
        return (
          <li key={i}>
            <button
              type="button"
              onClick={() => onPick?.(i)}
              disabled={open || !onPick}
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
  )
}

/** Explanation box, with the "as at" note for facts that change over time. */
export function GaExplain({ q }: { q: GaQuestion }) {
  return (
    <div className="mt-3 rounded-xl bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-700 dark:bg-slate-900/40 dark:text-slate-300">
      <ExamText text={q.explain} />
      {q.asOf && <p className="mt-2 text-xs font-semibold text-amber-700 dark:text-amber-300">🕒 Answer as at the paper ({q.asOf}); it may have changed since.</p>}
    </div>
  )
}

interface Props {
  q: GaQuestion
  favAt: string | null | undefined
  isFav: boolean
  learntAt: string | undefined
  onFav: () => void
  onLearnt: () => void
  /** Show the answer without asking first. */
  revealAll?: boolean
}

/** One previous-year question in the bank: pick an option to be judged (recorded), or just reveal the answer. */
export default function GaPyqCard({ q, favAt, isFav, learntAt, onFav, onLearnt, revealAll }: Props) {
  const [picked, setPicked] = useState<number | null>(null)
  const [shown, setShown] = useState(false)
  const open = !!revealAll || shown || picked !== null

  function pick(i: number) {
    if (open) return
    setPicked(i)
    gaPyqStats.recordAnswer(q.id, isRight(q, i))
  }

  return (
    <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <GaPyqChips q={q} />
        <span className="flex gap-2">
          <LearntToggle on={!!learntAt} onToggle={onLearnt} />
          <StarButton on={isFav} onToggle={onFav} />
        </span>
      </div>
      <ExamText text={q.q} className="mt-3 font-semibold leading-snug text-slate-900 dark:text-slate-100" />
      <GaOptions q={q} picked={picked} open={open} onPick={pick} />
      {picked !== null && (
        <p className={`mt-3 text-sm font-bold ${isRight(q, picked) ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
          {isRight(q, picked) ? '✓ Correct' : `✕ Not quite — the answer is ${LETTERS[q.answer]}. ${q.options[q.answer]}`}
        </p>
      )}
      {open ? (
        <GaExplain q={q} />
      ) : (
        <button type="button" onClick={() => setShown(true)} className="mt-3 text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
          Show answer
        </button>
      )}
      {(favAt || learntAt) && (
        <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">
          {favAt && `starred ${formatFavoritedDate(favAt)}`}
          {favAt && learntAt && ' · '}
          {learntAt && `learnt ${formatFavoritedDate(learntAt)}`}
        </p>
      )}
    </div>
  )
}
