// Word Usage game: a word and three sentences, pick the sentences that use it properly.
// Saved under the standard keys, so src/lib/sync mirrors all of it to the account once someone signs in:
//   prepbuddy:favorites:word-usage, prepbuddy:word-usage:learn, prepbuddy:word-usage:stats, prepbuddy:word-usage:history
import { USAGE_WORDS, type UsageWord } from '../data/wordUsage'
import { createStatsStore, type EntryStat } from './bankStudy'
import { comboOptions, shuffle } from './comboOptions'
import { createLearnStore } from './dailyLearn'
import { isFavoritedWithin, type FavoriteMap } from './favorites'

export const USAGE_KEY = 'word-usage'
export const usageLearn = createLearnStore(USAGE_KEY)
export const usageStats = createStatsStore(USAGE_KEY)
export const SENTENCE_LABELS = ['a', 'b', 'c']

export type UsageSource = 'new' | 'learned' | 'favourites' | 'missed' | 'all'

export const USAGE_SOURCES: { id: UsageSource; label: string; hint: string; empty: string }[] = [
  { id: 'new', label: 'New words', hint: 'Words you have not marked as learned. Ones you have never played come first.', empty: 'You have learned every word. Revise the learned ones instead.' },
  { id: 'learned', label: '✓ Learned words', hint: 'Revise the words you marked as learned. Missed ones first, then the ones you have not seen for longest.', empty: 'No learned words yet. Tap "Mark as learned" after a question, or in the word list.' },
  { id: 'favourites', label: '★ Favourites', hint: 'Only the words you starred. Missed ones first, then the ones you have not seen for longest.', empty: 'No favourites yet. Tap ☆ after a question, or in the word list, to save a word.' },
  { id: 'missed', label: '✗ Missed last time', hint: 'Words you got wrong the last time you played them.', empty: 'Nothing to fix: you got every word right the last time you played it.' },
  { id: 'all', label: 'All words', hint: 'Any word in the bank, in random order.', empty: '' },
]

export interface UsageMarks {
  learned: Record<string, string>
  favorites: FavoriteMap
  stats: Record<string, EntryStat>
  /** Favourites only: starred within this many days (null = any time). */
  recency?: number | null
}

export function usagePool(source: UsageSource, { learned, favorites, stats, recency = null }: UsageMarks, bank: readonly UsageWord[] = USAGE_WORDS): UsageWord[] {
  return bank.filter((w) => {
    if (source === 'new') return !learned[w.id]
    if (source === 'learned') return !!learned[w.id]
    if (source === 'favourites') return isFavoritedWithin(favorites, w.id, recency)
    if (source === 'missed') return stats[w.id]?.last === 'wrong'
    return true
  })
}

/** The words of one session: missed last time, then (for new words, before them) never played, then played longest ago. */
export function pickUsageWords(source: UsageSource, marks: UsageMarks, count: number, random: () => number = Math.random): UsageWord[] {
  const pool = shuffle(usagePool(source, marks), random)
  if (source !== 'all') {
    const rank = (w: UsageWord) => {
      const s = marks.stats[w.id]
      if (!s) return source === 'new' ? 0 : 1
      if (s.last === 'wrong') return source === 'new' ? 1 : 0
      return 2
    }
    const at = (w: UsageWord) => Date.parse(marks.stats[w.id]?.at ?? '') || 0
    pool.sort((a, b) => rank(a) - rank(b) || at(a) - at(b))
  }
  return shuffle(pool.slice(0, count), random)
}

export interface UsageQuestion {
  id: string
  word: UsageWord
  options: string[]
  correctIndex: number
}

export function buildUsageQuestion(word: UsageWord, random: () => number = Math.random): UsageQuestion {
  return { id: word.id, word, ...comboOptions(word.sentences.map((s) => s.ok), SENTENCE_LABELS, random) }
}

/** The closing line of a solution: "Thus, both (a) and (c) are correct." */
export function usageConclusion(word: UsageWord): string {
  const right = word.sentences.flatMap((s, i) => (s.ok ? [`(${SENTENCE_LABELS[i]})`] : []))
  if (right.length === 0) return 'Thus, none of the sentences is correct.'
  if (right.length === 1) return `Thus, only ${right[0]} is correct.`
  if (right.length === 2) return `Thus, both ${right[0]} and ${right[1]} are correct.`
  return `Thus, all three, ${right[0]}, ${right[1]} and ${right[2]}, are correct.`
}
