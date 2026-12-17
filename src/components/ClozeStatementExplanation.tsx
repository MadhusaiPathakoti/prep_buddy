import { conclusion, ROMAN } from '../lib/clozeStatement'
import type { ClozeStatementBlank } from '../data/clozeStatements'

interface ClozeStatementExplanationProps {
  blank: ClozeStatementBlank
  /** Letter of the correct option as shown on screen, e.g. "b". */
  answerLetter: string
  answerText: string
}

/** Full solution: the answer, what the blank requires, the grammar rule, each word's meaning and verdict, and the conclusion. */
export default function ClozeStatementExplanation({ blank, answerLetter, answerText }: ClozeStatementExplanationProps) {
  return (
    <div className="space-y-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 px-4 py-3 text-left text-sm leading-relaxed text-slate-700 dark:text-slate-300">
      <p className="font-semibold text-slate-900 dark:text-slate-100">
        Ans: ({answerLetter}) {answerText}
      </p>
      <p>The blank requires {blank.needs}</p>
      <p>
        <span className="font-semibold text-indigo-700 dark:text-indigo-300">Grammar rule: </span>
        {blank.grammar}
      </p>
      <ul className="space-y-1.5">
        {blank.words.map((w, i) => (
          <li key={w.text}>
            <span className={['font-semibold', w.fits ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'].join(' ')}>
              ({ROMAN[i]}) {w.text}
            </span>{' '}
            – {w.why}
          </li>
        ))}
      </ul>
      <p>
        {conclusion(blank)}, making <span className="font-semibold">({answerLetter}) correct</span>.
      </p>
    </div>
  )
}
