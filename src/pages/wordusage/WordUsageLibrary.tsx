import { useState } from 'react'
import { Link } from 'react-router-dom'
import FavoriteRecencyChips from '../../components/FavoriteRecencyChips'
import { USAGE_WORDS } from '../../data/wordUsage'
import { USAGE_SOURCES, usagePool, usageStats, type UsageSource } from '../../lib/wordUsage'
import { UsageCard } from './UsageSolution'
import { useUsageMarks } from './useUsageMarks'

const FILTERS: UsageSource[] = ['all', 'favourites', 'learned', 'new', 'missed']
const ALPHABETICAL = [...USAGE_WORDS].sort((a, b) => a.word.localeCompare(b.word))

export default function WordUsageLibrary() {
  const marks = useUsageMarks()
  const [stats] = useState(() => usageStats.getStats())
  const [filter, setFilter] = useState<UsageSource>('all')
  const [recency, setRecency] = useState<number | null>(null)
  const [query, setQuery] = useState('')

  const q = query.trim().toLowerCase()
  const matching = usagePool(filter, { ...marks, stats, recency }, ALPHABETICAL)
  const shown = matching.filter((w) => [w.word, w.meaning, ...w.synonyms].some((t) => t.toLowerCase().includes(q)))
  if (filter === 'favourites') {
    // newest star first
    shown.sort((a, b) => (marks.favorites.get(b.id) ?? '').localeCompare(marks.favorites.get(a.id) ?? ''))
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/english/word-usage" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← Word Usage
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Word list</h1>

      <div className="mt-6 flex flex-wrap gap-2">
        {FILTERS.map((id) => (
          <button
            key={id}
            onClick={() => setFilter(id)}
            aria-pressed={filter === id}
            className={[
              'rounded-lg px-3 py-1.5 text-sm font-semibold transition',
              filter === id ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200',
            ].join(' ')}
          >
            {USAGE_SOURCES.find((s) => s.id === id)!.label}
          </button>
        ))}
      </div>
      {filter === 'favourites' && (
        <div className="mt-3">
          <FavoriteRecencyChips value={recency} onChange={setRecency} compact />
        </div>
      )}
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search word, meaning or synonym"
        aria-label="Search words"
        className="mt-4 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-700 dark:text-slate-300 outline-none focus:border-indigo-400"
      />

      <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
        {shown.length} {shown.length === 1 ? 'word' : 'words'}
      </p>
      <div className="mt-2 grid gap-4">
        {shown.map((w) => (
          <UsageCard key={w.id} word={w} marks={marks} />
        ))}
        {shown.length === 0 && (
          <p className="text-slate-500 dark:text-slate-400">
            {q || (filter === 'favourites' && recency !== null && marks.favorites.size > 0) ? 'No words match.' : USAGE_SOURCES.find((s) => s.id === filter)!.empty}
          </p>
        )}
      </div>
    </div>
  )
}
