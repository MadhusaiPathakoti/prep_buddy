import type { BookConfig } from './books'
import { availableChapterIds, loadChapter, shuffle } from './data'
import type { CaChapterMeta } from './types'

// "Guess the State": clues about one state appear one at a time, hardest first. The fewer clues the player needs, the
// more points the round is worth.

export const CLUES_PER_ROUND = 5
export const ROUND_OPTIONS = [5, 10, 20]
export const GUESS_GAME_ID = 'guess-state'

export interface StateClues {
  state: CaChapterMeta
  /** Hardest first. */
  clues: string[]
}

export interface GuessRound extends StateClues {
  options: CaChapterMeta[]
}

/** Points for a correct answer after seeing `shown` clues: 5 for one clue, down to 1 for all five. */
export function pointsFor(shown: number): number {
  return Math.max(1, CLUES_PER_ROUND + 1 - shown)
}

/** The clues of every state that has some. A chapter that fails to load is left out. */
export async function loadClues(book: BookConfig): Promise<StateClues[]> {
  const available = availableChapterIds(book)
  const all = await Promise.all(
    book.chapters
      .filter((c) => available.has(c.id))
      .map((state) =>
        loadChapter(book, state.id)
          .then((c) => ({ state, clues: c.clues ?? [] }))
          .catch(() => ({ state, clues: [] as string[] })),
      ),
  )
  return all.filter((s) => s.clues.length >= CLUES_PER_ROUND)
}

/** `count` rounds about different states, each with a random pick of that state's clues and three wrong states. */
export function buildRounds(all: StateClues[], count: number): GuessRound[] {
  return shuffle(all)
    .slice(0, count)
    .map(({ state, clues }) => {
      const picked = shuffle(clues.map((_, i) => i))
        .slice(0, CLUES_PER_ROUND)
        .sort((a, b) => a - b)
      const wrong = shuffle(all.filter((s) => s.state.id !== state.id)).slice(0, 3)
      return { state, clues: picked.map((i) => clues[i]), options: shuffle([state, ...wrong.map((w) => w.state)]) }
    })
}
