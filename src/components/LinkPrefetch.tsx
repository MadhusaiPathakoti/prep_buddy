import { useEffect, useMemo } from 'react'
import { createRoutesFromChildren, matchRoutes } from 'react-router-dom'
import { isLazyPage } from '../lib/lazyPage'

/**
 * Starts downloading a page as soon as the player shows they are about to open it: the pointer rests on its link, a finger
 * touches it, or it gets keyboard focus. A click normally follows 100–300 ms later, by which time the page's chunk has usually
 * arrived, so it opens at once. Each page is fetched at most once.
 */
export default function LinkPrefetch({ routes }: { routes: React.ReactNode }) {
  const objects = useMemo(() => createRoutesFromChildren(routes), [routes])

  useEffect(() => {
    const done = new Set<string>()
    let hoverTimer: number | undefined

    function prefetch(target: EventTarget | null) {
      const link = target instanceof Element ? target.closest('a[href^="#/"]') : null
      if (!link) return
      const path = (link.getAttribute('href') ?? '').slice(1).split(/[?#]/)[0]
      if (done.has(path)) return
      done.add(path)
      for (const m of matchRoutes(objects, path) ?? []) {
        const type = (m.route.element as { type?: unknown } | null | undefined)?.type
        if (isLazyPage(type)) void type.preload()
      }
    }

    // a mouse passing over a list of links should not fetch them all: wait until it rests for a moment
    const onOver = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      window.clearTimeout(hoverTimer)
      const target = e.target
      hoverTimer = window.setTimeout(() => prefetch(target), 60)
    }
    const onOut = () => window.clearTimeout(hoverTimer)
    const onNow = (e: Event) => prefetch(e.target)

    document.addEventListener('pointerover', onOver, { passive: true })
    document.addEventListener('pointerout', onOut, { passive: true })
    document.addEventListener('pointerdown', onNow, { passive: true })
    document.addEventListener('touchstart', onNow, { passive: true })
    document.addEventListener('focusin', onNow)
    return () => {
      window.clearTimeout(hoverTimer)
      document.removeEventListener('pointerover', onOver)
      document.removeEventListener('pointerout', onOut)
      document.removeEventListener('pointerdown', onNow)
      document.removeEventListener('touchstart', onNow)
      document.removeEventListener('focusin', onNow)
    }
  }, [objects])

  return null
}
