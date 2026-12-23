import { useCallback, useEffect, useMemo, useState } from 'react'
import { listChecklists, loadChecklists } from '../../../lib/checklist/api'
import { getLearntDays } from '../../../lib/checklist/learnt'
import { listEditorials, loadEditorials } from '../../../lib/editorial/api'
import { checklistAsDay, isChecklistDate, plainDay } from '../../../lib/editorial/banks'
import { chosenDays, dayOptions, type DayOption, type Selection } from '../../../lib/editorial/games'
import { getEdLearnt } from '../../../lib/editorial/results'
import type { EditorialDay } from '../../../lib/editorial/types'

interface Lists {
  editorial: { date: string; cards: number }[]
  checklist: { date: string; cards: number }[]
}

const sum = (counts: Record<string, number>) => Object.values(counts).reduce((a, b) => a + b, 0)

/** Every uploaded day of both sources (only their summaries), loaded once per screen. */
function useDayLists(): { lists: Lists | null; error: string; retry: () => void } {
  const [lists, setLists] = useState<Lists | null>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let cancelled = false
    Promise.all([listEditorials(), listChecklists().catch(() => [])])
      .then(([e, c]) => {
        if (!cancelled) setLists({ editorial: e.map((d) => ({ date: d.date, cards: sum(d.counts) })), checklist: c.map((d) => ({ date: d.date, cards: sum(d.counts) })) })
      })
      .catch((err: unknown) => !cancelled && setError(err instanceof Error ? err.message : 'Could not load your days.'))
    return () => {
      cancelled = true
    }
  }, [attempt])
  const retry = useCallback(() => {
    setError('')
    setAttempt((n) => n + 1)
  }, [])
  return { lists, error, retry }
}

export interface GamePool {
  /** The days on offer under the selection's source, "learnt only" and period. Null while loading. */
  options: DayOption[] | null
  /** The ids of the days the game will use. */
  chosen: string[]
  /** Their cards. Null while loading. */
  days: EditorialDay[] | null
  error: string
  retry: () => void
}

/** The days a game's selection stands for, and their cards. */
export function useGamePool(uid: string, selection: Selection): GamePool {
  const { lists, error: listError, retry: retryLists } = useDayLists()
  const options = useMemo(() => (lists ? dayOptions(lists.editorial, lists.checklist, { editorial: getEdLearnt(), checklist: getLearntDays() }, selection) : null), [lists, selection])
  const chosen = useMemo(() => (options ? chosenDays(options, selection) : []), [options, selection])
  const key = chosen.join(',')
  const [state, setState] = useState<{ key: string; days: EditorialDay[] } | null>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!options) return
    let cancelled = false
    const ids = key ? key.split(',') : []
    const editorial = ids.filter((d) => !isChecklistDate(d))
    const checklist = ids.filter(isChecklistDate).map(plainDay)
    Promise.all([editorial.length ? loadEditorials(uid, editorial) : [], checklist.length ? loadChecklists(uid, checklist) : []])
      .then(([e, c]) => !cancelled && setState({ key, days: [...e, ...c.map(checklistAsDay)] }))
      .catch((err: unknown) => !cancelled && setError(err instanceof Error ? err.message : 'Could not load the cards.'))
    return () => {
      cancelled = true
    }
  }, [uid, key, options, attempt])

  const retry = useCallback(() => {
    setError('')
    retryLists()
    setAttempt((n) => n + 1)
  }, [retryLists])
  return { options, chosen, days: state?.key === key ? state.days : null, error: listError || error, retry }
}

