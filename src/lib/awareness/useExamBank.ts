import { useEffect, useState } from 'react'
import { getFavorites, toggleFavorite } from '../favorites'
import { EXAM_BANK_KEY, examLearn, type ExamQuestion } from './examBank'
import { loadExamBank } from './examBankData'

export function useExamBank(): { bank: ExamQuestion[] | null; error: boolean } {
  const [bank, setBank] = useState<ExamQuestion[] | null>(null)
  const [error, setError] = useState(false)
  useEffect(() => {
    let cancelled = false
    loadExamBank()
      .then((qs) => {
        if (!cancelled) setBank(qs)
      })
      .catch(() => {
        if (!cancelled) setError(true)
      })
    return () => {
      cancelled = true
    }
  }, [])
  return { bank, error }
}

/** Favourites and learnt marks of the exam bank, with their toggles. */
export function useExamMarks() {
  const [favorites, setFavorites] = useState(() => getFavorites(EXAM_BANK_KEY))
  const [learned, setLearned] = useState(() => examLearn.getProgress().learned)
  return {
    favorites,
    learned,
    toggleFav: (id: string) => setFavorites(toggleFavorite(EXAM_BANK_KEY, id)),
    toggleLearnt: (id: string) => setLearned((learned[id] ? examLearn.unmarkLearned(id) : examLearn.markLearned(id)).learned),
  }
}
