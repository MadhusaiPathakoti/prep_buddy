import { getSolvedCount as sudokuSolved } from './sudokuStore'
import { getSolvedCount as kakuroSolved } from './kakuroStore'
import { getSolvedCount as kenkenSolved } from './kenkenStore'
import { getSolvedCount as mastermindSolved } from './mastermindStore'
import { getSolvedCount as knightsSolved } from './knightsStore'
import { getSolvedCount as minesweeperSolved } from './minesweeperStore'
import { getSolvedCount as logicgridSolved } from './logicgridStore'
import { getSolvedCount as lightsoutSolved } from './lightsoutStore'
import { getSolvedCount as hanoiSolved } from './hanoiStore'
import { getSolvedCount as slidingSolved } from './slidingStore'
import { getSolvedCount as nonogramSolved } from './nonogramStore'
import { getSolvedCount as memorymatrixSolved } from './memorymatrixStore'
import { getSolvedCount as nbackSolved } from './nbackStore'

// The games listed on the Timepass hub. Add an entry here (and a route in App.tsx) to put a new game on the page.
export interface TimepassGame {
  id: string
  title: string
  icon: string
  description: string
  /** The skill it quietly builds, shown as a chip so playing still feels like a break. */
  skill: string
  to: string
  /** How many puzzles the player has finished, for the hub card. */
  solved: () => number
}

export const TIMEPASS_GAMES: TimepassGame[] = [
  {
    id: 'sudoku',
    title: 'Sudoku',
    icon: '🔢',
    description: 'Fill the grid so every row, column and box has each digit once. 4×4, 6×6 and 9×9, from easy to hard.',
    skill: 'Logic · Elimination',
    to: '/timepass/sudoku',
    solved: sudokuSolved,
  },
  {
    id: 'kakuro',
    title: 'Kakuro',
    icon: '➕',
    description: 'A crossword of sums: fill each run with different digits 1–9 that add up to its clue. Picks up the digit combinations behind every total.',
    skill: 'Numbers · Sums',
    to: '/timepass/kakuro',
    solved: kakuroSolved,
  },
  {
    id: 'kenken',
    title: 'KenKen',
    icon: '🧮',
    description: 'Also known as Calcudoku: Sudoku with arithmetic. Fill the grid so each cage hits its target using + − × or ÷. 4×4 to 6×6.',
    skill: 'Arithmetic · Logic',
    to: '/timepass/kenken',
    solved: kenkenSolved,
  },
  {
    id: 'mastermind',
    title: 'Mastermind',
    icon: '🔐',
    description: 'Crack the hidden code of numbered pegs. Black and white pegs tell you how close each guess was, so every row narrows the possibilities.',
    skill: 'Deduction · Logic',
    to: '/timepass/mastermind',
    solved: mastermindSolved,
  },
  {
    id: 'knights',
    title: 'Knights & Knaves',
    icon: '🛡️',
    description: 'Knights always tell the truth, knaves always lie. Work out who is who from what they say, just like the truth-teller puzzles in reasoning exams.',
    skill: 'Reasoning · Truth & lies',
    to: '/timepass/knights',
    solved: knightsSolved,
  },
  {
    id: 'minesweeper',
    title: 'Minesweeper',
    icon: '💣',
    description: 'Clear the field without touching a mine. Every board is solvable by pure logic, with no guessing, and a hint finds a certain move.',
    skill: 'Logic · Probability',
    to: '/timepass/minesweeper',
    solved: minesweeperSolved,
  },
  {
    id: 'logicgrid',
    title: 'Logic Grid',
    icon: '🕵️',
    description: 'Who owns what? Match people with their pets, drinks and more using the clues. The grid-and-elimination puzzle from reasoning exams.',
    skill: 'Reasoning · Elimination',
    to: '/timepass/logicgrid',
    solved: logicgridSolved,
  },
  {
    id: 'lightsout',
    title: 'Lights Out',
    icon: '💡',
    description: 'Pressing a light flips it and its neighbours. Switch them all off in as few presses as possible, with par shown for every puzzle.',
    skill: 'Patterns · Planning',
    to: '/timepass/lightsout',
    solved: lightsoutSolved,
  },
  {
    id: 'hanoi',
    title: 'Tower of Hanoi',
    icon: '🗼',
    description: 'Move the stack to the last peg without ever putting a bigger disc on a smaller one. Discover why n discs need 2ⁿ − 1 moves.',
    skill: 'Recursion · Patterns',
    to: '/timepass/hanoi',
    solved: hanoiSolved,
  },
  {
    id: 'sliding',
    title: 'Sliding Puzzle',
    icon: '🔀',
    description: 'Slide numbered tiles into order using the one empty space. The classic 8-puzzle and 15-puzzle, with the fewest moves shown on 3×3.',
    skill: 'Planning · Spatial',
    to: '/timepass/sliding',
    solved: slidingSolved,
  },
  {
    id: 'nonogram',
    title: 'Nonograms',
    icon: '🖼️',
    description: 'Also called Picross. Use the run-length numbers beside each row and column to fill in a hidden picture. Every puzzle is solvable by logic alone.',
    skill: 'Logic · Deduction',
    to: '/timepass/nonogram',
    solved: nonogramSolved,
  },
  {
    id: 'memorymatrix',
    title: 'Memory Matrix',
    icon: '🧠',
    description: 'A pattern of squares flashes and vanishes. Tap the ones you remember. Each round adds a square, and three lives keep it honest.',
    skill: 'Visual memory · Focus',
    to: '/timepass/memorymatrix',
    solved: memorymatrixSolved,
  },
  {
    id: 'nback',
    title: 'N-back',
    icon: '🎯',
    description: 'Squares or letters appear one by one. Spot when the current one matches the one N steps ago. The classic working-memory workout.',
    skill: 'Working memory · Attention',
    to: '/timepass/nback',
    solved: nbackSolved,
  },
]
