// Scripted sample plays for the third batch of Timepass games (Nonograms, Memory Matrix, N-back).
// Same idea as demoData.ts: plain data, with every claim a caption makes computed from the puzzle itself and checked by scripts/verify-demos3.ts.

import { cluesOfGrid, type PlayerCell } from './nonogram'
import { roundConfig } from './memorymatrix'
import { isTarget } from './nback'

/* ------------------------------------------------------------------------------------------------------------------------------ */
/* Nonograms: a 5x5 heart, solved one line at a time                                                                                */
/* ------------------------------------------------------------------------------------------------------------------------------ */

const N = 5
const at = (r: number, c: number) => r * N + c

/** A heart: '#' is filled. */
export const NONO_PICTURE = ['.#.#.', '#####', '#####', '.###.', '..#..']
export const NONO_SOLUTION = NONO_PICTURE.join('').split('').map((ch) => (ch === '#' ? 1 : 0))
export const NONO_CLUES = cluesOfGrid(NONO_SOLUTION, N)

export interface LineRef {
  kind: 'row' | 'col'
  index: number
}

export interface NonoDemoStep {
  caption: string
  /** The squares as the player has them after this step. */
  grid: PlayerCell[]
  /** Rows / columns being looked at in this step. */
  lines: LineRef[]
  /** Squares that changed in this step. */
  fresh: number[]
  solved: boolean
}

interface NonoScript {
  caption: string
  lines: LineRef[]
  fill: number[]
  cross: number[]
}

const row = (index: number): LineRef => ({ kind: 'row', index })
const col = (index: number): LineRef => ({ kind: 'col', index })
const rowCells = (r: number, cs: number[]) => cs.map((c) => at(r, c))
const colCells = (c: number, rs: number[]) => rs.map((r) => at(r, c))

/** What each step does. scripts/verify-demos3.ts proves every change follows from ONE of the listed lines, given the squares set so far. */
export const NONO_SCRIPT: NonoScript[] = [
  {
    caption: 'The numbers beside a row or column give the lengths of the runs of filled squares in it, in order. Row 2 says 5: five filled squares in a row. Our goal is a picture.',
    lines: [row(1)],
    fill: [],
    cross: [],
  },
  {
    caption: 'A 5 in a line of 5 squares leaves no choice: the whole line is filled. Rows 2 and 3 both say 5, so fill them completely.',
    lines: [row(1), row(2)],
    fill: [...rowCells(1, [0, 1, 2, 3, 4]), ...rowCells(2, [0, 1, 2, 3, 4])],
    cross: [],
  },
  {
    caption: 'Column 1 says 2, and it already has two filled squares (rows 2 and 3). So every other square in it must be empty: mark them ✕. The last column says 2 as well, so the same applies.',
    lines: [col(0), col(4)],
    fill: [],
    cross: [...colCells(0, [0, 3, 4]), ...colCells(4, [0, 3, 4])],
  },
  {
    caption: 'Columns 2, 3 and 4 each say 4 in 5 squares. The run starts either at the top or one square down, so the middle three squares are filled either way. Row 4 gets three new fills.',
    lines: [col(1), col(2), col(3)],
    fill: rowCells(3, [1, 2, 3]),
    cross: [],
  },
  {
    caption: 'Row 1 says 1 1: two single squares with a gap between them. Its ends are already ✕, so they have to sit in the middle three squares, and the only way to fit both is the first and the third. Fill those, and ✕ the middle one.',
    lines: [row(0)],
    fill: rowCells(0, [1, 3]),
    cross: rowCells(0, [2]),
  },
  {
    caption: 'Columns 2 and 4 now hold their four squares (rows 1 to 4), so their bottom squares are ✕. Column 3 has a ✕ at the top, so its run of four must go all the way down: fill the bottom square.',
    lines: [col(1), col(2), col(3)],
    fill: rowCells(4, [2]),
    cross: rowCells(4, [1, 3]),
  },
  {
    caption: 'Every row and column now matches its numbers: a heart! 🎉 Each puzzle is built so you can always find the next square from one line, so there is never any need to guess.',
    lines: [],
    fill: [],
    cross: [],
  },
]

function buildNonoSteps(): NonoDemoStep[] {
  const grid: PlayerCell[] = new Array<PlayerCell>(N * N).fill(0)
  return NONO_SCRIPT.map((s, i) => {
    for (const c of s.fill) grid[c] = 1
    for (const c of s.cross) grid[c] = 2
    return { caption: s.caption, grid: [...grid], lines: s.lines, fresh: [...s.fill, ...s.cross], solved: i === NONO_SCRIPT.length - 1 }
  })
}
export const NONO_STEPS = buildNonoSteps()

/* ------------------------------------------------------------------------------------------------------------------------------ */
/* Memory Matrix: one cleared round, then a wrong tap                                                                               */
/* ------------------------------------------------------------------------------------------------------------------------------ */

export const MATRIX_DEMO_LEVEL = 'easy' as const
/** Round 1 and round 2 patterns (on the 3x3 grid that the easy level starts with). */
export const MATRIX_DEMO = { round1: [1, 5, 6], round2: [0, 2, 4, 8], wrongTap: 7 }

export interface MatrixDemoStep {
  caption: string
  side: number
  round: number
  /** The squares lit right now (the pattern while it is shown, or revealed after a miss). */
  lit: number[]
  /** Squares found so far. */
  found: number[]
  /** A wrong square just tapped. */
  missed: number | null
  lives: number
  label: 'Memorise!' | 'Your turn' | 'Cleared ✓' | 'Missed' | 'Game over'
}

const cfg1 = roundConfig(1, MATRIX_DEMO_LEVEL)
const cfg2 = roundConfig(2, MATRIX_DEMO_LEVEL)

export const MATRIX_STEPS: MatrixDemoStep[] = [
  {
    caption: `A pattern of ${cfg1.tiles} squares lights up on the grid for about a second. Memorise where they are.`,
    side: cfg1.side, round: 1, lit: MATRIX_DEMO.round1, found: [], missed: null, lives: 3, label: 'Memorise!',
  },
  {
    caption: 'The squares vanish. Now tap the squares that were lit, in any order.',
    side: cfg1.side, round: 1, lit: [], found: [], missed: null, lives: 3, label: 'Your turn',
  },
  {
    caption: 'Each correct tap turns green. Two found, one to go.',
    side: cfg1.side, round: 1, lit: [], found: [5, 1], missed: null, lives: 3, label: 'Your turn',
  },
  {
    caption: 'All found: round cleared! 🎉 The next round has one more square, and the grid grows when it gets crowded (4×4, 5×5 and beyond).',
    side: cfg1.side, round: 1, lit: [], found: MATRIX_DEMO.round1, missed: null, lives: 3, label: 'Cleared ✓',
  },
  {
    caption: `Round 2: ${cfg2.tiles} squares this time, and the flash is a little longer because there is more to take in.`,
    side: cfg2.side, round: 2, lit: MATRIX_DEMO.round2, found: [], missed: null, lives: 3, label: 'Memorise!',
  },
  {
    caption: 'Say you find two of them, then tap a square that was not in the pattern…',
    side: cfg2.side, round: 2, lit: [], found: [0, 4], missed: MATRIX_DEMO.wrongTap, lives: 3, label: 'Missed',
  },
  {
    caption: 'A wrong tap costs one of your 3 lives and shows you the pattern, then you try the same round again. When the lives run out the game ends, and your score is the number of rounds you cleared.',
    side: cfg2.side, round: 2, lit: MATRIX_DEMO.round2, found: [0, 4], missed: MATRIX_DEMO.wrongTap, lives: 2, label: 'Missed',
  },
]

/* ------------------------------------------------------------------------------------------------------------------------------ */
/* N-back: a 2-back run of six squares                                                                                              */
/* ------------------------------------------------------------------------------------------------------------------------------ */

export const NBACK_DEMO = { n: 2, sequence: [4, 1, 4, 7, 4, 2] }

const POSITION_NAMES = ['top-left', 'top-middle', 'top-right', 'middle-left', 'centre', 'middle-right', 'bottom-left', 'bottom-middle', 'bottom-right']
export const positionName = (cell: number) => POSITION_NAMES[cell]

export interface NBackDemoStep {
  caption: string
  /** Which item of the sequence is on screen (null for the opening and closing steps). */
  index: number | null
  /** How many items have been shown so far. */
  shown: number
  /** What the player should do about this item. */
  answer: 'match' | 'no match' | 'nothing yet' | null
}

function buildNBackSteps(): NBackDemoStep[] {
  const { n, sequence: s } = NBACK_DEMO
  const steps: NBackDemoStep[] = [
    {
      caption: `Squares light up one at a time. Press Match whenever the lit square is the same as the one ${n} steps back. This is 2-back; 1-back compares with the one just before.`,
      index: null, shown: 0, answer: null,
    },
  ]
  s.forEach((v, i) => {
    let caption: string
    let answer: NBackDemoStep['answer']
    if (i < n) {
      answer = 'nothing yet'
      caption = i === 0
        ? `The ${positionName(v)} square lights up. Just remember it: there is nothing ${n} steps back to compare with yet.`
        : `Now the ${positionName(v)} square. Remember this one too. The first ${n} items are never scored.`
    } else if (isTarget(s, n, i)) {
      answer = 'match'
      caption = `The ${positionName(v)} square again. Two steps back (the ringed one) it was the ${positionName(s[i - n])} square too: a match! Press Match.`
    } else {
      answer = 'no match'
      caption = `The ${positionName(v)} square. Two steps back it was the ${positionName(s[i - n])} square, which is different. Do nothing.`
    }
    steps.push({ caption, index: i, shown: i + 1, answer })
  })
  steps.push({
    caption: 'Pressing on a non-match, or missing a match, counts against you; your score balances both. Once 1-back feels easy, move up to 2-back and 3-back: the harder ones really stretch your working memory.',
    index: null, shown: s.length, answer: null,
  })
  return steps
}
export const NBACK_STEPS = buildNBackSteps()
