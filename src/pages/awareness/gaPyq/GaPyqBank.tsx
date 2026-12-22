import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { chipClass } from '../../../components/awareness/exam/examStyles'
import GaPyqCard from '../../../components/gaPyq/GaPyqCard'
import { filterGa, FRESHNESS_DAYS, freshnessLabel, GA_SHOW_OPTIONS, yearsOf, type GaShow } from '../../../lib/gaPyq/filters'
import { GA_PYQ_PATH, gaPyqStats, useGaPyq, useGaPyqMarks } from '../../../lib/gaPyq/store'
import { GA_EXAMS, GA_GROUPS, GA_TOPICS } from '../../../lib/gaPyq/types'
import { GaPyqStatus } from './GaPyqHub'

const PAGE = 20
const selectClass = 'min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100'
const TITLES: Partial<Record<GaShow, string>> = { fav: 'Favourite questions', learnt: 'Learnt questions', wrong: 'Questions to fix', unlearnt: 'Not learnt yet' }

export default function GaPyqBank() {
  const { bank, error } = useGaPyq()
  const { favorites, learned, toggleFav, toggleLearnt } = useGaPyqMarks()
  const [params, setParams] = useSearchParams()
  const [stats] = useState(() => gaPyqStats.getStats())
  const [search, setSearch] = useState('')
  const [revealAll, setRevealAll] = useState(false)
  const [limit, setLimit] = useState(PAGE)

  const exam = params.get('exam') ?? ''
  const year = params.get('year') ?? ''
  const topic = params.get('topic') ?? ''
  const showRaw = params.get('show') ?? ''
  const show = (GA_SHOW_OPTIONS.some((s) => s.id === showRaw) ? showRaw : '') as GaShow
  const daysRaw = Number(params.get('days'))
  const days = FRESHNESS_DAYS.includes(daysRaw) ? daysRaw : null

  function setParam(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    if (key === 'show' && value !== 'fav' && value !== 'learnt') next.delete('days')
    if (key === 'exam' && value && next.get('year') && bank && !yearsOf(bank, value).includes(Number(next.get('year')))) next.delete('year')
    setParams(next, { replace: true })
    setLimit(PAGE)
  }

  const filtered = useMemo(
    () => (bank ? filterGa(bank, { exam, year, topic, show, search, days }, { favorites, learned, stats }) : []),
    [bank, exam, year, topic, show, search, days, favorites, learned, stats],
  )

  if (!bank) return <GaPyqStatus error={error} />
  const years = yearsOf(bank, exam)
  const reviseLink = `${GA_PYQ_PATH}/revise?${new URLSearchParams({ pool: show === 'learnt' ? 'learnt' : show === 'wrong' ? 'wrong' : 'fav', ...(days ? { days: String(days) } : {}), ...(exam ? { exam } : {}), ...(year ? { year } : {}), ...(topic ? { topic } : {}) })}`

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to={GA_PYQ_PATH} className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
        ← Previous year questions
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">{TITLES[show] ?? 'Question bank'}</h1>

      <div className="mt-6 space-y-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row">
          <select value={exam} onChange={(e) => setParam('exam', e.target.value)} aria-label="Exam" className={selectClass}>
            <option value="">All exams</option>
            {GA_EXAMS.map((e) => (
              <option key={e.id} value={e.id}>
                {e.icon} {e.label}
              </option>
            ))}
          </select>
          <select value={year} onChange={(e) => setParam('year', e.target.value)} aria-label="Year" className={selectClass}>
            <option value="">All years</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
          <select value={topic} onChange={(e) => setParam('topic', e.target.value)} aria-label="Topic" className={selectClass}>
            <option value="">All topics</option>
            {GA_GROUPS.map((g) => (
              <optgroup key={g.id} label={g.label}>
                <option value={g.id}>All {g.label.toLowerCase()}</option>
                {GA_TOPICS.filter((t) => t.group === g.id && t.id !== g.id).map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.icon} {t.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        <div className="flex flex-wrap gap-2">
          {GA_SHOW_OPTIONS.map((s) => (
            <button key={s.id} type="button" onClick={() => setParam('show', s.id)} aria-pressed={show === s.id} className={chipClass(show === s.id)}>
              {s.label}
            </button>
          ))}
        </div>
        {(show === 'fav' || show === 'learnt') && (
          <div>
            <div className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">{show === 'fav' ? 'Starred' : 'Marked learnt'}</div>
            <div className="flex flex-wrap gap-2">
              {[null, ...FRESHNESS_DAYS].map((d) => (
                <button key={String(d)} type="button" onClick={() => setParam('days', d ? String(d) : '')} aria-pressed={days === d} className={chipClass(days === d)}>
                  {freshnessLabel(d)}
                </button>
              ))}
            </div>
          </div>
        )}
        <input
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setLimit(PAGE)
          }}
          aria-label="Search questions"
          placeholder="Search questions, options or explanations…"
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-400 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500 dark:text-slate-400">
        <span>
          {filtered.length.toLocaleString('en-IN')} {filtered.length === 1 ? 'question' : 'questions'} · tap an option to check yourself
        </span>
        <span className="flex flex-wrap gap-2">
          {(show === 'fav' || show === 'learnt' || show === 'wrong') && filtered.length > 0 && (
            <Link to={reviseLink} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700">
              ▶ Revise these
            </Link>
          )}
          <button type="button" onClick={() => setRevealAll(!revealAll)} aria-pressed={revealAll} className={chipClass(revealAll)}>
            {revealAll ? 'Hide answers' : 'Show all answers'}
          </button>
        </span>
      </div>

      <div className="mt-4 space-y-4">
        {filtered.slice(0, limit).map((q) => (
          <GaPyqCard
            key={`${q.id}-${revealAll}`}
            q={q}
            favAt={favorites.get(q.id)}
            isFav={favorites.has(q.id)}
            learntAt={learned[q.id]}
            onFav={() => toggleFav(q.id)}
            onLearnt={() => toggleLearnt(q.id)}
            revealAll={revealAll}
          />
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="mt-8 text-center text-slate-500 dark:text-slate-400">
          {show === 'fav' && favorites.size === 0
            ? 'No favourites yet. Tap ☆ on any question to star it.'
            : show === 'learnt' && Object.keys(learned).length === 0
              ? 'Nothing marked as learnt yet. Use “Mark learnt” on a question.'
              : 'No questions match these filters.'}
        </p>
      )}
      {filtered.length > limit && (
        <button type="button" onClick={() => setLimit(limit + PAGE)} className="mt-6 w-full rounded-xl bg-slate-100 px-4 py-3 font-semibold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300">
          Show more ({(filtered.length - limit).toLocaleString('en-IN')} left)
        </button>
      )}
    </div>
  )
}
