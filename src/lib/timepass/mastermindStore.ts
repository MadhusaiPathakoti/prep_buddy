// Best score (fewest guesses) and solved counter for Mastermind, local to this browser (see scoreStore.ts).
import { createScoreStore } from './scoreStore'
import type { MastermindLevel } from './mastermind'

const scores = createScoreStore('mastermind')

/** Fewest guesses taken to crack a code of this length at this level, or null if none cracked yet. */
export const getBestGuesses = (length: number, level: MastermindLevel): number | null => scores.getBest(length, level)

export const getSolvedCount = (): number => scores.getSolved()

/** Records a cracked code. Returns true when it beats the previous fewest-guesses record. */
export const recordCracked = (length: number, level: MastermindLevel, guesses: number): boolean => scores.record(length, level, guesses)
