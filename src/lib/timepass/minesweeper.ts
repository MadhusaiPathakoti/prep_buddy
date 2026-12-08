// Minesweeper engine for the Timepass section. Mines are placed AFTER the first click (so the first click is always safe and opens up some
// space), and the layout is only kept when a logic solver can finish the whole board from that first click without ever guessing, so every
// game can be won by deduction alone. The same solver powers the hint button. Pure logic: no storage, no UI.

import type { Rng } from './sudoku'

export type MineLevel = 'easy' | 'medium' | 'hard'

export interface MineConfig {
  rows: number
  cols: number
  mines: number
}

export const MINE_LEVELS: MineLevel[] = ['easy', 'medium', 'hard']
export const MINE_LEVEL_LABEL: Record<MineLevel, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard' }
export const MINE_CONFIGS: Record<MineLevel, MineConfig> = {
  easy: { rows: 8, cols: 8, mines: 10 },
  medium: { rows: 10, cols: 10, mines: 18 },
  hard: { rows: 12, cols: 12, mines: 30 },
}

/** Cells touching `cell`, diagonals included. */
export function neighboursOf(cfg: MineConfig, cell: number): number[] {
  const r = Math.floor(cell / cfg.cols)
  const c = cell % cfg.cols
  const out: number[] = []
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue
      const rr = r + dr
      const cc = c + dc
      if (rr >= 0 && rr < cfg.rows && cc >= 0 && cc < cfg.cols) out.push(rr * cfg.cols + cc)
    }
  }
  return out
}

/** For every cell, how many mines touch it. */
export function adjacentCounts(cfg: MineConfig, mines: readonly boolean[]): number[] {
  return mines.map((_, i) => neighboursOf(cfg, i).filter((n) => mines[n]).length)
}

/**
 * Opens `start` and, wherever a zero is opened, everything around it too. Returns the cells newly opened (mutating `revealed`).
 * A mine is never opened by a flood; opening a mine directly is for the caller to handle.
 */
export function floodReveal(cfg: MineConfig, mines: readonly boolean[], counts: readonly number[], revealed: boolean[], start: number): number[] {
  const opened: number[] = []
  const stack = [start]
  while (stack.length) {
    const cell = stack.pop() as number
    if (revealed[cell] || mines[cell]) continue
    revealed[cell] = true
    opened.push(cell)
    if (counts[cell] === 0) for (const n of neighboursOf(cfg, cell)) if (!revealed[n]) stack.push(n)
  }
  return opened
}

export interface Deduction {
  /** Cells that are certainly safe. */
  safe: number[]
  /** Cells that are certainly mines. */
  mines: number[]
}

/**
 * Everything that follows by logic from the opened numbers (and the total number of mines). Rules, applied until nothing new appears:
 *  1. a number whose mines are all found: the rest of its neighbours are safe; a number whose unknown neighbours are all needed: they are mines;
 *  2. two numbers where one's unknown cells sit inside the other's: compare how many mines each still needs;
 *  3. the total mine count: none left means all unknown cells are safe, as many left as unknown cells means all are mines.
 */
export function deduce(cfg: MineConfig, counts: readonly number[], revealed: readonly boolean[], totalMines: number): Deduction {
  const total = cfg.rows * cfg.cols
  const mine = new Set<number>()
  const safe = new Set<number>()
  const number = (c: number) => counts[c]
  const numbered: number[] = []
  for (let i = 0; i < total; i++) if (revealed[i] && counts[i] > 0) numbered.push(i)

  for (let guard = 0; guard < 500; guard++) {
    let progress = false
    const mark = (cells: number[], asMine: boolean) => {
      for (const c of cells) {
        const set = asMine ? mine : safe
        if (!set.has(c)) {
          set.add(c)
          progress = true
        }
      }
    }
    // each opened number as a constraint: some unknown cells hold `need` mines
    interface Constraint {
      cells: number[]
      need: number
    }
    const cons: Constraint[] = []
    for (const n of numbered) {
      const unknown = neighboursOf(cfg, n).filter((x) => !revealed[x] && !mine.has(x) && !safe.has(x))
      const need = number(n) - neighboursOf(cfg, n).filter((x) => mine.has(x)).length
      if (!unknown.length) continue
      if (need === 0) mark(unknown, false)
      else if (need === unknown.length) mark(unknown, true)
      else cons.push({ cells: unknown, need })
    }
    if (!progress) {
      // subset rule
      for (let a = 0; a < cons.length && !progress; a++) {
        for (let b = 0; b < cons.length && !progress; b++) {
          if (a === b || cons[a].cells.length >= cons[b].cells.length) continue
          const bSet = new Set(cons[b].cells)
          if (!cons[a].cells.every((c) => bSet.has(c))) continue
          const aSet = new Set(cons[a].cells)
          const diff = cons[b].cells.filter((c) => !aSet.has(c))
          const need = cons[b].need - cons[a].need
          if (need === 0) mark(diff, false)
          else if (need === diff.length) mark(diff, true)
        }
      }
    }
    if (!progress) {
      // the total mine count
      const unknown: number[] = []
      for (let i = 0; i < total; i++) if (!revealed[i] && !mine.has(i) && !safe.has(i)) unknown.push(i)
      const left = totalMines - mine.size
      if (unknown.length) {
        if (left === 0) mark(unknown, false)
        else if (left === unknown.length) mark(unknown, true)
      }
    }
    if (!progress) break
  }
  return { safe: [...safe].sort((a, b) => a - b), mines: [...mine].sort((a, b) => a - b) }
}

export interface SolveResult {
  solved: boolean
  /** Number of rounds of "open everything certainly safe" it took. */
  rounds: number
  /** Cells the solver declared safe or mine that disagree with the real layout (always empty if the logic is sound). */
  wrong: number[]
}

/** Plays the board from `first` using only logic. `solved` is true if every safe cell gets opened without a single guess. */
export function simulateSolve(cfg: MineConfig, mines: readonly boolean[], first: number): SolveResult {
  const counts = adjacentCounts(cfg, mines)
  const revealed = new Array<boolean>(mines.length).fill(false)
  const wrong: number[] = []
  floodReveal(cfg, mines, counts, revealed, first)
  const safeTotal = mines.filter((m) => !m).length
  let rounds = 0
  for (;;) {
    let open = revealed.filter(Boolean).length
    if (open === safeTotal) return { solved: true, rounds, wrong }
    const d = deduce(cfg, counts, revealed, cfg.mines)
    for (const c of d.safe) if (mines[c]) wrong.push(c)
    for (const c of d.mines) if (!mines[c]) wrong.push(c)
    const fresh = d.safe.filter((c) => !revealed[c] && !mines[c])
    if (!fresh.length) return { solved: false, rounds, wrong }
    rounds++
    for (const c of fresh) floodReveal(cfg, mines, counts, revealed, c)
    open = revealed.filter(Boolean).length
  }
}

export interface MineBoard {
  mines: boolean[]
  counts: number[]
  /** True when a logic solver can win this board from the first click without guessing. */
  noGuess: boolean
}

/** Lays mines so that `first` and every cell around it are free (so the first click opens a region), then keeps trying until no guessing is needed. */
export function generateBoard(cfg: MineConfig, first: number, rng: Rng = Math.random, attempts = 400): MineBoard {
  const total = cfg.rows * cfg.cols
  const banned = new Set([first, ...neighboursOf(cfg, first)])
  const pool = Array.from({ length: total }, (_, i) => i).filter((i) => !banned.has(i))
  let last: MineBoard | null = null
  for (let a = 0; a < attempts; a++) {
    const cells = pool.slice()
    for (let i = cells.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1))
      ;[cells[i], cells[j]] = [cells[j], cells[i]]
    }
    const mines = new Array<boolean>(total).fill(false)
    for (const c of cells.slice(0, cfg.mines)) mines[c] = true
    const solved = simulateSolve(cfg, mines, first).solved
    last = { mines, counts: adjacentCounts(cfg, mines), noGuess: solved }
    if (solved) return last
  }
  return last as MineBoard
}
