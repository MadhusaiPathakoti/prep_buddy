// The revision games of Perfection Vocab. They are the ones of Daily Editorial Analysis (src/lib/editorial/games.ts), with
// Meaning Recall in place of Picture Recall: these PDFs have no pictures.

import { shuffle } from '../generators'
import type { BankEntry } from '../editorial/banks'
import { playable } from '../editorial/games'

export type PvGameId = 'fill-blanks' | 'meaning-recall' | 'match' | 'memory' | 'word-ladder' | 'odd-one-out'

export const PV_GAMES: { id: PvGameId; title: string; icon: string; text: string }[] = [
  { id: 'fill-blanks', title: 'Fill in the Blanks', icon: '✍️', text: 'Type the missing word back into the sentence it came from. Only the first letter is shown; hints cost points.' },
  { id: 'meaning-recall', title: 'Meaning Recall', icon: '💡', text: 'Only the meaning is shown: type the word it belongs to.' },
  { id: 'match', title: 'Match the Following', icon: '🔗', text: 'Five pairs a round: match each word with its meaning, synonym or antonym, against the clock.' },
  { id: 'memory', title: 'Memory Flip', icon: '🃏', text: 'Flip the tiles two at a time to find each word and its meaning, in as few moves as you can.' },
  { id: 'word-ladder', title: 'Word Ladder', icon: '🪜', text: 'A race against the clock: every right answer climbs a rung, a wrong one slides you down. Beat your best.' },
  { id: 'odd-one-out', title: 'Odd One Out', icon: '🧩', text: 'Three words share a meaning (or are all opposites of one word). Tap the one that does not belong. Uses the words your app has synonyms for.' },
]

export const pvGameById = (id: string | undefined) => PV_GAMES.find((g) => g.id === id)

/** The name a game's sessions are saved under. */
export const pvHistoryId = (g: PvGameId) => `perfection-${g}`

/** How many rounds a game could make from these words (0 = it cannot be played with them). */
export const pvPlayable = (game: PvGameId, entries: BankEntry[]) => (game === 'meaning-recall' ? entries.length : playable(game, entries))

export const recallRounds = (entries: BankEntry[], count: number) => shuffle(entries).slice(0, count)
