import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MATH_SECTIONS } from '../../study/math'
import { REASONING_GROUPS } from '../../study/reasoning'
import type { StudyDoc } from '../../study/types'

interface Group {
  id: string
  title: string
  blurb: string
  icon: string
  docs: StudyDoc[]
}

/** Index of a Study Center section: its chapters or game guides, grouped, with a filter box. */
export default function StudyIndex({ kind }: { kind: 'math' | 'reasoning' }) {
  const [query, setQuery] = useState('')
  const groups: Group[] = kind === 'math' ? MATH_SECTIONS : REASONING_GROUPS
  const q = query.trim().toLowerCase()
  const shown = groups
    .map((g) => ({ ...g, docs: g.docs.filter((d) => !q || d.title.toLowerCase().includes(q) || d.summary.toLowerCase().includes(q)) }))
    .filter((g) => g.docs.length > 0)

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/study" className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
        ← Study Center
      </Link>
      <div className="mb-6 mt-2">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">{kind === 'math' ? 'Math' : 'Reasoning'}</h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">
          {kind === 'math'
            ? 'The Quant Formulae Book, with the Pythagorean triplets added. Open a chapter to learn it, then use its practice links.'
            : 'A guide for every Reasoning game: how it works, the shortcuts, and worked examples. Open one before you play it.'}
        </p>
      </div>

      {kind === 'math' && (
        <Link
          to="/study/math/handbook"
          className="group mb-6 flex items-center gap-4 rounded-3xl bg-indigo-600 p-5 text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-indigo-700 hover:shadow-md"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-xl">🖨️</div>
          <div className="min-w-0 flex-1">
            <h2 className="font-bold">Full handbook, print or save as PDF</h2>
            <p className="mt-0.5 text-sm text-indigo-100">Every chapter on one page, laid out for printing.</p>
          </div>
          <span className="shrink-0 text-sm font-semibold transition group-hover:translate-x-0.5">Open →</span>
        </Link>
      )}

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={kind === 'math' ? 'Search chapters, e.g. surds, clock, interest' : 'Search guides, e.g. syllogism, digits, family'}
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-indigo-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
      />

      {shown.length === 0 && <p className="mt-8 text-center text-slate-400 dark:text-slate-500">Nothing matches “{query}”.</p>}

      {shown.map((g) => (
        <section key={g.id} className="mt-8">
          <div className="flex items-center gap-2">
            <span className="flex h-8 min-w-8 items-center justify-center rounded-lg bg-indigo-50 px-1.5 text-sm font-bold text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">{g.icon}</span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{g.title}</h2>
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{g.blurb}</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {g.docs.map((d) => (
              <Link
                key={d.id}
                to={`/study/${kind}/${d.id}`}
                className="group rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-md dark:bg-slate-800 dark:ring-slate-700"
              >
                <h3 className="font-bold text-slate-900 dark:text-slate-100">{d.title}</h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{d.summary}</p>
                <span className="mt-3 inline-block text-sm font-semibold text-indigo-600 transition group-hover:translate-x-0.5 dark:text-indigo-400">Read →</span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
