// The games listed on the Timepass hub. Add an entry here (and a route in App.tsx) to put a new game on the page.
export interface TimepassGame {
  id: string
  title: string
  icon: string
  description: string
  /** The skill it quietly builds, shown as a chip so playing still feels like a break. */
  skill: string
  to: string
}

export const TIMEPASS_GAMES: TimepassGame[] = [
  {
    id: 'sudoku',
    title: 'Sudoku',
    icon: '🔢',
    description: 'Fill the grid so every row, column and box has each digit once. 4×4, 6×6 and 9×9, from easy to hard.',
    skill: 'Logic · Elimination',
    to: '/timepass/sudoku',
  },
]
