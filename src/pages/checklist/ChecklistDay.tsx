import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import LearntButton from '../../components/awareness/LearntButton'
import { SpeakerButton } from '../../components/Pronounce'
import { formatDay, isDayKey } from '../../lib/checklist/dates'
import { getLearntDays, setDayLearnt } from '../../lib/checklist/learnt'
import { itemKey } from '../../lib/checklist/questions'
import { KIND_LABEL, KINDS, type ChecklistItem, type WordNote } from '../../lib/checklist/types'
import ChecklistShell from './ChecklistShell'
import { useChecklists } from './useChecklists'

/** One day's words to read through, with the meanings optionally covered to test yourself. */
export default function ChecklistDay() {
  const { date = '' } = useParams()
  if (!isDayKey(date)) return <Navigate to="/english/daily-checklist" replace />
  return (
    <ChecklistShell backTo="/english/daily-checklist" backLabel="Daily Checklist" title={formatDay(date)} intro="Learn the day's words, then play them. Cover the meanings to test yourself first.">
      {(uid) => <Words key={date} uid={uid} date={date} />}
    </ChecklistShell>
  )
}

function Words({ uid, date }: { uid: string; date: string }) {
  const { checklists, error, retry } = useChecklists(uid, date)
  const [learnt, setLearnt] = useState(() => !!getLearntDays()[date])
  const [covered, setCovered] = useState(false)
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set())

  if (error)
    return (
      <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">
        {error}{' '}
        <button onClick={retry} className="font-semibold underline">
          Try again
        </button>
      </p>
    )
  if (!checklists) return <p className="text-sm text-slate-500 dark:text-slate-400">Loading…</p>
  const items = checklists[0]?.items ?? []
  if (items.length === 0) return <p className="text-sm text-slate-500 dark:text-slate-400">There is no checklist saved for this day.</p>

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <Link to={`/english/daily-checklist/play?day=${date}`} className="rounded-xl bg-indigo-600 px-5 py-2.5 font-semibold text-white shadow-sm transition hover:bg-indigo-500">
          Play this day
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
        <LearntButton on={learnt} onToggle={() => setLearnt(!!setDayLearnt(date, !learnt)[date])} />
        {learnt && (
          <Link to="/english/daily-checklist/banks" className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
            In your word banks →
          </Link>
        )}
      </div>

      {KINDS.map((kind) => {
        const group = items.filter((i) => i.kind === kind)
        if (group.length === 0) return null
        return (
          <section key={kind} className="mt-8">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{KIND_LABEL[kind]}</h2>
            <div className="mt-3 space-y-4">
              {group.map((item) => {
                const key = itemKey(item)
                return <ItemCard key={key} item={item} hidden={covered && !open.has(key)} onReveal={() => setOpen((s) => new Set(s).add(key))} />
              })}
            </div>
          </section>
        )
      })}
    </div>
  )
}

function ItemCard({ item, hidden, onReveal }: { item: ChecklistItem; hidden: boolean; onReveal: () => void }) {
  return (
    <article className="rounded-2xl bg-white dark:bg-slate-800 p-5 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
      <div className="flex items-center gap-2">
        <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">{item.term}</h3>
        <SpeakerButton word={item.term} size="sm" />
      </div>
      {hidden ? (
        <button
          onClick={onReveal}
          className="mt-2 w-full rounded-xl border border-dashed border-slate-300 dark:border-slate-600 px-4 py-4 text-sm font-semibold text-slate-500 dark:text-slate-400 transition hover:bg-slate-50 dark:hover:bg-slate-700/50"
        >
          Show the meaning
        </button>
      ) : (
        <>
          <p className="mt-1 text-slate-700 dark:text-slate-300">{item.meaning}</p>
          {item.kind !== 'vocab' && item.sentence && <p className="mt-2 text-sm italic text-slate-500 dark:text-slate-400">{item.sentence}</p>}
          {item.kind === 'vocab' && (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Notes title="Synonyms" tone="text-emerald-700 dark:text-emerald-300" notes={item.synonyms} />
              <Notes title="Antonyms" tone="text-rose-700 dark:text-rose-300" notes={item.antonyms} />
            </div>
          )}
          {item.kind === 'oneword' && (
            <div className="mt-4">
              <Notes title="The other options" tone="text-slate-600 dark:text-slate-300" notes={item.others} />
            </div>
          )}
        </>
      )}
    </article>
  )
}

function Notes({ title, tone, notes }: { title: string; tone: string; notes: WordNote[] }) {
  if (notes.length === 0) return null
  return (
    <div>
      <h4 className={`text-sm font-bold ${tone}`}>{title}</h4>
      <dl className="mt-1 space-y-1.5 text-sm">
        {notes.map((n) => (
          <div key={n.word}>
            <dt className="inline font-semibold text-slate-800 dark:text-slate-200">{n.word}: </dt>
            <dd className="inline text-slate-600 dark:text-slate-400">{n.meaning}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
