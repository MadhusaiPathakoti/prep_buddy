import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { bankEntries, describePeriod, filterQuery, missedKeys, readFilters, type BankFilters } from '../../lib/editorial/banks'
import ChecklistShell from '../checklist/ChecklistShell'
import { Deck } from '../editorial/EditorialRevise'
import { LoadError, Loading, PV_BASE } from './shared'
import { usePvBank } from './usePerfection'

/** The bank's words as flashcards, one at a time, under the bank's filters. */
export default function PerfectionRevise() {
  const [params] = useSearchParams()
  const filters = readFilters(params)
  const back = filterQuery(filters)
  return (
    <ChecklistShell
      backTo={`${PV_BASE}/bank${back ? `?${back}` : ''}`}
      backLabel="Perfection Vocab bank"
      title="Flashcards"
      intro={`Your learnt words, ${describePeriod(filters)}${filters.missed ? ', only the ones you missed' : ''}. Try to recall each one, then turn it over.`}
      signInTitle="Sign in to revise your word bank"
    >
      {(uid) => <Revise key={params.toString()} uid={uid} filters={filters} />}
    </ChecklistShell>
  )
}

function Revise({ uid, filters }: { uid: string; filters: BankFilters }) {
  const { days, error, retry } = usePvBank(uid, filters)
  const entries = useMemo(() => {
    if (!days) return null
    const missed = filters.missed ? missedKeys() : null
    return bankEntries(days, 'vocab').filter((e) => !missed || missed.has(`${e.date}|${e.key}`))
  }, [days, filters.missed])

  if (error) return <LoadError error={error} retry={retry} />
  if (!entries) return <Loading />
  if (entries.length === 0)
    return (
      <p className="text-sm text-slate-500 dark:text-slate-400">
        {filters.missed ? 'Nothing to repeat here: you knew everything the last time it came up.' : `Nothing to revise for ${describePeriod(filters)}. Change the filters or mark more days as learnt.`}
      </p>
    )
  return <Deck uid={uid} entries={entries} playTo={`${PV_BASE}/play?${filterQuery(filters, { bank: 'all' })}`} />
}
