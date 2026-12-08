// Verification harness for the Minesweeper engine.  Run:  npx tsx scripts/verify-minesweeper.ts
// The key check is independent: on small boards every mine layout that fits what the player can see is enumerated by brute force, and
// everything the solver calls "certainly safe" or "certainly a mine" must hold in ALL of them. Also checks first-click safety, flood
// fills, the mine count, and that every generated board really can be won without guessing (the solver finishes it, and none of its
// calls ever disagrees with the real layout).
import { MINE_CONFIGS, MINE_LEVELS, adjacentCounts, deduce, floodReveal, generateBoard, neighboursOf, simulateSolve, type MineConfig } from '../src/lib/timepass/minesweeper'
import { seededRng } from '../src/lib/timepass/sudoku'

let failures = 0
const fail = (msg: string) => {
  failures++
  if (failures <= 25) console.error('FAIL', msg)
}

// ---- neighbours and counts
{
  const cfg: MineConfig = { rows: 3, cols: 4, mines: 2 }
  if (neighboursOf(cfg, 0).length !== 3 || neighboursOf(cfg, 1).length !== 5 || neighboursOf(cfg, 5).length !== 8) fail('neighbour counts for corner, edge and middle cells')
  const mines = [true, false, false, false, false, false, false, false, false, false, false, true]
  const counts = adjacentCounts(cfg, mines)
  if (counts.join(',') !== '0,1,0,0,1,1,1,1,0,0,1,0') fail(`counts wrong: ${counts}`)
  // flood from the far corner: opens the zero region and its numbered border, never a mine
  const revealed = new Array<boolean>(12).fill(false)
  const opened = floodReveal(cfg, mines, counts, revealed, 3)
  if (mines.some((m, i) => m && revealed[i])) fail('flood opened a mine')
  if (!revealed[3] || revealed[0]) fail('flood region wrong')
  if (new Set(opened).size !== opened.length) fail('flood returned duplicates')
}

// ---- brute-force cross-check of the deduction rules on small boards
function layoutsConsistent(cfg: MineConfig, counts: number[], revealed: boolean[]): boolean[][] {
  const total = cfg.rows * cfg.cols
  const free = Array.from({ length: total }, (_, i) => i).filter((i) => !revealed[i])
  const out: boolean[][] = []
  const pick = (start: number, left: number, chosen: number[]) => {
    if (left === 0) {
      const mines = new Array<boolean>(total).fill(false)
      for (const c of chosen) mines[c] = true
      for (let i = 0; i < total; i++) if (revealed[i] && neighboursOf(cfg, i).filter((n) => mines[n]).length !== counts[i]) return
      out.push(mines)
      return
    }
    for (let k = start; k <= free.length - left; k++) {
      chosen.push(free[k])
      pick(k + 1, left - 1, chosen)
      chosen.pop()
    }
  }
  pick(0, cfg.mines, [])
  return out
}

{
  const cfg: MineConfig = { rows: 5, cols: 5, mines: 6 }
  const rng = seededRng(5)
  let states = 0
  let certainFound = 0
  for (let t = 0; t < 40; t++) {
    const first = Math.floor(rng() * 25)
    const board = generateBoard(cfg, first, rng, 1)
    const revealed = new Array<boolean>(25).fill(false)
    floodReveal(cfg, board.mines, board.counts, revealed, first)
    for (let step = 0; step < 4; step++) {
      const d = deduce(cfg, board.counts, revealed, cfg.mines)
      const all = layoutsConsistent(cfg, board.counts, revealed)
      states++
      if (!all.length) {
        fail('no consistent layouts for a reachable state')
        break
      }
      for (const c of d.safe) if (all.some((m) => m[c])) fail(`5x5 state ${t}.${step}: cell ${c} called safe but a consistent layout has a mine there`)
      for (const c of d.mines) if (all.some((m) => !m[c])) fail(`5x5 state ${t}.${step}: cell ${c} called a mine but a consistent layout has none there`)
      certainFound += d.safe.length + d.mines.length
      const fresh = d.safe.filter((c) => !revealed[c])
      if (!fresh.length) break
      for (const c of fresh) floodReveal(cfg, board.mines, board.counts, revealed, c)
    }
  }
  if (certainFound === 0) fail('the cross-check never exercised a deduction')
  console.log(`cross-checked ${states} states against every consistent layout`)
}

// ---- generated boards
const t0 = Date.now()
let total = 0
for (const level of MINE_LEVELS) {
  const cfg = MINE_CONFIGS[level]
  const rng = seededRng(100 + MINE_LEVELS.indexOf(level))
  for (let run = 0; run < 80; run++) {
    const first = Math.floor(rng() * cfg.rows * cfg.cols)
    const b = generateBoard(cfg, first, rng)
    total++
    const tag = `${level} run ${run}`
    if (b.mines.filter(Boolean).length !== cfg.mines) fail(`${tag}: ${b.mines.filter(Boolean).length} mines, expected ${cfg.mines}`)
    if (b.mines[first] || neighboursOf(cfg, first).some((n) => b.mines[n])) fail(`${tag}: first click is not in a clear patch`)
    if (b.counts[first] !== 0) fail(`${tag}: first click is not a zero`)
    if (!b.noGuess) fail(`${tag}: no guess-free board found`)
    const sim = simulateSolve(cfg, b.mines, first)
    if (!sim.solved) fail(`${tag}: solver does not finish the board it called solvable`)
    if (sim.wrong.length) fail(`${tag}: solver declared ${sim.wrong.length} cell(s) wrongly`)
    // a different first click on the same layout may need a guess; the solver must then stop rather than guess
    const other = b.mines.findIndex((m) => !m)
    const r2 = simulateSolve(cfg, b.mines, other)
    if (r2.wrong.length) fail(`${tag}: solver is wrong from another start`)
  }
}

if (failures) {
  console.error(`${failures} failure(s)`)
  process.exit(1)
}
console.log(`OK: minesweeper engine verified (${total} boards in ${Date.now() - t0} ms)`)
