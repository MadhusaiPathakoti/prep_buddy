import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CONFUSING_SETS } from '../../data/confusingWords'
import { CONFUSING_BANK, CONFUSING_BASE, confusingStore } from '../../lib/englishSubject/confusing'
import { getFavorites } from '../../lib/favorites'
import { card } from '../englishSubject/shared'

const CARDS = [
  { to: 'learn', icon: '🌱', title: 'Learn today', text: '10 random pairs, the same all day. Mark each one learned, and star the ones to keep revising.', cta: 'Start →' },
  { to: 'library', icon: '📖', title: 'Word library', text: 'Browse and search every pair with its meanings, examples, audio and memory trick.', cta: 'Browse →' },
  { to: 'revise', icon: '🎯', title: 'Revise favourites', text: 'Read or take a quiz on the pairs you starred. Choose the dates you added them.', cta: 'Revise →' },
  { to: 'rules', icon: '📐', title: 'Rules and exam practice', text: '12 rules that explain most mix-ups, with exam traps, exam-style questions and new AI questions.', cta: 'Open →' },
]

export default function ConfusingHub() {
  const [progress] = useState(() => confusingStore.getProgress())
  const [favourites] = useState(() => getFavorites(CONFUSING_BANK))
  const tallies = [
    ['Learned today', confusingStore.learnedOn(progress)],
    ['Pairs learned', `${CONFUSING_SETS.filter((s) => progress.learned[s.id]).length} / ${CONFUSING_SETS.length}`],
    ['★ Favourites', CONFUSING_SETS.filter((s) => favourites.has(s.id)).length],
  ]
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/english" className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
        ← English
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Homophones & Confusing Words</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">
        {CONFUSING_SETS.length} sets of words that sound or look alike, such as advice and advise. Each has meanings, examples and a memory trick.
      </p>
      <div className="my-6 grid grid-cols-3 gap-3 text-center">
        {tallies.map(([label, value]) => (
          <div key={label} className="rounded-2xl bg-white px-3 py-3 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
            <div className="text-lg font-bold text-indigo-600 dark:text-indigo-400">{value}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">{label}</div>
          </div>
        ))}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        {CARDS.map((c) => (
          <Link key={c.to} to={`${CONFUSING_BASE}/${c.to}`} className={`group transition hover:-translate-y-0.5 hover:shadow-md ${card}`}>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-2xl dark:bg-indigo-500/10" aria-hidden="true">
              {c.icon}
            </div>
            <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-slate-100">{c.title}</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{c.text}</p>
            <div className="mt-4 text-sm font-semibold text-indigo-600 transition group-hover:translate-x-0.5 dark:text-indigo-400">{c.cta}</div>
          </Link>
        ))}
      </div>
    </div>
  )
}
