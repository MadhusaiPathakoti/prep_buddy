// Fewest moves and solved counter for Tower of Hanoi, local to this browser (see scoreStore.ts). "Size" is the number of discs.
import { createScoreStore } from './scoreStore'
import type { HanoiSize } from './hanoi'

const scores = createScoreStore('hanoi')

/** Fewest moves used to move a tower of this many discs, or null if none finished yet. */
export const getBestMoves = (discs: HanoiSize): number | null => scores.getBest(discs, 'moves')

export const getSolvedCount = (): number => scores.getSolved()

/** Records a finished tower. Returns true when it beats the previous fewest-moves record. */
export const recordSolved = (discs: HanoiSize, moves: number): boolean => scores.record(discs, 'moves', moves)
