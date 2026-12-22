// Loading the Quant PYQ bank and the user's marks on it.
//
// Saved in this browser, and synced for a signed-in user by the general user-data sync (src/lib/sync/collections.ts):
//   prepbuddy:favorites:quant-pyq   favourites (id -> ISO time starred)
//   prepbuddy:quant-pyq:learn       learnt questions (id -> ISO time)
//   prepbuddy:quant-pyq:stats       right / wrong per question (the last attempt)
import { useEffect, useState } from 'react'
import { createStatsStore } from '../bankStudy'
import { createLearnStore } from '../dailyLearn'
import { getFavorites, toggleFavorite } from '../favorites'
import { PYQ_EXAM_IDS, type PyqExam, type PyqQuestion } from './types'

export const PYQ_KEY = 'quant-pyq'
export const PYQ_PATH = '/maths/pyq'

export const pyqLearn = createLearnStore(PYQ_KEY)
export const pyqStats = createStatsStore(PYQ_KEY)

const files = import.meta.glob<PyqQuestion[]>('../../data/quantPyq/*.json', { import: 'default' })
const cache = new Map<PyqExam, Promise<PyqQuestion[]>>()

function loadExam(exam: PyqExam): Promise<PyqQuestion[]> {
  let p = cache.get(exam)
  if (!p) {
    const load = files[`../../data/quantPyq/${exam}.json`]
    p = load ? load() : Promise.resolve([])
    p.catch(() => cache.delete(exam))
    cache.set(exam, p)
  }
  return p
}

/** The questions of one exam, or of every exam when `exam` is 'all'. */
export async function loadPyq(exam: PyqExam | 'all'): Promise<PyqQuestion[]> {
  if (exam !== 'all') return loadExam(exam)
  return (await Promise.all(PYQ_EXAM_IDS.map(loadExam))).flat()
}

export function usePyq(exam: PyqExam | 'all'): { bank: PyqQuestion[] | null; error: boolean } {
  const [state, setState] = useState<{ key: string; bank: PyqQuestion[] | null; error: boolean }>({ key: exam, bank: null, error: false })
  useEffect(() => {
    let cancelled = false
    loadPyq(exam).then(
      (bank) => !cancelled && setState({ key: exam, bank, error: false }),
      () => !cancelled && setState({ key: exam, bank: null, error: true }),
    )
    return () => {
      cancelled = true
    }
  }, [exam])
  return state.key === exam ? state : { bank: null, error: false }
}

/** Favourites and learnt marks, with their toggles. */
export function usePyqMarks() {
  const [favorites, setFavorites] = useState(() => getFavorites(PYQ_KEY))
  const [learned, setLearned] = useState(() => pyqLearn.getProgress().learned)
  return {
    favorites,
    learned,
    toggleFav: (id: string) => setFavorites(toggleFavorite(PYQ_KEY, id)),
    toggleLearnt: (id: string) => setLearned((learned[id] ? pyqLearn.unmarkLearned(id) : pyqLearn.markLearned(id)).learned),
  }
}
