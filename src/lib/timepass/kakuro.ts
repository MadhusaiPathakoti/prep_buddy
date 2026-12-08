// Kakuro engine for the Timepass section: grid layout, run (sum) extraction, a constraint solver that can count solutions,
// and a generator that only hands out puzzles with exactly ONE solution (revealing a few starter digits where needed).
//
// Grid model: a square size x size grid. Row 0 and column 0 are always black. A black cell may carry an "across" clue (the sum of
// the white run to its right) and/or a "down" clue (the sum of the white run below it). White cells take digits 1-9, and the
// digits in every run must be distinct and add up to the run's clue.

import type { Rng } from './sudoku'

export type KakuroSize = 5 | 7 | 9
export type KakuroLevel = 'easy' | 'medium' | 'hard'

export const KAKURO_SIZES: KakuroSize[] = [5, 7, 9]
export const KAKURO_LEVELS: KakuroLevel[] = ['easy', 'medium', 'hard']
export const KAKURO_LEVEL_LABEL: Record<KakuroLevel, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard' }

export interface LevelConfig {
  /** Longest white run allowed. Short runs have few digit combinations, which makes them easier. */
  maxRun: number
  /** Chance that an interior cell starts out black before the layout is repaired. */
  blackChance: number
  /** Most starter digits that may be revealed just to make the solution unique, after nudging the digits has failed (beyond this the layout is thrown away). */
  maxForced: number
  /** Share of white cells that are shown as starter digits even if the puzzle is already unique. */
  givenShare: number
}

/** Exported so the verification script checks against the same promises the generator makes. */
export const LEVELS: Record<KakuroLevel, LevelConfig> = {
  easy: { maxRun: 4, blackChance: 0.3, maxForced: 99, givenShare: 0.2 },
  medium: { maxRun: 5, blackChance: 0.27, maxForced: 2, givenShare: 0.06 },
  hard: { maxRun: 6, blackChance: 0.24, maxForced: 2, givenShare: 0 },
}

export interface KakuroRun {
  dir: 'across' | 'down'
  /** The black cell whose clue this run carries. */
  clueCell: number
  cells: number[]
}

/** Every maximal run of 2+ white cells, in reading order (across first, then down). */
export function runsOf(size: number, white: readonly boolean[]): KakuroRun[] {
  const runs: KakuroRun[] = []
  for (let r = 0; r < size; r++) {
    let c = 0
    while (c < size) {
      if (!white[r * size + c]) {
        c++
        continue
      }
      const start = c
      while (c < size && white[r * size + c]) c++
      if (c - start >= 2) runs.push({ dir: 'across', clueCell: r * size + start - 1, cells: Array.from({ length: c - start }, (_, k) => r * size + start + k) })
    }
  }
  for (let c = 0; c < size; c++) {
    let r = 0
    while (r < size) {
      if (!white[r * size + c]) {
        r++
        continue
      }
      const start = r
      while (r < size && white[r * size + c]) r++
      if (r - start >= 2) runs.push({ dir: 'down', clueCell: (start - 1) * size + c, cells: Array.from({ length: r - start }, (_, k) => (start + k) * size + c) })
    }
  }
  return runs
}

/** All sets of `len` distinct digits 1-9 that add up to `sum`, each in ascending order. */
export function combos(sum: number, len: number): number[][] {
  const out: number[][] = []
  const walk = (from: number, left: number, need: number, acc: number[]) => {
    if (need === 0) {
      if (left === 0) out.push(acc.slice())
      return
    }
    for (let d = from; d <= 9; d++) {
      if (d > left) break
      acc.push(d)
      walk(d + 1, left - d, need - 1, acc)
      acc.pop()
    }
  }
  walk(1, sum, len, [])
  return out
}

function shuffle<T>(items: T[], rng: Rng): T[] {
  const a = items.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** A random black/white layout in which every white cell sits in an across run AND a down run of length 2..maxRun, all connected. */
function generateLayout(size: number, cfg: LevelConfig, rng: Rng): boolean[] | null {
  const white = new Array<boolean>(size * size).fill(false)
  for (let r = 1; r < size; r++) for (let c = 1; c < size; c++) white[r * size + c] = rng() >= cfg.blackChance
  // repair: blacken single cells and split over-long runs until nothing changes (only ever blackens, so it terminates)
  for (let guard = 0; guard < 200; guard++) {
    let changed = false
    for (const dir of ['across', 'down'] as const) {
      for (let line = 0; line < size; line++) {
        let k = 0
        while (k < size) {
          const at = (i: number) => (dir === 'across' ? line * size + i : i * size + line)
          if (!white[at(k)]) {
            k++
            continue
          }
          const start = k
          while (k < size && white[at(k)]) k++
          const len = k - start
          if (len === 1) {
            white[at(start)] = false
            changed = true
          } else if (len > cfg.maxRun) {
            white[at(start + 2 + Math.floor(rng() * (len - 4)))] = false
            changed = true
          }
        }
      }
    }
    if (!changed) break
  }
  const whites = white.reduce((n, w) => n + (w ? 1 : 0), 0)
  const interior = (size - 1) * (size - 1)
  if (whites < interior * 0.5) return null
  // connectivity: every white cell must be reachable from the first one
  const first = white.indexOf(true)
  const seen = new Set<number>([first])
  const stack = [first]
  while (stack.length) {
    const cell = stack.pop()!
    const r = Math.floor(cell / size)
    const c = cell % size
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nr = r + dr
      const nc = c + dc
      if (nr < 0 || nc < 0 || nr >= size || nc >= size) continue
      const nx = nr * size + nc
      if (white[nx] && !seen.has(nx)) {
        seen.add(nx)
        stack.push(nx)
      }
    }
  }
  return seen.size === whites ? white : null
}

/** Fills every white cell with digits that are distinct within each run. */
function randomFill(size: number, white: readonly boolean[], runs: KakuroRun[], rng: Rng): number[] | null {
  const cells = size * size
  const acrossOf = new Array<number>(cells).fill(-1)
  const downOf = new Array<number>(cells).fill(-1)
  runs.forEach((run, i) => run.cells.forEach((c) => (run.dir === 'across' ? (acrossOf[c] = i) : (downOf[c] = i))))
  const used = new Array<number>(runs.length).fill(0)
  const fill = new Array<number>(cells).fill(0)
  const order = white.map((w, i) => (w ? i : -1)).filter((i) => i >= 0)
  let nodes = 0
  const go = (k: number): boolean => {
    if (k === order.length) return true
    if (++nodes > 20000) return false
    const cell = order[k]
    for (const d of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], rng)) {
      const bit = 1 << (d - 1)
      if (used[acrossOf[cell]] & bit || used[downOf[cell]] & bit) continue
      used[acrossOf[cell]] |= bit
      used[downOf[cell]] |= bit
      fill[cell] = d
      if (go(k + 1)) return true
      used[acrossOf[cell]] &= ~bit
      used[downOf[cell]] &= ~bit
      fill[cell] = 0
    }
    return false
  }
  return go(0) ? fill : null
}

export interface KakuroLayout {
  size: KakuroSize
  /** true for a cell that takes a digit. */
  white: boolean[]
  /** Clue on a black cell for the run to its right (0 = none). */
  across: number[]
  /** Clue on a black cell for the run below it (0 = none). */
  down: number[]
}

export interface KakuroPuzzle extends KakuroLayout {
  level: KakuroLevel
  /** The one solution (0 on black cells). */
  solution: number[]
  /** White cells that start filled in. */
  givens: boolean[]
}

function withClues(size: KakuroSize, white: boolean[], runs: KakuroRun[], fill: number[]): KakuroLayout {
  const across = new Array<number>(size * size).fill(0)
  const down = new Array<number>(size * size).fill(0)
  for (const run of runs) {
    const sum = run.cells.reduce((s, c) => s + fill[c], 0)
    if (run.dir === 'across') across[run.clueCell] = sum
    else down[run.clueCell] = sum
  }
  return { size, white, across, down }
}

/**
 * Finds up to `limit` solutions of the layout's clues given the starter digits. Picks the cell with the fewest candidates at each
 * step and prunes any run whose remaining sum can no longer be made from its unused digits.
 */
export function solveKakuro(layout: KakuroLayout, start: readonly number[], limit = 2): number[][] {
  return solveWithin(layout, start, limit, Infinity) ?? []
}

/** Search-node budget for one uniqueness check while generating; a layout that needs more is dropped for a fresh one. */
const NODE_BUDGET = 4000

/** Same as solveKakuro, but gives up (null) once the search has visited more than `budget` nodes. */
function solveWithin(layout: KakuroLayout, start: readonly number[], limit: number, budget: number): number[][] | null {
  const { size, white, across, down } = layout
  const cells = size * size
  const runs = runsOf(size, white)
  const acrossOf = new Array<number>(cells).fill(-1)
  const downOf = new Array<number>(cells).fill(-1)
  runs.forEach((run, i) => run.cells.forEach((c) => (run.dir === 'across' ? (acrossOf[c] = i) : (downOf[c] = i))))
  const target = runs.map((run) => (run.dir === 'across' ? across[run.clueCell] : down[run.clueCell]))
  const used = new Array<number>(runs.length).fill(0)
  const left = target.slice()
  const open = runs.map((run) => run.cells.length)
  const grid = new Array<number>(cells).fill(0)

  /** Can `k` more distinct digits from `avail` (a mask) add up to exactly `rest`? Checked via the smallest and largest possible sums. */
  const reachable = (avail: number, k: number, rest: number): boolean => {
    if (k === 0) return rest === 0
    let lo = 0
    let hi = 0
    let seen = 0
    for (let d = 1; d <= 9 && seen < k; d++) if (avail & (1 << (d - 1))) { lo += d; seen++ }
    if (seen < k) return false
    seen = 0
    for (let d = 9; d >= 1 && seen < k; d--) if (avail & (1 << (d - 1))) { hi += d; seen++ }
    return rest >= lo && rest <= hi
  }
  /** Digits that could still go into a cell of this run: unused, and leaving the rest of the run completable. */
  const runDigits = (run: number): number => {
    let mask = 0
    for (let d = 1; d <= 9; d++) {
      const bit = 1 << (d - 1)
      if (used[run] & bit) continue
      if (reachable(0x1ff & ~(used[run] | bit), open[run] - 1, left[run] - d)) mask |= bit
    }
    return mask
  }
  const apply = (cell: number, d: number, sign: 1 | -1) => {
    const bit = 1 << (d - 1)
    for (const run of [acrossOf[cell], downOf[cell]]) {
      if (sign === 1) used[run] |= bit
      else used[run] &= ~bit
      left[run] -= sign * d
      open[run] -= sign
    }
    grid[cell] = sign === 1 ? d : 0
  }

  const whiteCells = white.map((w, i) => (w ? i : -1)).filter((i) => i >= 0)
  for (const cell of whiteCells) {
    const d = start[cell]
    if (!d) continue
    const bit = 1 << (d - 1)
    if (!(runDigits(acrossOf[cell]) & bit) || !(runDigits(downOf[cell]) & bit)) return []
    apply(cell, d, 1)
  }

  const out: number[][] = []
  const popcount = (x: number) => {
    let k = 0
    while (x) {
      x &= x - 1
      k++
    }
    return k
  }
  let nodes = 0
  const search = () => {
    if (out.length >= limit || nodes > budget) return
    nodes++
    const runMask = runs.map((_, i) => (open[i] > 0 ? runDigits(i) : 0))
    let best = -1
    let bestMask = 0
    let bestCount = 10
    for (const cell of whiteCells) {
      if (grid[cell]) continue
      const mask = runMask[acrossOf[cell]] & runMask[downOf[cell]]
      const k = popcount(mask)
      if (k < bestCount) {
        best = cell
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
    for (let d = 1; d <= 9; d++) {
      if (!(bestMask & (1 << (d - 1)))) continue
      apply(best, d, 1)
      search()
      apply(best, d, -1)
      if (out.length >= limit || nodes > budget) return
    }
  }
  search()
  return nodes > budget ? null : out
}

/** How many times a digit may be nudged to break a second solution before starter digits are revealed instead. */
const NUDGES = 60

/**
 * One try: a random layout and fill. While a second solution exists, either nudge one digit of the fill (which changes two clues and
 * usually kills the alternative) or, once nudging has not worked, reveal a starter digit. Null if that needs more than `cap` reveals.
 */
function attempt(size: KakuroSize, level: KakuroLevel, cap: number, rng: Rng): KakuroPuzzle | null {
  const cfg = LEVELS[level]
  // most random layouts are rejected (a lone cell, a split grid), and that is cheap, so keep drawing until one passes
  let white: boolean[] | null = null
  for (let i = 0; i < 200 && !white; i++) white = generateLayout(size, cfg, rng)
  if (!white) return null
  const runs = runsOf(size, white)
  const fill = randomFill(size, white, runs, rng)
  if (!fill) return null
  const givens = new Array<boolean>(size * size).fill(false)
  const start = new Array<number>(size * size).fill(0)
  let layout = withClues(size, white, runs, fill)
  let nudges = 0
  let forced = 0
  for (;;) {
    const sols = solveWithin(layout, start, 2, NODE_BUDGET)
    if (!sols) return null
    if (sols.length <= 1) break
    const differ = white.map((w, i) => (w && sols[0][i] !== sols[1][i] ? i : -1)).filter((i) => i >= 0)
    const cell = differ[Math.floor(rng() * differ.length)]
    if (nudges < NUDGES) {
      nudges++
      // another digit for this cell that still keeps both of its runs free of repeats
      const taken = new Set<number>()
      for (const run of runs) if (run.cells.includes(cell)) for (const c of run.cells) if (c !== cell) taken.add(fill[c])
      const options = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => d !== fill[cell] && !taken.has(d))
      if (options.length) {
        fill[cell] = options[Math.floor(rng() * options.length)]
        layout = withClues(size, white, runs, fill)
        continue
      }
    }
    if (forced >= cap) return null
    // reveal a cell on which the two solutions disagree: the real solution can match at most one of them there
    givens[cell] = true
    start[cell] = fill[cell]
    forced++
  }
  // friendlier levels also show a few extra starter digits
  const whites = white.map((w, i) => (w ? i : -1)).filter((i) => i >= 0)
  const wantGiven = Math.round(whites.length * cfg.givenShare)
  for (const cell of shuffle(whites, rng)) {
    if (givens.filter(Boolean).length >= wantGiven) break
    givens[cell] = true
  }
  return { ...layout, level, solution: fill, givens }
}

/** Builds a puzzle with a unique solution. Starter digits are revealed only where a second solution would otherwise exist (plus a few for the friendlier levels). */
export function generateKakuro(size: KakuroSize, level: KakuroLevel, rng: Rng = Math.random): KakuroPuzzle {
  for (let i = 0; i < 400; i++) {
    const p = attempt(size, level, LEVELS[level].maxForced, rng)
    if (p) return p
  }
  // extremely unlikely with the caps above: accept as many starter digits as it takes
  for (;;) {
    const p = attempt(size, level, Infinity, rng)
    if (p) return p
  }
}
