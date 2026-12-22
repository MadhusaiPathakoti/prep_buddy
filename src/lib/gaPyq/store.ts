// Loading the GA Previous Year Questions bank and the user's marks on it.
//
// Saved in this browser, and synced for a signed-in user by the general user-data sync (src/lib/sync/collections.ts):
//   prepbuddy:favorites:ga-pyq   favourites (id -> ISO time starred)
//   prepbuddy:ga-pyq:learn       learnt questions (id -> ISO time)
//   prepbuddy:ga-pyq:stats       right / wrong counts per question, and the last attempt
import { useEffect, useState } from 'react'
import { createStatsStore } from '../bankStudy'
import { createLearnStore } from '../dailyLearn'
import { getFavorites, toggleFavorite } from '../favorites'
import { GA_EXAM_IDS, type GaExam, type GaQuestion } from './types'

export const GA_PYQ_KEY = 'ga-pyq'
export const GA_PYQ_PATH = '/general-awareness/previous-years'
export const GA_PYQ_REVISE_GAME = 'ga-pyq-revise'

export const gaPyqLearn = createLearnStore(GA_PYQ_KEY)
export const gaPyqStats = createStatsStore(GA_PYQ_KEY)

const files = import.meta.glob<GaQuestion[]>('../../data/gaPyq/*.json', { import: 'default' })
let cache: Promise<GaQuestion[]> | null = null

/** Every exam's questions (about 100 KB gzipped in all, so they load together). */
export function loadGaPyq(): Promise<GaQuestion[]> {
  if (!cache) {
    cache = Promise.all(
      GA_EXAM_IDS.map((exam: GaExam) => {
        const load = files[`../../data/gaPyq/${exam}.json`]
        return load ? load() : Promise.resolve([] as GaQuestion[])
      }),
    ).then((lists) => lists.flat())
    cache.catch(() => {
      cache = null
    })
  }
  return cache
}

export function useGaPyq(): { bank: GaQuestion[] | null; error: boolean } {
  const [state, setState] = useState<{ bank: GaQuestion[] | null; error: boolean }>({ bank: null, error: false })
  useEffect(() => {
    let cancelled = false
    loadGaPyq().then(
      (bank) => !cancelled && setState({ bank, error: false }),
      () => !cancelled && setState({ bank: null, error: true }),
    )
    return () => {
      cancelled = true
    }
  }, [])
  return state
}

/** Favourites and learnt marks, with their toggles. */
export function useGaPyqMarks() {
  const [favorites, setFavorites] = useState(() => getFavorites(GA_PYQ_KEY))
  const [learned, setLearned] = useState(() => gaPyqLearn.getProgress().learned)
  return {
    favorites,
    learned,
    toggleFav: (id: string) => setFavorites((cur) => toggleFavorite(GA_PYQ_KEY, id, cur)),
    toggleLearnt: (id: string) => setLearned((cur) => (cur[id] ? gaPyqLearn.unmarkLearned(id) : gaPyqLearn.markLearned(id)).learned),
    markLearnt: (id: string) => setLearned((cur) => (cur[id] ? cur : gaPyqLearn.markLearned(id).learned)),
  }
}
