// Best time and solved counter for Knights & Knaves, local to this browser (see scoreStore.ts). "Size" is the number of people.
import { createScoreStore } from './scoreStore'
import type { KnightsLevel, KnightsSize } from './knights'

const scores = createScoreStore('knights')

export const getBestTime = (size: KnightsSize, level: KnightsLevel): number | null => scores.getBest(size, level)

export const getSolvedCount = (): number => scores.getSolved()

/** Records a solved puzzle. Returns true when it is a new best time for that size and level. */
export const recordSolved = (size: KnightsSize, level: KnightsLevel, seconds: number): boolean => scores.record(size, level, seconds)
