import { Link } from 'react-router-dom'
import { USAGE_WORDS } from '../../data/wordUsage'
import { usagePool, usageStats } from '../../lib/wordUsage'
import { useUsageMarks } from './useUsageMarks'

export default function WordUsageHub() {
  const { favorites, learned } = useUsageMarks()
  const marks = { favorites, learned, stats: usageStats.getStats() }
  const size = (source: 'new' | 'learned' | 'favourites' | 'missed') => usagePool(source, marks).length

  const cards = [
    { to: '/english/word-usage/play?from=new', icon: '🎯', title: 'Play new words', description: 'A word and three sentences: find the ones that use it properly. Star the words you want to keep.', cta: `${size('new')} left →` },
    { to: '/english/word-usage/play?from=learned', icon: '🔁', title: 'Revise learned words', description: 'Go over the words you marked as learned. The ones you missed or have not seen for longest come first.', cta: `${size('learned')} words →` },
    { to: '/english/word-usage/play?from=favourites', icon: '⭐', title: 'Play favourites', description: 'A game with only your starred words. You can limit it to the ones you starred recently.', cta: `${size('favourites')} words →` },
    { to: '/english/word-usage/library', icon: '📖', title: 'Word list', description: 'Every word with its meaning, synonyms and right and wrong uses. Search, star and mark as learned.', cta: 'Browse →' },
  ]

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/english" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← English
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Word Usage</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">Identify the sentences in which the given word is used properly, then read why each one is right or wrong.</p>

      <div className="my-8 grid grid-cols-3 gap-3 text-center">
        <Tally label="Learned" value={`${size('learned')} / ${USAGE_WORDS.length}`} />
        <Tally label="★ Favourites" value={String(size('favourites'))} />
        <Tally label="Missed last time" value={String(size('missed'))} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {cards.map((c) => (
          <Link
            key={c.to}
            to={c.to}
            className="group rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700 transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 text-2xl">{c.icon}</div>
            <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-slate-100">{c.title}</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{c.description}</p>
            <div className="mt-4 text-sm font-semibold text-indigo-600 dark:text-indigo-400">{c.cta}</div>
          </Link>
        ))}
      </div>
    </div>
  )
}

function Tally({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white dark:bg-slate-800 px-3 py-3 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
      <div className="text-lg font-bold text-indigo-600 dark:text-indigo-400">{value}</div>
      <div className="text-xs text-slate-500 dark:text-slate-400">{label}</div>
    </div>
  )
}
