// Fewest presses and solved counter for Lights Out, local to this browser (see scoreStore.ts).
import { createScoreStore } from './scoreStore'
import type { LightsLevel, LightsSize } from './lightsout'

const scores = createScoreStore('lightsout')

/** Fewest presses used to clear a board of this size and level, or null if none cleared yet. */
export const getBestMoves = (size: LightsSize, level: LightsLevel): number | null => scores.getBest(size, level)

export const getSolvedCount = (): number => scores.getSolved()

/** Records a cleared board. Returns true when it beats the previous fewest-presses record. */
export const recordSolved = (size: LightsSize, level: LightsLevel, presses: number): boolean => scores.record(size, level, presses)
