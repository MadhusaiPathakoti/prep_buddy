// Verification harness for the Sudoku engine.  Run:  npx tsx scripts/verify-sudoku.ts
// Checks, for every size and level: the solution is a valid grid, the puzzle only blanks cells of that solution, it has
// exactly one solution (cross-checked by a plain brute-force counter on 4x4),
// the clue count meets the level's promise, and that the solver rejects broken and multi-solution grids.
import { SHAPES, SIZES, LEVELS, generatePuzzle, countSolutions, peersOf, seededRng, type SudokuShape } from '../src/lib/timepass/sudoku'

const RUNS = Number(process.env.RUNS ?? 40)
let failures = 0
const fail = (msg: string) => {
  failures++
  if (failures <= 25) console.error('FAIL', msg)
}

/** Independent check that a full grid obeys every row, column and box (no reuse of the engine's helpers). */
function validFull(shape: SudokuShape, g: readonly number[]): boolean {
  const n = shape.size
  const want = Array.from({ length: n }, (_, i) => i + 1).join(',')
  const units: number[][] = []
  for (let r = 0; r < n; r++) units.push(Array.from({ length: n }, (_, c) => g[r * n + c]))
  for (let c = 0; c < n; c++) units.push(Array.from({ length: n }, (_, r) => g[r * n + c]))
  for (let br = 0; br < n; br += shape.boxRows)
    for (let bc = 0; bc < n; bc += shape.boxCols) {
      const u: number[] = []
      for (let r = 0; r < shape.boxRows; r++) for (let c = 0; c < shape.boxCols; c++) u.push(g[(br + r) * n + bc + c])
      units.push(u)
    }
  return units.every((u) => u.slice().sort((a, b) => a - b).join(',') === want)
}

/** Plain recursive solution counter with no heuristics, used as a second opinion on 4x4 boards. */
function bruteCount(shape: SudokuShape, grid: number[], limit = 2): number {
  const n = shape.size
  const i = grid.indexOf(0)
  if (i === -1) return 1
  let total = 0
  for (let v = 1; v <= n; v++) {
    grid[i] = v
    if (!peersOf(shape, i).some((p) => grid[p] === v)) total += bruteCount(shape, grid, limit - total)
    grid[i] = 0
    if (total >= limit) break
  }
  return total
}

const targets = { 4: { easy: 9, medium: 7, hard: 6 }, 6: { easy: 21, medium: 17, hard: 14 }, 9: { easy: 40, medium: 33, hard: 27 } } as const
const hit: Record<string, number> = {}
const t0 = Date.now()

for (const size of SIZES) {
  const shape = SHAPES[size]
  for (const level of LEVELS) {
    const label = `${size}x${size} ${level}`
    const runs = size === 9 ? Math.max(5, Math.round(RUNS / 4)) : RUNS
    let reached = 0
    for (let run = 0; run < runs; run++) {
      const p = generatePuzzle(size, level, seededRng(run * 7919 + size * 31 + LEVELS.indexOf(level)))
      if (!validFull(shape, p.solution)) fail(`${label} run ${run}: solution is not a valid grid`)
      if (p.puzzle.length !== size * size) fail(`${label}: wrong puzzle length`)
      for (let i = 0; i < p.puzzle.length; i++) {
        if (p.puzzle[i] !== 0 && p.puzzle[i] !== p.solution[i]) fail(`${label} run ${run}: given at ${i} differs from the solution`)
      }
      const solved = countSolutions(shape, p.puzzle, 2)
      if (solved !== 1) fail(`${label} run ${run}: solver counts ${solved} solutions`)
      if (size === 4 && bruteCount(shape, p.puzzle.slice()) !== 1) fail(`${label} run ${run}: brute force disagrees on uniqueness`)
      const clues = p.puzzle.filter(Boolean).length
      const target = targets[size][level]
      if (clues < target) fail(`${label} run ${run}: ${clues} clues, below the target ${target}`)
      if (clues === target) reached++
      if (clues > target + (size === 9 ? 6 : 3)) fail(`${label} run ${run}: ${clues} clues is far above the target ${target}`)
      if (countSolutions(shape, p.solution, 2) !== 1) fail(`${label} run ${run}: a full grid should count as exactly 1`)
    }
    hit[label] = reached / runs
  }
}

// seeded runs are reproducible
const a = generatePuzzle(9, 'medium', seededRng(42))
const b = generatePuzzle(9, 'medium', seededRng(42))
if (a.puzzle.join('') !== b.puzzle.join('')) fail('same seed gave different puzzles')

// known grids
const s4 = SHAPES[4]
if (countSolutions(s4, new Array(16).fill(0), 2) !== 2) fail('an empty 4x4 should have many solutions (stops at the limit)')
if (countSolutions(s4, [1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 2) !== 0) fail('two 1s in a row should have no solution')
if (countSolutions(s4, [1, 2, 3, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 2) !== 0) fail('a 1 under a 1 in the same box should have no solution')
// a 4x4 with a single hole must be forced
const forced = [1, 2, 3, 4, 3, 4, 1, 2, 2, 1, 4, 3, 4, 3, 2, 1]
const hole = forced.slice()
hole[5] = 0
if (countSolutions(s4, hole, 2) !== 1) fail('a single hole in a valid grid must count as 1')
// peers: a 6x6 cell has 5 row + 5 column + (6-1-2-... boxes 2x3) peers without double counting = 5+5+2 = 12
if (peersOf(SHAPES[6], 0).length !== 12) fail(`6x6 peer count ${peersOf(SHAPES[6], 0).length}, expected 12`)
if (peersOf(SHAPES[9], 40).length !== 20) fail('9x9 peer count should be 20')
if (peersOf(SHAPES[4], 0).length !== 7) fail('4x4 peer count should be 7')
console.log(`levels reached the clue target exactly (share of runs):`, Object.fromEntries(Object.entries(hit).map(([k, v]) => [k, Math.round(v * 100) + '%'])))
console.log(`took ${Date.now() - t0} ms`)
if (failures) {
  console.error(`${failures} failure(s)`)
  process.exit(1)
}
console.log('OK: sudoku engine verified')
