import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../../lib/authContext'
import { loadChecklists } from '../../lib/checklist/api'
import { getLearntDays } from '../../lib/checklist/learnt'
import { fromChecklists, loadLocalPool, type MyWord, type SourceId } from '../../lib/myWords/pool'
import { onUserDataApplied } from '../../lib/sync/userDataSync'

export interface MyWordsState {
  words: MyWord[] | null
  /** Banks that could not be loaded right now. */
  failed: SourceId[]
  reload: () => void
}

/** The player's learnt and starred words from every English bank; the Daily Checklist's join in once signed in. */
export function useMyWords(): MyWordsState {
  const { user, loading: authLoading } = useAuth()
  const uid = user?.uid ?? null
  const [words, setWords] = useState<MyWord[] | null>(null)
  const [failed, setFailed] = useState<SourceId[]>([])
  const [attempt, setAttempt] = useState(0)
  const reload = useCallback(() => setAttempt((n) => n + 1), [])

  // marks pulled down from the account (another device) change the pool
  useEffect(() => onUserDataApplied(reload), [reload])

  useEffect(() => {
    if (authLoading) return
    let cancelled = false
    const days = Object.keys(getLearntDays())
    const checklist: Promise<{ words: MyWord[]; ok: boolean }> =
      uid && days.length > 0
        ? loadChecklists(uid, days).then(
            (list) => ({ words: fromChecklists(list), ok: true }),
            () => ({ words: [], ok: false }),
          )
        : Promise.resolve({ words: [], ok: true })
    Promise.all([loadLocalPool(), checklist]).then(([local, chk]) => {
      if (cancelled) return
      setWords([...local.words, ...chk.words])
      setFailed(chk.ok ? local.failed : [...local.failed, 'checklist'])
    })
    return () => {
      cancelled = true
    }
  }, [uid, authLoading, attempt])

  return { words, failed, reload }
}
