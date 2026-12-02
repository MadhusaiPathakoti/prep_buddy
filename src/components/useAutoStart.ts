import { useEffect, useRef } from 'react'

/** Calls `play` the first time the returned element scrolls (mostly) into view — used to start review animations by themselves. */
export function useAutoStart<T extends HTMLElement = HTMLDivElement>(play: () => void) {
  const root = useRef<T>(null)
  const started = useRef(false)
  useEffect(() => {
    const el = root.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      (entries) => {
        if (!started.current && entries.some((e) => e.isIntersecting)) {
          started.current = true
          play()
        }
      },
      { threshold: 0.6 },
    )
    io.observe(el)
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return root
}
