import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import LearntButton from '../../components/awareness/LearntButton'
import { dayKey, formatDay } from '../../lib/checklist/dates'
import { deleteEditorial, listEditorials } from '../../lib/editorial/api'
import { forgetEdDay, getEdLearnt, getEdResults, setEdLearnt, type DayResult } from '../../lib/editorial/results'
import { resumeEditorialWords } from '../../lib/editorial/toDictionary'
import { GAMES } from '../../lib/editorial/games'
import type { EditorialSummary } from '../../lib/editorial/types'
import { onUserDataApplied } from '../../lib/sync/userDataSync'
import ChecklistShell from '../checklist/ChecklistShell'
import EditorialUpload from './EditorialUpload'

const PAGE = 30
const RANGES = [3, 7, 15, 30]
export const ED_BASE = '/english/daily-editorial'

export default function EditorialHome() {
  return (
    <ChecklistShell
      backTo="/english"
      backLabel="English"
      title="Daily Editorial Analysis"
      intro="Upload each day's editorial PDF. Its vocabulary (meaning, synonyms, antonyms, example), one-word substitutes, phrasal verbs and idioms, each with its picture, become your cards to learn and play."
      signInTitle="Sign in to keep your editorial days"
    >
      {(uid) => <Days uid={uid} />}
    </ChecklistShell>
  )
}

function Days({ uid }: { uid: string }) {
  const [days, setDays] = useState<EditorialSummary[] | null>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [results, setResults] = useState(getEdResults)
  const [learnt, setLearnt] = useState(getEdLearnt)
  const [shown, setShown] = useState(PAGE)

  useEffect(() => {
    let cancelled = false
    listEditorials()
      .then((list) => !cancelled && setDays(list))
      .catch((err: unknown) => !cancelled && setError(err instanceof Error ? err.message : 'Could not load your editorial days.'))
    return () => {
      cancelled = true
    }
  }, [attempt])

  useEffect(() => resumeEditorialWords(uid), [uid])

  // scores and learnt marks arrive from the account sync a moment after the page opens on a new device
  useEffect(
    () =>
      onUserDataApplied(() => {
        setResults(getEdResults())
        setLearnt(getEdLearnt())
      }),
    [],
  )

  const addDay = (day: EditorialSummary) => setDays((list) => [day, ...(list ?? []).filter((d) => d.date !== day.date)].sort((a, b) => b.date.localeCompare(a.date)))

  async function remove(date: string) {
    if (!window.confirm(`Delete the editorial of ${formatDay(date)}, its pictures and its progress?${learnt[date] ? ' Its cards also leave your banks.' : ''} You can upload the PDF again later.`)) return
    try {
      await deleteEditorial(uid, date)
      forgetEdDay(date)
      setResults(getEdResults())
      setLearnt(setEdLearnt(date, false))
      setDays((list) => (list ?? []).filter((d) => d.date !== date))
      setError('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete it.')
    }
  }

  const today = dayKey()
  const yesterday = dayKey(1)
  const labelOf = (date: string) => (date === today ? 'Today' : date === yesterday ? 'Yesterday' : '')
  const newest = days?.slice(0, 2) ?? []
  const learntCount = (days ?? []).filter((d) => learnt[d.date]).length
  const missed = (days ?? []).reduce((n, d) => n + (results[d.date]?.missed.length ?? 0), 0)

  return (
    <div className="space-y-6">
      <EditorialUpload uid={uid} days={days ?? []} onSaved={addDay} />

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
      {!days && !error && <p className="text-sm text-slate-500 dark:text-slate-400">Loading your editorial days…</p>}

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
                Last {n} days
              </Chip>
            ))}
            {days.length > 2 && days.length < RANGES[RANGES.length - 1] && !RANGES.includes(days.length) && <Chip to={`play?last=${days.length}`}>All {days.length} days</Chip>}
            {missed > 0 && <Chip to="play?missed=1">Only ones I missed ({missed})</Chip>}
          </div>
        </section>
      )}

      {days && days.length > 0 && (
        <section className="rounded-3xl bg-gradient-to-br from-indigo-600 to-violet-600 p-6 text-white shadow-sm">
          <h2 className="text-lg font-bold">Practice games</h2>
          <p className="mt-1 text-sm text-indigo-100">Use your words until they stick: across all your days, any period, particular PDFs and topics.</p>
          <div className="mt-4 flex flex-wrap gap-2 text-sm font-semibold">
            {GAMES.map((g) => (
              <Link key={g.id} to={`${ED_BASE}/games/${g.id}`} className="rounded-full bg-white/15 px-3 py-1.5 transition hover:bg-white/25">
                {g.icon} {g.title}
              </Link>
            ))}
          </div>
        </section>
      )}

      {days && days.length > 0 && (
        <section className="flex flex-wrap items-center gap-4 rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
          <div className="min-w-0 flex-1 basis-64">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Word banks</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400" aria-live="polite">
              {learntCount === 0
                ? 'Mark a day as learnt and its cards are added to your vocabulary, synonyms, antonyms, one-word, phrasal verb and idiom banks. Revise or play them by period, from editorials, checklists or both.'
                : `The cards of ${learntCount === 1 ? 'the day' : `the ${learntCount} days`} you marked as learnt, sorted into banks. Revise or play them by period, from editorials, checklists or both.`}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-sm font-semibold">
            <Link to={`${ED_BASE}/banks`} className="rounded-xl bg-slate-100 dark:bg-slate-700 px-4 py-2 text-slate-700 dark:text-slate-200 transition hover:bg-slate-200 dark:hover:bg-slate-600">
              Open banks
            </Link>
            {learntCount > 0 && (
              <>
                <Link to={`${ED_BASE}/revise?bank=all`} className="rounded-xl bg-emerald-600 px-4 py-2 text-white transition hover:bg-emerald-500">
                  Revise all
                </Link>
                <Link to={`${ED_BASE}/play?bank=all`} className="rounded-xl bg-indigo-600 px-4 py-2 text-white transition hover:bg-indigo-500">
                  Play all
                </Link>
              </>
            )}
          </div>
        </section>
      )}

      {days && (
        <section>
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">History</h2>
            {days.length > 0 && (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {learntCount} of {days.length} learnt
              </p>
            )}
          </div>
          {days.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">No editorial days yet. Upload today's PDF to start your history.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {days.slice(0, shown).map((d) => (
                <DayRow
                  key={d.date}
                  day={d}
                  result={results[d.date]}
                  label={labelOf(d.date)}
                  learnt={!!learnt[d.date]}
                  onToggleLearnt={() => setLearnt(setEdLearnt(d.date, !learnt[d.date]))}
                  onDelete={() => void remove(d.date)}
                />
              ))}
            </ul>
          )}
          {days.length > shown && (
            <button onClick={() => setShown((n) => n + PAGE)} className="mt-4 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
              Show older days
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
      to={`${ED_BASE}/${to}`}
      className={[
        'rounded-full px-4 py-2 text-sm font-semibold transition',
        strong ? 'bg-indigo-600 text-white hover:bg-indigo-500' : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-300 dark:hover:bg-indigo-500/20',
      ].join(' ')}
    >
      {children}
    </Link>
  )
}

interface DayRowProps {
  day: EditorialSummary
  result?: DayResult
  label: string
  learnt: boolean
  onToggleLearnt: () => void
  onDelete: () => void
}

function DayRow({ day, result, label, learnt, onToggleLearnt, onDelete }: DayRowProps) {
  const { vocab, oneword, phrasal, idiom } = day.counts
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl bg-white dark:bg-slate-800 px-5 py-4 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
      <div className="min-w-0 flex-1 basis-56">
        <p className="font-bold text-slate-900 dark:text-slate-100">
          {formatDay(day.date)}
          {label && <span className="ml-2 rounded-full bg-emerald-100 dark:bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">{label}</span>}
        </p>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {vocab} vocabulary, {oneword} one-word, {phrasal} phrasal verbs, {idiom} idioms{day.images > 0 ? ` · ${day.images} pictures` : ''}
        </p>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {result && result.plays > 0 ? (
            <>
              Played {result.plays === 1 ? 'once' : `${result.plays} times`}, right first time: best <span className="font-semibold text-emerald-600 dark:text-emerald-400">{result.best}%</span>, last {result.last}%
            </>
          ) : (
            'Not played yet'
          )}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
        <LearntButton on={learnt} onToggle={onToggleLearnt} />
        <Link to={`${ED_BASE}/${day.date}`} className="rounded-xl bg-slate-100 dark:bg-slate-700 px-4 py-2 text-slate-700 dark:text-slate-200 transition hover:bg-slate-200 dark:hover:bg-slate-600">
          Learn
        </Link>
        <Link to={`${ED_BASE}/play?day=${day.date}`} className="rounded-xl bg-indigo-600 px-4 py-2 text-white transition hover:bg-indigo-500">
          Play
        </Link>
        <button onClick={onDelete} aria-label={`Delete the editorial of ${formatDay(day.date)}`} title="Delete" className="rounded-xl px-2 py-2 text-slate-400 transition hover:text-rose-600 dark:hover:text-rose-400">
          🗑
        </button>
      </div>
    </li>
  )
}
