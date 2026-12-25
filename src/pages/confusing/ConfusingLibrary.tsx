import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CONFUSING_SETS } from '../../data/confusingWords'
import { CONFUSING_BANK, CONFUSING_BASE, confusingStore } from '../../lib/englishSubject/confusing'
import { getFavorites, toggleFavorite, type FavoriteMap } from '../../lib/favorites'
import { pillClass } from '../../lib/grammarUi'
import { greyBtn, quiet } from '../englishSubject/shared'
import ConfusingCard from './ConfusingCard'

type FilterId = 'all' | 'favourites' | 'new' | 'learned'
const FILTERS: { id: FilterId; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'favourites', label: '★ Favourites' },
  { id: 'new', label: 'Not learned yet' },
  { id: 'learned', label: 'Learned' },
]
const PAGE = 20
const SORTED = [...CONFUSING_SETS].sort((a, b) => a.words[0].word.localeCompare(b.words[0].word))

export default function ConfusingLibrary() {
  const [filter, setFilter] = useState<FilterId>('all')
  const [query, setQuery] = useState('')
  const [shown, setShown] = useState(PAGE)
  const [favourites, setFavourites] = useState<FavoriteMap>(() => getFavorites(CONFUSING_BANK))
  const [learned, setLearned] = useState(() => confusingStore.getProgress().learned)

  const found = useMemo(() => {
    const q = query.trim().toLowerCase()
    return SORTED.filter((s) => (filter === 'favourites' ? favourites.has(s.id) : filter === 'new' ? !learned[s.id] : filter === 'learned' ? !!learned[s.id] : true)).filter(
      (s) => !q || s.words.some((w) => w.word.toLowerCase().includes(q) || w.meaning.toLowerCase().includes(q)),
    )
  }, [filter, query, favourites, learned])

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to={CONFUSING_BASE} className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
        ← Homophones & Confusing Words
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Word library</h1>
      <div className="mt-6 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={filter === f.id}
            onClick={() => {
              setFilter(f.id)
              setShown(PAGE)
            }}
            className={pillClass(filter === f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>
      <input
        type="search"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setShown(PAGE)
        }}
        placeholder="Search a word or meaning"
        aria-label="Search a word or meaning"
        className="mt-3 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-slate-800 outline-none focus:border-indigo-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
      />
      <p className={`mt-4 ${quiet}`}>
        {found.length} {found.length === 1 ? 'pair' : 'pairs'}
      </p>
      <div className="mt-2 space-y-5">
        {found.slice(0, shown).map((s) => (
          <ConfusingCard
            key={s.id}
            set={s}
            isFavorite={favourites.has(s.id)}
            favoritedAt={favourites.get(s.id)}
            onToggle={() => setFavourites(toggleFavorite(CONFUSING_BANK, s.id))}
            learnt={{ isLearnt: !!learned[s.id], onToggle: () => setLearned((learned[s.id] ? confusingStore.unmarkLearned(s.id) : confusingStore.markLearned(s.id)).learned) }}
          />
        ))}
        {found.length > shown && (
          <button type="button" onClick={() => setShown(shown + PAGE)} className={`w-full ${greyBtn}`}>
            Show {Math.min(PAGE, found.length - shown)} more
          </button>
        )}
        {found.length === 0 && <p className={quiet}>{filter === 'favourites' && !query ? 'No favourites yet. Tap ☆ on a card to save it here.' : 'Nothing matches.'}</p>}
      </div>
    </div>
  )
}
