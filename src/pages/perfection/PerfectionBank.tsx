import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { SpeakerButton } from '../../components/Pronounce'
import { formatDay } from '../../lib/checklist/dates'
import { bankEntries, describePeriod, filterQuery, missedKeys, plainDay, readFilters, type BankEntry, type BankFilters } from '../../lib/editorial/banks'
import { selectionQuery } from '../../lib/editorial/games'
import ChecklistShell from '../checklist/ChecklistShell'
import BankFilterBar from '../editorial/BankFilterBar'
import { LoadError, Loading, PV_BASE, Related } from './shared'
import { usePvBank } from './usePerfection'

const PAGE = 40

/** Every word of the learnt days, once, A to Z. The filters live in the address, so links keep them. */
export default function PerfectionBank() {
  const [params, setParams] = useSearchParams()
  const filters = readFilters(params)
  return (
    <ChecklistShell backTo={PV_BASE} backLabel="Perfection Vocab" title="Perfection Vocab bank" intro="The words of every day you marked as learnt. Filter by days, then revise them as flashcards, quiz yourself or play a game." signInTitle="Sign in to keep your word bank">
      {(uid) => (
        <div className="space-y-6">
          <BankFilterBar sources={false} filters={filters} onChange={(f) => setParams(new URLSearchParams(filterQuery(f)), { replace: true })} />
          <Bank uid={uid} filters={filters} />
        </div>
      )}
    </ChecklistShell>
  )
}

const matches = (e: BankEntry, query: string) => [e.term, e.meaning, ...e.synonyms, ...e.antonyms].some((t) => t.toLowerCase().includes(query))

function Bank({ uid, filters }: { uid: string; filters: BankFilters }) {
  const { days, learntCount, error, retry } = usePvBank(uid, filters)
  const [search, setSearch] = useState('')
  const [shown, setShown] = useState(PAGE)
  const entries = useMemo(() => {
    const all = days ? bankEntries(days, 'vocab') : []
    if (!filters.missed) return all
    const missed = missedKeys()
    return all.filter((e) => missed.has(`${e.date}|${e.key}`))
  }, [days, filters.missed])

  if (error) return <LoadError error={error} retry={retry} />
  if (!days) return <Loading />
  if (learntCount === 0)
    return (
      <div className="rounded-3xl bg-white dark:bg-slate-800 p-8 text-center shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
        <p className="text-slate-700 dark:text-slate-300">Your bank is empty. Mark a day as learnt and its words are added here.</p>
        <Link to={PV_BASE} className="mt-4 inline-block rounded-xl bg-indigo-600 px-5 py-2.5 font-semibold text-white transition hover:bg-indigo-500">
          Go to your days
        </Link>
      </div>
    )

  const query = search.trim().toLowerCase()
  const found = query ? entries.filter((e) => matches(e, query)) : entries
  const games = selectionQuery({ source: 'editorial', learntOnly: true, last: filters.last, from: filters.from, to: filters.to, days: [], kinds: [] })
  const btn = 'rounded-xl px-5 py-2.5 text-white transition'
  return (
    <div>
      <p className="text-sm text-slate-600 dark:text-slate-300" aria-live="polite">
        <span className="font-bold">{entries.length}</span> {entries.length === 1 ? 'word' : 'words'}
        {filters.missed ? ' you missed' : ''}, {describePeriod(filters)}.
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-2 font-semibold">
        {entries.length > 0 && (
          <>
            <Link to={`${PV_BASE}/revise?${filterQuery(filters)}`} className={`${btn} bg-emerald-600 hover:bg-emerald-500`}>
              Flashcards
            </Link>
            <Link to={`${PV_BASE}/play?${filterQuery(filters, { bank: 'all' })}`} className={`${btn} bg-indigo-600 hover:bg-indigo-500`}>
              Quiz
            </Link>
            <Link to={`${PV_BASE}/games?${games}`} className={`${btn} bg-violet-600 hover:bg-violet-500`}>
              Games
            </Link>
          </>
        )}
        <input
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setShown(PAGE)
          }}
          placeholder={`Search ${entries.length} words`}
          aria-label="Search your bank"
          className="min-w-0 flex-1 basis-48 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-4 py-2.5 font-normal text-slate-800 dark:text-slate-200"
        />
      </div>
      {found.length === 0 && <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">{entries.length === 0 ? 'Nothing here with these filters.' : 'No word matches your search.'}</p>}
      <ul className="mt-6 space-y-3">
        {found.slice(0, shown).map((e) => (
          <li key={`${e.date}|${e.key}`} className="rounded-2xl bg-white dark:bg-slate-800 px-5 py-4 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{e.term}</h2>
              <SpeakerButton word={e.term} size="sm" />
              <span className="ml-auto shrink-0 text-xs text-slate-500 dark:text-slate-400">{formatDay(plainDay(e.date))}</span>
            </div>
            <p className="mt-1 text-slate-700 dark:text-slate-300">{e.meaning}</p>
            <Related synonyms={e.synonyms} antonyms={e.antonyms} />
            {e.example && <p className="mt-2 text-sm italic text-slate-500 dark:text-slate-400">{e.example}</p>}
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
