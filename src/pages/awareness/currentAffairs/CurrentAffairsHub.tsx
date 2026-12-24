import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { GAMES, type GameId } from '../../../lib/currentAffairs/games'
import { readCaPdf, type ReadCaPdf } from '../../../lib/currentAffairs/pdfRead'
import {
  CA_BASE,
  formatDay,
  getLearnt,
  listDays,
  saveDay,
  shiftIso,
  todayIso,
  writeQuestions,
  type CaSummary,
} from '../../../lib/currentAffairs/store'
import { onUserDataApplied } from '../../../lib/sync/userDataSync'
import ChecklistShell from '../../checklist/ChecklistShell'

const chip = (on: boolean) =>
  [
    'rounded-lg px-3 py-1.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40',
    on ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600',
  ].join(' ')

export default function CurrentAffairsHub() {
  return (
    <ChecklistShell
      backTo="/general-awareness"
      backLabel="General Awareness"
      title="Current Affairs"
      intro="Upload each day's current-affairs PDF. Its news, sorted by section with the infographics, becomes your notes to learn, mark as learnt and play games on — one day at a time or across every PDF you've learnt."
      signInTitle="Sign in to keep your current affairs"
    >
      {(uid) => <Hub uid={uid} />}
    </ChecklistShell>
  )
}

type Scope = 'learnt' | 'latest' | '7' | '30' | 'all' | 'custom'

function Hub({ uid }: { uid: string }) {
  const navigate = useNavigate()
  const [days, setDays] = useState<CaSummary[] | null>(null)
  const [error, setError] = useState('')
  const [learnt, setLearnt] = useState(getLearnt)

  const refresh = () =>
    listDays()
      .then(setDays)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : 'Could not load your days.'))
  useEffect(() => {
    void refresh()
    return onUserDataApplied(() => setLearnt(getLearnt()))
  }, [])

  // ---- practice ----
  const learntDates = useMemo(() => (days ?? []).filter((d) => learnt[d.date]).map((d) => d.date), [days, learnt])
  const [scope, setScope] = useState<Scope | null>(null)
  const activeScope: Scope = scope ?? (learntDates.length ? 'learnt' : 'latest')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [game, setGame] = useState<GameId>('quiz')
  const [count, setCount] = useState(20)
  const [wrongOnly, setWrongOnly] = useState(false)

  const latest = days?.[0]?.date ?? todayIso()
  const oldest = days?.length ? days[days.length - 1].date : todayIso()
  const chosen = useMemo(() => {
    const all = days ?? []
    if (activeScope === 'learnt') return all.filter((d) => learnt[d.date])
    if (activeScope === 'latest') return all.slice(0, 1)
    if (activeScope === 'all') return all
    const lo = activeScope === 'custom' ? from || oldest : shiftIso(latest, -(Number(activeScope) - 1))
    const hi = activeScope === 'custom' ? to || latest : latest
    return all.filter((d) => d.date >= lo && d.date <= hi)
  }, [days, activeScope, learnt, from, to, latest, oldest])

  function play() {
    const p = new URLSearchParams({ dates: chosen.map((d) => d.date).join(','), game, n: String(count) })
    if (wrongOnly) p.set('wrong', '1')
    navigate(`${CA_BASE}/play?${p}`)
  }

  return (
    <>
      <Upload uid={uid} days={days ?? []} onSaved={() => void refresh()} />

      {error && <p className="mt-6 rounded-xl bg-rose-50 px-4 py-2 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">{error}</p>}
      {days === null ? (
        !error && <p className="mt-8 text-slate-400">Loading your days…</p>
      ) : days.length === 0 ? (
        <p className="mt-6 rounded-3xl border-2 border-dashed border-slate-200 p-6 text-center text-slate-400 dark:border-slate-700 dark:text-slate-500">No PDFs yet. Upload today's above.</p>
      ) : (
        <>
          <section className="mt-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">🎮 Practice</h2>
            <div className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-400">Game</div>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {GAMES.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGame(g.id)}
                  className={`rounded-xl p-3 text-left ring-1 transition ${game === g.id ? 'bg-indigo-50 ring-2 ring-indigo-500 dark:bg-indigo-500/10' : 'ring-slate-200 hover:bg-slate-50 dark:ring-slate-700 dark:hover:bg-slate-700/50'}`}
                >
                  <div className="font-semibold text-slate-900 dark:text-slate-100">
                    {g.icon} {g.name}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{g.blurb}</div>
                </button>
              ))}
            </div>

            <div className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-400">PDFs</div>
            <div className="mt-2 flex flex-wrap gap-2">
              {(
                [
                  ['learnt', `✓ Learnt PDFs (${learntDates.length})`],
                  ['latest', 'Latest PDF'],
                  ['7', 'Last 7 days'],
                  ['30', 'Last 30 days'],
                  ['all', `All PDFs (${days.length})`],
                  ['custom', 'Pick dates'],
                ] as [Scope, string][]
              ).map(([id, label]) => (
                <button key={id} type="button" className={chip(activeScope === id)} disabled={id === 'learnt' && !learntDates.length} onClick={() => setScope(id)}>
                  {label}
                </button>
              ))}
            </div>
            {activeScope === 'custom' && (
              <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                From
                <input type="date" value={from || oldest} min={oldest} max={latest} onChange={(e) => setFrom(e.target.value)} className="rounded-lg border border-slate-200 bg-white px-2 py-1 dark:border-slate-600 dark:bg-slate-900" />
                to
                <input type="date" value={to || latest} min={oldest} max={latest} onChange={(e) => setTo(e.target.value)} className="rounded-lg border border-slate-200 bg-white px-2 py-1 dark:border-slate-600 dark:bg-slate-900" />
              </div>
            )}
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              {chosen.length ? `${chosen.length} PDF${chosen.length === 1 ? '' : 's'} · ${chosen.reduce((n, d) => n + d.topics, 0)} topics` : 'No PDFs in this choice.'}
              {activeScope === 'learnt' && !learntDates.length && ' Mark a PDF as learnt on its page to play it here.'}
            </p>

            <div className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-400">Rounds</div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {[10, 20, 30, 0].map((n) => (
                <button key={n} type="button" className={chip(count === n)} onClick={() => setCount(n)}>
                  {n || 'All'}
                </button>
              ))}
              <label className="ml-2 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                <input type="checkbox" checked={wrongOnly} onChange={(e) => setWrongOnly(e.target.checked)} className="h-4 w-4 accent-indigo-600" />
                Only topics I got wrong before
              </label>
            </div>
            <button type="button" onClick={play} disabled={!chosen.length} className="mt-5 w-full rounded-xl bg-indigo-600 py-3 font-bold text-white transition hover:bg-indigo-700 disabled:opacity-40">
              Play {GAMES.find((g) => g.id === game)?.name}
            </button>
          </section>

          <h2 className="mb-3 mt-8 text-lg font-bold text-slate-900 dark:text-slate-100">Your PDFs</h2>
          <ul className="space-y-3">
            {days.map((d) => (
              <li key={d.date} className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
                <div className={`w-14 shrink-0 rounded-xl py-1.5 text-center ${learnt[d.date] ? 'bg-emerald-50 dark:bg-emerald-500/10' : 'bg-indigo-50 dark:bg-indigo-500/10'}`}>
                  <div className={`text-xl font-extrabold leading-none ${learnt[d.date] ? 'text-emerald-700 dark:text-emerald-300' : 'text-indigo-700 dark:text-indigo-300'}`}>{formatDay(d.date, { day: 'numeric' })}</div>
                  <div className="text-[11px] font-semibold uppercase text-slate-500">{formatDay(d.date, { month: 'short' })}</div>
                </div>
                <Link to={`${CA_BASE}/day/${d.date}`} className="min-w-0 flex-1">
                  <div className="truncate font-semibold text-slate-900 hover:text-indigo-600 dark:text-slate-100">{d.title || formatDay(d.date, { day: 'numeric', month: 'long', year: 'numeric' })}</div>
                  <div className="text-sm text-slate-500 dark:text-slate-400">
                    {formatDay(d.date, { weekday: 'long' })} · {d.topics} topics · {d.images.length} infographics · {d.questions ? `${d.questions} questions` : 'quiz not written yet'}
                    {learnt[d.date] && <span className="font-semibold text-emerald-600"> · ✓ learnt</span>}
                  </div>
                </Link>
                <Link to={`${CA_BASE}/play?dates=${d.date}&game=quiz&n=0`} className="shrink-0 rounded-lg bg-indigo-50 px-3 py-1.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-300">
                  Play
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  )
}

function Upload({ uid, days, onSaved }: { uid: string; days: CaSummary[]; onSaved: () => void }) {
  const navigate = useNavigate()
  const input = useRef<HTMLInputElement>(null)
  const [read, setRead] = useState<(ReadCaPdf & { file: string }) | null>(null)
  const [date, setDate] = useState(todayIso)
  const [stage, setStage] = useState<'' | 'reading' | 'saving' | 'questions'>('')
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState('')
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    if (stage !== 'questions') return
    const started = Date.now()
    const id = setInterval(() => setElapsed(Math.floor((Date.now() - started) / 1000)), 1000)
    return () => clearInterval(id)
  }, [stage])

  async function pick(file: File | undefined) {
    if (!file) return
    setError('')
    setRead(null)
    if (!/\.pdf$/i.test(file.name) && file.type !== 'application/pdf') {
      setError('Choose a PDF file.')
      return
    }
    setStage('reading')
    setProgress(0)
    try {
      const r = await readCaPdf(file, (done, total) => setProgress(Math.round((done / total) * 100)))
      if (!r.topics.length) throw new Error('No current-affairs topics were found in this PDF. Is it the daily current-affairs PDF?')
      setRead({ ...r, file: file.name })
      if (r.date) setDate(r.date)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read this PDF.')
    } finally {
      setStage('')
      if (input.current) input.current.value = ''
    }
  }

  const existing = days.find((d) => d.date === date)

  async function save() {
    if (!read) return
    if (existing && !window.confirm(`${formatDay(date)} already has a PDF (${existing.topics} topics). Replace it with this one?`)) return
    setError('')
    setStage('saving')
    try {
      const title = `Current Affairs – ${formatDay(date, { day: 'numeric', month: 'long', year: 'numeric' })}`
      await saveDay(uid, { date, title, file: read.file, topics: read.topics }, read.pictures)
      onSaved()
      setStage('questions')
      setElapsed(0)
      try {
        await writeQuestions(uid, date)
      } catch {
        /* the notes are saved; the day page offers to write the quiz again */
      }
      navigate(`${CA_BASE}/day/${date}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save this PDF.')
      setStage('')
    }
  }

  const busy = stage !== ''
  return (
    <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
      <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">📄 Add a day's PDF</h2>
      <label
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          if (!busy) void pick(e.dataTransfer.files[0])
        }}
        className={`mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-6 text-center transition ${busy ? 'cursor-wait opacity-60' : 'hover:border-indigo-400 hover:bg-indigo-50/40 dark:hover:bg-indigo-500/5'} border-slate-300 dark:border-slate-600`}
      >
        <input ref={input} type="file" accept="application/pdf,.pdf" className="sr-only" disabled={busy} onChange={(e) => void pick(e.target.files?.[0])} />
        <span className="text-3xl">⬆️</span>
        <span className="mt-1 font-semibold text-slate-700 dark:text-slate-200">{stage === 'reading' ? `Reading the PDF… ${progress}%` : 'Choose or drop the PDF'}</span>
        <span className="text-xs text-slate-400">It's read on this device; only the notes and infographics are saved.</span>
      </label>

      {read && (
        <div className="mt-4 rounded-2xl bg-slate-50 p-4 dark:bg-slate-900/50">
          <div className="text-sm text-slate-600 dark:text-slate-300">
            <span className="font-semibold text-slate-900 dark:text-slate-100">{read.file}</span>: {read.topics.length} topics in {new Set(read.topics.map((t) => t.category)).size} sections, {Object.keys(read.pictures).length} infographics.
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <label className="text-sm text-slate-600 dark:text-slate-300">
              Date{' '}
              <input type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} disabled={busy} className="ml-1 rounded-lg border border-slate-200 bg-white px-2 py-1 dark:border-slate-600 dark:bg-slate-900" />
            </label>
            <button type="button" onClick={() => void save()} disabled={busy} className="rounded-xl bg-indigo-600 px-5 py-2 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">
              {stage === 'saving' ? 'Saving…' : stage === 'questions' ? 'Writing the quiz…' : existing ? 'Save and replace' : 'Save notes'}
            </button>
            {stage === 'questions' && <span className="text-sm text-slate-500">{elapsed}s · the AI is writing questions from the notes and infographics (about a minute)</span>}
            {!busy && existing && <span className="text-sm text-amber-600 dark:text-amber-400">This date already has a PDF.</span>}
          </div>
        </div>
      )}
      {error && <p className="mt-3 rounded-xl bg-rose-50 px-4 py-2 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">{error}</p>}
    </div>
  )
}
