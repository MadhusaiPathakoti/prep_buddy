import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  CATEGORY_ORDER,
  categoryStyle,
  clock,
  formatDay,
  getProgress,
  loadDays,
  removeLocalDay,
  toggleLearnt,
  topicKey,
  videoAt,
  type CaDay,
} from '../../../lib/currentAffairs/store'

export default function CaDayPage() {
  const { date = '' } = useParams()
  const { hash } = useLocation()
  const navigate = useNavigate()
  const [days, setDays] = useState<CaDay[] | null>(null)
  const [progress, setProgress] = useState(getProgress)
  const [cat, setCat] = useState('')

  useEffect(() => {
    let live = true
    loadDays().then((d) => live && setDays(d))
    return () => {
      live = false
    }
  }, [])

  const index = days?.findIndex((d) => d.date === date) ?? -1
  const day = days && index >= 0 ? days[index] : null
  const newer = days && index > 0 ? days[index - 1] : null
  const older = days && index >= 0 && index < days.length - 1 ? days[index + 1] : null

  const groups = useMemo(() => {
    if (!day) return []
    return CATEGORY_ORDER.map((c) => ({ category: c, items: day.items.filter((it) => it.category === c) })).filter((g) => g.items.length)
  }, [day])

  // a "revise this topic" link lands here with #topic-id: show it once the day has loaded
  const target = decodeURIComponent(hash.slice(1))
  useEffect(() => {
    if (!day || !target) return
    setCat('')
    const t = setTimeout(() => document.getElementById(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60)
    return () => clearTimeout(t)
  }, [day, target])

  const back = (
    <Link to="/general-awareness/current-affairs" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
      ← Current Affairs
    </Link>
  )
  if (days === null) return <div className="mx-auto max-w-3xl px-4 py-10">{back}</div>
  if (!day)
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        {back}
        <p className="mt-6 text-slate-500">There are no current affairs for {/^\d{4}-\d{2}-\d{2}$/.test(date) ? formatDay(date) : 'that date'} yet.</p>
      </div>
    )

  const learnt = day.items.filter((it) => progress[topicKey(day.date, it.id)]?.learnt).length
  const shown = cat ? groups.filter((g) => g.category === cat) : groups

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      {back}
      <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-sm font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">{formatDay(day.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">{day.title}</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {day.items.length} topics · {learnt} learnt ·{' '}
            <a href={day.url} target="_blank" rel="noreferrer" className="font-semibold text-rose-600 hover:underline">
              ▶ Watch the class
            </a>
          </p>
        </div>
        <Link to={`/general-awareness/current-affairs/play?from=${day.date}&to=${day.date}&n=0`} className="rounded-xl bg-indigo-600 px-5 py-2.5 font-semibold text-white hover:bg-indigo-700">
          Play this day →
        </Link>
      </div>

      {day.warning && <p className="mt-3 rounded-xl bg-amber-50 px-4 py-2 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">⚠️ {day.warning} You can add the video again later to fill the gaps.</p>}

      <div className="mt-3 flex justify-between text-sm">
        {older ? (
          <Link to={`/general-awareness/current-affairs/day/${older.date}`} className="font-semibold text-slate-500 hover:text-indigo-600">
            ← {formatDay(older.date, { day: 'numeric', month: 'short' })}
          </Link>
        ) : (
          <span />
        )}
        {newer && (
          <Link to={`/general-awareness/current-affairs/day/${newer.date}`} className="font-semibold text-slate-500 hover:text-indigo-600">
            {formatDay(newer.date, { day: 'numeric', month: 'short' })} →
          </Link>
        )}
      </div>

      {/* category jump chips */}
      <div className="sticky top-0 z-10 -mx-4 mt-4 flex gap-2 overflow-x-auto bg-slate-50/90 px-4 py-2 backdrop-blur dark:bg-slate-900/90">
        <button type="button" onClick={() => setCat('')} className={`shrink-0 rounded-full px-3 py-1 text-sm font-semibold ${!cat ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700'}`}>
          All {day.items.length}
        </button>
        {groups.map((g) => (
          <button
            key={g.category}
            type="button"
            onClick={() => setCat(g.category === cat ? '' : g.category)}
            className={`shrink-0 rounded-full px-3 py-1 text-sm font-semibold ${cat === g.category ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700'}`}
          >
            {categoryStyle(g.category).icon} {g.category} {g.items.length}
          </button>
        ))}
      </div>

      {shown.map((g) => (
        <section key={g.category} className="mt-6">
          <h2 className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-bold ${categoryStyle(g.category).tone}`}>
            {categoryStyle(g.category).icon} {g.category}
          </h2>
          <div className="mt-3 space-y-4">
            {g.items.map((it) => {
              const key = topicKey(day.date, it.id)
              const p = progress[key]
              const focused = target === it.id
              return (
                <article
                  key={it.id}
                  id={it.id}
                  className={`scroll-mt-16 rounded-2xl bg-white p-5 shadow-sm ring-1 transition dark:bg-slate-800 ${focused ? 'ring-2 ring-amber-400' : 'ring-slate-200 dark:ring-slate-700'}`}
                >
                  {focused && <div className="mb-2 text-xs font-bold uppercase tracking-wide text-amber-600">Revise this topic</div>}
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">{it.headline}</h3>
                  <p className="mt-2 text-slate-600 dark:text-slate-300">{it.summary}</p>
                  {it.facts.length > 0 && (
                    <ul className="mt-3 space-y-1 text-sm text-slate-700 dark:text-slate-300">
                      {it.facts.map((f, i) => (
                        <li key={i} className="flex gap-2">
                          <span className="text-indigo-500">•</span>
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
                    <a href={videoAt(day, it.startSec)} target="_blank" rel="noreferrer" className="rounded-lg bg-rose-50 px-3 py-1.5 font-semibold text-rose-700 hover:bg-rose-100 dark:bg-rose-500/10 dark:text-rose-300">
                      ▶ Watch from {clock(it.startSec)}
                    </a>
                    <button
                      type="button"
                      onClick={() => setProgress(toggleLearnt(key))}
                      className={`rounded-lg px-3 py-1.5 font-semibold ${p?.learnt ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300'}`}
                    >
                      {p?.learnt ? '✓ Learnt' : 'Mark learnt'}
                    </button>
                    {(p?.wrong ?? 0) > 0 && <span className="rounded-lg bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">missed {p!.wrong}× in games</span>}
                    {it.keywords.map((k) => (
                      <span key={k} className="rounded-md bg-slate-50 px-2 py-0.5 text-xs text-slate-500 dark:bg-slate-900 dark:text-slate-400">
                        {k}
                      </span>
                    ))}
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      ))}

      {day.local && (
        <button
          type="button"
          onClick={() => {
            if (!window.confirm(`Remove ${formatDay(day.date)} from this browser? You can add the video again later.`)) return
            removeLocalDay(day.date)
            navigate('/general-awareness/current-affairs')
          }}
          className="mt-10 text-sm font-semibold text-slate-400 hover:text-rose-600"
        >
          Remove this day
        </button>
      )}
    </div>
  )
}
