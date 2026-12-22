import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { PYQ_PATH, pyqStats, usePyq, usePyqMarks } from '../../../lib/quantPyq/store'
import { PYQ_EXAMS, type PyqExam } from '../../../lib/quantPyq/types'

interface ExamSummary {
  total: number
  prelims: number
  mains: number
  years: number[]
  learnt: number
  favs: number
}

export default function PyqHub() {
  const { bank, error } = usePyq('all')
  const { favorites, learned } = usePyqMarks()
  const [stats] = useState(() => pyqStats.getStats())

  const summary = useMemo(() => {
    const out = new Map<PyqExam, ExamSummary>()
    for (const q of bank ?? []) {
      const s = out.get(q.exam) ?? { total: 0, prelims: 0, mains: 0, years: [], learnt: 0, favs: 0 }
      s.total++
      s[q.stage]++
      if (!s.years.includes(q.year)) s.years.push(q.year)
      if (learned[q.id]) s.learnt++
      if (favorites.has(q.id)) s.favs++
      out.set(q.exam, s)
    }
    for (const s of out.values()) s.years.sort((a, b) => b - a)
    return out
  }, [bank, favorites, learned])

  const ids = useMemo(() => new Set((bank ?? []).map((q) => q.id)), [bank])
  const favCount = [...favorites.keys()].filter((id) => ids.has(id)).length
  const learntCount = Object.keys(learned).filter((id) => ids.has(id)).length
  const wrongCount = Object.entries(stats).filter(([id, s]) => ids.has(id) && s.last === 'wrong').length

  const revise = [
    { show: 'fav', icon: '★', label: 'Favourites', count: favCount, tone: 'bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30' },
    { show: 'learnt', icon: '✓', label: 'Learnt', count: learntCount, tone: 'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30' },
    { show: 'wrong', icon: '✕', label: 'Got wrong', count: wrongCount, tone: 'bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-500/30' },
  ]

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/maths" className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
        ← Maths
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Previous Year Questions</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">
        Quant questions from SBI, IBPS and IBPS RRB PO and Clerk papers, Prelims and Mains, tagged by exam, year and topic. Solve them,
        mark the ones you have learnt, star the ones to revisit, and revise them later.
      </p>

      <h2 className="mt-8 text-sm font-bold uppercase tracking-wide text-slate-400 dark:text-slate-500">Revise</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        {revise.map((r) => (
          <Link key={r.show} to={`${PYQ_PATH}/all?show=${r.show}`} className={`rounded-2xl px-4 py-3 ring-1 transition hover:-translate-y-0.5 hover:shadow-sm ${r.tone}`}>
            <div className="text-2xl font-extrabold">
              {r.icon} {bank ? r.count : '–'}
            </div>
            <div className="text-sm font-semibold">{r.label}</div>
          </Link>
        ))}
      </div>

      <div className="mt-8 flex items-baseline justify-between">
        <h2 className="text-sm font-bold uppercase tracking-wide text-slate-400 dark:text-slate-500">Exams</h2>
        <Link to={`${PYQ_PATH}/all`} className="text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
          All exams together →
        </Link>
      </div>
      {error && <p className="mt-3 rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">Could not load the questions. Reload the page.</p>}
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        {PYQ_EXAMS.map((e) => {
          const s = summary.get(e.id)
          const pct = s && s.total ? Math.round((s.learnt / s.total) * 100) : 0
          return (
            <div key={e.id} className="flex flex-col rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
              <Link to={`${PYQ_PATH}/${e.id}`} className="group flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-xl dark:bg-indigo-500/10">{e.icon}</div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-slate-900 group-hover:text-indigo-600 dark:text-slate-100 dark:group-hover:text-indigo-400">{e.label}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {s ? `${s.total} questions · ${s.prelims} Prelims · ${s.mains} Mains` : bank ? 'No questions yet' : 'Loading…'}
                  </p>
                </div>
              </Link>
              {s && (
                <>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {s.years.map((y) => (
                      <Link
                        key={y}
                        to={`${PYQ_PATH}/${e.id}?year=${y}`}
                        className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 hover:bg-indigo-100 hover:text-indigo-700 dark:bg-slate-700 dark:text-slate-300"
                      >
                        {y}
                      </Link>
                    ))}
                  </div>
                  <div className="mt-4 flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                      <div className="h-full bg-emerald-500" style={{ width: `${pct}%` }} />
                    </div>
                    <span>
                      {s.learnt}/{s.total} learnt{s.favs > 0 && ` · ★ ${s.favs}`}
                    </span>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <Link to={`${PYQ_PATH}/${e.id}?stage=prelims`} className="flex-1 rounded-xl bg-slate-100 px-3 py-2 text-center text-sm font-semibold text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200">
                      Prelims
                    </Link>
                    <Link to={`${PYQ_PATH}/${e.id}?stage=mains`} className="flex-1 rounded-xl bg-slate-100 px-3 py-2 text-center text-sm font-semibold text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200">
                      Mains
                    </Link>
                  </div>
                </>
              )}
            </div>
          )
        })}
      </div>

      <p className="mt-8 text-xs leading-relaxed text-slate-400 dark:text-slate-500">
        Banks do not publish their papers, so these are memory-based: rebuilt from what candidates reported after each exam. The topic,
        pattern and level match the paper they are tagged with; wording and numbers can differ from the original. Every answer key is
        checked by computing the answer independently.
      </p>
    </div>
  )
}
