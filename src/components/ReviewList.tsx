import type { DirectionMapSpec } from '../lib/directionMap'
import type { StatementExplain } from '../lib/statementExplain'
import DirectionMap from './DirectionMap'
import type { RankingExplain } from '../lib/rankingExplain'
import type { IOExplain } from '../lib/ioExplain'
import type { WordExplain } from '../lib/wordExplain'
import type { WordFormExplain } from '../lib/wordFormExplain'
import InputOutputExplainer from './InputOutputExplainer'
import RankingExplainer from './RankingExplainer'
import StatementExplainer from './StatementExplainer'
import WordExplainer from './WordExplainer'
import WordFormExplainer from './WordFormExplainer'

export interface ReviewItem {
  id: string
  prompt: string
  displayAnswer: string
  skipped: boolean
  /** True for a correctly-answered entry, shown with its own badge. Optional — other callers never set it, so their items keep showing as Wrong/Skipped as before. */
  correct?: boolean
  /** Optional one-line explanation shown under the entry (e.g. the rule behind a series). */
  note?: string
  /** Text between the prompt and the answer in the list. Defaults to " = ". */
  joiner?: string
  /** The situation the prompt refers to (e.g. a walk described in words), shown in small type above the drawing. */
  context?: string
  /** A map of the walk / points, drawn under the entry. */
  map?: DirectionMapSpec
  /** An animated explanation of a statement-and-conclusions question, shown under the entry. */
  explain?: StatementExplain
  /** A visual explanation of a ranking / ordering puzzle, shown under the entry. */
  rankExplain?: RankingExplain
  /** A step-by-step explanation of an input–output puzzle, shown under the entry. */
  ioExplain?: IOExplain
  /** A step-by-step explanation of a word-rearrangement question, shown under the entry. */
  wordExplain?: WordExplain
  /** A step-by-step explanation of a meaningful-words question, shown under the entry. */
  formExplain?: WordFormExplain
}

export default function ReviewList({ items }: { items: ReviewItem[] }) {
  if (items.length === 0) return null
  return (
    <div className="mt-6">
      <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Review these</h3>
      <div
        className={[
          'mt-2 divide-y divide-slate-100 dark:divide-slate-700 overflow-y-auto rounded-2xl bg-slate-50 dark:bg-slate-800',
          // Entries with a worked explanation need more room than a one-line "prompt = answer".
          items.some((i) => i.map || i.explain || i.rankExplain || i.ioExplain || i.wordExplain || i.formExplain) ? 'max-h-[34rem]' : items.some((i) => i.note) ? 'max-h-96' : 'max-h-56',
        ].join(' ')}
      >
        {items.map((item) => (
          <div key={item.id} className="px-4 py-2.5">
          <div className={['flex justify-between gap-3', item.map || item.explain || item.rankExplain || item.ioExplain || item.wordExplain || item.formExplain ? 'items-start' : 'items-center'].join(' ')}>
            <div className="min-w-0">
              {item.context && <p className="mb-1 text-xs italic text-slate-500 dark:text-slate-400">{item.context}</p>}
              <span className={['text-sm font-semibold text-slate-800 dark:text-slate-200', item.explain ? 'block whitespace-pre-line' : ''].join(' ')}>
                {item.prompt}{item.explain ? '\n\nCorrect answer: ' : (item.joiner ?? ' = ')}{item.displayAnswer}
              </span>
              {!item.map && !item.explain && !item.rankExplain && !item.ioExplain && !item.wordExplain && !item.formExplain && item.note && <p className="mt-0.5 whitespace-pre-line text-xs text-slate-500 dark:text-slate-400">{item.note}</p>}
            </div>
            <span
              className={[
                'shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold',
                item.correct ? 'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : item.skipped ? 'bg-amber-100 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300' : 'bg-rose-100 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300',
              ].join(' ')}
            >
              {item.correct ? 'Correct' : item.skipped ? 'Skipped' : 'Wrong'}
            </span>
          </div>
          {/* a map is drawn the full width of the list, with the working under it */}
          {(item.map || item.explain || item.rankExplain || item.ioExplain || item.wordExplain || item.formExplain) && (
            <>
              {item.map && <DirectionMap spec={item.map} />}
              {item.explain && <StatementExplainer spec={item.explain} />}
              {item.rankExplain && <RankingExplainer spec={item.rankExplain} />}
              {item.ioExplain && <InputOutputExplainer spec={item.ioExplain} />}
              {item.wordExplain && <WordExplainer spec={item.wordExplain} />}
              {item.formExplain && <WordFormExplainer spec={item.formExplain} />}
              {item.note && <p className="mt-2 whitespace-pre-line text-xs text-slate-500 dark:text-slate-400">{item.note}</p>}
            </>
          )}
          </div>
        ))}
      </div>
    </div>
  )
}
