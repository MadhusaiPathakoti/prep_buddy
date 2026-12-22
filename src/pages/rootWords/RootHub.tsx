import { Link } from 'react-router-dom'
import { completedOn } from '../../lib/rootWords'
import { Page } from './RootCard'
import { useRoots } from './useRoots'

const CARDS = [
  {
    to: '/english/root-words/learn',
    icon: '🌱',
    title: 'Learn today',
    description: '3 to 5 new roots a day. Each comes with every word built from it: pronunciation, part of speech, usage, three examples, synonyms and antonyms.',
    cta: 'Start →',
  },
  {
    to: '/english/root-words/library',
    icon: '📖',
    title: 'All roots',
    description: 'Search any root or word, filter by completed, favourites or not started, and open a root to see its whole word family.',
    cta: 'Browse →',
  },
  {
    to: '/english/root-words/revise',
    icon: '🎯',
    title: 'Revise roots',
    description: 'A quiz on the roots you completed or starred: pick how recent (last 2 days, 5 days, a week …) and how many questions.',
    cta: 'Play →',
  },
]

function Tally({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white dark:bg-slate-800 px-3 py-4 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
      <div className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">{value}</div>
      <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{label}</div>
    </div>
  )
}

export default function RootHub() {
  const { roots, favorites, progress } = useRoots()
  const ids = new Set(roots?.map((r) => r.id))
  const completed = roots ? Object.keys(progress.learned).filter((id) => ids.has(id)).length : Object.keys(progress.learned).length
  const words = roots ? new Set(roots.flatMap((r) => r.words.map((w) => w.key))).size : null

  return (
    <Page
      title="Root Words"
      intro={`Learn words in families: one Latin or Greek root unlocks many words at once.${roots && words ? ` ${roots.length} roots and ${words} words, taken from Mnemonic Vocab, The Hindu, Vocabulary, Synonyms & Antonyms and Word Usage.` : ''}`}
      back="/english"
      backLabel="English"
    >
      <div className="mb-8 mt-6 grid grid-cols-3 gap-3 text-center">
        <Tally label="Completed today" value={String(completedOn(progress))} />
        <Tally label="Roots completed" value={roots ? `${completed} / ${roots.length}` : String(completed)} />
        <Tally label="★ Favourites" value={String(favorites.size)} />
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        {CARDS.map((c) => (
          <Link key={c.to} to={c.to} className="group rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700 transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 text-2xl">{c.icon}</div>
            <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-slate-100">{c.title}</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{c.description}</p>
            <div className="mt-4 text-sm font-semibold text-indigo-600 dark:text-indigo-400 transition group-hover:translate-x-0.5">{c.cta}</div>
          </Link>
        ))}
      </div>
    </Page>
  )
}
