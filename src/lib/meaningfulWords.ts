import { ANAGRAM_FAMILIES } from '../data/anagramFamilies'
import type { MCQQuestion } from './generators'
import { createRng, randomSeed, type Rng } from './mocks/rng'
import type { WordFormExplain, WordFormGroup } from './wordFormExplain'

/**
 * Meaningful Words (SBI / IBPS Prelims style):
 *
 *   "How many meaningful English words can be formed using the letters E, R, A and N, with each letter used only once in each word?"
 *
 * The answer is the number of everyday dictionary words that are arrangements of ALL the letters (here EARN and NEAR → 2). The words
 * come from a vetted list of anagram sets (src/data/anagramFamilies.ts): a word counts only if it is on that list, so names,
 * abbreviations and rare or archaic words never decide an answer. A second kind of question asks which one of five words can be formed
 * from the letters; the wrong options use other letters, so exactly one of them fits.
 * `scripts/verify-meaningful-words.ts` recomputes every answer by trying every arrangement of the letters.
 */

export type WordFormDifficulty = 'easy' | 'medium' | 'hard' | 'mixed'
export type WordFormType = 'mixed' | 'count' | 'which'
type Level = 'easy' | 'medium' | 'hard'

export interface Family {
  /** the letters, sorted: the same for every word of the family */
  key: string
  words: string[]
}

const sortLetters = (w: string) => w.split('').sort().join('')

export const FAMILIES: Family[] = ANAGRAM_FAMILIES.map((line) => {
  const words = line.split(' ')
  return { key: sortLetters(words[0]), words }
})

/** every meaningful word that uses exactly these letters, each once */
export const wordsFor = (letters: string): string[] => FAMILIES.find((f) => f.key === sortLetters(letters))?.words.slice().sort() ?? []

/** all the different arrangements of the letters that start with `first` */
function arrangementsStarting(letters: string[], first: string): string[] {
  const rest = letters.slice()
  rest.splice(rest.indexOf(first), 1)
  const out = new Set<string>()
  const go = (left: string[], acc: string) => {
    if (!left.length) return void out.add(first + acc)
    left.forEach((c, i) => {
      if (left.indexOf(c) !== i) return // the same letter twice would repeat arrangements
      go([...left.slice(0, i), ...left.slice(i + 1)], acc + c)
    })
  }
  go(rest, '')
  return [...out].sort()
}

export function explainFor(letters: string[], target?: string): WordFormExplain {
  const words = wordsFor(letters.join(''))
  const firsts = [...new Set(letters)].sort()
  const groups: WordFormGroup[] = firsts.map((first) => {
    const arrangements = arrangementsStarting(letters, first)
    return { first, arrangements, words: arrangements.filter((a) => words.includes(a)) }
  })
  return { letters, total: groups.reduce((s, g) => s + g.arrangements.length, 0), groups, words, ...(target ? { target } : {}) }
}

// ---------- questions ----------

const LEVEL_POOL: Record<Level, (f: Family) => boolean> = {
  easy: (f) => f.key.length === 3 || (f.key.length === 4 && f.words.length <= 2),
  medium: (f) => (f.key.length === 4 && f.words.length >= 2 && f.words.length <= 4) || (f.key.length === 5 && f.words.length <= 3),
  hard: (f) => f.key.length >= 5 || (f.key.length === 4 && f.words.length >= 4),
}

const listLetters = (ls: string[]) => (ls.length === 1 ? ls[0] : `${ls.slice(0, -1).join(', ')} and ${ls[ls.length - 1]}`)

interface Built {
  kind: 'count' | 'which'
  family: Family
  letters: string[]
  stem: string
  options: string[]
  answer: number
  hint: string
  explanation: string
  explain: WordFormExplain
}

/** how many letters differ between two words of the same length (as a multiset) */
function letterGap(a: string, b: string): number {
  const left = b.split('')
  let gap = 0
  for (const c of a) {
    const i = left.indexOf(c)
    if (i < 0) gap++
    else left.splice(i, 1)
  }
  return gap
}

function build(rng: Rng, level: Level, type: WordFormType, used: Set<string>): Built | null {
  const pool = FAMILIES.filter(LEVEL_POOL[level])
  const family = rng.pick(pool)
  const kind: 'count' | 'which' = type === 'mixed' ? (rng.chance(level === 'easy' ? 0.7 : 0.55) ? 'count' : 'which') : type
  if (used.has(`${kind}:${family.key}`)) return null
  const letters = rng.shuffle(family.key.split(''))
  const tried = `Every arrangement was tried, starting with each letter in turn`
  if (kind === 'count') {
    const count = family.words.length
    const others = [1, 2, 3, 4, 5, 6].filter((v) => v !== count)
    const nums = [count, ...rng.shuffle(others).slice(0, 4)].sort((a, b) => a - b)
    return {
      kind,
      family,
      letters,
      stem: `How many meaningful English words can be formed using the letters ${listLetters(letters)}, with each letter used only once in each word?`,
      options: nums.map(String),
      answer: nums.indexOf(count),
      hint: 'Fix one letter at the start and try every arrangement of the others, then move to the next starting letter. A word must use all the letters, once each.',
      explanation: `${tried}: the meaningful words are ${family.words.slice().sort().join(', ')} — ${count} in all.`,
      explain: explainFor(letters),
    }
  }
  const target = rng.pick(family.words)
  const same = FAMILIES.filter((f) => f !== family && f.key.length === family.key.length).flatMap((f) => f.words)
  // wrong options are words that need a different letter, the nearest ones first
  const wrong = rng
    .shuffle(same)
    .sort((a, b) => letterGap(a, family.key) - letterGap(b, family.key))
    .slice(0, 4)
  if (wrong.length < 4) return null
  const options = rng.shuffle([target, ...wrong])
  return {
    kind,
    family,
    letters,
    stem: `Which of the following words can be formed using all the letters ${listLetters(letters)}, with each letter used only once?`,
    options,
    answer: options.indexOf(target),
    hint: 'Check each option letter by letter against the given letters: it must use every one of them exactly once, with nothing extra.',
    explanation: `${target} uses exactly ${family.key.split('').join(', ')}. ${wrong.map((w) => `${w} needs ${letterGap(w, family.key) === 1 ? 'a different letter' : 'other letters'}`).join('; ')}.`,
    explain: explainFor(letters, target),
  }
}

export interface WordFormQuestion extends Built {
  level: Level
}

export function generateWordFormQuestions(difficulty: WordFormDifficulty, type: WordFormType, count: number, rng: Rng = createRng(randomSeed())): WordFormQuestion[] {
  const out: WordFormQuestion[] = []
  const used = new Set<string>()
  for (let n = 0; n < count; n++) {
    const level: Level = difficulty === 'mixed' ? (['easy', 'medium', 'hard'] as Level[])[n % 3] : difficulty
    let got: Built | null = null
    for (let attempt = 0; attempt < 3000 && !got; attempt++) got = build(rng, level, type, used)
    if (!got) {
      // a long session can use up a small level: let any set of letters through before giving up
      for (let attempt = 0; attempt < 3000 && !got; attempt++) got = build(rng, 'hard', type, used)
    }
    if (!got) throw new Error(`meaningful words: could not build a ${level} question`)
    used.add(`${got.kind}:${got.family.key}`)
    out.push({ ...got, level })
  }
  return out
}

export function generateMeaningfulWordsQuestions(difficulty: WordFormDifficulty, type: WordFormType, count: number): MCQQuestion[] {
  const run = randomSeed().toString(36)
  return generateWordFormQuestions(difficulty, type, count).map((q, i) => ({
    id: `meanw-${run}-${i}`,
    instruction: `Meaningful words · ${q.level}`,
    term: q.stem,
    termSmall: true,
    correctMeaning: q.options[q.answer],
    options: q.options,
    hint: q.hint,
    explanation: q.explanation,
    noPronounce: true,
    formExplain: q.explain,
  }))
}
