// Verification harness for the Lights Out engine.  Run:  npx tsx scripts/verify-lightsout.ts
// Checks the GF(2) solver against brute force over every press set (3x3 and 4x4), that every solution really turns the lights off,
// that the number of solutions matches the known 2^nullity (1, 16, 4), and that generated puzzles land in their difficulty band.
import { LIGHTS_LEVELS, LIGHTS_SIZES, PAR_BAND, allSolutions, bestSolution, generateLights, popcount, press, pressMask } from '../src/lib/timepass/lightsout'
import { seededRng } from '../src/lib/timepass/sudoku'

let failures = 0
const fail = (msg: string) => {
  failures++
  if (failures <= 25) console.error('FAIL', msg)
}

const apply = (board: number, n: number, presses: number) => {
  let b = board
  for (let i = 0; i < n * n; i++) if ((presses >> i) & 1) b = press(b, n, i)
  return b
}

// the neighbour pattern
if (pressMask(3, 4) !== 0b010111010) fail('centre of 3x3 should flip a plus shape')
if (pressMask(3, 0) !== 0b000001011) fail('corner of 3x3 should flip three cells')

// brute force on 3x3 and 4x4: every board a press set can produce
for (const n of [3, 4]) {
  const N = n * n
  const bestByBoard = new Map<number, number>()
  const countByBoard = new Map<number, number>()
  for (let x = 0; x < 1 << N; x++) {
    const b = apply(0, n, x)
    const w = popcount(x)
    if (!bestByBoard.has(b) || w < bestByBoard.get(b)!) bestByBoard.set(b, w)
    countByBoard.set(b, (countByBoard.get(b) ?? 0) + 1)
  }
  const reachable = bestByBoard.size
  const nullity = { 3: 0, 4: 4 }[n as 3 | 4]
  if (reachable !== 2 ** (N - nullity)) fail(`${n}x${n}: ${reachable} reachable boards, expected ${2 ** (N - nullity)}`)
  const rng = seededRng(n)
  for (let t = 0; t < 400; t++) {
    const board = Math.floor(rng() * (1 << N))
    const sols = allSolutions(board, n)
    const brute = bestByBoard.get(board)
    if (brute === undefined) {
      if (sols.length) fail(`${n}x${n} board ${board}: solver found a solution to an unsolvable board`)
      continue
    }
    if (sols.length !== countByBoard.get(board)) fail(`${n}x${n} board ${board}: ${sols.length} solutions, brute force ${countByBoard.get(board)}`)
    for (const s of sols) if (apply(board, n, s) !== 0) fail(`${n}x${n} board ${board}: solution ${s} leaves lights on`)
    const best = bestSolution(board, n)
    if (best === null || popcount(best) !== brute) fail(`${n}x${n} board ${board}: best has ${best === null ? 'none' : popcount(best)} presses, brute force ${brute}`)
  }
}

// 5x5: solution counts and correctness on random boards (the classic nullity is 2, so solvable boards have exactly 4 solutions)
{
  const rng = seededRng(55)
  let solvable = 0
  for (let t = 0; t < 600; t++) {
    const board = Math.floor(rng() * (1 << 25))
    const sols = allSolutions(board, 5)
    if (sols.length === 0) continue
    solvable++
    if (sols.length !== 4) fail(`5x5 board ${board}: ${sols.length} solutions, expected 4`)
    for (const s of sols) if (apply(board, 5, s) !== 0) fail(`5x5 board ${board}: solution leaves lights on`)
    if (new Set(sols).size !== sols.length) fail('5x5 duplicate solutions')
  }
  // a quarter of all 5x5 boards are solvable
  if (solvable < 600 * 0.15 || solvable > 600 * 0.35) fail(`5x5: ${solvable}/600 solvable boards, expected about a quarter`)
}

// generated puzzles
let total = 0
for (const size of LIGHTS_SIZES) {
  for (const level of LIGHTS_LEVELS) {
    const [lo, hi] = PAR_BAND[size][level]
    for (let run = 0; run < 40; run++) {
      const p = generateLights(size, level, seededRng(run * 977 + size * 31 + LIGHTS_LEVELS.indexOf(level)))
      total++
      const tag = `${size}x${size} ${level} run ${run}`
      const best = bestSolution(p.board, size)
      if (best === null) {
        fail(`${tag}: unsolvable`)
        continue
      }
      if (popcount(best) !== p.par) fail(`${tag}: par ${p.par}, solver ${popcount(best)}`)
      if (p.par < lo || p.par > hi) fail(`${tag}: par ${p.par} outside ${lo}-${hi}`)
      if (p.board === 0) fail(`${tag}: starts solved`)
      if (apply(p.board, size, best) !== 0) fail(`${tag}: best solution does not solve`)
    }
  }
}

if (failures) {
  console.error(`${failures} failure(s)`)
  process.exit(1)
}
console.log(`OK: lights out engine verified (${total} generated puzzles)`)
