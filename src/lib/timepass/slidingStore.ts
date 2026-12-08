// Best time and solved counter for the sliding puzzle, local to this browser (see scoreStore.ts). "Size" is the board width.
import { createScoreStore } from './scoreStore'
import type { SlidingLevel, SlidingSize } from './sliding'

const scores = createScoreStore('sliding')

export const getBestTime = (size: SlidingSize, level: SlidingLevel): number | null => scores.getBest(size, level)

export const getSolvedCount = (): number => scores.getSolved()

/** Records a solved board. Returns true when it is a new best time for that size and level. */
export const recordSolved = (size: SlidingSize, level: SlidingLevel, seconds: number): boolean => scores.record(size, level, seconds)
