import { Link } from 'react-router-dom'
import { withinDays } from '../../../lib/gaPyq/filters'
import { GA_PYQ_PATH, useGaPyq, useGaPyqMarks } from '../../../lib/gaPyq/store'
import { GA_EXAMS } from '../../../lib/gaPyq/types'

const back = (
  <Link to="/general-awareness" className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
    ← General Awareness
  </Link>
)

export function GaPyqStatus({ error }: { error: boolean }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      {back}
      {error ? (
        <p className="mt-6 rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">Could not load the questions. Check your connection and reload the page.</p>
      ) : (
        <p className="mt-6 text-slate-400 dark:text-slate-500">Loading previous year questions…</p>
      )}
    </div>
  )
}

const tile = 'rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-md dark:bg-slate-800 dark:ring-slate-700'

export default function GaPyqHub() {
  const { bank, error } = useGaPyq()
  const { favorites, learned } = useGaPyqMarks()
  if (!bank) return <GaPyqStatus error={error} />

  const ids = new Set(bank.map((q) => q.id))
  const favCount = [...favorites.keys()].filter((id) => ids.has(id)).length
  const fav5 = [...favorites.entries()].filter(([id, at]) => ids.has(id) && withinDays(at, 5)).length
  const learntCount = Object.keys(learned).filter((id) => ids.has(id)).length
  const learnt5 = Object.entries(learned).filter(([id, at]) => ids.has(id) && withinDays(at, 5)).length

  const actions = [
    { to: `${GA_PYQ_PATH}/bank`, icon: '📚', title: 'Question bank', text: 'Every question, by exam, year and topic. Answer to check yourself, star it, mark it learnt.' },
    { to: `${GA_PYQ_PATH}/revise?pool=fav&days=5`, icon: '🔁', title: 'Revise recent favourites', text: `Quiz on what you starred in the last 5 days (${fav5} now). Change the pool and window on the next screen.` },
    { to: `${GA_PYQ_PATH}/bank?show=fav`, icon: '★', title: `Favourites (${favCount})`, text: 'Your starred questions, newest first, with a freshness filter.' },
    { to: `${GA_PYQ_PATH}/bank?show=learnt`, icon: '✓', title: `Learnt (${learntCount})`, text: `Questions you marked as learnt (${learnt5} in the last 5 days).` },
  ]

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      {back}
      <div className="mt-3 rounded-3xl bg-gradient-to-br from-amber-500 via-orange-600 to-rose-600 p-6 text-white shadow-md">
        <div className="text-3xl">📝</div>
        <h1 className="mt-2 text-3xl font-extrabold">Previous Year Questions</h1>
        <p className="mt-1 text-white/90">
          General, banking and financial awareness questions recalled from SBI, IBPS and IBPS RRB PO &amp; Clerk Mains papers.{' '}
          <strong>{bank.length.toLocaleString('en-IN')}</strong> questions so far.
        </p>
        <p className="mt-2 text-xs text-white/75">Prelims of these exams have no GA section, so all questions are from Mains. Questions are memory-based, rewritten in our words; each answer key was checked twice.</p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {actions.map((a) => (
          <Link key={a.title} to={a.to} className={tile}>
            <div className="text-2xl">{a.icon}</div>
            <h2 className="mt-2 font-bold text-slate-900 dark:text-slate-100">{a.title}</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{a.text}</p>
          </Link>
        ))}
      </div>

      <h2 className="mt-10 text-lg font-bold text-slate-900 dark:text-slate-100">By exam</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {GA_EXAMS.map((e) => {
          const qs = bank.filter((q) => q.exam === e.id)
          const years = [...new Set(qs.map((q) => q.year))].sort((a, b) => b - a)
          const done = qs.filter((q) => learned[q.id]).length
          return (
            <div key={e.id} className={tile}>
              <Link to={`${GA_PYQ_PATH}/bank?exam=${e.id}`} className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900 dark:text-slate-100">
                  {e.icon} {e.label}
                </span>
                <span className="text-sm text-slate-400">{qs.length}</span>
              </Link>
              {qs.length > 0 && (
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700" title={`${done} of ${qs.length} learnt`}>
                  <div className="h-full bg-emerald-500" style={{ width: `${(100 * done) / qs.length}%` }} />
                </div>
              )}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {years.length === 0 && <span className="text-xs text-slate-400">Coming soon</span>}
                {years.map((y) => (
                  <Link
                    key={y}
                    to={`${GA_PYQ_PATH}/bank?exam=${e.id}&year=${y}`}
                    className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 hover:bg-indigo-100 hover:text-indigo-700 dark:bg-slate-700 dark:text-slate-300"
                  >
                    {y} · {qs.filter((q) => q.year === y).length}
                  </Link>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
