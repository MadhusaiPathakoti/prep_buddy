import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  CATEGORY_ORDER,
  categoryStyle,
  extractFromVideo,
  formatDay,
  getProgress,
  loadDays,
  saveLocalDay,
  shiftIso,
  todayIso,
  topicKey,
  youtubeId,
  type CaDay,
} from '../../../lib/currentAffairs/store'

const chip = (on: boolean) =>
  [
    'rounded-lg px-3 py-1.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40',
    on ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600',
  ].join(' ')

type RangePreset = 'latest' | '3' | '7' | '30' | 'all' | 'custom'
const PRESETS: { id: RangePreset; label: string }[] = [
  { id: 'latest', label: 'Latest day' },
  { id: '3', label: 'Last 3 days' },
  { id: '7', label: 'Last 7 days' },
  { id: '30', label: 'Last 30 days' },
  { id: 'all', label: 'All days' },
  { id: 'custom', label: 'Pick dates' },
]
const COUNTS = [10, 20, 30, 0]

export default function CurrentAffairsHub() {
  const navigate = useNavigate()
  const [days, setDays] = useState<CaDay[] | null>(null)
  const [progress] = useState(getProgress)

  useEffect(() => {
    let live = true
    loadDays().then((d) => live && setDays(d))
    return () => {
      live = false
    }
  }, [])

  // ---- add a video ----
  const [url, setUrl] = useState('')
  const [date, setDate] = useState(todayIso)
  const [busy, setBusy] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [addError, setAddError] = useState('')
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    if (!busy) return
    const started = Date.now()
    const id = setInterval(() => setElapsed(Math.floor((Date.now() - started) / 1000)), 1000)
    return () => clearInterval(id)
  }, [busy])
  useEffect(() => () => abortRef.current?.abort(), [])

  const existing = days?.find((d) => d.date === date)

  async function addVideo(e: React.FormEvent) {
    e.preventDefault()
    setAddError('')
    if (!youtubeId(url)) {
      setAddError('Paste a YouTube video link, e.g. https://www.youtube.com/watch?v=…')
      return
    }
    if (existing && !window.confirm(`${formatDay(date)} already has current affairs (${existing.items.length} topics). Replace them with this video?`)) return
    const ctrl = new AbortController()
    abortRef.current = ctrl
    setBusy(true)
    setElapsed(0)
    try {
      const day = await extractFromVideo(url, date, ctrl.signal)
      day.date = date
      try {
        saveLocalDay(day)
      } catch {
        throw new Error('Your browser storage is full. Remove an old day you added and try again.')
      }
      navigate(`/general-awareness/current-affairs/day/${date}`)
    } catch (err) {
      if (ctrl.signal.aborted) return
      setAddError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  // ---- practice range ----
  const [preset, setPreset] = useState<RangePreset>('latest')
  const latest = days?.[0]?.date ?? todayIso()
  const oldest = days?.length ? days[days.length - 1].date : todayIso()
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [cats, setCats] = useState<string[]>([])
  const [count, setCount] = useState(20)
  const [wrongOnly, setWrongOnly] = useState(false)

  const range = useMemo(() => {
    if (preset === 'latest') return { from: latest, to: latest }
    if (preset === 'all') return { from: oldest, to: latest }
    if (preset === 'custom') return { from: from || oldest, to: to || latest }
    return { from: shiftIso(latest, -(Number(preset) - 1)), to: latest }
  }, [preset, from, to, latest, oldest])

  const inRange = useMemo(() => (days ?? []).filter((d) => d.date >= range.from && d.date <= range.to), [days, range])
  const catsInRange = useMemo(() => {
    const seen = new Set(inRange.flatMap((d) => d.items.map((it) => it.category)))
    return CATEGORY_ORDER.filter((c) => seen.has(c))
  }, [inRange])
  const pool = useMemo(
    () =>
      inRange.flatMap((d) =>
        d.items.filter((it) => (!cats.length || cats.includes(it.category)) && (!wrongOnly || (progress[topicKey(d.date, it.id)]?.wrong ?? 0) > 0)),
      ),
    [inRange, cats, wrongOnly, progress],
  )
  const poolQuestions = pool.reduce((n, it) => n + it.questions.length, 0)

  function play() {
    const p = new URLSearchParams({ from: range.from, to: range.to, n: String(count) })
    if (cats.length) p.set('cats', cats.join('|'))
    if (wrongOnly) p.set('wrong', '1')
    navigate(`/general-awareness/current-affairs/play?${p}`)
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/general-awareness" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← General Awareness
      </Link>
      <div className="mb-8 mt-2">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">Current Affairs</h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">Paste the day's YouTube class (Hindi, English or both). Every news item taught is pulled out, sorted by topic and turned into a quiz.</p>
      </div>

      {/* Add a video */}
      <form onSubmit={addVideo} className="rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">📺 Add a day's class</h2>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            type="url"
            inputMode="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=…"
            disabled={busy}
            className="min-w-0 flex-1 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 px-4 py-2.5 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500"
            aria-label="YouTube link"
          />
          <input
            type="date"
            value={date}
            max={todayIso()}
            onChange={(e) => e.target.value && setDate(e.target.value)}
            disabled={busy}
            className="rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2.5 text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500"
            aria-label="Date the current affairs are for"
          />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="submit" disabled={busy || !url.trim()} className="rounded-xl bg-indigo-600 px-5 py-2.5 font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50">
            {busy ? 'Reading the video…' : existing ? 'Read video and replace this day' : 'Read video'}
          </button>
          {busy && (
            <>
              <span className="text-sm text-slate-500 dark:text-slate-400">
                {elapsed}s · a 30–60 minute class usually takes 1–3 minutes
              </span>
              <button
                type="button"
                onClick={() => {
                  abortRef.current?.abort()
                  setBusy(false)
                }}
                className="text-sm font-semibold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
              >
                Cancel
              </button>
            </>
          )}
          {!busy && existing && <span className="text-sm text-amber-600 dark:text-amber-400">This date already has {existing.items.length} topics.</span>}
        </div>
        {addError && <p className="mt-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 px-4 py-2 text-sm text-rose-700 dark:text-rose-300">{addError}</p>}
        <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">Days you add are saved in this browser. The video must be public.</p>
      </form>

      {days === null ? (
        <p className="mt-8 text-slate-400">Loading…</p>
      ) : days.length === 0 ? (
        <p className="mt-8 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-700 p-6 text-center text-slate-400 dark:text-slate-500">No days yet. Add today's class above.</p>
      ) : (
        <>
          {/* Practice */}
          <section className="mt-6 rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">🎯 Practice game</h2>
            <div className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-400">Days</div>
            <div className="mt-2 flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <button key={p.id} type="button" className={chip(preset === p.id)} onClick={() => setPreset(p.id)}>
                  {p.label}
                </button>
              ))}
            </div>
            {preset === 'custom' && (
              <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                From
                <input type="date" value={range.from} min={oldest} max={latest} onChange={(e) => setFrom(e.target.value)} className="rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 px-2 py-1" />
                to
                <input type="date" value={range.to} min={oldest} max={latest} onChange={(e) => setTo(e.target.value)} className="rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 px-2 py-1" />
              </div>
            )}
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              {range.from === range.to ? formatDay(range.from) : `${formatDay(range.from)} – ${formatDay(range.to)}`} · {inRange.length} {inRange.length === 1 ? 'day' : 'days'} with notes
            </p>

            {catsInRange.length > 1 && (
              <>
                <div className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-400">Topics</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button type="button" className={chip(!cats.length)} onClick={() => setCats([])}>
                    All
                  </button>
                  {catsInRange.map((c) => (
                    <button key={c} type="button" className={chip(cats.includes(c))} onClick={() => setCats((cur) => (cur.includes(c) ? cur.filter((x) => x !== c) : [...cur, c]))}>
                      {categoryStyle(c).icon} {c}
                    </button>
                  ))}
                </div>
              </>
            )}

            <div className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-400">Questions</div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {COUNTS.map((n) => (
                <button key={n} type="button" className={chip(count === n)} onClick={() => setCount(n)}>
                  {n || 'All'}
                </button>
              ))}
              <label className="ml-2 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                <input type="checkbox" checked={wrongOnly} onChange={(e) => setWrongOnly(e.target.checked)} className="h-4 w-4 accent-indigo-600" />
                Only topics I got wrong before
              </label>
            </div>

            <button type="button" onClick={play} disabled={!poolQuestions} className="mt-5 w-full rounded-xl bg-indigo-600 py-3 font-bold text-white transition hover:bg-indigo-700 disabled:opacity-40">
              {poolQuestions ? `Play · ${count ? Math.min(count, poolQuestions) : poolQuestions} questions from ${pool.length} ${pool.length === 1 ? 'topic' : 'topics'}` : 'No questions match'}
            </button>
          </section>

          {/* Days */}
          <h2 className="mb-3 mt-8 text-lg font-bold text-slate-900 dark:text-slate-100">Day-wise notes</h2>
          <ul className="space-y-3">
            {days.map((d) => {
              const learnt = d.items.filter((it) => progress[topicKey(d.date, it.id)]?.learnt).length
              const qs = d.items.reduce((n, it) => n + it.questions.length, 0)
              return (
                <li key={d.date} className="flex items-center gap-4 rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
                  <div className="w-14 shrink-0 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 py-1.5 text-center">
                    <div className="text-xl font-extrabold leading-none text-indigo-700 dark:text-indigo-300">{formatDay(d.date, { day: 'numeric' })}</div>
                    <div className="text-[11px] font-semibold uppercase text-indigo-500">{formatDay(d.date, { month: 'short' })}</div>
                  </div>
                  <Link to={`/general-awareness/current-affairs/day/${d.date}`} className="min-w-0 flex-1">
                    <div className="truncate font-semibold text-slate-900 dark:text-slate-100 hover:text-indigo-600">{d.title}</div>
                    <div className="text-sm text-slate-500 dark:text-slate-400">
                      {formatDay(d.date, { weekday: 'long' })} · {d.items.length} topics · {qs} questions · {learnt}/{d.items.length} learnt{d.local ? ' · added here' : ''}
                    </div>
                  </Link>
                  <Link to={`/general-awareness/current-affairs/play?from=${d.date}&to=${d.date}&n=0`} className="shrink-0 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 px-3 py-1.5 text-sm font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100">
                    Play
                  </Link>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </div>
  )
}
