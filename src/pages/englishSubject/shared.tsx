import { Rich } from '../../study/StudyBlocks'
import type { Pair } from '../../data/englishSubject/types'
import type { Priority } from '../../data/englishSubject/research'
import { diffWords, type Prepared } from '../../lib/englishSubject/session'

export const BASE = '/english/subject'
export const card = 'rounded-3xl bg-white dark:bg-slate-800 p-5 sm:p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700'
export const heading = 'text-xl font-bold text-slate-900 dark:text-slate-100'
export const quiet = 'text-sm text-slate-500 dark:text-slate-400'
export const primaryBtn = 'rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99] disabled:opacity-60'
export const greyBtn = 'rounded-xl bg-slate-100 dark:bg-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 transition hover:bg-slate-200 dark:hover:bg-slate-600 disabled:opacity-60'

const PRIORITY: Record<Priority, string> = {
  'Very high': 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
  High: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
  Medium: 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300',
  'Good to know': 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
}

export function PriorityChip({ priority }: { priority: Priority }) {
  return <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${PRIORITY[priority]}`}>{priority}</span>
}

/** A wrong and a right sentence with the changed words marked, and the reason. */
export function PairCard({ pair, labels = ['Wrong', 'Right'], highlight = true }: { pair: Pair; labels?: [string, string]; highlight?: boolean }) {
  const diff = diffWords(pair)
  const line = (words: { word: string; changed: boolean }[], mark: string) =>
    words.map((w, i) => (
      <span key={i}>
        {i > 0 && ' '}
        {highlight && w.changed ? <mark className={`rounded px-0.5 font-semibold text-inherit ${mark}`}>{w.word}</mark> : w.word}
      </span>
    ))
  return (
    <div className="rounded-2xl bg-slate-50 p-4 text-slate-800 dark:bg-slate-900/40 dark:text-slate-200">
      <p className="flex gap-2">
        <span aria-hidden="true">❌</span>
        <span>
          <span className="sr-only">{labels[0]}: </span>
          {line(diff.wrong, 'bg-rose-200 dark:bg-rose-500/40')}
        </span>
      </p>
      <p className="mt-2 flex gap-2">
        <span aria-hidden="true">✅</span>
        <span>
          <span className="sr-only">{labels[1]}: </span>
          {line(diff.right, 'bg-emerald-200 dark:bg-emerald-500/40')}
        </span>
      </p>
      <p className={`mt-2 ${quiet}`}>
        <span className="font-semibold">Why: </span>
        <Rich text={pair[2]} />
      </p>
    </div>
  )
}

function Stem({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\[\[[^\]]+\]\])/g).map((part, i) =>
        part.startsWith('[[') ? (
          <b key={i} className="font-bold underline decoration-indigo-400 decoration-2 underline-offset-4">
            {part.slice(2, -2)}
          </b>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  )
}

const ASK = {
  error: 'Which part has the grammar error?',
  improve: 'Which option should replace the underlined phrase?',
}
const LETTERS = ['A', 'B', 'C', 'D', 'E']

/** One exam question with its options; after an answer it shows which is right and why. */
export function QuestionView({ item, picked, onPick, revealed = picked !== null }: { item: Prepared; picked: number | null; onPick: (index: number) => void; revealed?: boolean }) {
  const { q, options, answer } = item
  return (
    <div>
      {q.passage && <p className="mb-4 max-h-80 overflow-y-auto whitespace-pre-line rounded-2xl bg-slate-50 p-4 leading-relaxed text-slate-700 dark:bg-slate-900/40 dark:text-slate-300">{q.passage}</p>}
      {q.kind !== 'choose' && <p className={`mb-2 font-semibold ${quiet}`}>{ASK[q.kind]}</p>}
      {q.kind !== 'error' && (
        <p className="whitespace-pre-line text-lg leading-relaxed text-slate-900 dark:text-slate-100">
          <Stem text={q.stem} />
        </p>
      )}
      <div className="mt-4 space-y-2">
        {options.map((option, i) => {
          const state = !revealed ? 'open' : i === answer ? 'right' : i === picked ? 'wrong' : 'other'
          return (
            <button
              key={i}
              type="button"
              disabled={revealed}
              onClick={() => onPick(i)}
              className={[
                'flex w-full items-start gap-3 rounded-xl px-4 py-3 text-left ring-1 transition',
                state === 'open' && 'bg-white text-slate-800 ring-slate-200 hover:bg-indigo-50 hover:ring-indigo-300 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-600 dark:hover:bg-indigo-500/10',
                state === 'right' && 'bg-emerald-50 text-emerald-900 ring-emerald-400 dark:bg-emerald-500/15 dark:text-emerald-200',
                state === 'wrong' && 'bg-rose-50 text-rose-900 ring-rose-400 dark:bg-rose-500/15 dark:text-rose-200',
                state === 'other' && 'bg-white text-slate-400 ring-slate-200 dark:bg-slate-800 dark:text-slate-500 dark:ring-slate-700',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <span className="font-semibold">{LETTERS[i]}</span>
              <span className="min-w-0 flex-1 whitespace-pre-line">{option}</span>
              {state === 'right' && <span className="text-sm font-semibold">✓ Answer</span>}
              {state === 'wrong' && <span className="text-sm font-semibold">✗ Yours</span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}
