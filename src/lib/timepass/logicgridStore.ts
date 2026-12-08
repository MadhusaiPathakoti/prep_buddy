// Best time and solved counter for Logic Grid, local to this browser (see scoreStore.ts). "Size" is the number of people.
import { createScoreStore } from './scoreStore'
import type { GridLevel, GridSize } from './logicgrid'

const scores = createScoreStore('logicgrid')

export const getBestTime = (size: GridSize, level: GridLevel): number | null => scores.getBest(size, level)

export const getSolvedCount = (): number => scores.getSolved()

/** Records a solved puzzle. Returns true when it is a new best time for that size and level. */
export const recordSolved = (size: GridSize, level: GridLevel, seconds: number): boolean => scores.record(size, level, seconds)
