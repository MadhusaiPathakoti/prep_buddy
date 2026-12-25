import { useState } from 'react'
import { Link } from 'react-router-dom'
import { SpeakerButton } from '../../components/Pronounce'
import { DICT_BASE, pictureUrl, type DictEntry } from '../../lib/dictionary'
import { formatFavoritedDate } from '../../lib/favorites'
import { card, greyBtn, quiet } from '../englishSubject/shared'

const label = 'text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400'

/** The memory picture: drawn on first use, which can take half a minute, and kept after that. */
function Picture({ entry }: { entry: DictEntry }) {
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading')
  const [attempt, setAttempt] = useState(0)
  return (
    <div className="relative mx-auto flex aspect-square w-full max-w-64 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-slate-100 text-center dark:bg-slate-900/50 sm:w-56">
      {state !== 'failed' && (
        <img
          key={attempt}
          src={pictureUrl(entry.word) + (attempt ? `&try=${attempt}` : '')}
          alt={`Cartoon to remember “${entry.word}”`}
          loading="lazy"
          onLoad={() => setState('ready')}
          onError={() => setState('failed')}
          className={`h-full w-full object-cover ${state === 'ready' ? '' : 'opacity-0'}`}
        />
      )}
      {state === 'loading' && <p className={`absolute animate-pulse px-4 ${quiet}`}>🎨 Drawing a picture…</p>}
      {state === 'failed' && (
        <div className="px-4">
          <p className={quiet}>The picture could not be drawn.</p>
          <button
            type="button"
            onClick={() => {
              setAttempt(attempt + 1)
              setState('loading')
            }}
            className={`mt-2 ${greyBtn}`}
          >
            Try again
          </button>
        </div>
      )}
    </div>
  )
}

function Chips({ title, words, tone }: { title: string; words: string[]; tone: string }) {
  return (
    <div>
      <h3 className={label}>{title}</h3>
      {words.length === 0 ? (
        <p className={`mt-1 ${quiet}`}>None in common use</p>
      ) : (
        <ul className="mt-2 flex flex-wrap gap-2">
          {words.map((w) => (
            <li key={w} className={`flex items-center gap-1 rounded-full px-3 py-1 text-sm font-medium ${tone}`}>
              <Link to={`${DICT_BASE}?w=${encodeURIComponent(w)}`} className="hover:underline">
                {w}
              </Link>
              <SpeakerButton word={w} size="sm" />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

interface Props {
  entry: DictEntry
  isFavorite: boolean
  favoritedAt?: string | null
  onToggle: () => void
}

export default function EntryCard({ entry, isFavorite, favoritedAt, onToggle }: Props) {
  return (
    <article className={card}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-extrabold text-slate-900 [overflow-wrap:anywhere] dark:text-slate-100">{entry.word}</h2>
            <SpeakerButton word={entry.word} />
          </div>
          <p className="mt-1 text-slate-600 dark:text-slate-300">
            {entry.ipa && <span className="font-mono">{entry.ipa}</span>}
            {entry.say && <span className={quiet}> · say {entry.say}</span>}
          </p>
          {entry.note && <p className={`mt-1 ${quiet}`}>{entry.note}</p>}
        </div>
        <button
          type="button"
          aria-pressed={isFavorite}
          aria-label={isFavorite ? `Remove ${entry.word} from favourites` : `Add ${entry.word} to favourites`}
          title={isFavorite ? 'Remove from favourites' : 'Add to favourites'}
          onClick={onToggle}
          className={`shrink-0 text-3xl leading-none transition hover:scale-110 ${isFavorite ? 'text-amber-400' : 'text-slate-300 dark:text-slate-600'}`}
        >
          {isFavorite ? '★' : '☆'}
        </button>
      </div>

      <div className="mt-4 flex flex-col gap-5 sm:flex-row">
        <ol className="min-w-0 flex-1 space-y-3">
          {entry.senses.map((s, i) => (
            <li key={i}>
              <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">{s.pos}</span>
              <p className="mt-1 text-slate-800 dark:text-slate-200">{s.meaning}</p>
            </li>
          ))}
        </ol>
        <Picture entry={entry} />
      </div>
      {entry.trick && <p className="mt-4 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 dark:bg-amber-500/10 dark:text-amber-200">💡 {entry.trick}</p>}

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <Chips title="Synonyms" words={entry.synonyms} tone="bg-emerald-50 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-300" />
        <Chips title="Antonyms" words={entry.antonyms} tone="bg-rose-50 text-rose-800 dark:bg-rose-500/10 dark:text-rose-300" />
      </div>

      <h3 className={`mt-5 ${label}`}>Examples</h3>
      <ul className="mt-2 space-y-2">
        {entry.examples.map((e) => (
          <li key={e} className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
            <SpeakerButton word={e.replace(/[[\]]/g, '')} size="sm" className="mt-0.5" />
            <span>
              {e.split(/\[([^\]]+)\]/).map((part, i) => (i % 2 ? <b key={i} className="text-indigo-700 dark:text-indigo-300">{part}</b> : part))}
            </span>
          </li>
        ))}
      </ul>
      {isFavorite && favoritedAt && <p className={`mt-4 ${quiet}`}>★ Added {formatFavoritedDate(favoritedAt)}</p>}
    </article>
  )
}
