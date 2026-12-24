import { useCallback, useEffect, useMemo, useState } from 'react'
import { inPeriod, perfectionAsDay, plainDay, sortDays, withoutRepeats, PERFECTION_PREFIX, type BankFilters } from '../../lib/editorial/banks'
import { chosenDays, inSelectionPeriod, type DayOption, type Selection } from '../../lib/editorial/games'
import type { EditorialDay } from '../../lib/editorial/types'
import { listPerfection, loadPerfection } from '../../lib/perfection/api'
import { getPvLearnt } from '../../lib/perfection/results'
import type { PerfectionSummary } from '../../lib/perfection/types'
import { onUserDataApplied } from '../../lib/sync/userDataSync'
import type { GamePool } from '../editorial/games/useGamePool'

const message = (err: unknown) => (err instanceof Error ? err.message : 'Could not load your Perfection Vocab days.')

/** Loads some days (comma-separated, so the value is stable between renders; null = not known yet), in the shape the games use. */
export function usePvDays(uid: string, dates: string | null): { days: EditorialDay[] | null; error: string; retry: () => void } {
  const [state, setState] = useState<{ key: string; days: EditorialDay[] } | null>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (dates === null) return
    let cancelled = false
    loadPerfection(uid, dates ? dates.split(',') : [])
      .then((list) => !cancelled && setState({ key: dates, days: list.map(perfectionAsDay) }))
      .catch((err: unknown) => !cancelled && setError(message(err)))
    return () => {
      cancelled = true
    }
  }, [uid, dates, attempt])

  const retry = useCallback(() => {
    setError('')
    setAttempt((n) => n + 1)
  }, [])
  return { days: state && state.key === dates ? state.days : null, error, retry }
}

const learntKey = () => Object.keys(getPvLearnt()).sort().join(',')

/** The dates marked as learnt; updates when the account sync brings marks from another device. */
export function useLearntDates(): string[] {
  const [key, setKey] = useState(learntKey)
  useEffect(() => onUserDataApplied(() => setKey(learntKey())), [])
  return useMemo(() => (key ? key.split(',') : []), [key])
}

export interface PvBank {
  /** The learnt days the filters select, newest first, each word kept once. Null while loading. */
  days: EditorialDay[] | null
  /** How many learnt days there are in all, before the filters. */
  learntCount: number
  error: string
  retry: () => void
}

/** The word bank: the words of every learnt day in the filters' period. */
export function usePvBank(uid: string, filters: BankFilters): PvBank {
  const learnt = useLearntDates()
  const { days, error, retry } = usePvDays(uid, learnt.filter((d) => inPeriod(d, filters)).join(','))
  const kept = useMemo(() => (days ? withoutRepeats(sortDays(days)) : null), [days])
  return { days: kept, learntCount: learnt.length, error, retry }
}

/** The days a game's selection stands for, and their words. */
export function usePvGamePool(uid: string, selection: Selection): GamePool {
  const [list, setList] = useState<PerfectionSummary[] | null>(null)
  const [listError, setListError] = useState('')
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let cancelled = false
    listPerfection()
      .then((l) => !cancelled && setList(l))
      .catch((err: unknown) => !cancelled && setListError(message(err)))
    return () => {
      cancelled = true
    }
  }, [attempt])

  const learnt = useLearntDates()
  const options = useMemo<DayOption[] | null>(
    () =>
      list &&
      list
        .map((d) => ({ id: `${PERFECTION_PREFIX}${d.date}`, source: 'perfection' as const, date: d.date, learnt: learnt.includes(d.date), cards: d.words }))
        .filter((d) => (!selection.learntOnly || d.learnt) && inSelectionPeriod(d.date, selection)),
    [list, learnt, selection],
  )
  const chosen = useMemo(() => (options ? chosenDays(options, selection) : []), [options, selection])
  const { days, error, retry } = usePvDays(uid, options ? chosen.map(plainDay).join(',') : null)

  const again = useCallback(() => {
    setListError('')
    setAttempt((n) => n + 1)
    retry()
  }, [retry])
  return { options, chosen, days, error: listError || error, retry: again }
}
