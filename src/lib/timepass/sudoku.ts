// Sudoku engine for the Timepass section: board shapes, a fast bitmask solver that can count solutions, and a generator that
// only ever hands out puzzles with exactly ONE solution (so there is always a pure-logic path, never a forced guess).

export type SudokuSize = 4 | 6 | 9
export type SudokuLevel = 'easy' | 'medium' | 'hard'

export interface SudokuShape {
  size: SudokuSize
  /** Box height and width in cells (2x2, 2x3 or 3x3). */
  boxRows: number
  boxCols: number
}

export const SHAPES: Record<SudokuSize, SudokuShape> = {
  4: { size: 4, boxRows: 2, boxCols: 2 },
  6: { size: 6, boxRows: 2, boxCols: 3 },
  9: { size: 9, boxRows: 3, boxCols: 3 },
}

/** How many givens each level aims for. The generator stops early if removing more would break uniqueness. */
const TARGET_CLUES: Record<SudokuSize, Record<SudokuLevel, number>> = {
  4: { easy: 9, medium: 7, hard: 6 },
  6: { easy: 21, medium: 17, hard: 14 },
  9: { easy: 40, medium: 33, hard: 27 },
}

export type Rng = () => number

/** Small seeded generator (mulberry32) so tests, and later a daily puzzle, are reproducible. */
export function seededRng(seed: number): Rng {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function shuffle<T>(items: T[], rng: Rng): T[] {
  const a = items.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function boxIndex(shape: SudokuShape, r: number, c: number): number {
  const boxesAcross = shape.size / shape.boxCols
  return Math.floor(r / shape.boxRows) * boxesAcross + Math.floor(c / shape.boxCols)
}

/** Every cell that shares a row, column or box with `cell` (not including itself). */
export function peersOf(shape: SudokuShape, cell: number): number[] {
  const n = shape.size
  const r = Math.floor(cell / n)
  const c = cell % n
  const b = boxIndex(shape, r, c)
  const out: number[] = []
  for (let i = 0; i < n * n; i++) {
    if (i === cell) continue
    const ir = Math.floor(i / n)
    const ic = i % n
    if (ir === r || ic === c || boxIndex(shape, ir, ic) === b) out.push(i)
  }
  return out
}

/**
 * Counts solutions of `grid` (0 = empty), stopping once `limit` is reached. Always picks the empty cell with the fewest
 * candidates, which keeps even 9x9 puzzles to a handful of nodes.
 */
export function countSolutions(shape: SudokuShape, grid: readonly number[], limit = 2): number {
  const n = shape.size
  const cells = n * n
  const rows = new Array<number>(n).fill(0)
  const cols = new Array<number>(n).fill(0)
  const boxes = new Array<number>(n).fill(0)
  const g = grid.slice()
  const boxOf = new Array<number>(cells)
  for (let i = 0; i < cells; i++) boxOf[i] = boxIndex(shape, Math.floor(i / n), i % n)
  for (let i = 0; i < cells; i++) {
    const v = g[i]
    if (!v) continue
    const bit = 1 << (v - 1)
    const r = Math.floor(i / n)
    const c = i % n
    if (rows[r] & bit || cols[c] & bit || boxes[boxOf[i]] & bit) return 0 // the givens already clash
    rows[r] |= bit
    cols[c] |= bit
    boxes[boxOf[i]] |= bit
  }
  const full = (1 << n) - 1
  let found = 0
  const popcount = (x: number) => {
    let k = 0
    while (x) {
      x &= x - 1
      k++
    }
    return k
  }
  const search = (): void => {
    if (found >= limit) return
    let best = -1
    let bestMask = 0
    let bestCount = n + 1
    for (let i = 0; i < cells; i++) {
      if (g[i]) continue
      const mask = full & ~(rows[Math.floor(i / n)] | cols[i % n] | boxes[boxOf[i]])
      const k = popcount(mask)
      if (k < bestCount) {
        best = i
        bestMask = mask
        bestCount = k
        if (k <= 1) break
      }
    }
    if (best === -1) {
      found++
      return
    }
    if (bestCount === 0) return
    const r = Math.floor(best / n)
    const c = best % n
    for (let v = 1; v <= n; v++) {
      const bit = 1 << (v - 1)
      if (!(bestMask & bit)) continue
      g[best] = v
      rows[r] |= bit
      cols[c] |= bit
      boxes[boxOf[best]] |= bit
      search()
      rows[r] &= ~bit
      cols[c] &= ~bit
      boxes[boxOf[best]] &= ~bit
      g[best] = 0
      if (found >= limit) return
    }
  }
  search()
  return found
}

/** A full valid grid, filled by randomised backtracking. */
export function generateSolution(shape: SudokuShape, rng: Rng = Math.random): number[] {
  const n = shape.size
  const cells = n * n
  const g = new Array<number>(cells).fill(0)
  const rows = new Array<number>(n).fill(0)
  const cols = new Array<number>(n).fill(0)
  const boxes = new Array<number>(n).fill(0)
  const fill = (i: number): boolean => {
    if (i === cells) return true
    const r = Math.floor(i / n)
    const c = i % n
    const b = boxIndex(shape, r, c)
    const order = shuffle(
      Array.from({ length: n }, (_, k) => k + 1),
      rng,
    )
    for (const v of order) {
      const bit = 1 << (v - 1)
      if (rows[r] & bit || cols[c] & bit || boxes[b] & bit) continue
      g[i] = v
      rows[r] |= bit
      cols[c] |= bit
      boxes[b] |= bit
      if (fill(i + 1)) return true
      rows[r] &= ~bit
      cols[c] &= ~bit
      boxes[b] &= ~bit
      g[i] = 0
    }
    return false
  }
  fill(0)
  return g
}

export interface SudokuPuzzle {
  size: SudokuSize
  level: SudokuLevel
  /** The starting grid, 0 = empty. */
  puzzle: number[]
  solution: number[]
}

/** Builds a puzzle with a unique solution by removing cells in random order and keeping a removal only if it stays unique. */
export function generatePuzzle(size: SudokuSize, level: SudokuLevel, rng: Rng = Math.random): SudokuPuzzle {
  const shape = SHAPES[size]
  const solution = generateSolution(shape, rng)
  const puzzle = solution.slice()
  const target = TARGET_CLUES[size][level]
  let clues = size * size
  for (const cell of shuffle(Array.from({ length: size * size }, (_, i) => i), rng)) {
    if (clues <= target) break
    const keep = puzzle[cell]
    puzzle[cell] = 0
    if (countSolutions(shape, puzzle, 2) === 1) clues--
    else puzzle[cell] = keep
  }
  return { size, level, puzzle, solution }
}

export const LEVEL_LABEL: Record<SudokuLevel, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard' }
export const LEVELS: SudokuLevel[] = ['easy', 'medium', 'hard']
export const SIZES: SudokuSize[] = [4, 6, 9]
