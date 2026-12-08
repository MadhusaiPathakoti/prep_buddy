// Memory Matrix: a pattern of squares flashes on a grid, then disappears, and you tap the squares you remember.
// Each cleared round adds a square (and the grid grows when it gets crowded). A wrong tap costs a life; three lives per game.

export const MATRIX_LEVELS = ['easy', 'medium', 'hard'] as const
export type MatrixLevel = (typeof MATRIX_LEVELS)[number]
export const MATRIX_LEVEL_LABEL: Record<MatrixLevel, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard' }
export const MATRIX_LIVES = 3

export interface RoundConfig {
  /** The grid is side x side. */
  side: number
  /** How many squares light up. */
  tiles: number
  /** How long the pattern stays lit. */
  showMs: number
}

const START_TILES: Record<MatrixLevel, number> = { easy: 3, medium: 4, hard: 5 }
const SHOW: Record<MatrixLevel, { base: number; perTile: number }> = {
  easy: { base: 900, perTile: 160 },
  medium: { base: 800, perTile: 120 },
  hard: { base: 650, perTile: 90 },
}
const MAX_SIDE = 8
const SHOW_CAP = 3500

/** The most squares a grid of this size lights at once: under half of it, so there is always something to remember. */
export const maxTiles = (side: number) => Math.floor(side * side * 0.45)

/** Round 1, 2, 3 ... of a game. The pattern grows by one square a round, and the grid grows whenever it would get too crowded. */
export function roundConfig(round: number, level: MatrixLevel): RoundConfig {
  let side = 3
  const wanted = START_TILES[level] + Math.max(1, round) - 1
  while (maxTiles(side) < wanted && side < MAX_SIDE) side++
  const tiles = Math.min(wanted, maxTiles(side))
  const { base, perTile } = SHOW[level]
  return { side, tiles, showMs: Math.min(SHOW_CAP, base + perTile * tiles) }
}

/** `tiles` different squares of a side x side grid, in ascending order. */
export function generatePattern(side: number, tiles: number, rng: () => number = Math.random): number[] {
  const cells = Array.from({ length: side * side }, (_, i) => i)
  const n = Math.min(tiles, cells.length)
  for (let i = 0; i < n; i++) {
    const j = i + Math.floor(rng() * (cells.length - i))
    ;[cells[i], cells[j]] = [cells[j], cells[i]]
  }
  return cells.slice(0, n).sort((a, b) => a - b)
}

export type TapResult =
  | { kind: 'ignore' }
  /** A remembered square; `done` once every square has been found. */
  | { kind: 'hit'; tapped: number[]; done: boolean }
  | { kind: 'miss' }

/** What tapping `cell` does while recalling `pattern`, given the squares found so far. */
export function tapCell(pattern: readonly number[], tapped: readonly number[], cell: number): TapResult {
  if (tapped.includes(cell)) return { kind: 'ignore' }
  if (!pattern.includes(cell)) return { kind: 'miss' }
  const next = [...tapped, cell]
  return { kind: 'hit', tapped: next, done: pattern.every((c) => next.includes(c)) }
}

export interface MatrixGame {
  round: number
  lives: number
}

export const newMatrixGame = (): MatrixGame => ({ round: 1, lives: MATRIX_LIVES })

/** After a round: a cleared round moves on to the next one; a failed one costs a life and the same round is tried again. */
export function afterRound(g: MatrixGame, cleared: boolean): MatrixGame {
  return cleared ? { round: g.round + 1, lives: g.lives } : { round: g.round, lives: g.lives - 1 }
}

export const isOver = (g: MatrixGame) => g.lives <= 0

/** The score of a game: how many rounds were cleared. */
export const roundsCleared = (g: MatrixGame) => g.round - 1
