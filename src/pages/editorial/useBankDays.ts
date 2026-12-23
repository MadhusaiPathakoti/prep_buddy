import { useCallback, useEffect, useMemo, useState } from 'react'
import { loadChecklists } from '../../lib/checklist/api'
import { getLearntDays } from '../../lib/checklist/learnt'
import { loadEditorials } from '../../lib/editorial/api'
import { checklistAsDay, inPeriod, sortDays, withoutRepeats, type BankFilters } from '../../lib/editorial/banks'
import { getEdLearnt } from '../../lib/editorial/results'
import type { EditorialDay } from '../../lib/editorial/types'
import { onUserDataApplied } from '../../lib/sync/userDataSync'

const learntKey = () => `${Object.keys(getEdLearnt()).sort().join(',')}|${Object.keys(getLearntDays()).sort().join(',')}`

/** The learnt days of both sources ("editorial dates|checklist dates"); updates when the account sync brings marks from another device. */
function useLearnt(): { editorial: string[]; checklist: string[] } {
  const [key, setKey] = useState(learntKey)
  useEffect(() => onUserDataApplied(() => setKey(learntKey())), [])
  return useMemo(() => {
    const [e, c] = key.split('|')
    return { editorial: e ? e.split(',') : [], checklist: c ? c.split(',') : [] }
  }, [key])
}

export interface BankDays {
  /** The learnt days that pass the filters, newest first, each card kept once. Null while loading. */
  days: EditorialDay[] | null
  /** How many learnt days there are in all, before the filters. */
  learntCount: number
  error: string
  retry: () => void
}

/** Loads the learnt days the bank filters select (source and period). */
export function useBankDays(uid: string, filters: BankFilters): BankDays {
  const learnt = useLearnt()
  const editorialDates = filters.source === 'checklist' ? [] : learnt.editorial.filter((d) => inPeriod(d, filters))
  const checklistDates = filters.source === 'editorial' ? [] : learnt.checklist.filter((d) => inPeriod(d, filters))
  const key = `${editorialDates.join(',')}|${checklistDates.join(',')}`
  const [state, setState] = useState<{ key: string; days: EditorialDay[] } | null>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    const [e, c] = key.split('|')
    Promise.all([e ? loadEditorials(uid, e.split(',')) : [], c ? loadChecklists(uid, c.split(',')) : []])
      .then(([editorials, checklists]) => {
        if (!cancelled) setState({ key, days: withoutRepeats(sortDays([...editorials, ...checklists.map(checklistAsDay)])) })
      })
      .catch((err: unknown) => !cancelled && setError(err instanceof Error ? err.message : 'Could not load your learnt days.'))
    return () => {
      cancelled = true
    }
  }, [uid, key, attempt])

  const retry = useCallback(() => {
    setError('')
    setAttempt((n) => n + 1)
  }, [])
  const learntCount = (filters.source === 'checklist' ? 0 : learnt.editorial.length) + (filters.source === 'editorial' ? 0 : learnt.checklist.length)
  return { days: state?.key === key ? state.days : null, learntCount, error, retry }
}
