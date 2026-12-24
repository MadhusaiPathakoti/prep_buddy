import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { GAMES } from '../../../lib/currentAffairs/games'
import {
  CA_BASE,
  categoriesOf,
  categoryStyle,
  deleteDay,
  forgetDay,
  formatDay,
  getLearnt,
  getStats,
  listDays,
  loadDays,
  loadPictures,
  setDayLearnt,
  setLearnt,
  topicKey,
  writeQuestions,
  type CaDay,
  type CaImages,
  type CaPoint,
  type CaSummary,
} from '../../../lib/currentAffairs/store'
import ChecklistShell from '../../checklist/ChecklistShell'

export default function CaDayPage() {
  return (
    <ChecklistShell backTo={CA_BASE} backLabel="Current Affairs" title="" intro="" signInTitle="Sign in to see your current affairs">
      {(uid) => <Day uid={uid} />}
    </ChecklistShell>
  )
}

function Points({ points, depth = 1 }: { points: CaPoint[]; depth?: number }) {
  return (
    <ul className={depth === 1 ? 'mt-3 space-y-1.5' : 'mt-1 space-y-1 pl-5'}>
      {points.map((p, i) => {
        // a short line that introduces sub-points reads as a little heading ("About NaBFID", "Key Features")
        const heading = !!p.sub?.length && p.t.length < 70 && !/[.]$/.test(p.t)
        return (
          <li key={i} className="text-sm text-slate-700 dark:text-slate-300">
            <div className="flex gap-2">
              <span className={depth === 1 ? 'text-indigo-500' : depth === 2 ? 'text-slate-400' : 'text-slate-300'}>{depth === 1 ? '●' : depth === 2 ? '○' : '▪'}</span>
              <span className={heading ? 'font-semibold text-slate-900 dark:text-slate-100' : ''}>{withKey(p.t)}</span>
            </div>
            {p.sub && <Points points={p.sub} depth={depth + 1} />}
          </li>
        )
      })}
    </ul>
  )
}

/** "Lead Arranger: Citi." with the key in bold, as the PDF prints it. */
function withKey(t: string) {
  const m = t.match(/^([^:]{2,60}):\s+(.+)$/)
  if (!m || m[1].split(' ').length > 7) return t
  return (
    <>
      <b className="font-semibold text-slate-900 dark:text-slate-100">{m[1]}:</b> {m[2]}
    </>
  )
}

function Day({ uid }: { uid: string }) {
  const { date = '' } = useParams()
  const { hash } = useLocation()
  const navigate = useNavigate()
  const [summaries, setSummaries] = useState<CaSummary[] | null>(null)
  const [day, setDay] = useState<CaDay | null | undefined>(undefined)
  const [pictures, setPictures] = useState<CaImages>({})
  const [error, setError] = useState('')
  const [learnt, setLearntState] = useState(getLearnt)
  const [stats] = useState(getStats)
  const [cat, setCat] = useState('')
  const [zoom, setZoom] = useState('')
  const [writing, setWriting] = useState(false)

  useEffect(() => {
    let live = true
    setDay(undefined)
    Promise.all([listDays(), loadDays(uid, [date])])
      .then(([list, [d]]) => {
        if (!live) return
        setSummaries(list)
        setDay(d ?? null)
        const s = list.find((x) => x.date === date)
        if (d && s?.images.length) void loadPictures(uid, date, s.savedAt).then((p) => live && setPictures(p))
      })
      .catch((e: unknown) => live && setError(e instanceof Error ? e.message : 'Could not load this day.'))
    return () => {
      live = false
    }
  }, [uid, date])

  const target = decodeURIComponent(hash.slice(1))
  useEffect(() => {
    if (!day || !target) return
    // again once the infographics above it have loaded and pushed it down
    const t = setTimeout(() => document.getElementById(target)?.scrollIntoView({ block: 'start' }), 80)
    return () => clearTimeout(t)
  }, [day, target, pictures])

  const groups = useMemo(() => (day ? categoriesOf([day]).map((c) => ({ category: c, topics: day.topics.filter((t) => t.category === c) })) : []), [day])

  if (error) return <p className="rounded-xl bg-rose-50 px-4 py-2 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">{error}</p>
  if (day === undefined) return <p className="text-slate-400">Loading…</p>
  if (day === null) return <p className="text-slate-500">There is no PDF saved for {/^\d{4}-\d{2}-\d{2}$/.test(date) ? formatDay(date) : 'that date'}.</p>

  const index = summaries?.findIndex((s) => s.date === date) ?? -1
  const newer = summaries && index > 0 ? summaries[index - 1] : null
  const older = summaries && index >= 0 && index < summaries.length - 1 ? summaries[index + 1] : null
  const learntTopics = day.topics.filter((t) => learnt[topicKey(day.date, t.id)]).length
  const questions = day.topics.reduce((n, t) => n + (t.questions?.length ?? 0), 0)
  const missingQuiz = day.topics.filter((t) => !t.questions?.length).length
  const dayLearnt = !!learnt[day.date]

  async function rewrite() {
    setWriting(true)
    try {
      const r = await writeQuestions(uid, date)
      const [d] = await loadDays(uid, [date])
      setDay(d ?? null)
      if (!r.written && r.failed) window.alert('The AI could not write questions just now (its free quota may be used up). The fact games still work; try again later.')
    } catch (e) {
      window.alert(e instanceof Error ? e.message : 'Could not write the quiz.')
    } finally {
      setWriting(false)
    }
  }

  const shown = cat ? groups.filter((g) => g.category === cat) : groups
  return (
    <div className="-mt-6">
      <div className="text-sm font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">{formatDay(day.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
      <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">{day.title}</h1>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        {day.topics.length} topics · {learntTopics} learnt · {questions} quiz questions
      </p>

      {/* learnt progress and the whole-PDF switch */}
      <div className="mt-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
        <div className="flex flex-wrap items-center gap-3">
          <div className="h-2 min-w-32 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
            <div className="h-full bg-emerald-500 transition-all" style={{ width: `${(learntTopics / Math.max(1, day.topics.length)) * 100}%` }} />
          </div>
          <button
            type="button"
            onClick={() => setLearntState(setDayLearnt(day, !dayLearnt))}
            className={`rounded-xl px-4 py-2 text-sm font-semibold ${dayLearnt ? 'bg-emerald-600 text-white' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-300'}`}
          >
            {dayLearnt ? '✓ PDF learnt' : 'Mark whole PDF learnt'}
          </button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {GAMES.map((g) => (
            <Link key={g.id} to={`${CA_BASE}/play?dates=${day.date}&game=${g.id}&n=0`} className="rounded-lg bg-indigo-50 px-3 py-1.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-300">
              {g.icon} {g.name}
            </Link>
          ))}
          {missingQuiz > 0 && (
            <button type="button" onClick={() => void rewrite()} disabled={writing} className="rounded-lg bg-amber-50 px-3 py-1.5 text-sm font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-60 dark:bg-amber-500/10 dark:text-amber-300">
              {writing ? 'Writing the quiz… (about a minute)' : `✍️ Write quiz for ${missingQuiz} topic${missingQuiz === 1 ? '' : 's'}`}
            </button>
          )}
        </div>
      </div>

      <div className="mt-3 flex justify-between text-sm">
        {older ? (
          <Link to={`${CA_BASE}/day/${older.date}`} className="font-semibold text-slate-500 hover:text-indigo-600">
            ← {formatDay(older.date, { day: 'numeric', month: 'short' })}
          </Link>
        ) : (
          <span />
        )}
        {newer && (
          <Link to={`${CA_BASE}/day/${newer.date}`} className="font-semibold text-slate-500 hover:text-indigo-600">
            {formatDay(newer.date, { day: 'numeric', month: 'short' })} →
          </Link>
        )}
      </div>

      <div className="sticky top-0 z-10 -mx-4 mt-3 flex gap-2 overflow-x-auto [scrollbar-width:none] bg-slate-50/90 px-4 py-2 backdrop-blur dark:bg-slate-900/90">
        <button type="button" onClick={() => setCat('')} className={`shrink-0 rounded-full px-3 py-1 text-sm font-semibold ${!cat ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700'}`}>
          All {day.topics.length}
        </button>
        {groups.map((g) => (
          <button
            key={g.category}
            type="button"
            onClick={() => setCat(g.category === cat ? '' : g.category)}
            className={`shrink-0 rounded-full px-3 py-1 text-sm font-semibold ${cat === g.category ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700'}`}
          >
            {categoryStyle(g.category).icon} {g.category} {g.topics.length}
          </button>
        ))}
      </div>

      {shown.map((g) => (
        <section key={g.category} className="mt-6">
          <h2 className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-bold ${categoryStyle(g.category).tone}`}>
            {categoryStyle(g.category).icon} {g.category}
          </h2>
          <div className="mt-3 space-y-4">
            {g.topics.map((t) => {
              const key = topicKey(day.date, t.id)
              const done = !!learnt[key]
              const missed = stats[key]?.wrong ?? 0
              const focused = target === t.id
              return (
                <article key={t.id} id={t.id} className={`scroll-mt-16 rounded-2xl bg-white p-5 shadow-sm ring-1 transition dark:bg-slate-800 ${focused ? 'ring-2 ring-amber-400' : done ? 'ring-emerald-200 dark:ring-emerald-500/30' : 'ring-slate-200 dark:ring-slate-700'}`}>
                  {focused && <div className="mb-2 text-xs font-bold uppercase tracking-wide text-amber-600">Revise this topic</div>}
                  <div className="flex items-start gap-3">
                    <h3 className="flex-1 text-lg font-bold text-slate-900 dark:text-slate-100">{t.headline}</h3>
                    <button
                      type="button"
                      onClick={() => setLearntState(setLearnt(key, !done))}
                      className={`shrink-0 rounded-lg px-3 py-1.5 text-sm font-semibold ${done ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300'}`}
                    >
                      {done ? '✓ Learnt' : 'Mark learnt'}
                    </button>
                  </div>
                  {missed > 0 && <span className="mt-1 inline-block rounded-md bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">missed {missed}× in games</span>}
                  {t.points.length > 0 && <Points points={t.points} />}
                  {t.images.map((id) =>
                    pictures[id] ? (
                      <button key={id} type="button" onClick={() => setZoom(pictures[id])} className="mt-4 block w-full overflow-hidden rounded-xl ring-1 ring-slate-200 transition hover:ring-indigo-400 dark:ring-slate-700" title="Tap to enlarge">
                        <img src={pictures[id]} alt={`Infographic: ${t.headline}`} className="w-full" loading="lazy" />
                      </button>
                    ) : (
                      <div key={id} className="mt-4 h-40 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-700" />
                    ),
                  )}
                  {t.picFacts && t.picFacts.length > 0 && (
                    <details className="mt-2 text-sm">
                      <summary className="cursor-pointer font-semibold text-slate-500 hover:text-indigo-600">Infographic as text</summary>
                      <ul className="mt-1 list-disc space-y-0.5 pl-5 text-slate-600 dark:text-slate-300">
                        {t.picFacts.map((f, i) => (
                          <li key={i}>{withKey(f)}</li>
                        ))}
                      </ul>
                    </details>
                  )}
                </article>
              )
            })}
          </div>
        </section>
      ))}

      <button
        type="button"
        onClick={async () => {
          if (!window.confirm(`Delete the PDF notes for ${formatDay(day.date)}? Its learnt marks and game history go too. You can upload it again later.`)) return
          try {
            await deleteDay(uid, day.date)
            forgetDay(day.date)
            navigate(CA_BASE)
          } catch (e) {
            window.alert(e instanceof Error ? e.message : 'Could not delete.')
          }
        }}
        className="mt-10 text-sm font-semibold text-slate-400 hover:text-rose-600"
      >
        Delete this PDF's notes
      </button>

      {zoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3" onClick={() => setZoom('')} role="dialog" aria-label="Infographic">
          <img src={zoom} alt="" className="max-h-full max-w-full rounded-lg" />
          <button type="button" className="absolute right-4 top-4 rounded-full bg-white/90 px-3 py-1 font-bold text-slate-800" onClick={() => setZoom('')}>
            ✕
          </button>
        </div>
      )}
    </div>
  )
}
