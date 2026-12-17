import { useEffect, useState } from 'react'
import { getFavorites, toggleFavorite, type FavoriteMap } from '../../lib/favorites'
import { onUserDataApplied } from '../../lib/sync/userDataSync'
import { USAGE_KEY, usageLearn } from '../../lib/wordUsage'

/** Favourites and learned marks of the Word Usage bank, kept up to date when the account sync brings in changes. */
export function useUsageMarks() {
  const [favorites, setFavorites] = useState<FavoriteMap>(() => getFavorites(USAGE_KEY))
  const [learned, setLearned] = useState(() => usageLearn.getProgress().learned)

  useEffect(
    () =>
      onUserDataApplied(() => {
        setFavorites(getFavorites(USAGE_KEY))
        setLearned(usageLearn.getProgress().learned)
      }),
    [],
  )

  return {
    favorites,
    learned,
    toggleFavorite: (id: string) => setFavorites(toggleFavorite(USAGE_KEY, id)),
    toggleLearned: (id: string) => setLearned((learned[id] ? usageLearn.unmarkLearned(id) : usageLearn.markLearned(id)).learned),
  }
}

export type UsageMarksState = ReturnType<typeof useUsageMarks>
