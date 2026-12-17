import { highlight } from '../../components/highlightWord'
import { SpeakerButton } from '../../components/Pronounce'
import type { UsageWord } from '../../data/wordUsage'
import { formatFavoritedDate } from '../../lib/favorites'
import { SENTENCE_LABELS, usageConclusion } from '../../lib/wordUsage'
import type { UsageMarksState } from './useUsageMarks'

/** The word's meaning and synonyms, then each sentence marked Correct / Incorrect with the reason, then the conclusion. */
export function UsageSolution({ word, answer, withSentences = false }: { word: UsageWord; answer?: string; withSentences?: boolean }) {
  return (
    <div className="space-y-2.5 text-left text-sm leading-relaxed text-slate-700 dark:text-slate-300">
      {answer && <p className="font-semibold text-slate-900 dark:text-slate-100">Ans: {answer}</p>}
      <p>
        <span className="font-semibold text-slate-900 dark:text-slate-100">
          {word.word} ({word.pos})
        </span>{' '}
        means {word.meaning}.
      </p>
      <p>
        <span className="font-semibold">Synonyms:</span> {word.synonyms.join(', ')}
      </p>
      <ul className="space-y-2">
        {word.sentences.map((s, i) => (
          <li key={s.text}>
            {withSentences && (
              <p className="italic text-slate-600 dark:text-slate-300">
                {SENTENCE_LABELS[i]}. {highlight(s.text, word.word)}
              </p>
            )}
            <p>
              {!withSentences && `${SENTENCE_LABELS[i]}. `}
              <span className={['font-semibold', s.ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'].join(' ')}>
                {s.ok ? 'Correct' : 'Incorrect'}
              </span>{' '}
              – {s.why}
            </p>
          </li>
        ))}
      </ul>
      <p className="font-semibold">{usageConclusion(word)}</p>
    </div>
  )
}

/** Star and "mark as learned" buttons, shown with every solution. */
export function UsageActions({ word, marks }: { word: UsageWord; marks: UsageMarksState }) {
  const starred = marks.favorites.has(word.id)
  const learned = !!marks.learned[word.id]
  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => marks.toggleFavorite(word.id)}
        aria-pressed={starred}
        className={[
          'rounded-xl border-2 px-3 py-2 text-sm font-semibold transition',
          starred
            ? 'border-amber-400 bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300'
            : 'border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:border-amber-400',
        ].join(' ')}
      >
        {starred ? '★ In favourites' : '☆ Add to favourites'}
      </button>
      <button
        onClick={() => marks.toggleLearned(word.id)}
        aria-pressed={learned}
        className={[
          'rounded-xl border-2 px-3 py-2 text-sm font-semibold transition',
          learned
            ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
            : 'border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:border-emerald-500',
        ].join(' ')}
      >
        {learned ? '✓ Learned' : 'Mark as learned'}
      </button>
    </div>
  )
}

/** One word of the bank for the word list. */
export function UsageCard({ word, marks }: { word: UsageWord; marks: UsageMarksState }) {
  const savedAt = marks.favorites.get(word.id)
  return (
    <div className="rounded-2xl bg-white dark:bg-slate-800 p-5 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
      <div className="mb-3 flex items-center gap-2">
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100">{word.word}</h2>
        <SpeakerButton word={word.word} />
        {savedAt && <span className="ml-auto text-xs text-amber-600 dark:text-amber-400">Saved {formatFavoritedDate(savedAt)}</span>}
      </div>
      <UsageSolution word={word} withSentences />
      <div className="mt-4">
        <UsageActions word={word} marks={marks} />
      </div>
    </div>
  )
}
