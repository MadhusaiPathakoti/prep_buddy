import { SpeakerButton } from '../../components/Pronounce'
import type { ConfusingSet } from '../../data/confusingWords'
import { formatFavoritedDate } from '../../lib/favorites'
import { card, quiet } from '../englishSubject/shared'

interface Props {
  set: ConfusingSet
  isFavorite: boolean
  favoritedAt?: string | null
  onToggle: () => void
  /** Adds a learnt button under the words. */
  learnt?: { isLearnt: boolean; onToggle: () => void }
}

/** One set of confusing words: each word with its meaning and an example, and the trick to tell them apart. */
export default function ConfusingCard({ set, isFavorite, favoritedAt, onToggle, learnt }: Props) {
  return (
    <article className={card}>
      <div className="flex items-start justify-between gap-3">
        <span className="rounded-full bg-sky-100 px-2.5 py-1 text-xs font-semibold text-sky-700 dark:bg-sky-500/20 dark:text-sky-300">{set.same ? 'Same sound' : 'Look or sound alike'}</span>
        <button
          type="button"
          onClick={onToggle}
          aria-pressed={isFavorite}
          className={`shrink-0 rounded-full px-3 py-1 text-sm font-semibold transition ${isFavorite ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300'}`}
        >
          {isFavorite ? '★ Favourite' : '☆ Add to favourites'}
        </button>
      </div>
      <div className="mt-4 space-y-3">
        {set.words.map((w) => (
          <div key={w.word} className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-900/40">
            <h3 className="flex flex-wrap items-center gap-2 text-xl font-bold text-slate-900 dark:text-slate-100">
              {w.word}
              <SpeakerButton word={w.word} />
              <span className="text-sm font-normal italic text-slate-500 dark:text-slate-400">{w.pos}</span>
            </h3>
            <p className="mt-1 text-slate-700 dark:text-slate-300">{w.meaning}</p>
            <p className={`mt-1 ${quiet}`}>
              {w.example.split(/\[([^\]]+)\]/).map((part, i) =>
                i === 1 ? (
                  <b key={i} className="text-indigo-700 dark:text-indigo-300">
                    {part}
                  </b>
                ) : (
                  part
                ),
              )}
            </p>
          </div>
        ))}
      </div>
      <p className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:bg-amber-500/10 dark:text-amber-200">
        <b>Trick:</b> {set.trick}
      </p>
      {learnt && (
        <button
          type="button"
          aria-pressed={learnt.isLearnt}
          onClick={learnt.onToggle}
          className={`mt-3 w-full rounded-xl px-4 py-2 text-sm font-semibold transition ${learnt.isLearnt ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300' : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200'}`}
        >
          {learnt.isLearnt ? '✓ Learned (tap to undo)' : 'Mark as learned'}
        </button>
      )}
      {isFavorite && favoritedAt && <p className={`mt-3 ${quiet}`}>Added to favourites {formatFavoritedDate(favoritedAt)}</p>}
    </article>
  )
}
