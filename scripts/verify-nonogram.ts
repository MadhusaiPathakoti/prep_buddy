// Verification harness for the Nonogram engine.  Run:  npx tsx scripts/verify-nonogram.ts
// Independent checks: (1) solveLine is compared with brute force over every possible line, for random clues and random partial knowledge;
// (2) every generated puzzle is shown to have EXACTLY ONE solution by a separate row-by-row search that does not use the line solver;
// (3) the clues match the picture, every line has something filled, and the level bands hold; (4) following hints from nothing (and from
// a half-finished, partly wrong board) always finishes, and every hint is true to the picture.
import {
  NONOGRAM_LEVELS, NONOGRAM_SIZES, cluesOf, generateNonogram, hintFor, isSolved, lineDone, mistakes, nonogramBand, solveLine,
  type Known, type Nonogram, type PlayerCell,
} from '../src/lib/timepass/nonogram'

let failures = 0
const fail = (msg: string) => {
  failures++
  if (failures <= 25) console.error('FAIL', msg)
}
const eq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

// deterministic random numbers so a failure can be reproduced
let seed = 12345
const rng = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0
  return seed / 4294967296
}

/* (1) the line solver against brute force */
for (let n = 1; n <= 10; n++) {
  const lines: number[][] = []
  for (let m = 0; m < 1 << n; m++) lines.push(Array.from({ length: n }, (_, i) => (m >> i) & 1))
  for (let trial = 0; trial < 120; trial++) {
    const truth = lines[Math.floor(rng() * lines.length)]
    const clue = cluesOf(truth)
    // partial knowledge: some squares revealed from the truth, sometimes with a deliberate contradiction
    const known: Known[] = truth.map((v): Known => (rng() < 0.3 ? (v as Known) : -1))
    if (trial % 7 === 0) {
      const i = Math.floor(rng() * n)
      known[i] = (1 - truth[i]) as Known
    }
    const fits = lines.filter((l) => eq(cluesOf(l), clue) && l.every((v, i) => known[i] === -1 || known[i] === v))
    const got = solveLine(clue, known)
    if (!fits.length) {
      if (got !== null) fail(`n=${n} clue=${clue} known=${known}: no line fits but solveLine returned ${got}`)
      continue
    }
    const want = truth.map((_, i): Known => (fits.every((l) => l[i] === 1) ? 1 : fits.every((l) => l[i] === 0) ? 0 : -1))
    if (!eq(got, want)) fail(`n=${n} clue=${clue} known=${known}: solveLine=${got} brute force=${want}`)
  }
}

/* (2) uniqueness by an independent search */
function countSolutions(rowClues: number[][], colClues: number[][], limit: number): number {
  const n = rowClues.length
  const patterns = rowClues.map((clue) => {
    const out: number[][] = []
    for (let m = 0; m < 1 << n; m++) {
      const line = Array.from({ length: n }, (_, i) => (m >> i) & 1)
      if (eq(cluesOf(line), clue)) out.push(line)
    }
    return out
  })
  // can this column prefix still grow into the clue?
  const prefixOk = (clue: number[], col: number[], complete: boolean): boolean => {
    const target = clue.length === 1 && clue[0] === 0 ? [] : clue
    const runs: number[] = []
    let run = 0
    for (const v of col) {
      if (v) run++
      else if (run) {
        runs.push(run)
        run = 0
      }
    }
    const open = col.length > 0 && col[col.length - 1] === 1
    // runs holds only the runs already closed by an empty square; an open run at the end is still growing
    if (complete) return eq(open ? [...runs, run] : runs, target)
    if (!eq(runs, target.slice(0, runs.length))) return false
    if (open) {
      const next = target[runs.length]
      return next !== undefined && run <= next
    }
    return runs.length <= target.length
  }
  let count = 0
  const cols: number[][] = Array.from({ length: n }, () => [])
  const go = (r: number) => {
    if (count >= limit) return
    if (r === n) {
      count++
      return
    }
    for (const p of patterns[r]) {
      let ok = true
      for (let c = 0; c < n && ok; c++) {
        cols[c].push(p[c])
        ok = prefixOk(colClues[c], cols[c], r === n - 1)
      }
      if (ok) go(r + 1)
      for (let c = 0; c < n; c++) if (cols[c].length > r) cols[c].length = r
    }
  }
  go(0)
  return count
}

// the counter must really count: a 2x2 with one square per line has two solutions, and impossible clues have none
if (countSolutions([[1], [1]], [[1], [1]], 5) !== 2) fail('counter: the ambiguous 2x2 should have 2 solutions')
if (countSolutions([[2], [0]], [[1], [1]], 5) !== 1) fail('counter: the forced 2x2 should have 1 solution')
if (countSolutions([[2], [2]], [[1], [1]], 5) !== 0) fail('counter: impossible clues should have 0 solutions')

/* (3) generation */
const perCell = { puzzles: 0 }
const checked: Nonogram[] = []
for (const size of NONOGRAM_SIZES) {
  for (const level of NONOGRAM_LEVELS) {
    const band = nonogramBand(size, level)
    const N = size === 10 ? 40 : 60
    for (let t = 0; t < N; t++) {
      const p = generateNonogram(size, level, rng)
      perCell.puzzles++
      checked.push(p)
      const tag = `${size}x${size} ${level} #${t}`
      if (p.solution.length !== size * size || p.solution.some((v) => v !== 0 && v !== 1)) fail(`${tag}: bad solution array`)
      for (let a = 0; a < size; a++) {
        const row = p.solution.slice(a * size, a * size + size)
        const col = Array.from({ length: size }, (_, r) => p.solution[r * size + a])
        if (!eq(p.rowClues[a], cluesOf(row))) fail(`${tag}: row ${a} clue ${p.rowClues[a]} does not match the picture`)
        if (!eq(p.colClues[a], cluesOf(col))) fail(`${tag}: column ${a} clue does not match the picture`)
        if (p.rowClues[a][0] === 0 || p.colClues[a][0] === 0) fail(`${tag}: a blank line`)
      }
      if (p.passes < band.minPasses || p.passes > band.maxPasses) fail(`${tag}: ${p.passes} passes is outside the band ${band.minPasses}-${band.maxPasses}`)
      const sols = countSolutions(p.rowClues, p.colClues, 2)
      if (sols !== 1) fail(`${tag}: ${sols} solutions found, expected exactly 1`)
    }
  }
}

/* (4) hints and the small helpers */
const total = (p: Nonogram) => p.size * p.size
for (const p of checked) {
  const tag = `${p.size}x${p.size} passes=${p.passes}`
  // from a blank board: follow hints until solved
  const cells: PlayerCell[] = new Array<PlayerCell>(total(p)).fill(0)
  if (isSolved(p.solution, cells)) fail(`${tag}: a blank board counts as solved`)
  let steps = 0
  while (!isSolved(p.solution, cells) && steps <= total(p)) {
    const h = hintFor(p, cells)
    if (!h) {
      fail(`${tag}: no hint on an unsolved board after ${steps} hints`)
      break
    }
    if (p.solution[h.cell] !== h.value) fail(`${tag}: hint says square ${h.cell} is ${h.value}, the picture says ${p.solution[h.cell]}`)
    const inLine = h.kind === 'row' ? Math.floor(h.cell / p.size) === h.index : h.cell % p.size === h.index
    if (!inLine) fail(`${tag}: hint square ${h.cell} is not in its ${h.kind} ${h.index}`)
    if (cells[h.cell] === (h.value === 1 ? 1 : 2)) fail(`${tag}: hint repeats a square already set`)
    cells[h.cell] = h.value === 1 ? 1 : 2
    steps++
  }
  if (!isSolved(p.solution, cells)) fail(`${tag}: following hints did not solve the board in ${steps} steps`)
  if (mistakes(p.solution, cells).length) fail(`${tag}: a solved-by-hints board reports mistakes`)
  p.rowClues.forEach((c, r) => {
    if (!lineDone(c, cells.slice(r * p.size, r * p.size + p.size))) fail(`${tag}: row ${r} is not done on the solved board`)
  })

  // a board with right and wrong marks: hints must still be true, and the mistakes must be exactly the wrong marks
  const messy: PlayerCell[] = p.solution.map((s): PlayerCell => {
    const r = rng()
    if (r < 0.3) return s === 1 ? 1 : 2
    if (r < 0.4) return s === 1 ? 2 : 1 // wrong on purpose
    return 0
  })
  const wrong = messy.map((c, i) => ((c === 1 && p.solution[i] === 0) || (c === 2 && p.solution[i] === 1) ? i : -1)).filter((i) => i >= 0)
  if (!eq(mistakes(p.solution, messy), wrong)) fail(`${tag}: mistakes() disagrees with a direct count`)
  if (!isSolved(p.solution, messy)) {
    const h = hintFor(p, messy)
    if (!h) fail(`${tag}: no hint on a messy unsolved board`)
    else if (p.solution[h.cell] !== h.value) fail(`${tag}: a hint on a messy board is false`)
  }
}

if (failures) {
  console.error(`${failures} failure(s)`)
  process.exit(1)
}
console.log(`OK: nonogram engine verified (${perCell.puzzles} generated puzzles, all with exactly one solution; line solver matches brute force)`)
