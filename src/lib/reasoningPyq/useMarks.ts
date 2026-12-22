import { useEffect, useState } from 'react'
import { readMarks, RPYQ_EVENT, type Marks } from './store'

/** The learner's stars, learnt marks and attempts, kept fresh when any page (or another tab) changes them. */
export function useMarks(): Marks {
  const [marks, setMarks] = useState<Marks>(readMarks)
  useEffect(() => {
    const refresh = () => setMarks(readMarks())
    window.addEventListener(RPYQ_EVENT, refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener(RPYQ_EVENT, refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [])
  return marks
}
