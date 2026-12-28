import { useEffect, useState } from 'react'
import { getFavorites, toggleFavorite, type FavoriteMap } from '../../lib/favorites'
import { getRootProgress, loadRoots, ROOT_FAV_KEY, setRootCompleted, type Root, type RootProgress } from '../../lib/rootWords'
import { onUserDataApplied } from '../../lib/sync/userDataSync'

/** The roots (once loaded), the player's favourite and completed roots, and the two toggles. */
export function useRoots() {
  const [roots, setRoots] = useState<Root[] | null>(null)
  const [error, setError] = useState(false)
  const [favorites, setFavorites] = useState<FavoriteMap>(() => getFavorites(ROOT_FAV_KEY))
  const [progress, setProgress] = useState<RootProgress>(() => getRootProgress())

  useEffect(() => {
    let cancelled = false
    loadRoots().then(
      (r) => !cancelled && setRoots(r),
      () => !cancelled && setError(true),
    )
    return () => {
      cancelled = true
    }
  }, [])

  // stars and completed roots that arrive from another device
  useEffect(
    () =>
      onUserDataApplied(({ changed }) => {
        if (changed === 0) return
        setFavorites(getFavorites(ROOT_FAV_KEY))
        setProgress(getRootProgress())
      }),
    [],
  )

  return {
    roots,
    error,
    favorites,
    progress,
    setProgress,
    toggleStar: (id: string) => setFavorites((prev) => toggleFavorite(ROOT_FAV_KEY, id, prev)),
    toggleCompleted: (id: string) => setProgress((prev) => setRootCompleted(id, !prev.learned[id])),
  }
}
