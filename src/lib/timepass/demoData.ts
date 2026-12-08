// Scripted sample plays for the animated "how to play" demos on the Timepass pages. Each demo is plain data: a tiny puzzle plus a list
// of steps (what the mini board looks like and the caption to show). Everything a caption claims about the puzzle (the digits a cell is
// blocked from, a score, a count) is computed here from the puzzle itself rather than typed by hand, and scripts/verify-demos.ts checks
// the rest (that the puzzles have one solution and every scripted move is a correct one).

import { SHAPES, boxIndex } from './sudoku'
import { combos, type KakuroLayout } from './kakuro'
import { feedback, allCodes, CONFIGS, type Feedback } from './mastermind'
import { consistentAssignments, describe, type Stmt } from './knights'
import type { KenKenCage } from './kenken'

const list = (xs: number[]) => (xs.length === 1 ? `${xs[0]}` : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)

/* ------------------------------------------------------------------------------------------------------------------------------ */
/* Sudoku: a 4x4 board                                                                                                             */
/* ------------------------------------------------------------------------------------------------------------------------------ */

export interface SudokuDemoStep {
  caption: string
  values: number[]
  /** Cells tinted to show a row, column or box. */
  highlight: number[]
  /** The empty cell being reasoned about. */
  focus: number | null
  /** Digits ruled out for the focus cell, shown struck through in a little 1-4 strip. */
  blocked: number[] | null
  notes: Record<number, number[]>
  /** A wrong digit sitting in a cell (shown red). */
  wrong: number | null
  /** Cells that were just filled, so they pop in. */
  justFilled: number[]
  mistakes: number
  solved: boolean
}

export const SUDOKU_DEMO = {
  puzzle: [2, 0, 3, 4, 4, 0, 0, 1, 0, 4, 1, 2, 1, 0, 0, 0],
  solution: [2, 1, 3, 4, 4, 3, 2, 1, 3, 4, 1, 2, 1, 2, 4, 3],
  /** The empty cells in the order the demo fills them; each is the only digit that fits at that moment. */
  moves: [1, 5, 6, 8, 13, 14, 15],
}

/** Digits that already sit in the row, column and box of a cell. */
export function sudokuBlockers(values: readonly number[], cell: number) {
  const shape = SHAPES[4]
  const row = values.filter((v, i) => v && Math.floor(i / 4) === Math.floor(cell / 4) && i !== cell)
  const col = values.filter((v, i) => v && i % 4 === cell % 4 && i !== cell)
  const boxOf = (i: number) => boxIndex(shape, Math.floor(i / 4), i % 4)
  const box = values.filter((v, i) => v && i !== cell && boxOf(i) === boxOf(cell))
  const uniq = (xs: number[]) => [...new Set(xs)].sort((a, b) => a - b)
  return { row: uniq(row), col: uniq(col), box: uniq(box), all: uniq([...row, ...col, ...box]) }
}

function buildSudokuSteps(): SudokuDemoStep[] {
  const { puzzle, solution } = SUDOKU_DEMO
  const base = { highlight: [] as number[], focus: null as number | null, blocked: null as number[] | null, wrong: null as number | null, justFilled: [] as number[], solved: false }
  let values = puzzle.slice()
  let notes: Record<number, number[]> = {}
  let mistakes = 0
  const steps: SudokuDemoStep[] = []
  const push = (caption: string, over: Partial<SudokuDemoStep> = {}) => steps.push({ ...base, caption, values: values.slice(), notes: { ...notes }, mistakes, ...over })
  const focusCaption = (cell: number) => {
    const b = sudokuBlockers(values, cell)
    const parts = [b.row.length ? `its row has ${list(b.row)}` : '', b.col.length ? `its column has ${list(b.col)}` : '', b.box.length ? `its box has ${list(b.box)}` : ''].filter(Boolean)
    const left = [1, 2, 3, 4].filter((d) => !b.all.includes(d))
    return { text: `Look at this empty cell: ${parts.join(', ')}. That rules out ${list(b.all)}, so only ${left[0]} can go here.`, blocked: b.all, digit: left[0] }
  }

  push('Fill the grid so every row, every column and every 2×2 box contains 1, 2, 3 and 4 exactly once. The digits already on the board are the starting clues.')
  push('Each row has 1, 2, 3 and 4 once…', { highlight: [0, 1, 2, 3] })
  push('…each column too…', { highlight: [0, 4, 8, 12] })
  push('…and each 2×2 box.', { highlight: [0, 1, 4, 5] })

  // notes on a cell that has two candidates at the start
  const noteCell = 13
  const nb = sudokuBlockers(values, noteCell)
  const open = [1, 2, 3, 4].filter((d) => !nb.all.includes(d))
  notes = { [noteCell]: open }
  push(`Not sure yet? This cell could be ${list(open)}. Turn on Notes, jot both down, and come back when one is ruled out.`, { focus: noteCell, blocked: nb.all })

  // first two deductions, step by step
  for (const cell of SUDOKU_DEMO.moves.slice(0, 2)) {
    const f = focusCaption(cell)
    push(f.text, { focus: cell, blocked: f.blocked })
    values = values.map((v, i) => (i === cell ? f.digit : v))
    push(`Type ${f.digit}. One cell down; every filled cell makes the next one easier.`, { justFilled: [cell] })
  }

  // a mistake and its fix
  const slip = 6
  const wrongDigit = 3
  const clash = sudokuBlockers(values, slip)
  const where = clash.row.includes(wrongDigit) ? 'row' : clash.col.includes(wrongDigit) ? 'column' : 'box'
  push(`A digit that doesn't belong turns red and counts as a mistake: this ${wrongDigit} repeats the ${wrongDigit} already in its ${where}.`, { wrong: slip, values: values.map((v, i) => (i === slip ? wrongDigit : v)), mistakes: mistakes + 1 })
  mistakes += 1
  values = values.map((v, i) => (i === slip ? solution[slip] : v))
  push('Erase it and enter the right digit. (Hint reveals a cell if you are really stuck.)', { justFilled: [slip] })

  // the rest quickly
  const rest = SUDOKU_DEMO.moves.slice(3)
  values = values.map((v, i) => (rest.includes(i) ? solution[i] : v))
  notes = {}
  push('Keep going the same way: find the cell with only one possible digit.', { justFilled: rest })
  push('Solved! 🎉 Every row, column and box has 1–4 once. The 6×6 and 9×9 boards work exactly the same way.', { solved: true })
  return steps
}
export const SUDOKU_STEPS = buildSudokuSteps()

/* ------------------------------------------------------------------------------------------------------------------------------ */
/* Kakuro: a 2x2 block of white cells inside a 3x3 view                                                                             */
/* ------------------------------------------------------------------------------------------------------------------------------ */

/** The same puzzle as a real 5x5 layout (so the solver can check it); the demo only draws its top-left 3x3. */
export const KAKURO_DEMO_LAYOUT: KakuroLayout = {
  size: 5,
  white: Array.from({ length: 25 }, (_, i) => Math.floor(i / 5) >= 1 && Math.floor(i / 5) <= 2 && i % 5 >= 1 && i % 5 <= 2),
  across: Array.from({ length: 25 }, (_, i) => (i === 5 ? 3 : i === 10 ? 7 : 0)),
  down: Array.from({ length: 25 }, (_, i) => (i === 1 ? 4 : i === 2 ? 6 : 0)),
}
/** Digits in reading order for the four white cells (display cells 4, 5, 7, 8 of the 3x3 view). */
export const KAKURO_DEMO_SOLUTION = [1, 2, 3, 4]

export interface KakuroDemoStep {
  caption: string
  /** Display values for the 3x3 view (index r*3+c); 0 = empty. */
  values: number[]
  /** White cells tinted as the run being discussed. */
  run: number[]
  /** The clue cell(s) being discussed, drawn with a ring. */
  clue: number[]
  /** Digit sets shown as chips (e.g. 1+2). */
  chips: number[][] | null
  /** Digits drawn in red because they repeat in a run. */
  wrong: number[]
  justFilled: number[]
  solved: boolean
}

function buildKakuroSteps(): KakuroDemoStep[] {
  const E = (xs: Partial<Record<number, number>>) => {
    const v = new Array<number>(9).fill(0)
    for (const [k, d] of Object.entries(xs)) v[Number(k)] = d as number
    return v
  }
  const none = { run: [] as number[], clue: [] as number[], chips: null as number[][] | null, wrong: [] as number[], justFilled: [] as number[], solved: false }
  const row1 = [4, 5]
  const col1 = [4, 7]
  const s34 = combos(3, 2)
  const s44 = combos(4, 2)
  const both = s34.flat().filter((d) => s44.flat().includes(d))
  const steps: KakuroDemoStep[] = [
    { ...none, caption: 'Fill the white cells with digits 1–9. The numbers in the black cells are totals: top right is for the cells to its right, bottom left is for the cells below.', values: E({}) },
    { ...none, caption: 'This clue says the two cells to its right must add up to 3.', values: E({}), run: row1, clue: [3] },
    { ...none, caption: `Which two different digits make 3? Only ${s34[0].join(' + ')}. So this row is a 1 and a 2, in some order.`, values: E({}), run: row1, clue: [3], chips: s34 },
    { ...none, caption: `Now the column: the cells below this clue add up to 4. Only ${s44[0].join(' + ')} works.`, values: E({}), run: col1, clue: [1], chips: s44 },
    { ...none, caption: 'Digits can never repeat inside a run, so 2 + 2 is not allowed for 4, even though it adds up.', values: E({ 4: 2, 7: 2 }), run: col1, clue: [1], wrong: [4, 7] },
    { ...none, caption: `The shared cell must fit both clues. ${list(s34.flat())} for the row, ${list(s44.flat())} for the column: only ${both[0]} is in both.`, values: E({}), run: [4], clue: [3, 1], chips: [[both[0]]] },
    { ...none, caption: 'Type the 1. Now the row needs 3 − 1 = 2 in its other cell.', values: E({ 4: 1 }), justFilled: [4] },
    { ...none, caption: 'The 2 goes in. The column below needs 4 − 1 = 3.', values: E({ 4: 1, 5: 2 }), justFilled: [5] },
    { ...none, caption: 'The 3 goes in. The last cell: row 7 − 3 = 4, and column 6 − 2 = 4. Both agree.', values: E({ 4: 1, 5: 2, 7: 3 }), justFilled: [7] },
    { ...none, caption: 'Solved! 🎉 Every run adds up with no repeats. Bigger boards just chain more of these steps together.', values: E({ 4: 1, 5: 2, 7: 3, 8: 4 }), justFilled: [8], solved: true },
  ]
  return steps
}
export const KAKURO_STEPS = buildKakuroSteps()

/* ------------------------------------------------------------------------------------------------------------------------------ */
/* KenKen: a 3x3 board with four cages                                                                                              */
/* ------------------------------------------------------------------------------------------------------------------------------ */

export const KENKEN_DEMO = {
  size: 3 as const,
  solution: [2, 1, 3, 3, 2, 1, 1, 3, 2],
  cages: [
    { cells: [2, 5], op: '÷', target: 3 },
    { cells: [0, 1, 4], op: '+', target: 5 },
    { cells: [7, 8], op: '-', target: 1 },
    { cells: [3, 6], op: '×', target: 3 },
  ] as KenKenCage[],
}

export interface KenKenDemoStep {
  caption: string
  values: number[]
  /** Pencil marks per cell. */
  notes: Record<number, number[]>
  /** Index of the cage being discussed. */
  cage: number | null
  justFilled: number[]
  solved: boolean
}

function buildKenKenSteps(): KenKenDemoStep[] {  const { solution } = KENKEN_DEMO
  const E = (xs: Record<number, number>) => {
    const v = new Array<number>(9).fill(0)
    for (const [k, d] of Object.entries(xs)) v[Number(k)] = d
    return v
  }
  const base = { notes: {} as Record<number, number[]>, cage: null as number | null, justFilled: [] as number[], solved: false }
  const A = 0
  const B = 1
  const C = 2
  const D = 3
  const full = (cells: number[]) => Object.fromEntries(cells.map((c) => [c, solution[c]]))
  return [
    { ...base, caption: 'Fill the grid with 1, 2 and 3 so no digit repeats in any row or column. The thick lines mark cages, and each cage has a target.', values: E({}) },
    { ...base, caption: 'A cage label is a number and an operation. 3÷ means one digit divided by the other gives 3.', values: E({}), cage: A },
    { ...base, caption: 'With digits 1–3 only 3 ÷ 1 = 3 works. So this cage holds a 1 and a 3.', values: E({}), cage: A, notes: { 2: [1, 3], 5: [1, 3] } },
    { ...base, caption: '3× means the digits multiply to 3. Only 1 × 3 does it, so this cage holds a 1 and a 3 as well.', values: E({}), cage: D, notes: { 2: [1, 3], 5: [1, 3], 3: [1, 3], 6: [1, 3] } },
    { ...base, caption: 'The left column already has a 1 and a 3 below the top cell, so the top cell must be 2. The last column works the same way: its bottom cell is 2.', values: E({ 0: 2, 8: 2 }), justFilled: [0, 8], notes: { 2: [1, 3], 5: [1, 3], 3: [1, 3], 6: [1, 3] } },
    {
      ...base,
      caption: '5+ has three cells and one 2 is already in. The other two must add to 3, so they are 1 and 2. A digit may repeat inside a cage when its cells are not in the same row or column, so 2 can appear twice here.',
      values: E({ 0: 2, 8: 2 }),
      cage: B,
      notes: { 2: [1, 3], 5: [1, 3], 3: [1, 3], 6: [1, 3] },
    },
    { ...base, caption: 'The top row already has a 2, so the top middle cell is 1 and the middle cell is 2.', values: E({ ...full([0, 1, 4]), 8: 2 }), justFilled: [1, 4], cage: B, notes: { 2: [1, 3], 5: [1, 3], 3: [1, 3], 6: [1, 3] } },
    { ...base, caption: 'The top row needs a 3, so the top right is 3 and, from the 3÷ cage, the cell below it is 1.', values: E({ ...full([0, 1, 4, 2, 5]), 8: 2 }), justFilled: [2, 5], cage: A, notes: { 3: [1, 3], 6: [1, 3] } },
    { ...base, caption: 'The middle row needs a 3 on the left, which leaves the 1 for the cell below it.', values: E({ ...full([0, 1, 4, 2, 5, 3, 6]), 8: 2 }), justFilled: [3, 6], cage: D },
    { ...base, caption: 'The last cell is 3, and the 1− cage checks out: 3 − 2 = 1. Solved! 🎉', values: E(full([0, 1, 2, 3, 4, 5, 6, 7, 8])), justFilled: [7], cage: C, solved: true },
  ]
}
export const KENKEN_STEPS = buildKenKenSteps()

/* ------------------------------------------------------------------------------------------------------------------------------ */
/* Mastermind                                                                                                                      */
/* ------------------------------------------------------------------------------------------------------------------------------ */

export const MASTERMIND_DEMO = {
  secret: [3, 1, 4, 2],
  guesses: [
    [1, 2, 3, 4],
    [2, 1, 4, 3],
    [3, 1, 4, 2],
  ],
}

export interface MastermindDemoStep {
  caption: string
  /** How many guess rows are on the board. */
  rows: number
  /** How many of those rows already show their score. */
  scored: number
  /** Show the "could be the code" badge on the newest row. */
  consistent: boolean
  revealSecret: boolean
}

function buildMastermindSteps(): MastermindDemoStep[] {
  const { secret, guesses } = MASTERMIND_DEMO
  const fb = guesses.map((g) => feedback(secret, g))
  const pegs = (g: number[]) => g.join(' ')
  const fits = allCodes(CONFIGS.easy).filter((c) => guesses.slice(0, 2).every((g, i) => {
    const f = feedback(c, g)
    return f.black === fb[i].black && f.white === fb[i].white
  }))
  const word = (f: Feedback) => `${f.black} black, ${f.white} white`
  return [
    { caption: 'The computer hides a code of 4 different numbers from 1 to 6. Your job: crack it in as few guesses as you can.', rows: 0, scored: 0, consistent: false, revealSecret: false },
    { caption: `Make a first guess. Here: ${pegs(guesses[0])}.`, rows: 1, scored: 0, consistent: false, revealSecret: false },
    {
      caption: `The score: ${word(fb[0])}. A black peg is a right number in the right place; a white peg is a right number in the wrong place. No black means none of them is in its right place; four white means all four numbers are in the code.`,
      rows: 1,
      scored: 1,
      consistent: false,
      revealSecret: false,
    },
    { caption: `So shuffle them. Guess ${pegs(guesses[1])}.`, rows: 2, scored: 1, consistent: false, revealSecret: false },
    { caption: `Now ${word(fb[1])}: two of those numbers are exactly where they belong.`, rows: 2, scored: 2, consistent: false, revealSecret: false },
    {
      caption: `Next, guess a code that agrees with every score so far (the Check button tells you). ${fits.length} codes still fit both scores, and ${pegs(guesses[2])} is one of them.`,
      rows: 3,
      scored: 2,
      consistent: true,
      revealSecret: false,
    },
    { caption: `${word(fb[2])}: cracked in 3 guesses! 🎉 Some codes take a few more tries, and Hints can reveal a peg.`, rows: 3, scored: 3, consistent: true, revealSecret: true },
  ]
}
export const MASTERMIND_STEPS = buildMastermindSteps()

/* ------------------------------------------------------------------------------------------------------------------------------ */
/* Knights & Knaves                                                                                                                */
/* ------------------------------------------------------------------------------------------------------------------------------ */

export const KNIGHTS_DEMO_STMTS: Stmt[] = [
  { t: 'count', scope: [0, 1], mode: 'atleast', k: 2, knight: false },
  { t: 'is', who: 0, knight: false },
]
export const KNIGHTS_DEMO_SOLUTION = consistentAssignments(KNIGHTS_DEMO_STMTS)[0]
export const KNIGHTS_DEMO_TEXTS = KNIGHTS_DEMO_STMTS.map((s) => describe(s, 2))

export interface KnightsDemoStep {
  caption: string
  /** Each person: what is currently marked (null = nothing, true = knight, false = knave). */
  marks: (boolean | null)[]
  /** Marks that are only an assumption being tested (drawn dashed). */
  assumed: number | null
  /** Show a red cross (contradiction) or a green tick (consistent) beside a person. */
  verdict: { who: number; ok: boolean } | null
  /** Pulse the Check button. */
  pressCheck: boolean
  solved: boolean
}

export const KNIGHTS_STEPS: KnightsDemoStep[] = [
  { caption: 'Every islander is a knight, who always tells the truth, or a knave, who always lies. Two islanders speak. Who is who?', marks: [null, null], assumed: null, verdict: null, pressCheck: false, solved: false },
  { caption: 'Try an assumption and follow it through. Suppose A is a knight.', marks: [true, null], assumed: 0, verdict: null, pressCheck: false, solved: false },
  { caption: 'A would be telling the truth, so “All of us are knaves” would be true. But A is a knight, not a knave. Contradiction!', marks: [true, null], assumed: 0, verdict: { who: 0, ok: false }, pressCheck: false, solved: false },
  { caption: 'So A is not a knight. A must be a knave.', marks: [false, null], assumed: null, verdict: null, pressCheck: false, solved: false },
  { caption: 'A lies, so “All of us are knaves” is false: somebody here is not a knave. A is a knave, so B must be the knight.', marks: [false, true], assumed: null, verdict: null, pressCheck: false, solved: false },
  { caption: 'Check it: B says “A is a knave”. That is true, and a knight tells the truth. Everything fits.', marks: [false, true], assumed: null, verdict: { who: 1, ok: true }, pressCheck: false, solved: false },
  { caption: 'Press Check my answer. Solved! 🎉 With more people, keep assuming and testing until only one arrangement survives.', marks: [false, true], assumed: null, verdict: null, pressCheck: true, solved: true },
]
