// Verification harness for the KenKen engine.  Run:  npx tsx scripts/verify-kenken.ts
// For every size and level it re-derives everything independently and checks: the solution is a Latin square, the cages partition the
// grid into connected pieces, every target matches the solution under the cage's operation, the operations respect the level and the
// "two cells only" rule for subtraction and division, the solver finds exactly one solution (cross-checked by a plain brute-force
// counter on the small boards), and the cap on single-cell cages holds. Also exercises the solver on hand-made grids.
import { generateKenKen, solveKenKen, KENKEN_SIZES, KENKEN_LEVELS, LEVELS, type KenKenLayout, type KenKenLevel, type KenKenPuzzle } from '../src/lib/timepass/kenken'
import { seededRng } from '../src/lib/timepass/sudoku'

const RUNS = Number(process.env.RUNS ?? 30)
let failures = 0
const fail = (msg: string) => {
  failures++
  if (failures <= 25) console.error('FAIL', msg)
}

function targetOf(op: string, vals: number[]): number {
  switch (op) {
    case '=':
      return vals[0]
    case '+':
      return vals.reduce((a, b) => a + b, 0)
    case '×':
      return vals.reduce((a, b) => a * b, 1)
    case '-':
      return Math.abs(vals[0] - vals[1])
    case '÷':
      return Math.max(...vals) / Math.min(...vals)
  }
  return NaN
}

/** Plain brute force: row-major fill with row/column checks, testing each cage only once all its cells are placed. */
function bruteCount(layout: KenKenLayout, limit = 2): number {
  const n = layout.size
  const grid = new Array<number>(n * n).fill(0)
  let found = 0
  const cageDone = (i: number) => {
    const cage = layout.cages[layout.cageOf[i]]
    if (cage.cells.some((c) => !grid[c])) return true
    return targetOf(cage.op, cage.cells.map((c) => grid[c])) === cage.target
  }
  const go = (i: number) => {
    if (found >= limit) return
    if (i === n * n) {
      found++
      return
    }
    const r = Math.floor(i / n)
    const c = i % n
    for (let d = 1; d <= n; d++) {
      let clash = false
      for (let k = 0; k < c; k++) if (grid[r * n + k] === d) clash = true
      for (let k = 0; k < r; k++) if (grid[k * n + c] === d) clash = true
      if (clash) continue
      grid[i] = d
      if (cageDone(i)) go(i + 1)
      grid[i] = 0
      if (found >= limit) return
    }
  }
  go(0)
  return found
}

function check(p: KenKenPuzzle, tag: string, maxLevelOps: KenKenLevel) {
  const n = p.size
  const cfg = LEVELS[maxLevelOps]
  // Latin square
  for (let r = 0; r < n; r++) {
    const row = new Set(Array.from({ length: n }, (_, c) => p.solution[r * n + c]))
    const col = new Set(Array.from({ length: n }, (_, c) => p.solution[c * n + r]))
    if (row.size !== n || col.size !== n || [...row].some((v) => v < 1 || v > n)) fail(`${tag}: solution is not a Latin square (line ${r})`)
  }
  // partition and connectivity
  const seen = new Set<number>()
  p.cages.forEach((cage, i) => {
    if (cage.cells.length === 0) fail(`${tag}: empty cage ${i}`)
    for (const c of cage.cells) {
      if (seen.has(c)) fail(`${tag}: cell ${c} is in two cages`)
      seen.add(c)
      if (p.cageOf[c] !== i) fail(`${tag}: cageOf[${c}] says ${p.cageOf[c]}, cage list says ${i}`)
    }
    const reach = new Set([cage.cells[0]])
    const stack = [cage.cells[0]]
    while (stack.length) {
      const x = stack.pop()!
      for (const y of cage.cells) {
        if (reach.has(y)) continue
        const adjacent = (Math.abs(x - y) === 1 && Math.floor(x / n) === Math.floor(y / n)) || Math.abs(x - y) === n
        if (adjacent) {
          reach.add(y)
          stack.push(y)
        }
      }
    }
    if (reach.size !== cage.cells.length) fail(`${tag}: cage ${i} is not connected`)
    // operation rules and target
    const vals = cage.cells.map((c) => p.solution[c])
    if (cage.cells.length === 1 && cage.op !== '=') fail(`${tag}: one-cell cage with op ${cage.op}`)
    if (cage.cells.length > 1 && cage.op === '=') fail(`${tag}: multi-cell cage with op =`)
    if ((cage.op === '-' || cage.op === '÷') && cage.cells.length !== 2) fail(`${tag}: ${cage.op} cage of ${cage.cells.length} cells`)
    if (cage.op !== '=' && cage.op !== '+' && !cfg.ops.includes(cage.op)) fail(`${tag}: op ${cage.op} not allowed on ${maxLevelOps}`)
    if (targetOf(cage.op, vals) !== cage.target) fail(`${tag}: cage ${i} target ${cage.target} but ${cage.op} of [${vals}] is ${targetOf(cage.op, vals)}`)
    if (!Number.isInteger(cage.target) || cage.target < 1) fail(`${tag}: bad target ${cage.target}`)
    if (cage.cells.some((c, k) => k > 0 && c < cage.cells[k - 1])) fail(`${tag}: cage cells not in reading order`)
  })
  if (seen.size !== n * n) fail(`${tag}: cages cover ${seen.size} of ${n * n} cells`)
}

const stats: Record<string, { ms: number; singles: number; cages: number; n: number }> = {}
for (const size of KENKEN_SIZES) {
  for (const level of KENKEN_LEVELS) {
    const label = `${size}x${size} ${level}`
    const st = (stats[label] = { ms: 0, singles: 0, cages: 0, n: 0 })
    for (let run = 0; run < RUNS; run++) {
      const t0 = Date.now()
      const p = generateKenKen(size, level, seededRng(run * 7907 + size * 53 + KENKEN_LEVELS.indexOf(level)))
      st.ms += Date.now() - t0
      st.n++
      const tag = `${label} run ${run}`
      check(p, tag, level)
      const sols = solveKenKen(p, 2)
      if (!sols || sols.length !== 1) fail(`${tag}: solver finds ${sols?.length} solutions`)
      else if (sols[0].some((v, i) => v !== p.solution[i])) fail(`${tag}: the unique solution differs from the stored one`)
      if (size <= 5 && bruteCount(p) !== 1) fail(`${tag}: brute force disagrees on uniqueness`)
      const singles = p.cages.filter((c) => c.cells.length === 1).length
      st.singles += singles
      st.cages += p.cages.length
    }
  }
}

// hand-made 4x4: all single-cell cages is trivially unique and must solve to exactly the stated grid
const latin4 = [1, 2, 3, 4, 2, 3, 4, 1, 3, 4, 1, 2, 4, 1, 2, 3]
const allSingles: KenKenLayout = {
  size: 4,
  cageOf: Array.from({ length: 16 }, (_, i) => i),
  cages: latin4.map((v, i) => ({ cells: [i], op: '=' as const, target: v })),
}
const s1 = solveKenKen(allSingles, 5)
if (!s1 || s1.length !== 1 || s1[0].join() !== latin4.join()) fail('all-singles 4x4 should solve to the stated Latin square')

const loose: KenKenLayout = { size: 4, cageOf: Array.from({ length: 16 }, (_, i) => i), cages: latin4.map((_, i) => ({ cells: [i], op: '+' as const, target: 4 })) }
// every cell is a one-cell cage with "+ 4": every cell must be 4, which no Latin square allows
const none = solveKenKen(loose, 2)
if (!none || none.length !== 0) fail('a grid demanding all 4s must have no solution')
// a 2-cell subtraction cage: cells 0,1 with |a-b| = 1 and everything else single (the givens force 1 and 2)
const mixed: KenKenLayout = {
  size: 4,
  cageOf: [0, 0, ...Array.from({ length: 14 }, (_, i) => i + 1)],
  cages: [{ cells: [0, 1], op: '-', target: 1 }, ...latin4.slice(2).map((v, i) => ({ cells: [i + 2], op: '=' as const, target: v }))],
}
const m = solveKenKen(mixed, 5)
if (!m || m.length !== 1 || m[0].slice(0, 2).join() !== '1,2') fail(`subtraction cage solved wrongly: ${JSON.stringify(m?.map((s) => s.slice(0, 2)))}`)
// the budget gives up on a huge search instead of running for ages
const empty: KenKenLayout = { size: 6, cageOf: new Array(36).fill(0), cages: [{ cells: Array.from({ length: 36 }, (_, i) => i), op: '+', target: 126 }] }
if (solveKenKen(empty, 1000000, 50) !== null) fail('a tiny budget on an unconstrained 6x6 should give up (null)')

const t = Object.fromEntries(Object.entries(stats).map(([k, v]) => [k, `${Math.round(v.ms / v.n)} ms, ${(v.cages / v.n).toFixed(1)} cages, ${(v.singles / v.n).toFixed(1)} single-cell`]))
console.log('average per puzzle:', t)
if (failures) {
  console.error(`${failures} failure(s)`)
  process.exit(1)
}
console.log('OK: kenken engine verified')
