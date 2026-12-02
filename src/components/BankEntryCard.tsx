import { highlightPhrase } from './highlightWord'
import LearnedButton from './LearnedButton'
import { Phonetic, SpeakerButton } from './Pronounce'
import { formatFavoritedDate } from '../lib/favorites'
import { examplesOf, explanationOf, headwordOf, type BankStudy } from '../lib/bankStudy'
import type { BankEntry } from '../lib/types'

function difficultyBadge(d: BankEntry['difficulty']) {
  if (d === 'easy') return 'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
  if (d === 'medium') return 'bg-amber-100 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300'
  return 'bg-rose-100 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300'
}

interface BankEntryCardProps {
  study: Pick<BankStudy, 'swapped' | 'pronounce'>
  entry: BankEntry
  isFavorite?: boolean
  /** ISO time the entry was favourited (shown under the star). */
  favoritedAt?: string | null
  /** When given, a ☆/★ button is shown. */
  onToggleFavorite?: () => void
  /** When given, a "mark as learned" button is shown at the bottom. */
  learned?: { isLearned: boolean; onToggle: () => void }
}

/** Everything about one entry, like the Mnemonic Vocabulary card: the headword, its meaning, a memory hint and two example sentences. */
export default function BankEntryCard({ study, entry, isFavorite = false, favoritedAt, onToggleFavorite, learned }: BankEntryCardProps) {
  const headword = headwordOf(study, entry)
  const examples = examplesOf(entry)
  return (
    <div className="rounded-3xl bg-white dark:bg-slate-800 p-5 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">{headword}</h3>
            {study.pronounce && <SpeakerButton word={headword} />}
            {entry.partOfSpeech && <span className="rounded-full bg-indigo-100 dark:bg-indigo-500/15 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300">{entry.partOfSpeech}</span>}
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${difficultyBadge(entry.difficulty)}`}>{entry.difficulty}</span>
          </div>
          {study.pronounce && <Phonetic word={headword} className="mt-0.5" />}
        </div>
        {onToggleFavorite && (
          <div className="shrink-0 text-right">
            <button
              onClick={onToggleFavorite}
              aria-label={isFavorite ? `Remove ${headword} from favourites` : `Add ${headword} to favourites`}
              aria-pressed={isFavorite}
              className={['text-2xl leading-none transition', isFavorite ? 'text-amber-400 hover:text-amber-500' : 'text-slate-300 dark:text-slate-600 hover:text-amber-300'].join(' ')}
            >
              {isFavorite ? '★' : '☆'}
            </button>
            {isFavorite && <p className="mt-1 text-xs text-amber-500 dark:text-amber-400">{favoritedAt ? `Saved ${formatFavoritedDate(favoritedAt)}` : 'Saved earlier'}</p>}
          </div>
        )}
      </div>

      <p className="mt-3 text-base font-semibold text-slate-800 dark:text-slate-200">{explanationOf(study, entry)}</p>

      {entry.hint && (
        <div className="mt-4 rounded-xl bg-amber-50 dark:bg-amber-500/10 px-4 py-3 ring-1 ring-amber-200/70 dark:ring-amber-500/20">
          <span className="text-xs font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300">💡 Memory hint</span>
          <p className="mt-1 text-sm leading-relaxed text-slate-800 dark:text-slate-200">{entry.hint}</p>
        </div>
      )}

      <div className="mt-4 space-y-2">
        <span className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">{examples.length === 1 ? 'Example' : 'Examples'}</span>
        {examples.length === 0 && <p className="text-xs text-slate-300 dark:text-slate-600">No example sentence yet — try writing your own.</p>}
        {examples.map((s, i) => (
          <p key={i} className="rounded-xl border border-dashed border-slate-200 dark:border-slate-700 px-3 py-2 text-sm italic leading-relaxed text-slate-600 dark:text-slate-300">
            {highlightPhrase(s, headword)}
          </p>
        ))}
      </div>

      {learned && <LearnedButton learned={learned.isLearned} onToggle={learned.onToggle} word={headword} />}
    </div>
  )
}
