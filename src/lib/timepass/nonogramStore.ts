// Best time and solved counter for Nonograms, local to this browser (see scoreStore.ts). "Size" is the board width.
import { createScoreStore } from './scoreStore'
import type { NonogramLevel, NonogramSize } from './nonogram'

const scores = createScoreStore('nonogram')

export const getBestTime = (size: NonogramSize, level: NonogramLevel): number | null => scores.getBest(size, level)

export const getSolvedCount = (): number => scores.getSolved()

/** Records a solved picture. Returns true when it is a new best time for that size and level. */
export const recordSolved = (size: NonogramSize, level: NonogramLevel, seconds: number): boolean => scores.record(size, level, seconds)
