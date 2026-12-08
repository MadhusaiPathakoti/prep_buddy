// Verification harness for the animated how-to-play demos.  Run:  npx tsx scripts/verify-demos.ts
// The demos teach, so every claim they make is checked here: each sample puzzle has exactly one solution, every value a step shows is
// part of that solution (except the one deliberate wrong digit), every "only X fits" caption is true, and the Mastermind scores and
// Knights & Knaves reasoning match the engines.
import { countSolutions, SHAPES } from '../src/lib/timepass/sudoku'
import { combos, solveKakuro } from '../src/lib/timepass/kakuro'
import { solveKenKen, type KenKenLayout } from '../src/lib/timepass/kenken'
import { feedback } from '../src/lib/timepass/mastermind'
import { consistentAssignments, evalStmt } from '../src/lib/timepass/knights'
import {
  KAKURO_DEMO_LAYOUT, KAKURO_DEMO_SOLUTION, KAKURO_STEPS, KENKEN_DEMO, KENKEN_STEPS, KNIGHTS_DEMO_SOLUTION, KNIGHTS_DEMO_STMTS, KNIGHTS_DEMO_TEXTS, KNIGHTS_STEPS,
  MASTERMIND_DEMO, MASTERMIND_STEPS, SUDOKU_DEMO, SUDOKU_STEPS, sudokuBlockers,
} from '../src/lib/timepass/demoData'

let failures = 0
const fail = (msg: string) => {
  failures++
  if (failures <= 25) console.error('FAIL', msg)
}
const eq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

// ---- every caption is present and short enough to read in a few seconds
const all: [string, string[]][] = [
  ['sudoku', SUDOKU_STEPS.map((s) => s.caption)],
  ['kakuro', KAKURO_STEPS.map((s) => s.caption)],
  ['kenken', KENKEN_STEPS.map((s) => s.caption)],
  ['mastermind', MASTERMIND_STEPS.map((s) => s.caption)],
  ['knights', KNIGHTS_STEPS.map((s) => s.caption)],
]
for (const [name, caps] of all) {
  if (caps.length < 5) fail(`${name}: only ${caps.length} steps`)
  caps.forEach((c, i) => {
    if (!c.trim()) fail(`${name} step ${i}: empty caption`)
    if (c.length > 330) fail(`${name} step ${i}: caption is ${c.length} characters, too long to read in a few seconds`)
    if (/undefined|NaN|\[object/.test(c)) fail(`${name} step ${i}: caption contains a placeholder leak: ${c}`)
  })
}

// ---- Sudoku
{
  const { puzzle, solution, moves } = SUDOKU_DEMO
  const shape = SHAPES[4]
  if (countSolutions(shape, puzzle, 2) !== 1) fail('sudoku demo puzzle must have exactly one solution')
  if (puzzle.some((v, i) => v && v !== solution[i])) fail('sudoku givens disagree with the solution')
  // each scripted move is a naked single (the only digit left) and equals the solution
  const g = puzzle.slice()
  for (const cell of moves) {
    if (g[cell]) fail(`sudoku move cell ${cell} is already filled`)
    const left = [1, 2, 3, 4].filter((d) => !sudokuBlockers(g, cell).all.includes(d))
    if (left.length !== 1 || left[0] !== solution[cell]) fail(`sudoku move at ${cell}: candidates ${left}, solution ${solution[cell]}`)
    g[cell] = solution[cell]
  }
  if (g.some((v, i) => v !== solution[i])) fail('sudoku moves do not complete the grid')
  if (moves.length !== puzzle.filter((v) => !v).length) fail('sudoku moves do not cover every empty cell')
  SUDOKU_STEPS.forEach((st, i) => {
    st.values.forEach((v, c) => {
      if (v && v !== solution[c] && c !== st.wrong) fail(`sudoku step ${i}: cell ${c} shows ${v}, solution ${solution[c]}`)
      if (puzzle[c] && v !== puzzle[c] && c !== st.wrong) fail(`sudoku step ${i}: a given changed`)
    })
    if (st.wrong !== null && st.values[st.wrong] === solution[st.wrong]) fail(`sudoku step ${i}: the "wrong" digit is actually right`)
    if (st.wrong !== null && !sudokuBlockers(st.values, st.wrong).all.includes(st.values[st.wrong])) fail(`sudoku step ${i}: the wrong digit does not clash with anything`)
    if (st.focus !== null) {
      const b = sudokuBlockers(st.values, st.focus).all
      if (!eq(b, st.blocked)) fail(`sudoku step ${i}: blocked digits ${st.blocked} differ from ${b}`)
      if (st.values[st.focus] !== 0) fail(`sudoku step ${i}: focus cell is not empty`)
    }
    for (const [cell, digits] of Object.entries(st.notes)) {
      if (st.values[Number(cell)]) fail(`sudoku step ${i}: notes on a filled cell`)
      if (!digits.includes(solution[Number(cell)])) fail(`sudoku step ${i}: notes for cell ${cell} omit the true digit`)
      const b = sudokuBlockers(SUDOKU_STEPS[0].values, Number(cell)).all
      if (digits.some((d) => b.includes(d))) fail(`sudoku step ${i}: a noted digit is already ruled out`)
    }
  })
  const slipStep = SUDOKU_STEPS.find((s) => s.wrong !== null)!
  const slipWhere = /already in its (row|column|box)/.exec(slipStep.caption)?.[1]
  const slipKey = slipWhere === 'column' ? 'col' : slipWhere === 'row' || slipWhere === 'box' ? slipWhere : null
  if (!slipKey ||!sudokuBlockers(slipStep.values, slipStep.wrong!)[slipKey].includes(slipStep.values[slipStep.wrong!])) fail('sudoku mistake caption names the wrong place for the clash')
  const last = SUDOKU_STEPS[SUDOKU_STEPS.length - 1]
  if (!last.solved || !eq(last.values, solution)) fail('sudoku demo does not end on the solved grid')
  if (SUDOKU_STEPS.some((s, i) => i > 0 && s.mistakes < SUDOKU_STEPS[i - 1].mistakes)) fail('sudoku mistakes counter goes down')
}

// ---- Kakuro
{
  const sols = solveKakuro(KAKURO_DEMO_LAYOUT, new Array(25).fill(0), 3)
  if (sols.length !== 1) fail(`kakuro demo has ${sols.length} solutions`)
  else if (!eq([sols[0][6], sols[0][7], sols[0][11], sols[0][12]], KAKURO_DEMO_SOLUTION)) fail(`kakuro demo solution mismatch: ${sols[0]}`)
  const toDisplay = [4, 5, 7, 8]
  KAKURO_STEPS.forEach((st, i) => {
    st.values.forEach((v, c) => {
      const k = toDisplay.indexOf(c)
      if (v && (k < 0 || (v !== KAKURO_DEMO_SOLUTION[k] && !st.wrong.includes(c)))) fail(`kakuro step ${i}: cell ${c} shows ${v}`)
    })
    if (st.wrong.length && new Set(st.wrong.map((c) => st.values[c])).size !== 1) fail(`kakuro step ${i}: "wrong" cells are not the same digit`)
  })
  if (!eq(combos(3, 2), [[1, 2]]) || !eq(combos(4, 2), [[1, 3]])) fail('kakuro demo combos are not unique')
  const last = KAKURO_STEPS[KAKURO_STEPS.length - 1]
  if (!last.solved || !eq([last.values[4], last.values[5], last.values[7], last.values[8]], KAKURO_DEMO_SOLUTION)) fail('kakuro demo does not end solved')
  const [a, b, c, d] = KAKURO_DEMO_SOLUTION
  if (a + b !== 3 || c + d !== 7 || a + c !== 4 || b + d !== 6) fail('kakuro demo clues do not match the solution')
}

// ---- KenKen
{
  const { size, solution, cages } = KENKEN_DEMO
  const cageOf = new Array<number>(9).fill(-1)
  cages.forEach((c, i) => c.cells.forEach((x) => (cageOf[x] = i)))
  if (cageOf.some((x) => x < 0)) fail('kenken demo cages do not cover the grid')
  const layout = { size, cageOf, cages } as unknown as KenKenLayout
  const sols = solveKenKen(layout, 3)
  if (!sols || sols.length !== 1 || !eq(sols[0], solution)) fail(`kenken demo must have exactly the stated solution, got ${JSON.stringify(sols)}`)
  for (const c of cages) {
    const v = c.cells.map((x) => solution[x])
    const t = c.op === '+' ? v.reduce((p, q) => p + q, 0) : c.op === '×' ? v.reduce((p, q) => p * q, 1) : c.op === '-' ? Math.abs(v[0] - v[1]) : Math.max(...v) / Math.min(...v)
    if (t !== c.target) fail(`kenken cage ${c.cells} target ${c.target}, solution gives ${t}`)
  }
  // captions: 3÷ and 3× over digits 1-3 can only be {1,3}; the 5+ remainder is {1,2}
  const pairs = (f: (p: number, q: number) => boolean) => [1, 2, 3].flatMap((p) => [1, 2, 3].filter((q) => p < q && f(p, q)).map((q) => [p, q]))
  if (!eq(pairs((p, q) => q / p === 3), [[1, 3]])) fail('3÷ over digits 1-3 should only be 1 and 3')
  if (!eq(pairs((p, q) => p * q === 3), [[1, 3]])) fail('3× over digits 1-3 should only be 1 and 3')
  if (!eq(combos(3, 2), [[1, 2]])) fail('5+ remainder should be 1 and 2')
  KENKEN_STEPS.forEach((st, i) => {
    st.values.forEach((v, c) => {
      if (v && v !== solution[c]) fail(`kenken step ${i}: cell ${c} shows ${v}, solution ${solution[c]}`)
    })
    for (const [cell, digits] of Object.entries(st.notes)) {
      if (!digits.includes(solution[Number(cell)])) fail(`kenken step ${i}: notes for cell ${cell} omit the true digit`)
    }
  })
  const last = KENKEN_STEPS[KENKEN_STEPS.length - 1]
  if (!last.solved || !eq(last.values, solution)) fail('kenken demo does not end solved')
  // the "digit repeats inside a cage" claim: cells 0 and 4 (both in the 5+ cage) hold the same digit in different rows and columns
  const [rowA, colA, rowB, colB] = [0, 0, Math.floor(4 / 3), 4 % 3]
  if (!(solution[0] === solution[4] && rowA !== rowB && colA !== colB)) fail('kenken repeat-in-cage claim is not true for this puzzle')
}

// ---- Mastermind
{
  const { secret, guesses } = MASTERMIND_DEMO
  if (new Set(secret).size !== secret.length || secret.some((v) => v < 1 || v > 6)) fail('mastermind secret must be 4 different numbers 1-6')
  const fb = guesses.map((g) => feedback(secret, g))
  if (!eq(fb[0], { black: 0, white: 4 })) fail(`guess 1 score ${JSON.stringify(fb[0])}, caption says 0 black 4 white`)
  if (!eq(fb[1], { black: 2, white: 2 })) fail(`guess 2 score ${JSON.stringify(fb[1])}`)
  if (!eq(fb[2], { black: 4, white: 0 })) fail('the last guess must crack the code')
  if (!eq(guesses[2], secret)) fail('the last guess must equal the secret')
  // the last guess agrees with both earlier scores, so the "could be the code" badge is true
  for (let i = 0; i < 2; i++) {
    const f = feedback(guesses[2], guesses[i])
    if (f.black !== fb[i].black || f.white !== fb[i].white) fail(`last guess contradicts guess ${i + 1}`)
  }
  const cap = MASTERMIND_STEPS.find((s) => s.consistent)!.caption
  const m = cap.match(/(\d+) codes still fit/)
  if (!m || Number(m[1]) < 1) fail('mastermind caption does not state how many codes still fit')
  MASTERMIND_STEPS.forEach((s, i) => {
    if (s.scored > s.rows) fail(`mastermind step ${i}: more scored rows than rows`)
    if (i > 0 && (s.rows < MASTERMIND_STEPS[i - 1].rows || s.scored < MASTERMIND_STEPS[i - 1].scored)) fail(`mastermind step ${i}: rows go backwards`)
  })
  if (!MASTERMIND_STEPS[MASTERMIND_STEPS.length - 1].revealSecret) fail('mastermind demo should reveal the code at the end')
}

// ---- Knights & Knaves
{
  const sols = consistentAssignments(KNIGHTS_DEMO_STMTS)
  if (sols.length !== 1) fail(`knights demo has ${sols.length} consistent arrangements`)
  if (!eq(KNIGHTS_DEMO_SOLUTION, [false, true])) fail('knights demo solution should be A knave, B knight')
  if (!eq(KNIGHTS_DEMO_TEXTS, ['All of us are knaves.', 'A is a knave.'])) fail(`knights demo sentences changed: ${KNIGHTS_DEMO_TEXTS}`)
  // if A were a knight, "all of us are knaves" is false, so A could not be telling the truth
  if (evalStmt(KNIGHTS_DEMO_STMTS[0], [true, false]) || evalStmt(KNIGHTS_DEMO_STMTS[0], [true, true])) fail('if A is a knight, "All of us are knaves" must be false')
  if (evalStmt(KNIGHTS_DEMO_STMTS[0], [false, true]) !== false) fail('with A a knave and B a knight, "All of us are knaves" is false')
  if (!evalStmt(KNIGHTS_DEMO_STMTS[1], [false, true])) fail('B (a knight) should be telling the truth')
  const last = KNIGHTS_STEPS[KNIGHTS_STEPS.length - 1]
  if (!last.solved || !eq(last.marks, KNIGHTS_DEMO_SOLUTION)) fail('knights demo does not end on the solution')
  KNIGHTS_STEPS.forEach((s, i) => {
    if (s.verdict && s.verdict.who === 0 && s.verdict.ok) fail(`knights step ${i}: the contradiction verdict should be a cross`)
    if (s.assumed !== null && s.marks[s.assumed] === null) fail(`knights step ${i}: assumed person has no mark`)
  })
}

if (failures) {
  console.error(`${failures} failure(s)`)
  process.exit(1)
}
console.log(`OK: demo data verified (${SUDOKU_STEPS.length} + ${KAKURO_STEPS.length} + ${KENKEN_STEPS.length} + ${MASTERMIND_STEPS.length} + ${KNIGHTS_STEPS.length} steps)`)
