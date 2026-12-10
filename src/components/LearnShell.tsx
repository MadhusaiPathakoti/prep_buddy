import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

/** The "Learn" screen of a drill: same frame as the Percentage ↔ Degree learn view (a heading, a card of reference material and a button back to the setup). */
export default function LearnShell({ title, intro, children, onDone }: { title: string; intro: string; children: ReactNode; onDone: () => void }) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link to="/maths" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← Maths
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">{title}</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">{intro}</p>
      <div className="mt-8 rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
        {children}
        <button
          onClick={onDone}
          className="mt-8 w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99]"
        >
          Done · Start practicing
        </button>
      </div>
    </div>
  )
}

export function LearnHeading({ children }: { children: ReactNode }) {
  return <h2 className="mt-6 text-sm font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 first:mt-0">{children}</h2>
}

export function LearnButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="shrink-0 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 px-3 py-1.5 text-sm font-semibold text-indigo-600 dark:text-indigo-400 transition hover:bg-indigo-100"
    >
      📖 Learn
    </button>
  )
}
