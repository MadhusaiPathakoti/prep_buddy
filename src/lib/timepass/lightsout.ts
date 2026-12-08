// Lights Out engine for the Timepass section. Pressing a cell flips it and its (up to four) neighbours; the goal is to turn every light off.
// The game is linear algebra over GF(2): the set of cells to press is the solution of a system of equations, which this file solves with
// Gaussian elimination, so every puzzle is guaranteed solvable and the fewest possible presses ("par") is known exactly.
// Pure logic: no storage, no UI.

import type { Rng } from './sudoku'

export type LightsSize = 3 | 4 | 5
export type LightsLevel = 'easy' | 'medium' | 'hard'

export const LIGHTS_SIZES: LightsSize[] = [3, 4, 5]
export const LIGHTS_LEVELS: LightsLevel[] = ['easy', 'medium', 'hard']
export const LIGHTS_LEVEL_LABEL: Record<LightsLevel, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard' }

/** The fewest presses a puzzle of this size and level needs (inclusive band). */
export const PAR_BAND: Record<LightsSize, Record<LightsLevel, [number, number]>> = {
  3: { easy: [2, 3], medium: [4, 5], hard: [6, 9] },
  4: { easy: [2, 4], medium: [5, 5], hard: [6, 7] },
  5: { easy: [4, 8], medium: [9, 11], hard: [12, 15] },
}

/** Bit mask (bit i = cell i) of the cells a press at `cell` flips. */
export function pressMask(n: number, cell: number): number {
  const r = Math.floor(cell / n)
  const c = cell % n
  let m = 1 << cell
  if (r > 0) m |= 1 << (cell - n)
  if (r < n - 1) m |= 1 << (cell + n)
  if (c > 0) m |= 1 << (cell - 1)
  if (c < n - 1) m |= 1 << (cell + 1)
  return m
}

/** The board after pressing `cell`. A board is a bit mask: bit i set = light i is on. */
export const press = (board: number, n: number, cell: number): number => board ^ pressMask(n, cell)

export const popcount = (x: number): number => {
  let c = 0
  for (let v = x >>> 0; v; v &= v - 1) c++
  return c
}

/** Every set of presses (as a bit mask) that turns `board` completely off. Empty when the board is unsolvable. */
export function allSolutions(board: number, n: number): number[] {
  const N = n * n
  // equation for light i: XOR of x_j over the presses j that flip it equals whether light i is on. (The press pattern is symmetric.)
  const rows: number[] = []
  for (let i = 0; i < N; i++) rows.push(pressMask(n, i) | (((board >> i) & 1) << N))
  const pivotCol: number[] = []
  let r = 0
  for (let col = 0; col < N && r < N; col++) {
    let p = r
    while (p < N && !((rows[p] >> col) & 1)) p++
    if (p === N) continue
    ;[rows[r], rows[p]] = [rows[p], rows[r]]
    for (let k = 0; k < N; k++) if (k !== r && (rows[k] >> col) & 1) rows[k] ^= rows[r]
    pivotCol.push(col)
    r++
  }
  // an all-zero row with the right-hand side set means no solution
  for (let k = r; k < N; k++) if ((rows[k] >> N) & 1) return []
  const isPivot = new Set(pivotCol)
  const free = Array.from({ length: N }, (_, i) => i).filter((i) => !isPivot.has(i))
  const out: number[] = []
  for (let a = 0; a < 1 << free.length; a++) {
    let x = 0
    free.forEach((f, k) => {
      if ((a >> k) & 1) x |= 1 << f
    })
    for (let k = 0; k < r; k++) {
      // pivot variable = rhs XOR the free variables in its row
      const rest = rows[k] & ~(1 << pivotCol[k]) & ((1 << N) - 1)
      const v = ((rows[k] >> N) & 1) ^ (popcount(rest & x) & 1)
      if (v) x |= 1 << pivotCol[k]
    }
    out.push(x)
  }
  return out
}

/** A solution with the fewest presses, or null if the board cannot be solved. */
export function bestSolution(board: number, n: number): number | null {
  const all = allSolutions(board, n)
  if (!all.length) return null
  return all.reduce((a, b) => (popcount(b) < popcount(a) ? b : a))
}

export interface LightsPuzzle {
  size: LightsSize
  level: LightsLevel
  /** Starting lights as a bit mask. */
  board: number
  /** The fewest presses that solve it. */
  par: number
}

/** A random puzzle whose fewest-press solution falls in the level's band. Built by pressing a random set of cells on a dark board, so it is always solvable. */
export function generateLights(size: LightsSize, level: LightsLevel, rng: Rng = Math.random): LightsPuzzle {
  const N = size * size
  const [lo, hi] = PAR_BAND[size][level]
  for (let attempt = 0; attempt < 20000; attempt++) {
    let board = 0
    for (let c = 0; c < N; c++) if (rng() < 0.5) board = press(board, size, c)
    const best = bestSolution(board, size)
    if (best === null) continue
    const par = popcount(best)
    if (par >= lo && par <= hi) return { size, level, board, par }
  }
  throw new Error(`could not generate a ${size}x${size} ${level} Lights Out puzzle`)
}
