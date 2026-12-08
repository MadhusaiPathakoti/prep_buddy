// Verification harness for the second batch of animated how-to-play demos.  Run:  npx tsx scripts/verify-demos2.ts
// Every claim a demo makes is checked against the engines: Lights Out presses really solve the board in par; the Hanoi moves are legal and
// shortest; each sliding tap is a single legal move that steps one closer; the Minesweeper deductions are sound and clear the board; the
// Logic Grid demo has exactly one arrangement and every mark a step shows is true.
import { allSolutions, bestSolution, popcount, press, pressMask } from '../src/lib/timepass/lightsout'
import { GOAL_PEG, applyMove, canMove, initialPegs, isSolved, optimalMoves, parMoves } from '../src/lib/timepass/hanoi'
import { distance3, goalBoard, isGoal, isSolvable, slideTo } from '../src/lib/timepass/sliding'
import { adjacentCounts, deduce, neighboursOf } from '../src/lib/timepass/minesweeper'
import { autoCrossed, countArrangements, clueHolds } from '../src/lib/timepass/logicgrid'
import {
  GRID_DEMO_CLUES, GRID_DEMO_SOLUTION, GRID_DEMO_TEXTS, GRID_STEPS, HANOI_DEMO_DISCS, HANOI_STEPS, LIGHTS_DEMO, LIGHTS_STEPS, MINE_DEMO, MINE_DEMO_CFG, MINE_STEPS, SLIDING_DEMO, SLIDING_STEPS,
} from '../src/lib/timepass/demoDataMore'

let failures = 0
const fail = (msg: string) => {
  failures++
  if (failures <= 25) console.error('FAIL', msg)
}
const eq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

const all: [string, string[]][] = [
  ['lights', LIGHTS_STEPS.map((s) => s.caption)],
  ['hanoi', HANOI_STEPS.map((s) => s.caption)],
  ['sliding', SLIDING_STEPS.map((s) => s.caption)],
  ['minesweeper', MINE_STEPS.map((s) => s.caption)],
  ['logicgrid', GRID_STEPS.map((s) => s.caption)],
]
for (const [name, caps] of all) {
  if (caps.length < 5) fail(`${name}: only ${caps.length} steps`)
  caps.forEach((c, i) => {
    if (!c.trim()) fail(`${name} step ${i}: empty caption`)
    if (c.length > 330) fail(`${name} step ${i}: caption is ${c.length} characters, too long to read in a few seconds`)
    if (/undefined|NaN|\[object/.test(c)) fail(`${name} step ${i}: placeholder leak: ${c}`)
  })
}

// ---- Lights Out
{
  const n = LIGHTS_DEMO.size
  let start = 0
  for (const c of LIGHTS_DEMO.presses) start = press(start, n, c)
  const mask = LIGHTS_DEMO.presses.reduce((m, c) => m | (1 << c), 0)
  const sols = allSolutions(start, n)
  if (sols.length !== 1 || sols[0] !== mask) fail('lights demo: the two presses must be the only solution')
  if (popcount(bestSolution(start, n)!) !== 2) fail('lights demo: par should be 2')
  if (LIGHTS_STEPS[0].board !== start) fail('lights demo: first board is not the start')
  let b = start
  for (const s of LIGHTS_STEPS) {
    if (s.pressed !== null) b = press(b, n, s.pressed)
    if (s.board !== b) fail(`lights demo: board after press ${s.pressed} is wrong`)
    if (s.ring && s.ring !== pressMask(n, LIGHTS_DEMO.presses.find((c) => (s.ring & (1 << c)) !== 0)!)) fail('lights demo: ring is not a press pattern')
  }
  if (!LIGHTS_STEPS[LIGHTS_STEPS.length - 1].solved || LIGHTS_STEPS[LIGHTS_STEPS.length - 1].board !== 0) fail('lights demo does not end dark')
  if (pressMask(n, 0) !== 0b000001011) fail('lights demo: the corner caption says a corner flips three lights')
  if (popcount(pressMask(n, 0)) !== 3) fail('lights demo: corner press must flip three lights')
}

// ---- Hanoi
{
  const n = HANOI_DEMO_DISCS
  const plan = optimalMoves(initialPegs(n), n)
  if (plan.length !== parMoves(n)) fail('hanoi demo: not the shortest solution')
  let pegs = initialPegs(n)
  HANOI_STEPS.forEach((s, i) => {
    if (i > 0) {
      const m = plan[i - 1]
      if (!canMove(pegs, m[0], m[1])) fail(`hanoi demo step ${i}: illegal move`)
      pegs = applyMove(pegs, m)
      if (!eq(s.move, m)) fail(`hanoi demo step ${i}: move differs from the plan`)
    }
    if (!eq(s.pegs, pegs)) fail(`hanoi demo step ${i}: pegs differ from replaying the moves`)
    if (s.moves !== i) fail(`hanoi demo step ${i}: move counter ${s.moves}`)
  })
  if (!isSolved(pegs, n) || !HANOI_STEPS[HANOI_STEPS.length - 1].solved || pegs[GOAL_PEG].length !== n) fail('hanoi demo does not finish')
  // the biggest disc moves exactly once, in the middle
  const bigMoves = HANOI_STEPS.filter((s) => s.move && s.caption.includes(`disc ${n} `)).length
  if (bigMoves !== 1) fail(`hanoi demo: biggest disc moved ${bigMoves} times`)
  if (!HANOI_STEPS[0].caption.includes(`${plan.length} moves`)) fail('hanoi demo: intro should state the move count')
  if (!HANOI_STEPS[plan.length].caption.includes('255')) fail('hanoi demo: final caption claims 8 discs take 255 moves')
  if (parMoves(8) !== 255) fail('hanoi demo: 8 discs should need 255 moves')
}

// ---- Sliding
{
  const { start, taps } = SLIDING_DEMO
  if (!isSolvable(start, 3)) fail('sliding demo start is unsolvable')
  if (distance3(start) !== taps.length) fail(`sliding demo: start is ${distance3(start)} from solved, ${taps.length} taps given`)
  let b = start
  taps.forEach((t, i) => {
    const r = slideTo(b, 3, t)
    if (!r || r.steps !== 1) fail(`sliding demo tap ${i}: not a single legal move`)
    else {
      b = r.board
      if (distance3(b) !== taps.length - i - 1) fail(`sliding demo tap ${i}: does not step one closer`)
      const s = SLIDING_STEPS[i + 1]
      if (!eq(s.board, b) || s.moves !== i + 1) fail(`sliding demo step ${i + 1}: board or counter wrong`)
      if (s.board[s.moved!] === 0 || s.board[s.moved!] === undefined) fail(`sliding demo step ${i + 1}: moved tile marker is off`)
    }
  })
  if (!isGoal(b) || !SLIDING_STEPS[SLIDING_STEPS.length - 1].solved || !eq(b, goalBoard(3))) fail('sliding demo does not end solved')
  if (!SLIDING_STEPS[SLIDING_STEPS.length - 1].caption.includes(`${taps.length} moves`)) fail('sliding demo final caption states the move count')
}

// ---- Minesweeper
{
  const cfg = MINE_DEMO_CFG
  const total = cfg.rows * cfg.cols
  const mines = Array.from({ length: total }, (_, i) => MINE_DEMO.mines.includes(i))
  const counts = adjacentCounts(cfg, mines)
  if (mines.filter(Boolean).length !== cfg.mines) fail('minesweeper demo: mine count')
  if (mines[MINE_DEMO.first] || counts[MINE_DEMO.first] !== 0) fail('minesweeper demo: the first tap must be a blank square')
  let kinds = { mine: 0, safe: 0 }
  MINE_STEPS.forEach((s, i) => {
    s.flags.forEach((f, c) => {
      if (f && !mines[c]) fail(`minesweeper demo step ${i}: flag on a safe square ${c}`)
    })
    s.revealed.forEach((r, c) => {
      if (r && mines[c]) fail(`minesweeper demo step ${i}: opened a mine ${c}`)
    })
    if (s.kind === 'mine') {
      kinds.mine++
      if (!s.targets.every((c) => mines[c] && s.flags[c])) fail(`minesweeper demo step ${i}: flagged squares are not all mines`)
      const around = neighboursOf(cfg, s.focus!)
      const need = counts[s.focus!] - around.filter((c) => s.flags[c] && !s.targets.includes(c)).length
      if (need !== s.targets.length) fail(`minesweeper demo step ${i}: caption says ${s.targets.length} squares but the number still needs ${need}`)
    }
    if (s.kind === 'safe') {
      kinds.safe++
      if (s.targets.some((c) => mines[c] || !s.revealed[c])) fail(`minesweeper demo step ${i}: a "safe" square is a mine or not opened`)
      if (counts[s.focus!] !== neighboursOf(cfg, s.focus!).filter((c) => s.flags[c]).length) fail(`minesweeper demo step ${i}: number does not match its flags`)
    }
    // whatever the demo shows, the engine's own solver must agree it is certain
    const d = deduce(cfg, counts, s.revealed, cfg.mines)
    for (const c of d.safe) if (mines[c]) fail(`minesweeper demo step ${i}: solver wrong on ${c}`)
    for (const c of d.mines) if (!mines[c]) fail(`minesweeper demo step ${i}: solver wrong on ${c}`)
  })
  if (!kinds.mine || !kinds.safe) fail('minesweeper demo should show both a mine deduction and a safe deduction')
  const last = MINE_STEPS[MINE_STEPS.length - 1]
  if (!last.solved || last.revealed.filter(Boolean).length !== total - cfg.mines) fail('minesweeper demo does not clear the board')
}

// ---- Logic Grid
{
  const n = 3
  if (countArrangements(n, 3, GRID_DEMO_CLUES) !== 1) fail('logic grid demo: clues must give exactly one arrangement')
  GRID_DEMO_CLUES.forEach((c, i) => {
    if (!clueHolds(c, GRID_DEMO_SOLUTION)) fail(`logic grid demo: clue ${i + 1} is false in the solution`)
    // removing it leaves more than one arrangement
    if (countArrangements(n, 3, GRID_DEMO_CLUES.filter((_, k) => k !== i), 2) === 1) fail(`logic grid demo: clue ${i + 1} is redundant`)
  })
  const expected = ['Ben is the cat owner.', 'The dog owner is not Ann.', 'The coffee drinker is the cat owner.', 'Cara is not the tea drinker.']
  if (!eq(GRID_DEMO_TEXTS, expected)) fail(`logic grid demo: clue sentences differ: ${GRID_DEMO_TEXTS}`)
  const truth = (cat: number, row: number, col: number) => GRID_DEMO_SOLUTION[0][col] === GRID_DEMO_SOLUTION[cat][row]
  GRID_STEPS.forEach((s, i) => {
    ;[s.pet, s.drink].forEach((g, gi) =>
      g.forEach((v, k) => {
        const t = truth(gi + 1, Math.floor(k / n), k % n)
        if (v === 2 && !t) fail(`logic grid demo step ${i}: a tick in grid ${gi} that is false`)
        if (v === 1 && t) fail(`logic grid demo step ${i}: a cross in grid ${gi} that is true`)
      }),
    )
    // free crosses are always true crosses
    ;[s.pet, s.drink].forEach((g, gi) =>
      autoCrossed(g, n).forEach((a, k) => {
        if (a && truth(gi + 1, Math.floor(k / n), k % n)) fail(`logic grid demo step ${i}: automatic cross on a true cell`)
      }),
    )
    if (i > 0 && (s.pet.some((v, k) => GRID_STEPS[i - 1].pet[k] && !v) || s.drink.some((v, k) => GRID_STEPS[i - 1].drink[k] && !v))) fail(`logic grid demo step ${i}: a mark disappears`)
  })
  // the ✓ on Ben x cat blanks the rest of its row and column
  const afterFirst = autoCrossed(GRID_STEPS[1].pet, n)
  if (!eq(afterFirst.map((a, k) => (a ? k : -1)).filter((k) => k >= 0), [0, 2, 4, 7])) fail('logic grid demo: step 2 caption says the dots fill Ben’s column and the cat row')
  const last = GRID_STEPS[GRID_STEPS.length - 1]
  const ticksOk = [last.pet, last.drink].every((g, gi) => g.every((v, k) => (v === 2) === truth(gi + 1, Math.floor(k / n), k % n)))
  if (!last.solved || !ticksOk) fail('logic grid demo: the last step does not show every ✓')
}

if (failures) {
  console.error(`${failures} failure(s)`)
  process.exit(1)
}
console.log(`OK: second demo batch verified (${LIGHTS_STEPS.length} + ${HANOI_STEPS.length} + ${SLIDING_STEPS.length} + ${MINE_STEPS.length} + ${GRID_STEPS.length} steps)`)
