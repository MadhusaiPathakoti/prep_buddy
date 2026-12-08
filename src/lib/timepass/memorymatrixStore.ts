// Best score (rounds cleared, higher is better) and games counter for Memory Matrix, local to this browser (see scoreStore.ts).
import { createScoreStore } from './scoreStore'
import type { MatrixLevel } from './memorymatrix'

const scores = createScoreStore('memorymatrix', { higherIsBetter: true })

export const getBestRounds = (level: MatrixLevel): number | null => scores.getBest(0, level)

export const getSolvedCount = (): number => scores.getSolved()

/** Records a finished game (only worth recording if at least one round was cleared). Returns true on a new best for that level. */
export const recordGame = (level: MatrixLevel, rounds: number): boolean => (rounds > 0 ? scores.record(0, level, rounds) : false)
