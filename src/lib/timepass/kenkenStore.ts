// Local-only persistence for KenKen: the game in progress, best times per size+level and a solved counter.
// Keys deliberately do not match the patterns in lib/sync/collections.ts, so none of this is synced to the account.
import type { KenKenCage, KenKenLevel, KenKenOp, KenKenSize } from './kenken'
import { createScoreStore } from './scoreStore'

const GAME_KEY = 'prepbuddy:timepass-kenken:game'
const OPS: KenKenOp[] = ['=', '+', '-', '×', '÷']

export interface SavedKenKen {
  size: KenKenSize
  level: KenKenLevel
  cageOf: number[]
  cages: KenKenCage[]
  solution: number[]
  /** What is on the board now (one-cell cages included), 0 = empty. */
  values: number[]
  /** Pencil marks per cell as a bitmask: bit (d-1) set means digit d is noted. */
  notes: number[]
  elapsed: number
  mistakes: number
  hints: number
  done: boolean
}

function isIntArray(v: unknown, length: number, max: number): v is number[] {
  return Array.isArray(v) && v.length === length && v.every((x) => Number.isInteger(x) && x >= 0 && x <= max)
}

function targetOf(op: KenKenOp, vals: number[]): number {
  if (op === '=') return vals[0]
  if (op === '+') return vals.reduce((a, b) => a + b, 0)
  if (op === '×') return vals.reduce((a, b) => a * b, 1)
  if (op === '-') return Math.abs(vals[0] - vals[1])
  return Math.max(...vals) / Math.min(...vals)
}

export function loadGame(): SavedKenKen | null {
  try {
    const raw = localStorage.getItem(GAME_KEY)
    if (!raw) return null
    const g = JSON.parse(raw) as Partial<SavedKenKen>
    if (g.size !== 4 && g.size !== 5 && g.size !== 6) return null
    if (g.level !== 'easy' && g.level !== 'medium' && g.level !== 'hard') return null
    const n = g.size
    const cells = n * n
    if (!isIntArray(g.solution, cells, n) || !isIntArray(g.values, cells, n) || !isIntArray(g.notes, cells, (1 << n) - 1)) return null
    if (!Array.isArray(g.cages) || !isIntArray(g.cageOf, cells, cells)) return null
    // a corrupt save must not be resumed: the cages must tile the grid and every target must fit the stored solution
    const seen = new Set<number>()
    for (let i = 0; i < g.cages.length; i++) {
      const cage = g.cages[i] as Partial<KenKenCage> | undefined
      if (!cage || !OPS.includes(cage.op as KenKenOp) || !Number.isInteger(cage.target) || !Array.isArray(cage.cells) || cage.cells.length === 0) return null
      if (!cage.cells.every((c) => Number.isInteger(c) && c >= 0 && c < cells && g.cageOf![c] === i && !seen.has(c))) return null
      cage.cells.forEach((c) => seen.add(c))
      if ((cage.op === '=') !== (cage.cells.length === 1)) return null
      if ((cage.op === '-' || cage.op === '÷') && cage.cells.length !== 2) return null
      if (targetOf(cage.op as KenKenOp, cage.cells.map((c) => g.solution![c])) !== cage.target) return null
    }
    if (seen.size !== cells) return null
    if (g.cages.some((cage) => cage.cells.length === 1 && g.values![cage.cells[0]] !== cage.target)) return null
    return {
      size: g.size,
      level: g.level,
      cageOf: g.cageOf,
      cages: g.cages,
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

export function saveGame(game: SavedKenKen) {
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

const scores = createScoreStore('kenken')

export const getBestTime = (size: KenKenSize, level: KenKenLevel): number | null => scores.getBest(size, level)

export const getSolvedCount = (): number => scores.getSolved()

/** Records a finished puzzle. Returns true when it is a new best time for that size and level. */
export const recordSolved = (size: KenKenSize, level: KenKenLevel, seconds: number): boolean => scores.record(size, level, seconds)
