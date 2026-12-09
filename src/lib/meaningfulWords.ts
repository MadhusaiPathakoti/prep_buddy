import { ANAGRAM_FAMILIES } from '../data/anagramFamilies'
import { FOUR_LETTER_WORDS } from '../data/fourLetterWords'
import { PICK_SINGLE_WORDS } from '../data/pickSingleWords'
import { WITHIN_WORDS } from '../data/withinWords'
import { PICK_SOURCES } from '../data/pickLetterSources'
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
export type WordFormType = 'mixed' | 'count' | 'which' | 'pick' | 'within'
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

// ---------- "letters of a word" questions ----------
//
//   "If it is possible to make a meaningful English word with the 2nd, 3rd, 5th and 8th letters of the word CATHOLIC, which of the following
//    will be the fourth letter of that word? If no such word can be made choose X, and if more than one such word can be made choose Y."
//
// The letters at the chosen places are taken from the word, and then the game knows for certain which of the three answers applies:
//   - MORE THAN ONE word: the letters are on a line of the anagram list, or two words of the four-letter list use exactly them (Y);
//   - EXACTLY ONE word: the letters are those of a word on the short, cautious list in pickSingleWords.ts (the Nth letter of that word);
//   - NO word: five or fewer letters that include no vowel (not even Y) and are all different, so no ordinary word can use them (X).
// Any other choice of places is simply not used, since the game could not be sure what the right answer is.

export type PickKind = 'many' | 'single' | 'none'

export interface PickCase {
  source: string
  /** 0-based places, in increasing order */
  places: number[]
  /** the letters at those places, in the order of the word */
  letters: string
  kind: PickKind
  /** every word the game knows for these letters */
  words: string[]
}

const NO_WORD_EXCEPTIONS = new Set(['CHRTW']) // CRWTH, an old musical instrument, is a word with no vowel

let wordClasses: Map<string, Set<string>> | null = null
function classes(): Map<string, Set<string>> {
  if (wordClasses) return wordClasses
  const map = new Map<string, Set<string>>()
  const add = (w: string) => {
    const key = sortLetters(w)
    const set = map.get(key) ?? map.set(key, new Set()).get(key)!
    set.add(w)
  }
  FOUR_LETTER_WORDS.forEach(add)
  FAMILIES.forEach((f) => f.words.forEach(add))
  wordClasses = map
  return map
}

const SINGLES = new Map(PICK_SINGLE_WORDS.map((w) => [sortLetters(w), w]))

/** What the letters at these places of `source` make: one of the three answers, or null when the game cannot be sure. */
export function classifyPick(source: string, places: number[]): PickCase | null {
  const letters = places.map((p) => source[p]).join('')
  const key = sortLetters(letters)
  const known = classes().get(key)
  const base = { source, places, letters }
  if (known && known.size >= 2) return { ...base, kind: 'many', words: [...known].sort() }
  const single = SINGLES.get(key)
  if (single) return { ...base, kind: 'single', words: [single] }
  if (letters.length >= 4 && letters.length <= 5 && !/[AEIOUY]/.test(letters) && new Set(letters).size === letters.length && !NO_WORD_EXCEPTIONS.has(key)) return { ...base, kind: 'none', words: [] }
  return null
}

let pickCases: PickCase[] | null = null
function allPickCases(): PickCase[] {
  if (pickCases) return pickCases
  const out: PickCase[] = []
  for (const source of PICK_SOURCES) {
    const n = source.length
    for (let size = 3; size <= 5; size++) {
      const places: number[] = []
      const go = (from: number) => {
        if (places.length === size) {
          const c = classifyPick(source, places.slice())
          if (c) out.push(c)
          return
        }
        for (let p = from; p < n; p++) {
          places.push(p)
          go(p + 1)
          places.pop()
        }
      }
      go(0)
    }
  }
  // the same word and the same places can only come up once
  const seen = new Set<string>()
  pickCases = out.filter((c) => {
    const id = `${c.source}:${c.places.join(',')}`
    if (seen.has(id)) return false
    seen.add(id)
    return true
  })
  return pickCases
}

const NUMBER_WORD = ['', 'first', 'second', 'third', 'fourth', 'fifth']
const ordinal = (n: number) => `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`

/** "2nd, 3rd, 5th and 8th" */
export const placesText = (places: number[]) => listLetters(places.map((p) => ordinal(p + 1)))

const PICK_LEVEL: Record<Level, (c: PickCase) => boolean> = {
  easy: (c) => c.source.length <= 7 && c.letters.length <= 4,
  medium: (c) => c.source.length >= 7 && c.source.length <= 8 && c.letters.length === 4,
  hard: (c) => c.source.length >= 8 && c.letters.length >= 4,
}

function buildPick(rng: Rng, level: Level, used: Set<string>): Built | null {
  const roll = rng.next()
  const kind: PickKind = roll < 0.4 ? 'single' : roll < 0.75 ? 'many' : 'none'
  const all = allPickCases()
  let pool = all.filter((c) => c.kind === kind && PICK_LEVEL[level](c))
  if (!pool.length) pool = all.filter((c) => c.kind === kind)
  const c = rng.pick(pool)
  const id = `${c.source}:${c.places.join(',')}`
  if (used.has(`pick:${id}`)) return null

  const k = c.letters.length
  // the letter asked for: for a one-word answer it must not be X or Y, which are answer options themselves
  const word = c.words[0]
  const nth = kind === 'single' ? rng.pick([...Array(k).keys()].filter((i) => !'XY'.includes(word[i]))) + 1 : rng.int(1, k)
  const letterList = listLetters(c.letters.split(''))
  const names = listLetters(c.places.map((p) => `${ordinal(p + 1)} = ${c.source[p]}`))
  const answerLetter = kind === 'single' ? word[nth - 1] : ''
  // three letter options: the right one (when there is one) and others from the same letters, then the two special answers
  const distinct = [...new Set(c.letters.split(''))].filter((l) => !'XY'.includes(l))
  const others = rng.shuffle(distinct.filter((l) => l !== answerLetter))
  const extra = rng.shuffle([...new Set(c.source.split(''))].filter((l) => !'XY'.includes(l) && !distinct.includes(l)))
  const letters = [...(answerLetter ? [answerLetter] : []), ...others, ...extra].slice(0, 3).sort()
  const options = [...letters, 'X', 'Y']
  const answer = kind === 'single' ? options.indexOf(answerLetter) : kind === 'none' ? 3 : 4

  const explanation =
    `The ${placesText(c.places)} letters of ${c.source} are ${letterList} (${names}). ` +
    (kind === 'many'
      ? `They make more than one word — ${c.words.slice(0, 4).join(', ')} — so the answer is Y.`
      : kind === 'none'
        ? `None of them is a vowel, so these letters cannot make a word: the answer is X.`
        : `${word} is the only word they make, and its ${NUMBER_WORD[nth]} letter is ${answerLetter}.`)
  return {
    kind: 'pick',
    family: { key: id, words: c.words },
    letters: c.letters.split(''),
    stem: `If it is possible to make a meaningful English word with the ${placesText(c.places)} letters of the word “${c.source}”, which of the following will be the ${NUMBER_WORD[nth]} letter of that word? If no such word can be made choose X as the answer and if more than one such word can be made choose Y as the answer.`,
    options,
    answer,
    hint: `Count the places in ${c.source} and write the ${k} letters down. Then try to arrange them into words: more than one word means Y, none means X, and exactly one word means you read off its ${NUMBER_WORD[nth]} letter.`,
    explanation,
  }
}

// ---------- "which word can be formed using only the letters of …" questions ----------
//
//   "Which of the following words can be formed using only the letters of the word BACKTICKLES?   A. CELIBATES  B. CELIBATICS  C. SEATBACK
//    D. KICKBACK  E. BACKLIST"
//
// A word can be formed when it needs no letter more often than the long word has it (BACKLIST: yes; CELIBATES needs two E's, the word has one).
// That is worked out from the letters alone. Every option is a real word from the list in withinWords.ts, the right one can be formed and each
// wrong one cannot: the harder the level, the closer the miss (one letter too many, or one letter that is not there at all).

export function letterCounts(word: string): Record<string, number> {
  const out: Record<string, number> = {}
  for (const c of word) out[c] = (out[c] ?? 0) + 1
  return out
}

/** How many letters `word` needs that `source` cannot supply (0 = it can be formed using only the letters of `source`). */
export function shortfall(word: string, source: string): number {
  const have = letterCounts(source)
  const need = letterCounts(word)
  let short = 0
  for (const c in need) short += Math.max(0, need[c] - (have[c] ?? 0))
  return short
}

const NUMBER_WORDS = ['no', 'one', 'two', 'three', 'four', 'five']
const plural = (n: number, letter: string) => (n === 1 ? `one ${letter}` : `${NUMBER_WORDS[n] ?? n} ${letter}'s`)

/** Why a word cannot be formed, e.g. "CELIBATES needs two E's but BACKTICKLES has one". */
export function whyNot(word: string, source: string): string {
  const have = letterCounts(source)
  const need = letterCounts(word)
  const letters = Object.keys(need)
  const missing = letters.filter((c) => !have[c])
  const tooMany = letters.filter((c) => have[c] && need[c] > have[c])
  const parts = tooMany.map((c) => `${plural(need[c], c)} but ${source} has ${NUMBER_WORDS[have[c]] ?? have[c]}`)
  if (missing.length) parts.push(`${missing.length === 1 ? 'the letter' : 'the letters'} ${listLetters(missing)}, which ${source} does not have`)
  return `${word} needs ${parts.join(' and ')}`
}

let withinPool: string[] | null = null
const poolWords = () => (withinPool ??= [...new Set(WITHIN_WORDS)])

const WITHIN_SOURCE: Record<Level, (w: string) => boolean> = {
  easy: (w) => w.length >= 7 && w.length <= 8,
  medium: (w) => w.length >= 8,
  hard: (w) => w.length >= 8,
}

function buildWithin(rng: Rng, level: Level, used: Set<string>): Built | null {
  const source = rng.pick(WITHIN_WORDS.filter(WITHIN_SOURCE[level]))
  const pool = poolWords()
  const formable = pool.filter((w) => w !== source && w.length >= 5 && shortfall(w, source) === 0)
  if (!formable.length) return null
  const right = rng.pick(formable)
  if (used.has(`within:within:${source}:${right}`)) return null
  // near misses of about the same length: hard = exactly one letter too many, medium = one or two, easy = any number
  const maxShort = level === 'hard' ? 1 : level === 'medium' ? 2 : 9
  const wrong = rng
    .shuffle(pool.filter((w) => w !== source && w !== right && Math.abs(w.length - right.length) <= 1 && shortfall(w, source) >= 1 && shortfall(w, source) <= maxShort))
    .slice(0, 4)
  if (wrong.length < 4) return null
  const options = rng.shuffle([right, ...wrong])
  const counts = letterCounts(source)
  const letterList = Object.keys(counts)
    .map((c) => `${c}${counts[c] > 1 ? '×' + counts[c] : ''}`)
    .join(' ')
  return {
    kind: 'within',
    family: { key: `within:${source}:${right}`, words: [right] },
    letters: source.split(''),
    stem: `Which of the following words can be formed using only the letters of the word ${source}?`,
    options,
    answer: options.indexOf(right),
    hint: `Count the letters of ${source} first (${letterList}). A word is ruled out as soon as it needs a letter more times than that — or a letter that is not there at all.`,
    explanation: `${source} has ${letterList}. ${right} uses only those letters, each no more often than it appears. ${wrong.map((w) => whyNot(w, source)).join('; ')}.`,
  }
}

// ---------- questions ----------

const LEVEL_POOL: Record<Level, (f: Family) => boolean> = {
  easy: (f) => f.key.length === 3 || (f.key.length === 4 && f.words.length <= 2),
  medium: (f) => (f.key.length === 4 && f.words.length >= 2 && f.words.length <= 4) || (f.key.length === 5 && f.words.length <= 3),
  hard: (f) => f.key.length >= 5 || (f.key.length === 4 && f.words.length >= 4),
}

const listLetters = (ls: string[]) => (ls.length === 1 ? ls[0] : `${ls.slice(0, -1).join(', ')} and ${ls[ls.length - 1]}`)

interface Built {
  kind: 'count' | 'which' | 'pick' | 'within'
  family: Family
  letters: string[]
  stem: string
  options: string[]
  answer: number
  hint: string
  explanation: string
  /** the step-by-step arrangements (not for the "letters of a word" questions) */
  explain?: WordFormExplain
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
  if (type === 'pick') return buildPick(rng, level, used)
  if (type === 'within') return buildWithin(rng, level, used)
  if (type === 'mixed') {
    const r = rng.next()
    if (r < 0.2) return buildPick(rng, level, used)
    if (r < 0.35) return buildWithin(rng, level, used)
  }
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
    ...(q.explain ? { formExplain: q.explain } : {}),
  }))
}
