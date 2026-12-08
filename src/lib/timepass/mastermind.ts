// Mastermind (Code Breaker) engine for the Timepass section. The computer picks a secret code of numbered pegs; the player guesses and
// gets feedback: a black peg for every peg with the right number in the right place, a white peg for every peg with a right number in the
// wrong place. Pure logic: no storage, no UI.

import type { Rng } from './sudoku'

export type MastermindLevel = 'easy' | 'medium' | 'hard'

export interface MastermindConfig {
  /** Pegs in the code. */
  length: number
  /** Symbols to choose from: 1..symbols. */
  symbols: number
  /** Whether a symbol may appear more than once (in the secret and in guesses). */
  repeats: boolean
  maxGuesses: number
}

export const MASTERMIND_LEVELS: MastermindLevel[] = ['easy', 'medium', 'hard']
export const MASTERMIND_LEVEL_LABEL: Record<MastermindLevel, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard' }

export const CONFIGS: Record<MastermindLevel, MastermindConfig> = {
  easy: { length: 4, symbols: 6, repeats: false, maxGuesses: 10 },
  medium: { length: 4, symbols: 6, repeats: true, maxGuesses: 10 },
  hard: { length: 5, symbols: 8, repeats: true, maxGuesses: 12 },
}

export interface Feedback {
  black: number
  white: number
}

/** Black = right symbol, right place. White = right symbol, wrong place (each peg is counted once). */
export function feedback(secret: readonly number[], guess: readonly number[]): Feedback {
  let black = 0
  const secretLeft = new Map<number, number>()
  const guessLeft: number[] = []
  for (let i = 0; i < secret.length; i++) {
    if (secret[i] === guess[i]) black++
    else {
      secretLeft.set(secret[i], (secretLeft.get(secret[i]) ?? 0) + 1)
      guessLeft.push(guess[i])
    }
  }
  let white = 0
  for (const g of guessLeft) {
    const have = secretLeft.get(g) ?? 0
    if (have > 0) {
      white++
      secretLeft.set(g, have - 1)
    }
  }
  return { black, white }
}

export function randomSecret(cfg: MastermindConfig, rng: Rng = Math.random): number[] {
  const out: number[] = []
  const pool = Array.from({ length: cfg.symbols }, (_, i) => i + 1)
  while (out.length < cfg.length) {
    const k = Math.floor(rng() * pool.length)
    out.push(pool[k])
    if (!cfg.repeats) pool.splice(k, 1)
  }
  return out
}

export interface PastGuess {
  guess: number[]
  fb: Feedback
}

/**
 * Index of the first earlier guess that this guess contradicts, or -1 if it could still be the code. A guess is consistent when, had it
 * been the secret, every earlier guess would have scored exactly the feedback it received.
 */
export function firstConflict(guess: readonly number[], history: readonly PastGuess[]): number {
  for (let i = 0; i < history.length; i++) {
    const fb = feedback(guess, history[i].guess)
    if (fb.black !== history[i].fb.black || fb.white !== history[i].fb.white) return i
  }
  return -1
}

/** Every legal code for a config (used by tests and strategies; 8^5 = 32768 at most). */
export function allCodes(cfg: MastermindConfig): number[][] {
  const out: number[][] = []
  const cur: number[] = []
  const go = () => {
    if (cur.length === cfg.length) {
      out.push(cur.slice())
      return
    }
    for (let s = 1; s <= cfg.symbols; s++) {
      if (!cfg.repeats && cur.includes(s)) continue
      cur.push(s)
      go()
      cur.pop()
    }
  }
  go()
  return out
}

/** Peg colours: a background class plus the digit, so the game never depends on colour alone. */
export const PEG_CLASSES = [
  'bg-red-500 text-white',
  'bg-blue-500 text-white',
  'bg-emerald-500 text-white',
  'bg-amber-400 text-slate-900',
  'bg-purple-500 text-white',
  'bg-orange-500 text-white',
  'bg-pink-400 text-slate-900',
  'bg-teal-400 text-slate-900',
]
