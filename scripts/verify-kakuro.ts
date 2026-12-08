// Verification harness for the Kakuro engine.  Run:  npx tsx scripts/verify-kakuro.ts
// For every size and level it re-derives the runs and clues independently, then checks: every white cell sits in an across and a
// down run of length 2+, the clues equal the solution's run sums with distinct digits, the starter digits agree with the solution,
// the solver finds exactly one solution (cross-checked by a plain brute-force counter on the small boards), the layout is connected, and the
// level's promises hold (longest run, starter digits). Also checks the digit-combination helper against known values.
import { generateKakuro, solveKakuro, combos, LEVELS, KAKURO_SIZES, KAKURO_LEVELS, type KakuroLevel, type KakuroPuzzle } from '../src/lib/timepass/kakuro'
import { seededRng } from '../src/lib/timepass/sudoku'

const RUNS = Number(process.env.RUNS ?? 25)
let failures = 0
const fail = (msg: string) => {
  failures++
  if (failures <= 25) console.error('FAIL', msg)
}

const MAX_RUN = (l: KakuroLevel) => LEVELS[l].maxRun
const MAX_FORCED = (l: KakuroLevel) => LEVELS[l].maxForced
const SHARE = (l: KakuroLevel) => LEVELS[l].givenShare

/** Independent run scan: [clueCell, direction, cells] for every maximal white segment, including length 1 ones. */
function scan(p: KakuroPuzzle) {
  const n = p.size
  const segs: { clue: number; dir: 'a' | 'd'; cells: number[] }[] = []
  for (let r = 0; r < n; r++) {
    let cur: number[] = []
    for (let c = 0; c <= n; c++) {
      if (c < n && p.white[r * n + c]) cur.push(r * n + c)
      else {
        if (cur.length) segs.push({ clue: cur[0] - 1, dir: 'a', cells: cur })
        cur = []
      }
    }
  }
  for (let c = 0; c < n; c++) {
    let cur: number[] = []
    for (let r = 0; r <= n; r++) {
      if (r < n && p.white[r * n + c]) cur.push(r * n + c)
      else {
        if (cur.length) segs.push({ clue: cur[0] - n, dir: 'd', cells: cur })
        cur = []
      }
    }
  }
  return segs
}

/** Plain brute force: row-major fill, checking a run only when its last cell is placed. No pruning heuristics shared with the engine. */
function bruteCount(p: KakuroPuzzle, limit = 2): number {
  const segs = scan(p)
  const cells = p.white.map((w, i) => (w ? i : -1)).filter((i) => i >= 0)
  const grid = new Array<number>(p.size * p.size).fill(0)
  p.givens.forEach((g, i) => {
    if (g) grid[i] = p.solution[i]
  })
  const byCell = new Map<number, typeof segs>()
  for (const s of segs) for (const c of s.cells) byCell.set(c, [...(byCell.get(c) ?? []), s])
  const ok = (cell: number) =>
    byCell.get(cell)!.every((s) => {
      const vals = s.cells.map((c) => grid[c])
      const filled = vals.filter(Boolean)
      if (new Set(filled).size !== filled.length) return false
      const target = s.dir === 'a' ? p.across[s.clue] : p.down[s.clue]
      const sum = filled.reduce((a, b) => a + b, 0)
      if (sum > target) return false
      return filled.length < vals.length || sum === target
    })
  let found = 0
  const go = (k: number) => {
    if (found >= limit) return
    if (k === cells.length) {
      found++
      return
    }
    const cell = cells[k]
    if (grid[cell]) {
      if (ok(cell)) go(k + 1)
      return
    }
    for (let d = 1; d <= 9; d++) {
      grid[cell] = d
      if (ok(cell)) go(k + 1)
      grid[cell] = 0
      if (found >= limit) return
    }
  }
  go(0)
  return found
}

const stats: Record<string, { gen: number; givens: number; whites: number; n: number }> = {}
for (const size of KAKURO_SIZES) {
  for (const level of KAKURO_LEVELS) {
    const label = `${size}x${size} ${level}`
    const runs = RUNS
    const st = (stats[label] = { gen: 0, givens: 0, whites: 0, n: 0 })
    for (let run = 0; run < runs; run++) {
      const t0 = Date.now()
      const p = generateKakuro(size, level, seededRng(run * 104729 + size * 131 + KAKURO_LEVELS.indexOf(level)))
      st.gen += Date.now() - t0
      st.n++
      const n = p.size
      const tag = `${label} run ${run}`
      const whites = p.white.filter(Boolean).length
      st.whites += whites
      const givenCount = p.givens.filter(Boolean).length
      st.givens += givenCount
      // border and shape
      for (let i = 0; i < n; i++) if (p.white[i] || p.white[i * n]) fail(`${tag}: row 0 / column 0 must be black`)
      // runs and clues
      const segs = scan(p)
      for (const s of segs) {
        if (s.cells.length < 2) fail(`${tag}: a white run of length ${s.cells.length} at cell ${s.cells[0]}`)
        if (s.cells.length > MAX_RUN(level)) fail(`${tag}: run of ${s.cells.length} exceeds the ${level} limit ${MAX_RUN(level)}`)
        const vals = s.cells.map((c) => p.solution[c])
        if (vals.some((v) => v < 1 || v > 9)) fail(`${tag}: solution digit out of range`)
        if (new Set(vals).size !== vals.length) fail(`${tag}: repeated digit in a run`)
        const sum = vals.reduce((a, b) => a + b, 0)
        const clue = s.dir === 'a' ? p.across[s.clue] : p.down[s.clue]
        if (p.white[s.clue]) fail(`${tag}: clue cell ${s.clue} is white`)
        if (clue !== sum) fail(`${tag}: clue ${clue} but the run adds to ${sum}`)
      }
      // no stray clues
      const clueCells = new Set(segs.filter((s) => s.cells.length >= 2).map((s) => `${s.dir}${s.clue}`))
      for (let i = 0; i < n * n; i++) {
        if (p.across[i] && !clueCells.has(`a${i}`)) fail(`${tag}: across clue at ${i} with no run`)
        if (p.down[i] && !clueCells.has(`d${i}`)) fail(`${tag}: down clue at ${i} with no run`)
      }
      for (let i = 0; i < n * n; i++) {
        if (!p.white[i] && p.solution[i] !== 0) fail(`${tag}: black cell holds a digit`)
        if (p.givens[i] && !p.white[i]) fail(`${tag}: a starter digit on a black cell`)
      }
      // connectivity
      const first = p.white.indexOf(true)
      const seen = new Set([first])
      const stack = [first]
      while (stack.length) {
        const c = stack.pop()!
        for (const x of [c + 1, c - 1, c + n, c - n]) {
          if (x < 0 || x >= n * n || seen.has(x) || !p.white[x]) continue
          if ((x === c + 1 && c % n === n - 1) || (x === c - 1 && c % n === 0)) continue
          seen.add(x)
          stack.push(x)
        }
      }
      if (seen.size !== whites) fail(`${tag}: white cells are not all connected`)
      // starter digits and uniqueness
      const start = p.solution.map((v, i) => (p.givens[i] ? v : 0))
      const sols = solveKakuro(p, start, 2)
      if (sols.length !== 1) fail(`${tag}: solver finds ${sols.length} solutions`)
      else if (sols[0].some((v, i) => v !== p.solution[i])) fail(`${tag}: the unique solution differs from the stored one`)
      if (size <= 7 && brute(p) !== 1) fail(`${tag}: brute force disagrees on uniqueness`)
      // level promises
      if (givenCount > MAX_FORCED(level) + Math.round(whites * SHARE(level))) fail(`${tag}: ${givenCount} starter digits is too many for ${level}`)
      if (givenCount < Math.round(whites * SHARE(level))) fail(`${tag}: ${givenCount} starter digits is below the ${level} share`)
    }
  }
}
function brute(p: KakuroPuzzle) {
  return bruteCount(p, 2)
}

// combination helper against known values
const same = (a: number[][], b: number[][]) => JSON.stringify(a) === JSON.stringify(b)
if (!same(combos(3, 2), [[1, 2]])) fail('combos(3,2)')
if (!same(combos(17, 2), [[8, 9]])) fail('combos(17,2)')
if (!same(combos(10, 2), [[1, 9], [2, 8], [3, 7], [4, 6]])) fail('combos(10,2)')
if (!same(combos(6, 3), [[1, 2, 3]])) fail('combos(6,3)')
if (!same(combos(24, 3), [[7, 8, 9]])) fail('combos(24,3)')
if (!same(combos(45, 9), [[1, 2, 3, 4, 5, 6, 7, 8, 9]])) fail('combos(45,9)')
if (combos(2, 2).length !== 0 || combos(18, 2).length !== 0) fail('impossible sums must have no combination')
if (combos(15, 4).length !== 6) fail(`combos(15,4) should have 6 sets, got ${combos(15, 4).length}`)

// a hand-made 5x5 with a 2x2 white block in the corner
const tiny = {
  size: 5 as const,
  white: Array.from({ length: 25 }, (_, i) => Math.floor(i / 5) >= 1 && Math.floor(i / 5) <= 2 && i % 5 >= 1 && i % 5 <= 2),
  across: new Array<number>(25).fill(0),
  down: new Array<number>(25).fill(0),
}
tiny.across[5] = 3 // row 1 adds to 3: {1,2}
tiny.across[10] = 7 // row 2 adds to 7
tiny.down[1] = 4 // column 1 adds to 4
tiny.down[2] = 6 // column 2 adds to 6
// rows 1,2 / cols 1,2 = [1,2],[3,4]: column 1 is 1+3 = 4, column 2 is 2+4 = 6. The swap [2,1],[4,3] would need column 1 = 2+4 = 6, so it is unique
const tinySols = solveKakuro(tiny, new Array(25).fill(0), 5)
if (tinySols.length !== 1 || tinySols[0][6] !== 1 || tinySols[0][7] !== 2 || tinySols[0][11] !== 3 || tinySols[0][12] !== 4) fail(`hand-made 2x2 solved wrongly: ${JSON.stringify(tinySols.map((s) => [s[6], s[7], s[11], s[12]]))}`)
// contradictory clues -> no solution
const bad = { ...tiny, down: tiny.down.map((v, i) => (i === 1 ? 17 : v)) }
if (solveKakuro(bad, new Array(25).fill(0), 2).length !== 0) fail('impossible clue should have no solution')
// a wrong starter digit -> no solution
const wrongStart = new Array<number>(25).fill(0)
wrongStart[6] = 2
if (solveKakuro(tiny, wrongStart, 2).length !== 0) fail('a wrong starter digit should leave no solution')

const t = Object.fromEntries(Object.entries(stats).map(([k, v]) => [k, `${Math.round(v.gen / v.n)} ms, ${(v.whites / v.n).toFixed(0)} white, ${(v.givens / v.n).toFixed(1)} starters`]))
console.log('average generation per puzzle:', t)
if (failures) {
  console.error(`${failures} failure(s)`)
  process.exit(1)
}
console.log('OK: kakuro engine verified')
