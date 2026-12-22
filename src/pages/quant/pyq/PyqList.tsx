import { useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import FavoriteRecencyChips from '../../../components/FavoriteRecencyChips'
import PyqCard, { Lines, PyqTableView } from '../../../components/quantPyq/PyqCard'
import { chipClass } from '../../../components/awareness/exam/examStyles'
import { filterPyq, readFilters, SHOW_OPTIONS } from '../../../lib/quantPyq/filters'
import { PYQ_PATH, pyqStats, usePyq, usePyqMarks } from '../../../lib/quantPyq/store'
import { examInfo, isPyqExam, PYQ_TOPICS } from '../../../lib/quantPyq/types'
import NotFound from '../../NotFound'

const PAGE = 15
const selectClass = 'min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100'
const GROUPS = [
  { id: 'calc', label: 'Calculation, series & quadratics' },
  { id: 'di', label: 'Data Interpretation' },
  { id: 'arith', label: 'Arithmetic' },
] as const

export default function PyqList() {
  const { exam: examParam } = useParams()
  const exam = isPyqExam(examParam) ? examParam : examParam === 'all' ? 'all' : null
  const { bank, error } = usePyq(exam ?? 'all')
  const { favorites, learned, toggleFav, toggleLearnt } = usePyqMarks()
  const [params, setParams] = useSearchParams()
  const [stats] = useState(() => pyqStats.getStats())
  const [search, setSearch] = useState('')
  const [days, setDays] = useState<number | null>(null)
  const [revealAll, setRevealAll] = useState(false)
  const [limit, setLimit] = useState(PAGE)
  const f = readFilters(params)

  function setParam(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
    setLimit(PAGE)
  }

  const filtered = useMemo(
    () => (bank ? filterPyq(bank, { ...f, search, days }, favorites, learned, stats) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [bank, f.stage, f.year, f.topic, f.show, search, days, favorites, learned, stats],
  )
  const years = useMemo(() => [...new Set((bank ?? []).map((q) => q.year))].sort((a, b) => b - a), [bank])
  const topicsPresent = useMemo(() => new Set((bank ?? []).map((q) => q.topic)), [bank])

  if (!exam) return <NotFound />
  const title = exam === 'all' ? 'All banking exams' : examInfo(exam).label
  const heading = f.show === 'fav' ? `Favourites · ${title}` : f.show === 'learnt' ? `Learnt · ${title}` : f.show === 'wrong' ? `To fix · ${title}` : title
  const learntHere = bank ? bank.filter((q) => learned[q.id]).length : 0
  const practiceUrl = `${PYQ_PATH}/${exam}/practice?${params.toString()}`

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to={PYQ_PATH} className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
        ← Previous Year Questions
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">{heading}</h1>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        Quant previous year questions{bank && `: ${bank.length.toLocaleString('en-IN')} in all, ${learntHere} learnt`}. Pick an option to check yourself, then read the solution.
      </p>

      <div className="mt-6 space-y-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700 sm:p-6">
        <input
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setLimit(PAGE)
          }}
          aria-label="Search questions"
          placeholder="Search question text…"
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-400 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
        />
        <div className="flex flex-wrap gap-2">
          {SHOW_OPTIONS.map((s) => (
            <button key={s.id} onClick={() => setParam('show', s.id)} aria-pressed={f.show === s.id} className={chipClass(f.show === s.id)}>
              {s.label}
            </button>
          ))}
        </div>
        {(f.show === 'fav' || f.show === 'learnt') && (
          <div>
            <div className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">{f.show === 'fav' ? 'Favourited' : 'Learnt'} within</div>
            <FavoriteRecencyChips
              compact
              value={days}
              onChange={(d) => {
                setDays(d)
                setLimit(PAGE)
              }}
            />
          </div>
        )}
        <div className="flex flex-col gap-3 sm:flex-row">
          <select value={f.stage} onChange={(e) => setParam('stage', e.target.value)} aria-label="Stage" className={selectClass}>
            <option value="">Prelims &amp; Mains</option>
            <option value="prelims">Prelims</option>
            <option value="mains">Mains</option>
          </select>
          <select value={f.year} onChange={(e) => setParam('year', e.target.value)} aria-label="Year" className={selectClass}>
            <option value="">All years</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
          <select value={f.topic} onChange={(e) => setParam('topic', e.target.value)} aria-label="Topic" className={selectClass}>
            <option value="">All topics</option>
            {GROUPS.map((g) => (
              <optgroup key={g.id} label={g.label}>
                <option value={g.id}>All {g.label.toLowerCase()}</option>
                {PYQ_TOPICS.filter((t) => t.group === g.id && topicsPresent.has(t.id)).map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
      </div>

      {!bank ? (
        error ? (
          <p className="mt-6 rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">Could not load the questions. Check your connection and reload the page.</p>
        ) : (
          <p className="mt-6 text-slate-400 dark:text-slate-500">Loading questions…</p>
        )
      ) : (
        <>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500 dark:text-slate-400">
            <span>
              {filtered.length.toLocaleString('en-IN')} {filtered.length === 1 ? 'question' : 'questions'}
            </span>
            <span className="flex flex-wrap gap-2">
              <button onClick={() => setRevealAll(!revealAll)} aria-pressed={revealAll} className={chipClass(revealAll)}>
                {revealAll ? 'Hide answers' : 'Show all answers'}
              </button>
              {filtered.length > 0 && (
                <Link to={practiceUrl} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-emerald-700">
                  ▶ {f.show === 'fav' || f.show === 'learnt' ? 'Revise' : 'Practise'} one by one
                </Link>
              )}
            </span>
          </div>

          <div className="mt-4 space-y-4">
            {filtered.slice(0, limit).map((q, i, shown) => {
              const firstOfSet = !q.set || shown[i - 1]?.set !== q.set
              return (
                <div key={q.id} className="space-y-3">
                  {q.set && firstOfSet && (q.passage || q.table) && (
                    <div className="rounded-3xl bg-indigo-50/60 p-5 ring-1 ring-indigo-100 dark:bg-indigo-500/5 dark:ring-indigo-500/20">
                      <div className="text-xs font-bold uppercase tracking-wide text-indigo-500 dark:text-indigo-300">Directions: study the data and answer the questions that follow</div>
                      {q.passage && <Lines text={q.passage} className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300" />}
                      {q.table && <PyqTableView table={q.table} />}
                    </div>
                  )}
                  <PyqCard
                    key={`${q.id}-${revealAll}`}
                    q={q}
                    favAt={favorites.get(q.id)}
                    isFav={favorites.has(q.id)}
                    learntAt={learned[q.id]}
                    onFav={() => toggleFav(q.id)}
                    onLearnt={() => toggleLearnt(q.id)}
                    revealAll={revealAll}
                    hideData={!!q.set}
                  />
                </div>
              )
            })}
          </div>

          {filtered.length === 0 && (
            <p className="mt-8 text-center text-slate-500 dark:text-slate-400">
              {f.show === 'fav' ? 'No favourites here yet. Tap ☆ on a question to save it for revision.' : f.show === 'learnt' ? 'Nothing marked as learnt here yet. Use “Mark learnt” on a question once you can solve it.' : 'No questions match these filters.'}
            </p>
          )}
          {filtered.length > limit && (
            <button onClick={() => setLimit(limit + PAGE)} className="mt-6 w-full rounded-xl bg-slate-100 px-4 py-3 font-semibold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300">
              Show more ({filtered.length - limit} left)
            </button>
          )}
        </>
      )}
    </div>
  )
}
