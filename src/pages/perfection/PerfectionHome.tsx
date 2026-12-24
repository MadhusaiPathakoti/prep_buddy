import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import LearntButton from '../../components/awareness/LearntButton'
import { dayKey, formatDay } from '../../lib/checklist/dates'
import { deletePerfection, listPerfection } from '../../lib/perfection/api'
import { PV_GAMES } from '../../lib/perfection/games'
import { forgetPvDay, getPvLearnt, getPvResults, setPvLearnt } from '../../lib/perfection/results'
import type { PerfectionSummary } from '../../lib/perfection/types'
import { onUserDataApplied } from '../../lib/sync/userDataSync'
import ChecklistShell from '../checklist/ChecklistShell'
import PerfectionUpload from './PerfectionUpload'
import { LoadError, Loading, PV_BASE } from './shared'

const PAGE = 30
const RANGES = [3, 7, 15, 30]
const card = 'rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700'
const heading = 'text-lg font-bold text-slate-900 dark:text-slate-100'
const quiet = 'text-sm text-slate-500 dark:text-slate-400'
const greyBtn = 'rounded-xl bg-slate-100 dark:bg-slate-700 px-4 py-2 text-slate-700 dark:text-slate-200 transition hover:bg-slate-200 dark:hover:bg-slate-600'

export default function PerfectionHome() {
  return (
    <ChecklistShell
      backTo="/english"
      backLabel="English"
      title="Perfection Vocab"
      intro="Upload each day's Vocab of Perfection PDF. Learn its words with their meanings and the sentences they came from, mark the day as learnt, and its words join your bank to revise and play."
      signInTitle="Sign in to keep your Perfection Vocab"
    >
      {(uid) => <Days uid={uid} />}
    </ChecklistShell>
  )
}

function Days({ uid }: { uid: string }) {
  const [days, setDays] = useState<PerfectionSummary[] | null>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [results, setResults] = useState(getPvResults)
  const [learnt, setLearnt] = useState(getPvLearnt)
  const [shown, setShown] = useState(PAGE)

  useEffect(() => {
    let cancelled = false
    listPerfection()
      .then((list) => !cancelled && setDays(list))
      .catch((err: unknown) => !cancelled && setError(err instanceof Error ? err.message : 'Could not load your days.'))
    return () => {
      cancelled = true
    }
  }, [attempt])

  // scores and learnt marks arrive from the account sync a moment after the page opens on a new device
  useEffect(
    () =>
      onUserDataApplied(() => {
        setResults(getPvResults())
        setLearnt(getPvLearnt())
      }),
    [],
  )

  const addDay = (day: PerfectionSummary) => setDays((list) => [day, ...(list ?? []).filter((d) => d.date !== day.date)].sort((a, b) => b.date.localeCompare(a.date)))

  async function remove(date: string) {
    if (!window.confirm(`Delete the words of ${formatDay(date)} and their progress?${learnt[date] ? ' They also leave your bank.' : ''} You can upload the PDF again later.`)) return
    try {
      await deletePerfection(uid, date)
      forgetPvDay(date)
      setResults(getPvResults())
      setLearnt(setPvLearnt(date, false))
      setDays((list) => (list ?? []).filter((d) => d.date !== date))
      setError('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete it.')
    }
  }

  const today = dayKey()
  const yesterday = dayKey(1)
  const labelOf = (date: string) => (date === today ? 'Today' : date === yesterday ? 'Yesterday' : '')
  const learntDays = (days ?? []).filter((d) => learnt[d.date])
  const missed = (days ?? []).reduce((n, d) => n + (results[d.date]?.missed.length ?? 0), 0)

  return (
    <div className="space-y-6">
      <PerfectionUpload uid={uid} days={days ?? []} onSaved={addDay} />

      {error && (
        <LoadError
          error={error}
          retry={
            days
              ? undefined
              : () => {
                  setError('')
                  setAttempt((n) => n + 1)
                }
          }
        />
      )}
      {!days && !error && <Loading />}

      {days && days.length > 0 && (
        <>
          <section className={`flex flex-wrap items-center gap-4 ${card}`}>
            <div className="min-w-0 flex-1 basis-64">
              <h2 className={heading}>📚 Your word bank</h2>
              <p className={`mt-1 ${quiet}`} aria-live="polite">
                {learntDays.length === 0
                  ? 'Empty so far. Mark a day as learnt and its words are added here.'
                  : `The words of the ${learntDays.length === 1 ? 'day' : `${learntDays.length} days`} you marked as learnt. Search them, revise them as flashcards, or play them.`}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-sm font-semibold">
              <Link to={`${PV_BASE}/bank`} className={greyBtn}>
                Open bank
              </Link>
              {learntDays.length > 0 && (
                <>
                  <Link to={`${PV_BASE}/revise`} className="rounded-xl bg-emerald-600 px-4 py-2 text-white transition hover:bg-emerald-500">
                    Flashcards
                  </Link>
                  <Link to={`${PV_BASE}/play?bank=all`} className="rounded-xl bg-indigo-600 px-4 py-2 text-white transition hover:bg-indigo-500">
                    Quiz
                  </Link>
                </>
              )}
            </div>
          </section>

          <section className="rounded-3xl bg-gradient-to-br from-indigo-600 to-violet-600 p-6 text-white shadow-sm">
            <h2 className="text-lg font-bold">Revision games</h2>
            <p className="mt-1 text-sm text-indigo-100">Play with your bank, or with any days you uploaded.</p>
            <div className="mt-4 flex flex-wrap gap-2 text-sm font-semibold">
              {PV_GAMES.map((g) => (
                <Link key={g.id} to={`${PV_BASE}/games/${g.id}${learntDays.length ? '?learnt=1' : ''}`} className="rounded-full bg-white/15 px-3 py-1.5 transition hover:bg-white/25">
                  {g.icon} {g.title}
                </Link>
              ))}
            </div>
          </section>

          <section className={card}>
            <h2 className={heading}>Quick quiz</h2>
            <p className={`mt-1 ${quiet}`}>Quiz yourself on one day, or mix several days together.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {days.slice(0, 2).map((d) => (
                <Chip key={d.date} to={`play?day=${d.date}`} strong>
                  {labelOf(d.date) || formatDay(d.date)}
                </Chip>
              ))}
              {RANGES.filter((n) => days.length >= n).map((n) => (
                <Chip key={n} to={`play?last=${n}`}>
                  Last {n} days
                </Chip>
              ))}
              {missed > 0 && <Chip to="play?missed=1">Only ones I missed ({missed})</Chip>}
            </div>
          </section>
        </>
      )}

      {days && (
        <section>
          <div className="flex items-baseline justify-between gap-3">
            <h2 className={heading}>History</h2>
            {days.length > 0 && (
              <p className={quiet}>
                {learntDays.length} of {days.length} learnt
              </p>
            )}
          </div>
          {days.length === 0 ? (
            <p className={`mt-2 ${quiet}`}>No days yet. Upload today's PDF to start your history.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {days.slice(0, shown).map((d) => {
                const result = results[d.date]
                return (
                  <li key={d.date} className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl bg-white dark:bg-slate-800 px-5 py-4 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
                    <div className="min-w-0 flex-1 basis-56">
                      <p className="font-bold text-slate-900 dark:text-slate-100">
                        {formatDay(d.date)}
                        {labelOf(d.date) && (
                          <span className="ml-2 rounded-full bg-emerald-100 dark:bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">{labelOf(d.date)}</span>
                        )}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{d.words} words</p>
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
                      <LearntButton on={!!learnt[d.date]} onToggle={() => setLearnt(setPvLearnt(d.date, !learnt[d.date]))} />
                      <Link to={`${PV_BASE}/${d.date}`} className={greyBtn}>
                        Learn
                      </Link>
                      <Link to={`${PV_BASE}/play?day=${d.date}`} className="rounded-xl bg-indigo-600 px-4 py-2 text-white transition hover:bg-indigo-500">
                        Play
                      </Link>
                      <button onClick={() => void remove(d.date)} aria-label={`Delete the words of ${formatDay(d.date)}`} title="Delete" className="rounded-xl px-2 py-2 text-slate-400 transition hover:text-rose-600 dark:hover:text-rose-400">
                        🗑
                      </button>
                    </div>
                  </li>
                )
              })}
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
      to={`${PV_BASE}/${to}`}
      className={[
        'rounded-full px-4 py-2 text-sm font-semibold transition',
        strong ? 'bg-indigo-600 text-white hover:bg-indigo-500' : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-300 dark:hover:bg-indigo-500/20',
      ].join(' ')}
    >
      {children}
    </Link>
  )
}
