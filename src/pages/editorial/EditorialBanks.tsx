import { useMemo, useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import { SpeakerButton } from '../../components/Pronounce'
import { formatDay } from '../../lib/checklist/dates'
import { allEntries, bankById, bankEntries, BANKS, describePeriod, filterQuery, isChecklistDate, missedKeys, plainDay, readFilters, type BankEntry, type BankFilters, type BankId } from '../../lib/editorial/banks'
import type { EditorialDay } from '../../lib/editorial/types'
import ChecklistShell from '../checklist/ChecklistShell'
import BankFilterBar from './BankFilterBar'
import { ED_BASE } from './EditorialHome'
import { useBankDays } from './useBankDays'
import { usePictures } from './useEditorials'

const PAGE = 40

/** `/banks` lists the banks; `/banks/:bank` shows one bank's entries. The filters live in the address, so links keep them. */
export default function EditorialBanks() {
  const { bank: id } = useParams()
  const bank = bankById(id)
  const [params, setParams] = useSearchParams()
  const filters = readFilters(params)
  if (id && !bank) return <Navigate to={`${ED_BASE}/banks`} replace />
  const query = filterQuery(filters)
  return (
    <ChecklistShell
      backTo={bank ? `${ED_BASE}/banks${query ? `?${query}` : ''}` : ED_BASE}
      backLabel={bank ? 'Word banks' : 'Daily Editorial Analysis'}
      title={bank ? `${bank.label} bank` : 'Word banks'}
      intro="The cards of every editorial, and every checklist if you like, that you marked as learnt. Filter by days, then revise them as flashcards or play them."
      signInTitle="Sign in to keep your word banks"
    >
      {(uid) => (
        <div className="space-y-6">
          <BankFilterBar filters={filters} onChange={(f) => setParams(new URLSearchParams(filterQuery(f)), { replace: true })} />
          <Banks uid={uid} bank={bank?.id ?? null} filters={filters} />
        </div>
      )}
    </ChecklistShell>
  )
}

function Banks({ uid, bank, filters }: { uid: string; bank: BankId | null; filters: BankFilters }) {
  const { days, learntCount, error, retry } = useBankDays(uid, filters)

  if (error)
    return (
      <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">
        {error}{' '}
        <button onClick={retry} className="font-semibold underline">
          Try again
        </button>
      </p>
    )
  if (!days) return <p className="text-sm text-slate-500 dark:text-slate-400">Loading…</p>
  if (learntCount === 0)
    return (
      <div className="rounded-3xl bg-white dark:bg-slate-800 p-8 text-center shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
        <p className="text-slate-700 dark:text-slate-300">
          Your banks are empty. Mark {filters.source === 'checklist' ? 'a checklist' : filters.source === 'both' ? 'an editorial or a checklist' : 'an editorial day'} as learnt and its cards are added here.
        </p>
        <Link to={filters.source === 'checklist' ? '/english/daily-checklist' : ED_BASE} className="mt-4 inline-block rounded-xl bg-indigo-600 px-5 py-2.5 font-semibold text-white transition hover:bg-indigo-500">
          {filters.source === 'checklist' ? 'Go to your checklists' : 'Go to your editorial days'}
        </Link>
      </div>
    )
  return bank ? <BankList key={bank} uid={uid} bank={bank} days={days} filters={filters} /> : <Overview days={days} filters={filters} />
}

/** The entries a bank shows under the filters (the period was applied when loading; "missed" is applied here). */
function filtered(entries: BankEntry[], filters: BankFilters): BankEntry[] {
  if (!filters.missed) return entries
  const missed = missedKeys()
  return entries.filter((e) => missed.has(`${e.date}|${e.key}`))
}

function Actions({ filters, bank, size = 'md' }: { filters: BankFilters; bank: string; size?: 'md' | 'sm' }) {
  const q = filterQuery(filters, { bank })
  const pad = size === 'sm' ? 'px-4 py-2 text-sm' : 'px-5 py-2.5'
  return (
    <div className="flex gap-2 font-semibold">
      <Link to={`${ED_BASE}/revise?${q}`} className={`rounded-xl bg-emerald-600 text-white transition hover:bg-emerald-500 ${pad}`}>
        Revise
      </Link>
      <Link to={`${ED_BASE}/play?${q}`} className={`rounded-xl bg-indigo-600 text-white transition hover:bg-indigo-500 ${pad}`}>
        Play
      </Link>
    </div>
  )
}

function Overview({ days, filters }: { days: EditorialDay[]; filters: BankFilters }) {
  const counts = useMemo(() => BANKS.map((b) => ({ ...b, count: filtered(bankEntries(days, b.id), filters).length })), [days, filters])
  const total = useMemo(() => filtered(allEntries(days), filters).length, [days, filters])
  const sources = new Set(days.map((d) => (isChecklistDate(d.date) ? 'checklist' : 'editorial')))
  const dayCount = new Set(days.map((d) => d.date)).size

  return (
    <div>
      <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-500/10 px-5 py-4">
        <p className="min-w-0 flex-1 basis-56 text-sm text-slate-700 dark:text-slate-300" aria-live="polite">
          {dayCount === 0 ? (
            `No learnt days in ${describePeriod(filters)}.`
          ) : (
            <>
              <span className="font-bold">{total}</span> cards{filters.missed ? ' you missed' : ''} from {dayCount} learnt {dayCount === 1 ? 'day' : 'days'}
              {sources.size === 2 ? ' (editorials and checklists)' : ''}, {describePeriod(filters)}.
            </>
          )}
        </p>
        {total > 0 && <Actions filters={filters} bank="all" />}
      </div>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {counts.map((b) => (
          <li key={b.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-white dark:bg-slate-800 p-5 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
            <span aria-hidden="true" className="text-2xl">
              {b.icon}
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="font-bold text-slate-900 dark:text-slate-100">{b.label}</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">{b.count === 1 ? '1 entry' : `${b.count} entries`}</p>
            </div>
            {b.count > 0 && (
              <div className="flex flex-wrap gap-2">
                <Link
                  to={`${ED_BASE}/banks/${b.id}${filterQuery(filters) ? `?${filterQuery(filters)}` : ''}`}
                  aria-label={`Open the ${b.label} bank`}
                  className="rounded-xl bg-slate-100 dark:bg-slate-700 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 transition hover:bg-slate-200 dark:hover:bg-slate-600"
                >
                  Open
                </Link>
                <Actions filters={filters} bank={b.id} size="sm" />
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

function matches(e: BankEntry, query: string): boolean {
  return [e.term, e.meaning, e.example, ...e.synonyms, ...e.antonyms].some((text) => text.toLowerCase().includes(query))
}

function BankList({ uid, bank, days, filters }: { uid: string; bank: BankId; days: EditorialDay[]; filters: BankFilters }) {
  const entries = useMemo(() => filtered(bankEntries(days, bank), filters), [days, bank, filters])
  const [search, setSearch] = useState('')
  const [shown, setShown] = useState(PAGE)
  const query = search.trim().toLowerCase()
  const found = query ? entries.filter((e) => matches(e, query)) : entries
  const visible = found.slice(0, shown)
  // pictures only of the editorial days on screen
  const pictureDays = useMemo(() => [...new Set(visible.filter((e) => e.img && !isChecklistDate(e.date)).map((e) => e.date))].sort(), [visible])
  const { pictures } = usePictures(uid, pictureDays)

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        {entries.length > 0 && <Actions filters={filters} bank={bank} />}
        <input
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setShown(PAGE)
          }}
          placeholder={`Search ${entries.length} entries`}
          aria-label="Search this bank"
          className="min-w-0 flex-1 basis-48 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-4 py-2.5 text-slate-800 dark:text-slate-200"
        />
      </div>
      {found.length === 0 && <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">{entries.length === 0 ? `Nothing in this bank for ${describePeriod(filters)}.` : 'No entry matches your search.'}</p>}
      <ul className="mt-6 space-y-3">
        {visible.map((e) => {
          const src = e.img ? pictures[e.date]?.[e.img] : undefined
          return (
            <li key={`${e.date}|${e.key}`} className="flex gap-4 rounded-2xl bg-white dark:bg-slate-800 px-5 py-4 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
              {src && <img src={src} alt="" loading="lazy" className="h-20 w-20 shrink-0 rounded-xl object-cover ring-1 ring-slate-200 dark:ring-slate-700" />}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{e.term}</h2>
                  <SpeakerButton word={e.term} size="sm" />
                  {e.pron && <span className="text-sm text-slate-500 dark:text-slate-400">({e.pron})</span>}
                  <span className="ml-auto shrink-0 text-xs text-slate-500 dark:text-slate-400">
                    {isChecklistDate(e.date) ? 'Checklist' : 'Editorial'} · {formatDay(plainDay(e.date))}
                  </span>
                </div>
                <p className="mt-1 text-slate-700 dark:text-slate-300">{e.meaning}</p>
                {bank !== 'antonyms' && e.synonyms.length > 0 && (
                  <p className="mt-2 text-sm">
                    <span className="font-semibold text-emerald-700 dark:text-emerald-300">Synonyms: </span>
                    <span className="text-slate-600 dark:text-slate-400">{e.synonyms.join(', ')}</span>
                  </p>
                )}
                {bank !== 'synonyms' && e.antonyms.length > 0 && (
                  <p className="mt-1 text-sm">
                    <span className="font-semibold text-rose-700 dark:text-rose-300">Antonyms: </span>
                    <span className="text-slate-600 dark:text-slate-400">{e.antonyms.join(', ')}</span>
                  </p>
                )}
                {e.example && <p className="mt-2 text-sm italic text-slate-500 dark:text-slate-400">{e.example}</p>}
              </div>
            </li>
          )
        })}
      </ul>
      {found.length > shown && (
        <button onClick={() => setShown((n) => n + PAGE)} className="mt-4 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
          Show more
        </button>
      )}
    </div>
  )
}
