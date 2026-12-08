// Nonograms (Picross): the numbers beside each row and column give the lengths of the runs of filled squares in that line, in order.
// Every generated puzzle can be solved by looking at one line at a time ("line logic"), which also guarantees exactly one solution,
// so nobody ever has to guess. The same line solver powers the hint.

export const NONOGRAM_SIZES = [5, 8, 10] as const
export type NonogramSize = (typeof NONOGRAM_SIZES)[number]
export const NONOGRAM_LEVELS = ['easy', 'medium', 'hard'] as const
export type NonogramLevel = (typeof NONOGRAM_LEVELS)[number]
export const NONOGRAM_LEVEL_LABEL: Record<NonogramLevel, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard' }

/** What a solver knows about a square: unknown, certainly empty, or certainly filled. */
export type Known = -1 | 0 | 1
/** What the player has put on a square: nothing, a fill, or a ✕ ("this one is empty"). */
export type PlayerCell = 0 | 1 | 2

export interface Nonogram {
  size: NonogramSize
  /** Row-major, 1 = filled. */
  solution: number[]
  rowClues: number[][]
  colClues: number[][]
  /** How many sweeps of line logic the puzzle needs (a rough measure of difficulty). */
  passes: number
}

/** The run lengths of a line of 0/1 squares; a line with nothing filled is [0]. */
export function cluesOf(line: ArrayLike<number>): number[] {
  const runs: number[] = []
  let run = 0
  for (let i = 0; i < line.length; i++) {
    if (line[i] === 1) run++
    else if (run) {
      runs.push(run)
      run = 0
    }
  }
  if (run) runs.push(run)
  return runs.length ? runs : [0]
}

export function cluesOfGrid(solution: readonly number[], size: number): { rowClues: number[][]; colClues: number[][] } {
  const rowClues: number[][] = []
  const colClues: number[][] = []
  for (let a = 0; a < size; a++) {
    rowClues.push(cluesOf(Array.from({ length: size }, (_, c) => solution[a * size + c])))
    colClues.push(cluesOf(Array.from({ length: size }, (_, r) => solution[r * size + a])))
  }
  return { rowClues, colClues }
}

/**
 * Line logic for one line: given the clue and what is known so far, returns what is now certain, or null if the clue cannot fit at all.
 * It works out every way the runs could be laid out and keeps the squares that agree in all of them.
 */
export function solveLine(clue: readonly number[], line: readonly Known[]): Known[] | null {
  const runs = clue.length === 1 && clue[0] === 0 ? [] : clue
  const n = line.length
  const k = runs.length
  // where the next run's search continues after placing a run of `len` at `i`, or -1 when it does not fit there
  const place = (i: number, len: number): number => {
    const end = i + len
    if (end > n) return -1
    for (let t = i; t < end; t++) if (line[t] === 0) return -1
    if (end === n) return n
    return line[end] === 1 ? -1 : end + 1
  }
  // suf[i][j]: can squares i.. hold runs j.. consistently?
  const suf: boolean[][] = Array.from({ length: n + 1 }, () => new Array<boolean>(k + 1).fill(false))
  suf[n][k] = true
  for (let i = n - 1; i >= 0; i--) {
    for (let j = 0; j <= k; j++) {
      let ok = line[i] !== 1 && suf[i + 1][j]
      if (!ok && j < k) {
        const nx = place(i, runs[j])
        ok = nx >= 0 && suf[nx][j + 1]
      }
      suf[i][j] = ok
    }
  }
  if (!suf[0][0]) return null

  const reach: boolean[][] = Array.from({ length: n + 1 }, () => new Array<boolean>(k + 1).fill(false))
  reach[0][0] = true
  const canFill = new Array<boolean>(n).fill(false)
  const canEmpty = new Array<boolean>(n).fill(false)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= k; j++) {
      if (!reach[i][j]) continue
      if (line[i] !== 1 && suf[i + 1][j]) {
        canEmpty[i] = true
        reach[i + 1][j] = true
      }
      if (j < k) {
        const nx = place(i, runs[j])
        if (nx >= 0 && suf[nx][j + 1]) {
          for (let t = i; t < i + runs[j]; t++) canFill[t] = true
          if (i + runs[j] < n) canEmpty[i + runs[j]] = true
          reach[nx][j + 1] = true
        }
      }
    }
  }
  return Array.from({ length: n }, (_, i): Known => (canFill[i] && !canEmpty[i] ? 1 : canEmpty[i] && !canFill[i] ? 0 : -1))
}

export interface LineSolve {
  grid: Known[]
  solved: boolean
  contradiction: boolean
  passes: number
}

/** Repeats line logic over every row and column until nothing more can be deduced. */
export function solveByLines(rowClues: number[][], colClues: number[][], start?: readonly Known[]): LineSolve {
  const size = rowClues.length
  const grid: Known[] = start ? [...start] : new Array<Known>(size * size).fill(-1)
  let passes = 0
  for (;;) {
    let changed = false
    for (let r = 0; r < size; r++) {
      const idx = Array.from({ length: size }, (_, c) => r * size + c)
      const res = solveLine(rowClues[r], idx.map((i) => grid[i]))
      if (!res) return { grid, solved: false, contradiction: true, passes }
      res.forEach((v, c) => {
        if (v !== -1 && grid[idx[c]] === -1) {
          grid[idx[c]] = v
          changed = true
        }
      })
    }
    for (let c = 0; c < size; c++) {
      const idx = Array.from({ length: size }, (_, r) => r * size + c)
      const res = solveLine(colClues[c], idx.map((i) => grid[i]))
      if (!res) return { grid, solved: false, contradiction: true, passes }
      res.forEach((v, r) => {
        if (v !== -1 && grid[idx[r]] === -1) {
          grid[idx[r]] = v
          changed = true
        }
      })
    }
    if (!changed) break
    passes++
  }
  return { grid, solved: grid.every((v) => v !== -1), contradiction: false, passes }
}

/** How full the picture is, and how many sweeps of line logic it needs, for each level (measured over thousands of boards by scripts/verify-nonogram.ts). */
export function nonogramBand(size: NonogramSize, level: NonogramLevel): { density: number; minPasses: number; maxPasses: number } {
  if (level === 'easy') return { density: 0.62, minPasses: 1, maxPasses: 2 }
  if (level === 'medium') return { density: 0.55, minPasses: 3, maxPasses: 4 }
  return { density: 0.5, minPasses: size === 5 ? 4 : 5, maxPasses: 99 }
}

export function generateNonogram(size: NonogramSize, level: NonogramLevel, rng: () => number = Math.random): Nonogram {
  const band = nonogramBand(size, level)
  const total = size * size
  let fallback: Nonogram | null = null
  for (let attempt = 0; attempt < 4000; attempt++) {
    const solution = Array.from({ length: total }, () => (rng() < band.density ? 1 : 0))
    const { rowClues, colClues } = cluesOfGrid(solution, size)
    // no blank lines: they give nothing to do (and a 0 clue looks odd)
    if (rowClues.some((c) => c[0] === 0) || colClues.some((c) => c[0] === 0)) continue
    const s = solveByLines(rowClues, colClues)
    if (!s.solved) continue
    const puzzle: Nonogram = { size, solution, rowClues, colClues, passes: s.passes }
    if (s.passes >= band.minPasses && s.passes <= band.maxPasses) return puzzle
    // the right shape is the priority; remember the closest so a very small board never loops forever
    if (!fallback || Math.abs(s.passes - band.minPasses) < Math.abs(fallback.passes - band.minPasses)) fallback = puzzle
  }
  if (fallback) return fallback
  // practically unreachable: a board that is always solvable (every square filled)
  const solution = new Array<number>(total).fill(1)
  const { rowClues, colClues } = cluesOfGrid(solution, size)
  return { size, solution, rowClues, colClues, passes: 1 }
}

/** Do the player's filled squares in this line form exactly the clue? (Used to grey out a finished clue.) */
export function lineDone(clue: readonly number[], cells: readonly PlayerCell[]): boolean {
  const got = cluesOf(cells.map((c) => (c === 1 ? 1 : 0)))
  return got.length === clue.length && got.every((v, i) => v === clue[i])
}

/** The puzzle is solved when the filled squares are exactly the picture (✕ marks do not matter). */
export function isSolved(solution: readonly number[], cells: readonly PlayerCell[]): boolean {
  return solution.every((s, i) => (cells[i] === 1) === (s === 1))
}

/** Squares that are certainly wrong: filled but empty in the picture, or ✕ but filled in the picture. */
export function mistakes(solution: readonly number[], cells: readonly PlayerCell[]): number[] {
  const out: number[] = []
  solution.forEach((s, i) => {
    if ((cells[i] === 1 && s === 0) || (cells[i] === 2 && s === 1)) out.push(i)
  })
  return out
}

export interface NonogramHint {
  kind: 'row' | 'col'
  index: number
  cell: number
  /** 1 = this square is filled, 0 = it is empty. */
  value: 0 | 1
}

/**
 * A square the player can work out from ONE line alone, using only what they have got right so far. Looks at rows, then columns.
 * Always finds one while the puzzle is unsolved, because the puzzle is solvable by line logic from nothing at all.
 */
export function hintFor(puzzle: Nonogram, cells: readonly PlayerCell[]): NonogramHint | null {
  const { size, solution } = puzzle
  const known: Known[] = cells.map((c, i): Known => (c === 1 && solution[i] === 1 ? 1 : c === 2 && solution[i] === 0 ? 0 : -1))
  for (const kind of ['row', 'col'] as const) {
    for (let a = 0; a < size; a++) {
      const idx = Array.from({ length: size }, (_, t) => (kind === 'row' ? a * size + t : t * size + a))
      const res = solveLine((kind === 'row' ? puzzle.rowClues : puzzle.colClues)[a], idx.map((i) => known[i]))
      if (!res) continue
      for (let t = 0; t < size; t++) if (res[t] !== -1 && known[idx[t]] === -1) return { kind, index: a, cell: idx[t], value: res[t] as 0 | 1 }
    }
  }
  return null
}
