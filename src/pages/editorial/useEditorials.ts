import { useCallback, useEffect, useState } from 'react'
import { loadEditorials, loadPictures, onPicturesChanged } from '../../lib/editorial/api'
import type { DayPictures } from '../../lib/editorial/questions'
import type { EditorialDay } from '../../lib/editorial/types'

/** Loads some days (comma-separated, so the value is stable between renders; null = not known yet). */
export function useEditorials(uid: string, dates: string | null): { days: EditorialDay[] | null; error: string; retry: () => void } {
  const [days, setDays] = useState<EditorialDay[] | null>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (dates === null) return
    let cancelled = false
    loadEditorials(uid, dates ? dates.split(',') : [])
      .then((list) => !cancelled && setDays(list))
      .catch((err: unknown) => !cancelled && setError(err instanceof Error ? err.message : 'Could not load the editorial.'))
    return () => {
      cancelled = true
    }
  }, [uid, dates, attempt])

  const retry = useCallback(() => {
    setError('')
    setAttempt((n) => n + 1)
  }, [])
  return { days, error, retry }
}

/** The pictures of some days, as they arrive (a day whose pictures fail simply has none). `done` once all have answered. */
export function usePictures(uid: string, dates: string[]): { pictures: DayPictures; done: boolean } {
  const [state, setState] = useState<{ key: string; pictures: DayPictures; done: boolean }>({ key: '\u0000', pictures: {}, done: false })
  const key = dates.join(',')

  useEffect(() => {
    let cancelled = false
    const list = key ? key.split(',') : []
    let left = list.length
    for (const date of list)
      void loadPictures(uid, date).then((images) => {
        if (cancelled) return
        left--
        setState((s) => ({ key, pictures: { ...(s.key === key ? s.pictures : {}), [date]: images }, done: left === 0 }))
      })
    // a stored copy was shown and the server has newer pictures for that day
    const stop = onPicturesChanged((date, images) => {
      if (!cancelled && list.includes(date)) setState((s) => (s.key === key ? { ...s, pictures: { ...s.pictures, [date]: images } } : s))
    })
    return () => {
      cancelled = true
      stop()
    }
  }, [uid, key])

  return state.key === key ? { pictures: state.pictures, done: state.done } : { pictures: {}, done: key === '' }
}
