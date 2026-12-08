// Best time and solved counter for Minesweeper, local to this browser (see scoreStore.ts). The board size is the level, so "size" is always 0.
import { createScoreStore } from './scoreStore'
import type { MineLevel } from './minesweeper'

const scores = createScoreStore('minesweeper')

export const getBestTime = (level: MineLevel): number | null => scores.getBest(0, level)

export const getSolvedCount = (): number => scores.getSolved()

/** Records a cleared board. Returns true when it is a new best time for that level. */
export const recordSolved = (level: MineLevel, seconds: number): boolean => scores.record(0, level, seconds)
