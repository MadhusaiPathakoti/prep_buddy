// The list behind "play the missed questions again" in the AI-written games: questions answered wrongly or not in time. The
// questions are new in each session, so each one is saved whole, under a key ending in ":stats" (synced by lib/sync). A right
// answer takes the question off the list. Used by lib/phraseMissed and lib/paraJumbleMissed.

export interface MissedItem {
  /** ISO time it was last missed. */
  at: string
  timedOut: boolean
}

/** The same text always gets the same id. */
export function textId(text: string): string {
  let a = 5381
  let b = 52711
  for (const ch of text) {
    const c = ch.codePointAt(0)!
    a = (Math.imul(a, 33) ^ c) >>> 0
    b = (Math.imul(b, 31) + c) >>> 0
  }
  return `p-${a.toString(36)}-${b.toString(36)}`
}

export const isTextList = (v: unknown, min: number, max = min): v is string[] => Array.isArray(v) && v.length >= min && v.length <= max && v.every((s) => typeof s === 'string')

export function missedStore<T extends MissedItem>(key: string, max: number, isValid: (item: T) => boolean) {
  function read(): Record<string, T> {
    try {
      const data: unknown = JSON.parse(localStorage.getItem(key) ?? '{}')
      if (!data || typeof data !== 'object' || Array.isArray(data)) return {}
      return Object.fromEntries(Object.entries(data as Record<string, T>).filter(([, m]) => typeof m?.at === 'string' && isValid(m)))
    } catch {
      return {}
    }
  }

  return {
    /** Longest ago first, so that a long list is worked through in turn. */
    list: (): T[] => Object.values(read()).sort((x, y) => x.at.localeCompare(y.at)),

    /** Called after every answer: a miss is saved, a right answer (null) clears it. */
    record(id: string, missed: Omit<T, 'at'> | null): void {
      const all = read()
      if (missed) all[id] = { ...missed, at: new Date().toISOString() } as T
      else if (all[id]) delete all[id]
      else return
      const kept = Object.entries(all)
        .sort(([, x], [, y]) => y.at.localeCompare(x.at))
        .slice(0, max)
      try {
        localStorage.setItem(key, JSON.stringify(Object.fromEntries(kept)))
      } catch {
        // storage unavailable or full: the question can still be replayed from the result screen
      }
    },
  }
}
