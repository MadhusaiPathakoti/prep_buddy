// Local-only persistence for Sudoku: the game in progress, best times per size+level and a solved counter.
// Keys deliberately do not match the patterns in lib/sync/collections.ts, so none of this is synced to the account.
import type { SudokuLevel, SudokuSize } from './sudoku'

const GAME_KEY = 'prepbuddy:timepass-sudoku:game'
const BEST_KEY = 'prepbuddy:timepass-sudoku:besttime'

export interface SavedSudoku {
  size: SudokuSize
  level: SudokuLevel
  puzzle: number[]
  solution: number[]
  /** What is on the board now (givens included), 0 = empty. */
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

export function loadGame(): SavedSudoku | null {
  try {
    const raw = localStorage.getItem(GAME_KEY)
    if (!raw) return null
    const g = JSON.parse(raw) as Partial<SavedSudoku>
    if (g.size !== 4 && g.size !== 6 && g.size !== 9) return null
    if (g.level !== 'easy' && g.level !== 'medium' && g.level !== 'hard') return null
    const cells = g.size * g.size
    if (!isIntArray(g.puzzle, cells, g.size) || !isIntArray(g.solution, cells, g.size) || !isIntArray(g.values, cells, g.size)) return null
    if (!isIntArray(g.notes, cells, (1 << g.size) - 1)) return null
    // the stored solution must still satisfy the stored puzzle, otherwise the save is corrupt
    if (g.puzzle.some((v, i) => v !== 0 && v !== g.solution![i])) return null
    return {
      size: g.size,
      level: g.level,
      puzzle: g.puzzle,
      solution: g.solution,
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

export function saveGame(game: SavedSudoku) {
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

const bestId = (size: SudokuSize, level: SudokuLevel) => `${size}-${level}`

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

export function getBestTime(size: SudokuSize, level: SudokuLevel): number | null {
  return loadBest().best[bestId(size, level)] ?? null
}

export function getSolvedCount(): number {
  return loadBest().solved
}

/** Records a finished puzzle. Returns true when it is a new best time for that size and level. */
export function recordSolved(size: SudokuSize, level: SudokuLevel, seconds: number): boolean {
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
