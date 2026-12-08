import { getSolvedCount as sudokuSolved } from './sudokuStore'
import { getSolvedCount as kakuroSolved } from './kakuroStore'
import { getSolvedCount as kenkenSolved } from './kenkenStore'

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
]
