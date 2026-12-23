import { useEffect } from 'react'

/** Calls `set` with the milliseconds since `start`, every quarter second, until `stopped`. */
export function useElapsed(start: number, stopped: boolean, set: (ms: number) => void) {
  useEffect(() => {
    if (stopped) return
    const id = setInterval(() => set(Date.now() - start), 250)
    return () => clearInterval(id)
  }, [start, stopped, set])
}
