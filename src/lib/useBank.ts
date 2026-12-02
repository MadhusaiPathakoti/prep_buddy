import { useEffect, useState } from 'react'
import type { BankEntry } from './types'

/** Loads a shared bank; `bank` is null while loading and `error` is set if it could not be loaded. */
export function useBank(load: () => Promise<BankEntry[]>): { bank: BankEntry[] | null; error: boolean } {
  const [state, setState] = useState<{ bank: BankEntry[] | null; error: boolean }>({ bank: null, error: false })
  useEffect(() => {
    let cancelled = false
    load()
      .then((bank) => {
        if (!cancelled) setState({ bank, error: false })
      })
      .catch(() => {
        if (!cancelled) setState({ bank: null, error: true })
      })
    return () => {
      cancelled = true
    }
    // `load` is a module-level function of a store, so it never changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return state
}
