import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { deleteChecklist, listChecklists } from '../../lib/checklist/api'
import { dayKey, formatDay } from '../../lib/checklist/dates'
import { forgetDay, getResults, type DayResult } from '../../lib/checklist/results'
import type { ChecklistSummary } from '../../lib/checklist/types'
import { onUserDataApplied } from '../../lib/sync/userDataSync'
import ChecklistShell from './ChecklistShell'
import UploadCard from './UploadCard'

const PAGE = 30
const RANGES = [3, 7, 15, 30]

export default function ChecklistHome() {
  return (
    <ChecklistShell
      backTo="/english"
      backLabel="English"
      title="Daily Checklist"
      intro="Upload each day's checklist PDF. Its synonyms, antonyms, vocabulary, idioms, phrasal verbs and one-word substitutes become your words to learn and play."
    >
      {(uid) => <Checklists uid={uid} />}
    </ChecklistShell>
  )
}

function Checklists({ uid }: { uid: string }) {
  const [days, setDays] = useState<ChecklistSummary[] | null>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [results, setResults] = useState(getResults)
  const [shown, setShown] = useState(PAGE)

  useEffect(() => {
    let cancelled = false
    listChecklists()
      .then((list) => {
        if (!cancelled) setDays(list)
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Could not load your checklists.')
      })
    return () => {
      cancelled = true
    }
  }, [attempt])

  // scores arrive from the account sync a moment after the page opens on a new device
  useEffect(() => onUserDataApplied(() => setResults(getResults())), [])

  const addDay = (day: ChecklistSummary) => setDays((list) => [day, ...(list ?? []).filter((d) => d.date !== day.date)].sort((a, b) => b.date.localeCompare(a.date)))

  async function remove(date: string) {
    if (!window.confirm(`Delete the checklist of ${formatDay(date)} and its scores? You can upload the PDF again later.`)) return
    try {
      await deleteChecklist(uid, date)
      forgetDay(date)
      setResults(getResults())
      setDays((list) => (list ?? []).filter((d) => d.date !== date))
      setError('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete it.')
    }
  }

  const today = dayKey()
  const yesterday = dayKey(1)
  const labelOf = (date: string) => (date === today ? 'Today' : date === yesterday ? 'Yesterday' : '')
  // the two newest checklists get a button of their own: usually today's and yesterday's
  const newest = days?.slice(0, 2) ?? []
  const missed = (days ?? []).reduce((n, d) => n + (results[d.date]?.missed.length ?? 0), 0)

  return (
    <div className="space-y-6">
      <UploadCard uid={uid} days={days ?? []} onSaved={addDay} />

      {error && (
        <p role="alert" className="rounded-2xl bg-rose-50 dark:bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">
          {error}{' '}
          {!days && (
            <button
              onClick={() => {
                setError('')
                setAttempt((n) => n + 1)
              }}
              className="font-semibold underline"
            >
              Try again
            </button>
          )}
        </p>
      )}
      {!days && !error && <p className="text-sm text-slate-500 dark:text-slate-400">Loading your checklists…</p>}

      {days && days.length > 0 && (
        <section className="rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Revise</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Play one day, or mix several days into one game.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {newest.map((d) => (
              <Chip key={d.date} to={`play?day=${d.date}`} strong>
                {labelOf(d.date) || formatDay(d.date)}
              </Chip>
            ))}
            {RANGES.filter((n) => days.length >= n).map((n) => (
              <Chip key={n} to={`play?last=${n}`}>
                Last {n} checklists
              </Chip>
            ))}
            {days.length > 1 && days.length < RANGES[RANGES.length - 1] && !RANGES.includes(days.length) && <Chip to={`play?last=${days.length}`}>All {days.length} checklists</Chip>}
            {missed > 0 && <Chip to="play?missed=1">Only ones I missed ({missed})</Chip>}
          </div>
        </section>
      )}

      {days && (
        <section>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">History</h2>
          {days.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">No checklists yet. Upload today's PDF to start your history.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {days.slice(0, shown).map((d) => (
                <DayRow key={d.date} day={d} result={results[d.date]} label={labelOf(d.date)} onDelete={() => void remove(d.date)} />
              ))}
            </ul>
          )}
          {days.length > shown && (
            <button onClick={() => setShown((n) => n + PAGE)} className="mt-4 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
              Show older checklists
            </button>
          )}
        </section>
      )}
    </div>
  )
}

function Chip({ to, strong = false, children }: { to: string; strong?: boolean; children: ReactNode }) {
  return (
    <Link
      to={`/english/daily-checklist/${to}`}
      className={[
        'rounded-full px-4 py-2 text-sm font-semibold transition',
        strong ? 'bg-indigo-600 text-white hover:bg-indigo-500' : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-300 dark:hover:bg-indigo-500/20',
      ].join(' ')}
    >
      {children}
    </Link>
  )
}

function DayRow({ day, result, label, onDelete }: { day: ChecklistSummary; result?: DayResult; label: string; onDelete: () => void }) {
  const { vocab, idiom, phrasal, oneword } = day.counts
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl bg-white dark:bg-slate-800 px-5 py-4 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
      <div className="min-w-0 flex-1 basis-56">
        <p className="font-bold text-slate-900 dark:text-slate-100">
          {formatDay(day.date)}
          {label && <span className="ml-2 rounded-full bg-emerald-100 dark:bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">{label}</span>}
        </p>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {vocab} vocabulary, {idiom} idioms, {phrasal} phrasal verbs, {oneword} one-word
        </p>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {result ? (
            <>
              Played {result.plays === 1 ? 'once' : `${result.plays} times`}, right first time: best <span className="font-semibold text-emerald-600 dark:text-emerald-400">{result.best}%</span>, last {result.last}%
            </>
          ) : (
            'Not played yet'
          )}
        </p>
      </div>
      <div className="flex items-center gap-2 text-sm font-semibold">
        <Link to={`/english/daily-checklist/${day.date}`} className="rounded-xl bg-slate-100 dark:bg-slate-700 px-4 py-2 text-slate-700 dark:text-slate-200 transition hover:bg-slate-200 dark:hover:bg-slate-600">
          Learn
        </Link>
        <Link to={`/english/daily-checklist/play?day=${day.date}`} className="rounded-xl bg-indigo-600 px-4 py-2 text-white transition hover:bg-indigo-500">
          Play
        </Link>
        <button onClick={onDelete} aria-label={`Delete the checklist of ${formatDay(day.date)}`} title="Delete" className="rounded-xl px-2 py-2 text-slate-400 transition hover:text-rose-600 dark:hover:text-rose-400">
          🗑
        </button>
      </div>
    </li>
  )
}
