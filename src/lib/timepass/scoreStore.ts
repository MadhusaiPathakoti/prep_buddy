// Best scores (lowest wins by default: seconds for the puzzle games, guesses for Mastermind; the memory games pass higherIsBetter) and a solved counter for a Timepass game, kept in localStorage under `prepbuddy:timepass-<game>:besttime`.
// The key deliberately does not match the patterns in lib/sync/collections.ts, so none of this is synced to the account.

interface BestData {
  best: Record<string, number>
  solved: number
}

export interface ScoreStore {
  /** Best score (lowest, or highest for a higherIsBetter store) for a size+level, or null if that combination has not been solved yet. */
  getBest: (size: number, level: string) => number | null
  getSolved: () => number
  /** Records a finished game with its score (lower is better unless the store is higherIsBetter). Returns true when it is a new best for that size and level. */
  record: (size: number, level: string, seconds: number) => boolean
}

export function createScoreStore(game: string, opts: { higherIsBetter?: boolean } = {}): ScoreStore {
  const better = (a: number, b: number) => (opts.higherIsBetter ? a > b : a < b)
  const key = `prepbuddy:timepass-${game}:besttime`
  const id = (size: number, level: string) => `${size}-${level}`

  const load = (): BestData => {
    try {
      const raw = localStorage.getItem(key)
      if (!raw) return { best: {}, solved: 0 }
      const d = JSON.parse(raw) as Partial<BestData>
      const best: Record<string, number> = {}
      for (const [k, v] of Object.entries(d.best ?? {})) if (typeof v === 'number' && v > 0) best[k] = v
      return { best, solved: Number.isInteger(d.solved) && (d.solved as number) > 0 ? (d.solved as number) : 0 }
    } catch {
      return { best: {}, solved: 0 }
    }
  }

  return {
    getBest: (size, level) => load().best[id(size, level)] ?? null,
    getSolved: () => load().solved,
    record: (size, level, seconds) => {
      const data = load()
      const k = id(size, level)
      const isBest = data.best[k] === undefined || better(seconds, data.best[k])
      if (isBest) data.best[k] = seconds
      data.solved += 1
      try {
        localStorage.setItem(key, JSON.stringify(data))
      } catch {
        // storage unavailable: skip persistence
      }
      return isBest
    },
  }
}
