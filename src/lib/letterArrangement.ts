import { BANK } from './letterPairs'
import { createRng, randomSeed, type Rng } from './mocks/rng'

/**
 * Letter Arrangement: a typed-answer drill on rearranging the letters of a word.
 *
 *   IMMEDIATE — if the letters are arranged in reverse alphabetical order (Z to A) within the word → TMMIIEEDA
 *
 * Three rules, each with one possible answer:
 *  - sort:  the letters are arranged in reverse alphabetical order (Z to A) — or, now and then, in alphabetical order (A to Z);
 *           equal letters are the same letter, so the result never depends on which of them moved where
 *  - pairs: the first and second letters are interchanged, the third and fourth, and so on; in a word of odd length the last
 *           letter has no partner and stays
 *  - ends:  the first letter is interchanged with the last, the second with the second last, and so on; in a word of odd length
 *           the middle letter stays
 * The player TYPES the new word. Every answer is computed here from the word and the rule, never typed in;
 * `scripts/verify-letter-arrangement.ts` re-derives each one from the question text another way.
 */

export type ArrDifficulty = 'easy' | 'medium' | 'hard' | 'mixed'
export type ArrType = 'mixed' | 'sort' | 'pairs' | 'ends'
type Level = 'easy' | 'medium' | 'hard'
export type ArrRule = 'sortDesc' | 'sortAsc' | 'pairs' | 'ends'

export interface ArrQuestion {
  id: string
  word: string
  rule: ArrRule
  /** The rule as it is worded in the question, e.g. "the letters are arranged in reverse alphabetical order (Z to A) within the word". */
  ruleText: string
  stem: string
  /** The one correct typed answer, upper case. */
  answer: string
  level: Level
  hint: string
  explanation: string
}

export const RULE_TEXT: Record<ArrRule, string> = {
  sortDesc: 'the letters are arranged in reverse alphabetical order (Z to A) within the word',
  sortAsc: 'the letters are arranged in alphabetical order (A to Z) within the word',
  pairs: 'the first and second letters are interchanged, the third and fourth letters are interchanged and so on',
  ends: 'the first letter is interchanged with the last letter, the second letter is interchanged with the second last letter and so on',
}

/** The new word. */
export function applyRule(word: string, rule: ArrRule): string {
  const a = word.split('')
  const n = a.length
  switch (rule) {
    case 'sortDesc':
      return a.sort((x, y) => (x < y ? 1 : x > y ? -1 : 0)).join('')
    case 'sortAsc':
      return a.sort((x, y) => (x < y ? -1 : x > y ? 1 : 0)).join('')
    case 'pairs':
      for (let i = 0; i + 1 < n; i += 2) [a[i], a[i + 1]] = [a[i + 1], a[i]]
      return a.join('')
    case 'ends':
      for (let i = 0; i < Math.floor(n / 2); i++) [a[i], a[n - 1 - i]] = [a[n - 1 - i], a[i]]
      return a.join('')
  }
}

const LENGTHS: Record<Level, [number, number]> = { easy: [5, 6], medium: [7, 8], hard: [9, 12] }

const spaced = (s: string) => s.split('').join(' ')
const ORD = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth']

function explain(word: string, rule: ArrRule, answer: string): { hint: string; explanation: string } {
  const n = word.length
  if (rule === 'sortDesc' || rule === 'sortAsc') {
    const letters = word.split('').sort()
    const desc = rule === 'sortDesc'
    return {
      hint: desc
        ? 'Pick out the letters from the end of the alphabet backwards: all the Z, then Y, X … down to A. Tick each letter off the word as you write it, and check the count at the end.'
        : 'Pick out the letters from the start of the alphabet: all the A, then B, C … up to Z. Tick each letter off the word as you write it, and check the count at the end.',
      explanation: `Letters: ${spaced(word)}\nIn alphabetical order: ${spaced(letters.join(''))}\n${desc ? 'Reversed (Z to A)' : 'A to Z'}: ${spaced(answer)} → ${answer}`,
    }
  }
  if (rule === 'pairs') {
    const chunks = word.match(/.{1,2}/g) ?? []
    const swapped = chunks.map((c) => c.split('').reverse().join(''))
    return {
      hint: 'Cut the word into pairs from the left (1-2, 3-4, 5-6 …) and turn each pair round. A letter left over at the end has no partner and stays.',
      explanation: `Pairs: ${chunks.join(' ')}\nEach pair turned round: ${swapped.join(' ')} → ${answer}${n % 2 ? `\nThe word has ${n} letters, so the last letter (${word[n - 1]}) has no partner and stays.` : ''}`,
    }
  }
  const swaps: string[] = []
  for (let i = 0; i < Math.floor(n / 2); i++) swaps.push(`${ORD[i + 1] ?? `${i + 1}th`} ${word[i]} ↔ ${word[n - 1 - i]}`)
  return {
    hint: 'This is the word written backwards. Read it from the last letter to the first and write each letter down as you go. In an odd-length word the middle letter stays.',
    explanation: `Letters: ${spaced(word)}\nFirst ↔ last, second ↔ second last …: ${swaps.join(', ')}${n % 2 ? `; the middle letter (${word[(n - 1) / 2]}) stays` : ''}\nThe word backwards: ${spaced(answer)} → ${answer}`,
  }
}

const WORDS = BANK.filter((w) => !w.includes('Y'))

function ruleFor(rng: Rng, type: ArrType): ArrRule {
  const t = type === 'mixed' ? rng.pick<'sort' | 'pairs' | 'ends'>(['sort', 'pairs', 'ends']) : type
  if (t === 'sort') return rng.chance(0.8) ? 'sortDesc' : 'sortAsc'
  return t
}

export function generateArrangementQuestions(difficulty: ArrDifficulty, type: ArrType, count: number, rng: Rng = createRng(randomSeed())): ArrQuestion[] {
  const run = rng.int(0, 2 ** 30).toString(36)
  const out: ArrQuestion[] = []
  const used = new Set<string>()
  for (let q = 0; q < count; q++) {
    const level: Level = difficulty === 'mixed' ? (['easy', 'medium', 'hard'] as Level[])[q % 3] : difficulty
    const [lo, hi] = LENGTHS[level]
    const pool = WORDS.filter((w) => w.length >= lo && w.length <= hi)
    let made: ArrQuestion | null = null
    for (let attempt = 0; attempt < 2000 && !made; attempt++) {
      const word = rng.pick(pool)
      if (used.has(word)) continue
      const rule = ruleFor(rng, type)
      const answer = applyRule(word, rule)
      if (answer === word) continue // a rule that changes nothing teaches nothing
      // a sorted word with no repeated letter is the easiest case; keep one in two at most
      if ((rule === 'sortDesc' || rule === 'sortAsc') && new Set(word).size === word.length && rng.chance(0.5)) continue
      const { hint, explanation } = explain(word, rule, answer)
      made = { id: `arr-${run}-${q}`, word, rule, ruleText: RULE_TEXT[rule], stem: `In the word '${word}', if ${RULE_TEXT[rule]}, what will be the new word?`, answer, level, hint, explanation }
    }
    if (!made) throw new Error(`letter arrangement: could not build a ${level} question`)
    used.add(made.word)
    out.push(made)
  }
  return out
}
