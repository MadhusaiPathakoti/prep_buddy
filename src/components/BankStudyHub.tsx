import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { getFavorites } from '../lib/favorites'
import type { BankStudy } from '../lib/bankStudy'

interface BankStudyHubProps {
  study: BankStudy
  description: string
  /** Total entries in the bank (shared, so it is fetched). */
  count: () => Promise<number>
  /** The "study the bank" card text. */
  libraryDescription: (count: number | null) => string
  quizDescription: string
  children?: ReactNode
}

/** The hub of a shared bank, laid out like Mnemonic Vocabulary's: progress tallies, then Learn today / Library / Revise / Quiz. */
export default function BankStudyHub({ study, description, count, libraryDescription, quizDescription, children }: BankStudyHubProps) {
  const [total, setTotal] = useState<number | null>(null)
  const [progress] = useState(() => study.learn.getProgress())
  const [favouriteCount] = useState(() => getFavorites(study.bankKey).size)

  useEffect(() => {
    let cancelled = false
    count()
      .then((n) => {
        if (!cancelled) setTotal(n)
      })
      .catch(() => {
        // The count is decoration; the pages themselves show a proper error.
      })
    return () => {
      cancelled = true
    }
  }, [count])

  const learned = Object.keys(progress.learned).length
  const cards = [
    { to: `${study.basePath}/learn`, icon: '🌱', title: 'Learn today', cta: 'Start →', text: `A few random new ${study.nounPlural} a day from across the whole bank. Mark each one learned, and star the ones to keep revising.` },
    { to: `${study.basePath}/library`, icon: '📖', title: 'Study the bank', cta: 'Browse →', text: libraryDescription(total) },
    { to: `${study.basePath}/revise`, icon: '🎯', title: 'Revise favourites', cta: 'Play →', text: `Play a game on the ${study.nounPlural} you starred — pick how recently you saved them.` },
    { to: `${study.basePath}/quiz`, icon: '🏁', title: 'Play the quiz', cta: 'Play →', text: quizDescription },
  ]

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/english" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← English
      </Link>
      <div className="mb-6 mt-2">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">{study.title}</h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">{description}</p>
      </div>

      <div className="mb-8 grid grid-cols-3 gap-3 text-center">
        <Tally label="Learned today" value={String(study.learn.learnedOn(progress))} />
        <Tally label={`${study.nounPlural.charAt(0).toUpperCase()}${study.nounPlural.slice(1)} learned`} value={total ? `${learned} / ${total}` : String(learned)} />
        <Tally label="★ Favourites" value={String(favouriteCount)} />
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
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{c.text}</p>
            <div className="mt-4 text-sm font-semibold text-indigo-600 dark:text-indigo-400 transition group-hover:translate-x-0.5">{c.cta}</div>
          </Link>
        ))}
      </div>

      {children}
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
