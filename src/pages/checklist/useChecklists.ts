import { useCallback, useEffect, useState } from 'react'
import { loadChecklists } from '../../lib/checklist/api'
import type { Checklist } from '../../lib/checklist/types'

/**
 * Loads the checklists of some days (comma-separated, so the value is stable between renders; null = not known yet).
 * `checklists` is null until they are here.
 */
export function useChecklists(uid: string, dates: string | null): { checklists: Checklist[] | null; error: string; retry: () => void } {
  const [checklists, setChecklists] = useState<Checklist[] | null>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (dates === null) return
    let cancelled = false
    loadChecklists(uid, dates ? dates.split(',') : [])
      .then((list) => {
        if (!cancelled) setChecklists(list)
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Could not load the checklist.')
      })
    return () => {
      cancelled = true
    }
  }, [uid, dates, attempt])

  const retry = useCallback(() => {
    setError('')
    setAttempt((n) => n + 1)
  }, [])
  return { checklists, error, retry }
}
