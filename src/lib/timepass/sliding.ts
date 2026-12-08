// Sliding-tile puzzle engine for the Timepass section: the 3x3 "8-puzzle" and the 4x4 "15-puzzle". A board is an array of n*n numbers in
// reading order with 0 for the gap; the goal is 1, 2, 3 ... with the gap last. Every board handed out is solvable (half of all arrangements
// are not), and on 3x3 the exact fewest-move solution is known from a table built by searching backwards from the goal.
// Pure logic: no storage, no UI.

import type { Rng } from './sudoku'

export type SlidingSize = 3 | 4
export type SlidingLevel = 'easy' | 'medium' | 'hard'

export const SLIDING_SIZES: SlidingSize[] = [3, 4]
export const SLIDING_LEVELS: SlidingLevel[] = ['easy', 'medium', 'hard']
export const SLIDING_LEVEL_LABEL: Record<SlidingLevel, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard' }

/** On 3x3, the fewest moves a puzzle needs (inclusive band). The hardest 3x3 positions need 31. */
export const PAR_BAND: Record<SlidingLevel, [number, number]> = { easy: [6, 12], medium: [14, 20], hard: [22, 31] }
/** On 4x4, how many random moves the scramble takes (hard is a fully random solvable arrangement). */
export const SCRAMBLE_STEPS = { easy: 25, medium: 80 }

export const goalBoard = (n: number): number[] => Array.from({ length: n * n }, (_, i) => (i === n * n - 1 ? 0 : i + 1))

export const isGoal = (board: readonly number[]): boolean => board.every((v, i) => v === (i === board.length - 1 ? 0 : i + 1))

/** Cells next to `cell` (up, down, left, right). */
export function neighbours(n: number, cell: number): number[] {
  const r = Math.floor(cell / n)
  const c = cell % n
  const out: number[] = []
  if (r > 0) out.push(cell - n)
  if (r < n - 1) out.push(cell + n)
  if (c > 0) out.push(cell - 1)
  if (c < n - 1) out.push(cell + 1)
  return out
}

/** Whether a board can be solved: counts inversions, and on even-width boards also the row of the gap. */
export function isSolvable(board: readonly number[], n: number): boolean {
  const tiles = board.filter((v) => v !== 0)
  let inv = 0
  for (let i = 0; i < tiles.length; i++) for (let j = i + 1; j < tiles.length; j++) if (tiles[i] > tiles[j]) inv++
  if (n % 2 === 1) return inv % 2 === 0
  const gapRowFromBottom = n - Math.floor(board.indexOf(0) / n)
  return (inv + gapRowFromBottom) % 2 === 1
}

/**
 * Taps the tile at `cell`: if it shares a row or column with the gap, every tile between them slides one step towards the gap.
 * Returns the new board and how many single-tile steps that took, or null if the tile cannot move.
 */
export function slideTo(board: readonly number[], n: number, cell: number): { board: number[]; steps: number } | null {
  const gap = board.indexOf(0)
  if (cell === gap) return null
  const rc = Math.floor(cell / n)
  const cc = cell % n
  const rg = Math.floor(gap / n)
  const cg = gap % n
  if (rc !== rg && cc !== cg) return null
  const next = board.slice()
  const step = rc === rg ? (cell < gap ? 1 : -1) : cell < gap ? n : -n
  let at = gap
  let steps = 0
  while (at !== cell) {
    next[at] = next[at - step]
    at -= step
    steps++
  }
  next[cell] = 0
  return { board: next, steps }
}

/** All boards one tile-step away. */
export function stepsFrom(board: readonly number[], n: number): number[][] {
  const gap = board.indexOf(0)
  return neighbours(n, gap).map((c) => {
    const b = board.slice()
    b[gap] = b[c]
    b[c] = 0
    return b
  })
}

// ---- exact distances on 3x3 -----------------------------------------------------------------------------------------------------------

const key = (b: readonly number[]): number => b.reduce((k, v) => k * 9 + v, 0)

let table: Map<number, number> | null = null

/** Fewest moves from every reachable 3x3 position to the goal (181,440 positions), built once on first use. */
function distances(): Map<number, number> {
  if (table) return table
  const dist = new Map<number, number>()
  const goal = goalBoard(3)
  dist.set(key(goal), 0)
  let frontier = [goal]
  let d = 0
  while (frontier.length) {
    d++
    const next: number[][] = []
    for (const b of frontier) {
      for (const nb of stepsFrom(b, 3)) {
        const k = key(nb)
        if (!dist.has(k)) {
          dist.set(k, d)
          next.push(nb)
        }
      }
    }
    frontier = next
  }
  table = dist
  return dist
}

/** The fewest moves that solve a 3x3 board (null if it cannot be solved). */
export function distance3(board: readonly number[]): number | null {
  return distances().get(key(board)) ?? null
}

/** A tile to tap that moves a 3x3 board one step closer to solved, or null if already solved. */
export function bestTap3(board: readonly number[]): number | null {
  const d = distance3(board)
  if (d === null || d === 0) return null
  const gap = board.indexOf(0)
  for (const c of neighbours(3, gap)) {
    const b = board.slice()
    b[gap] = b[c]
    b[c] = 0
    if (distance3(b) === d - 1) return c
  }
  return null
}

// ---- generation -----------------------------------------------------------------------------------------------------------------------

export interface SlidingPuzzle {
  size: SlidingSize
  level: SlidingLevel
  board: number[]
  /** Fewest moves to solve; only known on 3x3. */
  par: number | null
}

function shuffled(n: number, rng: Rng): number[] {
  const b = goalBoard(n)
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}

export function generateSliding(size: SlidingSize, level: SlidingLevel, rng: Rng = Math.random): SlidingPuzzle {
  if (size === 3) {
    const [lo, hi] = PAR_BAND[level]
    for (let attempt = 0; attempt < 20000; attempt++) {
      const b = shuffled(3, rng)
      if (!isSolvable(b, 3)) continue
      const d = distance3(b)
      if (d !== null && d >= lo && d <= hi) return { size, level, board: b, par: d }
    }
    throw new Error(`could not generate a 3x3 ${level} puzzle`)
  }
  if (level === 'hard') {
    for (;;) {
      const b = shuffled(4, rng)
      if (isSolvable(b, 4) && !isGoal(b)) return { size, level, board: b, par: null }
    }
  }
  // scramble from the goal with random non-backtracking moves, so the result is solvable by construction
  let b = goalBoard(4)
  let prevGap = -1
  for (let i = 0; i < SCRAMBLE_STEPS[level]; i++) {
    const gap = b.indexOf(0)
    const options = neighbours(4, gap).filter((c) => c !== prevGap)
    const c = options[Math.floor(rng() * options.length)]
    b = b.slice()
    b[gap] = b[c]
    b[c] = 0
    prevGap = gap
  }
  return { size, level, board: b, par: null }
}
