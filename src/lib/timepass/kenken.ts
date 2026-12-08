// KenKen (also called Calcudoku) engine for the Timepass section: cage layouts, a constraint solver that can count solutions, and a
// generator that only hands out puzzles with exactly ONE solution.
//
// Rules: an n x n grid is filled with digits 1..n so no digit repeats in any row or column. The grid is cut into cages; each cage
// shows a target and an operation, and its digits must produce that target (a digit may repeat inside a cage if its cells are not in
// the same row or column). Subtraction and division cages have exactly two cells; a one-cell cage simply gives its digit.

import type { Rng } from './sudoku'

export type KenKenSize = 4 | 5 | 6
export type KenKenLevel = 'easy' | 'medium' | 'hard'
export type KenKenOp = '=' | '+' | '-' | '×' | '÷'

export const KENKEN_SIZES: KenKenSize[] = [4, 5, 6]
export const KENKEN_LEVELS: KenKenLevel[] = ['easy', 'medium', 'hard']
export const KENKEN_LEVEL_LABEL: Record<KenKenLevel, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard' }

export interface KenKenCage {
  /** Cell indices, in reading order. */
  cells: number[]
  op: KenKenOp
  target: number
}

export interface KenKenLayout {
  size: KenKenSize
  /** Which cage each cell belongs to (index into `cages`). */
  cageOf: number[]
  cages: KenKenCage[]
}

export interface KenKenPuzzle extends KenKenLayout {
  level: KenKenLevel
  solution: number[]
}

export interface LevelConfig {
  /** Operations the cages may use (single-cell cages and plain addition are always available). */
  ops: KenKenOp[]
  /** Relative odds of a cage having 1, 2, 3, ... cells when the grid is cut up. */
  sizeWeights: number[]
  /** Most cells that may be turned into one-cell cages purely to make the solution unique (beyond this the layout is thrown away). */
  maxSplits: number
}

/** Exported so the verification script checks against the same promises the generator makes. */
export const LEVELS: Record<KenKenLevel, LevelConfig> = {
  easy: { ops: ['+', '-'], sizeWeights: [0.12, 0.6, 0.28], maxSplits: 99 },
  medium: { ops: ['+', '-', '×'], sizeWeights: [0.08, 0.45, 0.32, 0.15], maxSplits: 3 },
  hard: { ops: ['+', '-', '×', '÷'], sizeWeights: [0.06, 0.35, 0.34, 0.25], maxSplits: 2 },
}

export const OP_SYMBOL: Record<KenKenOp, string> = { '=': '', '+': '+', '-': '−', '×': '×', '÷': '÷' }

function shuffle<T>(items: T[], rng: Rng): T[] {
  const a = items.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function neighbours(size: number, cell: number): number[] {
  const r = Math.floor(cell / size)
  const c = cell % size
  const out: number[] = []
  if (r > 0) out.push(cell - size)
  if (r < size - 1) out.push(cell + size)
  if (c > 0) out.push(cell - 1)
  if (c < size - 1) out.push(cell + 1)
  return out
}

/** A random Latin square (every row and column holds 1..n once), by randomised backtracking. */
function randomLatin(size: number, rng: Rng): number[] {
  const cells = size * size
  const g = new Array<number>(cells).fill(0)
  const rows = new Array<number>(size).fill(0)
  const cols = new Array<number>(size).fill(0)
  const fill = (i: number): boolean => {
    if (i === cells) return true
    const r = Math.floor(i / size)
    const c = i % size
    for (const d of shuffle(Array.from({ length: size }, (_, k) => k + 1), rng)) {
      const bit = 1 << (d - 1)
      if (rows[r] & bit || cols[c] & bit) continue
      g[i] = d
      rows[r] |= bit
      cols[c] |= bit
      if (fill(i + 1)) return true
      rows[r] &= ~bit
      cols[c] &= ~bit
      g[i] = 0
    }
    return false
  }
  fill(0)
  return g
}

/** Cuts the grid into connected groups of cells, group sizes drawn from `weights` (index 0 = one cell). */
function randomPartition(size: number, weights: number[], rng: Rng): number[][] {
  const cells = size * size
  const taken = new Array<boolean>(cells).fill(false)
  const groups: number[][] = []
  const pickSize = () => {
    let x = rng() * weights.reduce((a, b) => a + b, 0)
    for (let i = 0; i < weights.length; i++) {
      x -= weights[i]
      if (x < 0) return i + 1
    }
    return 1
  }
  for (const start of shuffle(Array.from({ length: cells }, (_, i) => i), rng)) {
    if (taken[start]) continue
    const group = [start]
    taken[start] = true
    const want = pickSize()
    while (group.length < want) {
      const options = group.flatMap((c) => neighbours(size, c)).filter((c) => !taken[c])
      if (options.length === 0) break
      const next = options[Math.floor(rng() * options.length)]
      taken[next] = true
      group.push(next)
    }
    groups.push(group.sort((a, b) => a - b))
  }
  return groups
}

/** Picks an operation (from those the level allows) that the given digits can satisfy, and the resulting target. */
function makeCage(cells: number[], solution: readonly number[], ops: KenKenOp[], rng: Rng): KenKenCage {
  const vals = cells.map((c) => solution[c])
  if (cells.length === 1) return { cells, op: '=', target: vals[0] }
  const options: KenKenOp[] = ['+']
  if (ops.includes('×')) options.push('×')
  if (cells.length === 2) {
    const hi = Math.max(...vals)
    const lo = Math.min(...vals)
    if (ops.includes('-')) options.push('-')
    if (ops.includes('÷') && hi % lo === 0 && hi !== lo) options.push('÷')
  }
  const op = options[Math.floor(rng() * options.length)]
  const target = op === '+' ? vals.reduce((a, b) => a + b, 0) : op === '×' ? vals.reduce((a, b) => a * b, 1) : op === '-' ? Math.max(...vals) - Math.min(...vals) : Math.max(...vals) / Math.min(...vals)
  return { cells, op, target }
}

function layoutFrom(size: KenKenSize, cages: KenKenCage[]): KenKenLayout {
  const cageOf = new Array<number>(size * size).fill(-1)
  cages.forEach((cage, i) => cage.cells.forEach((c) => (cageOf[c] = i)))
  return { size, cageOf, cages }
}

/**
 * Finds up to `limit` solutions of the layout, or null if the search visits more than `budget` nodes. Always extends the cell with the
 * fewest candidates, where a digit is a candidate if row, column and its cage can all still be satisfied.
 */
export function solveKenKen(layout: KenKenLayout, limit = 2, budget = Infinity): number[][] | null {
  const { size: n, cageOf, cages } = layout
  const cells = n * n
  const grid = new Array<number>(cells).fill(0)
  const rows = new Array<number>(n).fill(0)
  const cols = new Array<number>(n).fill(0)

  /** Can the cage still be completed, given what is placed so far? */
  const cageOk = (cage: KenKenCage): boolean => {
    let filled = 0
    let sum = 0
    let prod = 1
    let first = 0
    let second = 0
    for (const c of cage.cells) {
      const v = grid[c]
      if (!v) continue
      filled++
      sum += v
      prod *= v
      if (filled === 1) first = v
      else second = v
    }
    const left = cage.cells.length - filled
    switch (cage.op) {
      case '=':
        return filled === 0 || first === cage.target
      case '+':
        return left === 0 ? sum === cage.target : sum + left <= cage.target && sum + left * n >= cage.target
      case '×': {
        if (cage.target % prod !== 0) return false
        if (left === 0) return prod === cage.target
        return cage.target / prod <= Math.pow(n, left)
      }
      case '-':
        if (left === 0) return Math.abs(first - second) === cage.target
        return filled === 0 || first + cage.target <= n || first - cage.target >= 1
      case '÷':
        if (left === 0) return Math.max(first, second) === cage.target * Math.min(first, second)
        return filled === 0 || first * cage.target <= n || (first % cage.target === 0 && first / cage.target >= 1)
    }
  }
  const popcount = (x: number) => {
    let k = 0
    while (x) {
      x &= x - 1
      k++
    }
    return k
  }
  const candidates = (cell: number): number => {
    const r = Math.floor(cell / n)
    const c = cell % n
    const cage = cages[cageOf[cell]]
    let mask = 0
    for (let d = 1; d <= n; d++) {
      const bit = 1 << (d - 1)
      if (rows[r] & bit || cols[c] & bit) continue
      grid[cell] = d
      if (cageOk(cage)) mask |= bit
      grid[cell] = 0
    }
    return mask
  }

  const out: number[][] = []
  let nodes = 0
  const search = () => {
    if (out.length >= limit || nodes > budget) return
    nodes++
    let best = -1
    let bestMask = 0
    let bestCount = n + 1
    for (let i = 0; i < cells; i++) {
      if (grid[i]) continue
      const mask = candidates(i)
      const k = popcount(mask)
      if (k < bestCount) {
        best = i
        bestMask = mask
        bestCount = k
        if (k <= 1) break
      }
    }
    if (best === -1) {
      out.push(grid.slice())
      return
    }
    if (bestCount === 0) return
    const r = Math.floor(best / n)
    const c = best % n
    for (let d = 1; d <= n; d++) {
      const bit = 1 << (d - 1)
      if (!(bestMask & bit)) continue
      grid[best] = d
      rows[r] |= bit
      cols[c] |= bit
      search()
      rows[r] &= ~bit
      cols[c] &= ~bit
      grid[best] = 0
      if (out.length >= limit || nodes > budget) return
    }
  }
  search()
  return nodes > budget ? null : out
}

/** Search-node budget for one uniqueness check while generating; a layout that needs more is dropped for a fresh one. */
const NODE_BUDGET = 3000

/** Splits `cell` off into its own one-cell cage; the rest of its old cage becomes one new cage per connected piece. */
function splitOut(layout: KenKenLayout, cell: number, solution: readonly number[], ops: KenKenOp[], rng: Rng): KenKenLayout {
  const size = layout.size
  const old = layout.cages[layout.cageOf[cell]]
  const rest = old.cells.filter((c) => c !== cell)
  const pieces: number[][] = []
  const seen = new Set<number>()
  for (const start of rest) {
    if (seen.has(start)) continue
    const piece = [start]
    seen.add(start)
    for (let k = 0; k < piece.length; k++) {
      for (const nb of neighbours(size, piece[k])) {
        if (rest.includes(nb) && !seen.has(nb)) {
          seen.add(nb)
          piece.push(nb)
        }
      }
    }
    pieces.push(piece.sort((a, b) => a - b))
  }
  const cages = layout.cages.filter((cg) => cg !== old)
  cages.push(makeCage([cell], solution, ops, rng))
  for (const piece of pieces) cages.push(makeCage(piece, solution, ops, rng))
  return layoutFrom(size, cages)
}

/** One try at a unique puzzle: Latin square, random cages, then single-cell cages added where a second solution exists. */
function attempt(size: KenKenSize, level: KenKenLevel, cap: number, rng: Rng): KenKenPuzzle | null {
  const cfg = LEVELS[level]
  const solution = randomLatin(size, rng)
  let layout = layoutFrom(
    size,
    randomPartition(size, cfg.sizeWeights, rng).map((cells) => makeCage(cells, solution, cfg.ops, rng)),
  )
  let splits = 0
  for (;;) {
    const sols = solveKenKen(layout, 2, NODE_BUDGET)
    if (!sols) return null
    if (sols.length <= 1) break
    if (splits >= cap) return null
    // the two solutions disagree here, so fixing this cell (to the real digit) rules at least one of them out
    const differ = solution.map((_, i) => (sols[0][i] !== sols[1][i] && layout.cages[layout.cageOf[i]].cells.length > 1 ? i : -1)).filter((i) => i >= 0)
    layout = splitOut(layout, differ[Math.floor(rng() * differ.length)], solution, cfg.ops, rng)
    splits++
  }
  return { ...layout, level, solution }
}

/** Builds a puzzle with a unique solution. */
export function generateKenKen(size: KenKenSize, level: KenKenLevel, rng: Rng = Math.random): KenKenPuzzle {
  for (let i = 0; i < 300; i++) {
    const p = attempt(size, level, LEVELS[level].maxSplits, rng)
    if (p) return p
  }
  // extremely unlikely with the caps above: accept as many single-cell cages as it takes
  for (;;) {
    const p = attempt(size, level, Infinity, rng)
    if (p) return p
  }
}
