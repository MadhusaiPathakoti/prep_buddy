// Local-only persistence for Kakuro: the game in progress, best times per size+level and a solved counter.
// Keys deliberately do not match the patterns in lib/sync/collections.ts, so none of this is synced to the account.
import { runsOf, type KakuroLevel, type KakuroSize } from './kakuro'

const GAME_KEY = 'prepbuddy:timepass-kakuro:game'
const BEST_KEY = 'prepbuddy:timepass-kakuro:besttime'

export interface SavedKakuro {
  size: KakuroSize
  level: KakuroLevel
  white: boolean[]
  across: number[]
  down: number[]
  solution: number[]
  givens: boolean[]
  /** What is on the board now (starter digits included), 0 = empty. */
  values: number[]
  /** Pencil marks per cell as a bitmask: bit (d-1) set means digit d is noted. */
  notes: number[]
  elapsed: number
  mistakes: number
  hints: number
  done: boolean
}

interface BestData {
  best: Record<string, number>
  solved: number
}

function isIntArray(v: unknown, length: number, max: number): v is number[] {
  return Array.isArray(v) && v.length === length && v.every((x) => Number.isInteger(x) && x >= 0 && x <= max)
}

function isBoolArray(v: unknown, length: number): v is boolean[] {
  return Array.isArray(v) && v.length === length && v.every((x) => typeof x === 'boolean')
}

export function loadGame(): SavedKakuro | null {
  try {
    const raw = localStorage.getItem(GAME_KEY)
    if (!raw) return null
    const g = JSON.parse(raw) as Partial<SavedKakuro>
    if (g.size !== 5 && g.size !== 7 && g.size !== 9) return null
    if (g.level !== 'easy' && g.level !== 'medium' && g.level !== 'hard') return null
    const cells = g.size * g.size
    if (!isBoolArray(g.white, cells) || !isBoolArray(g.givens, cells)) return null
    if (!isIntArray(g.across, cells, 45) || !isIntArray(g.down, cells, 45)) return null
    if (!isIntArray(g.solution, cells, 9) || !isIntArray(g.values, cells, 9) || !isIntArray(g.notes, cells, 511)) return null
    // a corrupt save must not be resumed: the solution has to fit the clues, and starter digits have to be the solution's digits
    for (let i = 0; i < cells; i++) {
      if (g.white[i] !== (g.solution[i] !== 0)) return null
      if (!g.white[i] && (g.values[i] !== 0 || g.givens[i])) return null
      if (g.givens[i] && g.values[i] !== g.solution[i]) return null
    }
    for (const run of runsOf(g.size, g.white)) {
      const sum = run.cells.reduce((s, c) => s + g.solution![c], 0)
      if ((run.dir === 'across' ? g.across[run.clueCell] : g.down[run.clueCell]) !== sum) return null
    }
    return {
      size: g.size,
      level: g.level,
      white: g.white,
      across: g.across,
      down: g.down,
      solution: g.solution,
      givens: g.givens,
      values: g.values,
      notes: g.notes,
      elapsed: Number.isFinite(g.elapsed) ? Math.max(0, Math.floor(g.elapsed as number)) : 0,
      mistakes: Number.isFinite(g.mistakes) ? Math.max(0, Math.floor(g.mistakes as number)) : 0,
      hints: Number.isFinite(g.hints) ? Math.max(0, Math.floor(g.hints as number)) : 0,
      done: g.done === true,
    }
  } catch {
    return null
  }
}

export function saveGame(game: SavedKakuro) {
  try {
    localStorage.setItem(GAME_KEY, JSON.stringify(game))
  } catch {
    // storage unavailable (private mode, quota): the game still works, it just cannot be resumed
  }
}

export function clearGame() {
  try {
    localStorage.removeItem(GAME_KEY)
  } catch {
    // nothing to clear
  }
}

const bestId = (size: KakuroSize, level: KakuroLevel) => `${size}-${level}`

function loadBest(): BestData {
  try {
    const raw = localStorage.getItem(BEST_KEY)
    if (!raw) return { best: {}, solved: 0 }
    const d = JSON.parse(raw) as Partial<BestData>
    const best: Record<string, number> = {}
    for (const [k, v] of Object.entries(d.best ?? {})) if (typeof v === 'number' && v > 0) best[k] = v
    return { best, solved: Number.isInteger(d.solved) && (d.solved as number) > 0 ? (d.solved as number) : 0 }
  } catch {
    return { best: {}, solved: 0 }
  }
}

export function getBestTime(size: KakuroSize, level: KakuroLevel): number | null {
  return loadBest().best[bestId(size, level)] ?? null
}

export function getSolvedCount(): number {
  return loadBest().solved
}

/** Records a finished puzzle. Returns true when it is a new best time for that size and level. */
export function recordSolved(size: KakuroSize, level: KakuroLevel, seconds: number): boolean {
  const data = loadBest()
  const id = bestId(size, level)
  const isBest = data.best[id] === undefined || seconds < data.best[id]
  if (isBest) data.best[id] = seconds
  data.solved += 1
  try {
    localStorage.setItem(BEST_KEY, JSON.stringify(data))
  } catch {
    // storage unavailable: skip persistence
  }
  return isBest
}
