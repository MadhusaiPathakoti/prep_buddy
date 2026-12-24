import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import LearntButton from '../../components/awareness/LearntButton'
import { SpeakerButton } from '../../components/Pronounce'
import { formatDay, isDayKey } from '../../lib/checklist/dates'
import { getPvLearnt, setPvLearnt } from '../../lib/perfection/results'
import ChecklistShell from '../checklist/ChecklistShell'
import { LoadError, Loading, PV_BASE, Related } from './shared'
import { usePvDays } from './usePerfection'

/** One day's words to read through, with the meanings optionally covered to test yourself. */
export default function PerfectionDay() {
  const { date = '' } = useParams()
  if (!isDayKey(date)) return <Navigate to={PV_BASE} replace />
  return (
    <ChecklistShell backTo={PV_BASE} backLabel="Perfection Vocab" title={formatDay(date)} intro="Learn the day's words, then mark them as learnt to add them to your bank. Cover the meanings to test yourself first." signInTitle="Sign in to keep your Perfection Vocab">
      {(uid) => <Words key={date} uid={uid} date={date} />}
    </ChecklistShell>
  )
}

function Words({ uid, date }: { uid: string; date: string }) {
  const { days, error, retry } = usePvDays(uid, date)
  const [learnt, setLearnt] = useState(() => !!getPvLearnt()[date])
  const [covered, setCovered] = useState(false)
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set())

  if (error) return <LoadError error={error} retry={retry} />
  if (!days) return <Loading />
  const words = days[0]?.vocab
  if (!words) return <p className="text-sm text-slate-500 dark:text-slate-400">There are no words saved for this day.</p>
  const toggle = () => setLearnt(!!setPvLearnt(date, !learnt)[date])

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <Link to={`${PV_BASE}/play?day=${date}`} className="rounded-xl bg-indigo-600 px-5 py-2.5 font-semibold text-white shadow-sm transition hover:bg-indigo-500">
          Play this day
        </Link>
        <Link to={`${PV_BASE}/games?days=pv:${date}`} className="rounded-xl bg-violet-600 px-5 py-2.5 font-semibold text-white shadow-sm transition hover:bg-violet-500">
          Revision games
        </Link>
        <button
          onClick={() => {
            setCovered((c) => !c)
            setOpen(new Set())
          }}
          className="rounded-xl bg-slate-100 dark:bg-slate-700 px-5 py-2.5 font-semibold text-slate-700 dark:text-slate-200 transition hover:bg-slate-200 dark:hover:bg-slate-600"
        >
          {covered ? 'Show meanings' : 'Cover meanings'}
        </button>
        <LearntButton on={learnt} onToggle={toggle} />
      </div>

      <h2 className="mt-6 text-lg font-bold text-slate-900 dark:text-slate-100">{words.length} words</h2>
      <ol className="mt-3 space-y-3">
        {words.map((w, i) => (
          <li key={w.word} className="rounded-2xl bg-white dark:bg-slate-800 px-5 py-4 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                <span className="mr-1 text-slate-400">{i + 1}.</span>
                {w.word}
              </h3>
              <SpeakerButton word={w.word} size="sm" />
            </div>
            {covered && !open.has(w.word) ? (
              <button
                onClick={() => setOpen((s) => new Set(s).add(w.word))}
                className="mt-2 w-full rounded-xl border border-dashed border-slate-300 dark:border-slate-600 px-4 py-3 text-sm font-semibold text-slate-500 dark:text-slate-400 transition hover:bg-slate-50 dark:hover:bg-slate-700/50"
              >
                Show the meaning
              </button>
            ) : (
              <>
                <p className="mt-1 text-slate-700 dark:text-slate-300">{w.meaning}</p>
                <Related synonyms={w.synonyms} antonyms={w.antonyms} />
                {w.example && (
                  <p className="mt-3 rounded-xl bg-indigo-50/60 dark:bg-indigo-500/10 px-3 py-2 text-sm text-slate-700 dark:text-slate-300">
                    <span className="font-semibold text-indigo-700 dark:text-indigo-300">Example: </span>
                    <span className="italic">{w.example}</span>
                  </p>
                )}
              </>
            )}
          </li>
        ))}
      </ol>

      <div className="mt-8 rounded-3xl bg-white dark:bg-slate-800 p-6 text-center shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
        {learnt ? (
          <>
            <p className="font-semibold text-emerald-700 dark:text-emerald-300">✓ These words are in your bank.</p>
            <Link to={`${PV_BASE}/bank`} className="mt-3 inline-block font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
              Open your bank →
            </Link>
          </>
        ) : (
          <button onClick={toggle} className="rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-emerald-500">
            I have learnt these words: add them to my bank
          </button>
        )}
      </div>
    </div>
  )
}
