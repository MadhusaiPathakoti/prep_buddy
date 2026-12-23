import { useMemo, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { SpeakerButton } from '../../components/Pronounce'
import { bankById, BANKS, bankWords, type BankId, type BankWord } from '../../lib/checklist/banks'
import { formatDay } from '../../lib/checklist/dates'
import type { Checklist } from '../../lib/checklist/types'
import ChecklistShell from './ChecklistShell'
import { useChecklists } from './useChecklists'
import { useLearntDays } from './useLearntDays'

const HOME = '/english/daily-checklist'
const PAGE = 50

/** `/banks` lists the banks; `/banks/:bank` shows one bank's words. */
export default function ChecklistBanks() {
  const { bank: id } = useParams()
  const bank = bankById(id)
  if (id && !bank) return <Navigate to={`${HOME}/banks`} replace />
  return (
    <ChecklistShell
      backTo={bank ? `${HOME}/banks` : HOME}
      backLabel={bank ? 'Word banks' : 'Daily Checklist'}
      title={bank ? `${bank.label} bank` : 'Word banks'}
      intro="Words from every checklist you marked as learnt. Play them any time to keep them fresh."
    >
      {(uid) => <Banks uid={uid} bank={bank?.id ?? null} />}
    </ChecklistShell>
  )
}

function Banks({ uid, bank }: { uid: string; bank: BankId | null }) {
  const days = useLearntDays()
  const { checklists, error, retry } = useChecklists(uid, days)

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
  if (checklists.length === 0)
    return (
      <div className="rounded-3xl bg-white dark:bg-slate-800 p-8 text-center shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
        <p className="text-slate-700 dark:text-slate-300">Your banks are empty. Mark a checklist as learnt and its words are added here.</p>
        <Link to={HOME} className="mt-4 inline-block rounded-xl bg-indigo-600 px-5 py-2.5 font-semibold text-white transition hover:bg-indigo-500">
          Go to your checklists
        </Link>
      </div>
    )
  return bank ? <BankList key={bank} bank={bank} checklists={checklists} /> : <Overview checklists={checklists} />
}

function Overview({ checklists }: { checklists: Checklist[] }) {
  const counts = useMemo(() => BANKS.map((b) => ({ ...b, count: bankWords(checklists, b.id).length })), [checklists])
  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <Link to={`${HOME}/play?bank=all`} className="inline-block rounded-xl bg-indigo-600 px-5 py-2.5 font-semibold text-white shadow-sm transition hover:bg-indigo-500">
          Play all banks
        </Link>
        <Link to="/english/daily-editorial/banks?source=both" className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
          Revise with your editorials, by period →
        </Link>
      </div>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {counts.map((b) => (
          <li key={b.id} className="flex items-center gap-3 rounded-2xl bg-white dark:bg-slate-800 p-5 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
            <span aria-hidden="true" className="text-2xl">
              {b.icon}
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="font-bold text-slate-900 dark:text-slate-100">{b.label}</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">{b.count === 1 ? '1 entry' : `${b.count} entries`}</p>
            </div>
            {b.count > 0 && (
              <div className="flex gap-2 text-sm font-semibold">
                <Link
                  to={`${HOME}/banks/${b.id}`}
                  aria-label={`Open the ${b.label} bank`}
                  className="rounded-xl bg-slate-100 dark:bg-slate-700 px-4 py-2 text-slate-700 dark:text-slate-200 transition hover:bg-slate-200 dark:hover:bg-slate-600"
                >
                  Open
                </Link>
                <Link to={`${HOME}/play?bank=${b.id}`} aria-label={`Play the ${b.label} bank`} className="rounded-xl bg-indigo-600 px-4 py-2 text-white transition hover:bg-indigo-500">
                  Play
                </Link>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

function matches(word: BankWord, query: string): boolean {
  return [word.term, word.meaning, ...(word.pairs ?? []).map((p) => p.word)].some((text) => text.toLowerCase().includes(query))
}

function BankList({ bank, checklists }: { bank: BankId; checklists: Checklist[] }) {
  const words = useMemo(() => bankWords(checklists, bank), [checklists, bank])
  const [search, setSearch] = useState('')
  const [shown, setShown] = useState(PAGE)
  const query = search.trim().toLowerCase()
  const found = query ? words.filter((w) => matches(w, query)) : words

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <Link to={`${HOME}/play?bank=${bank}`} className="rounded-xl bg-indigo-600 px-5 py-2.5 font-semibold text-white shadow-sm transition hover:bg-indigo-500">
          Play this bank
        </Link>
        <input
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setShown(PAGE)
          }}
          placeholder={`Search ${words.length} entries`}
          aria-label="Search this bank"
          className="min-w-0 flex-1 basis-48 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-4 py-2.5 text-slate-800 dark:text-slate-200"
        />
      </div>
      {found.length === 0 && <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">No entry matches your search.</p>}
      <ul className="mt-6 space-y-3">
        {found.slice(0, shown).map((w) => (
          <li key={w.term} className="rounded-2xl bg-white dark:bg-slate-800 px-5 py-4 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{w.term}</h2>
              <SpeakerButton word={w.term} size="sm" />
              <span className="ml-auto shrink-0 text-xs text-slate-500 dark:text-slate-400">{formatDay(w.date)}</span>
            </div>
            <p className="mt-1 text-slate-700 dark:text-slate-300">{w.meaning}</p>
            {w.pairs && (
              <dl className="mt-3 space-y-1 text-sm">
                {w.pairs.map((p) => (
                  <div key={p.word}>
                    <dt className={['inline font-semibold', bank === 'synonyms' ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'].join(' ')}>{p.word}: </dt>
                    <dd className="inline text-slate-600 dark:text-slate-400">{p.meaning}</dd>
                  </div>
                ))}
              </dl>
            )}
          </li>
        ))}
      </ul>
      {found.length > shown && (
        <button onClick={() => setShown((n) => n + PAGE)} className="mt-4 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
          Show more
        </button>
      )}
    </div>
  )
}
