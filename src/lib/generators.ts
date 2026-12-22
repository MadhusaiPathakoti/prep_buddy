import type { DirectionMapSpec } from './directionMap'
import type { IOExplain } from './ioExplain'
import type { WordExplain } from './wordExplain'
import type { WordFormExplain } from './wordFormExplain'
import type { RankingExplain } from './rankingExplain'
import type { StatementExplain } from './statementExplain'
import type { BankEntry, Difficulty, Question, WordEntry } from './types'

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Multiplication questions for the selected "tables" (e.g. 28's table) crossed with the multiplier range multiplierMin..multiplierMax (e.g. 15 × 11 … 15 × 20). */
export function generateTablesQuestions(tables: number[], multiplierMin: number, multiplierMax: number, count: number): Question[] {
  const pool: Question[] = []
  for (const a of tables) {
    for (let b = multiplierMin; b <= multiplierMax; b++) {
      const answer = a * b
      pool.push({ id: `${a}x${b}`, prompt: `${a} × ${b}`, answer, displayAnswer: String(answer) })
    }
  }
  const shuffled = shuffle(pool)
  return count >= shuffled.length ? shuffled : shuffled.slice(0, count)
}

export type SquareCubeMode = 'square' | 'cube' | 'mixed'
/** 'forward' asks for n² or n³ given n; 'reverse' asks for n given √n² or ∛n³ (its root). */
export type SquareCubeDirection = 'forward' | 'reverse' | 'mixed'

export function generateSquaresCubesQuestions(
  min: number,
  max: number,
  mode: SquareCubeMode,
  direction: SquareCubeDirection,
  count: number,
): Question[] {
  const directions: ('forward' | 'reverse')[] = direction === 'mixed' ? ['forward', 'reverse'] : [direction]
  const pool: Question[] = []
  for (let n = min; n <= max; n++) {
    if (mode === 'square' || mode === 'mixed') {
      const value = n * n
      for (const dir of directions) {
        pool.push(
          dir === 'forward'
            ? { id: `sq-${n}-f`, prompt: `${n}²`, answer: value, displayAnswer: String(value) }
            : { id: `sq-${n}-r`, prompt: `√${value}`, answer: n, displayAnswer: String(n) },
        )
      }
    }
    if (mode === 'cube' || mode === 'mixed') {
      const value = n * n * n
      for (const dir of directions) {
        pool.push(
          dir === 'forward'
            ? { id: `cb-${n}-f`, prompt: `${n}³`, answer: value, displayAnswer: String(value) }
            : { id: `cb-${n}-r`, prompt: `∛${value}`, answer: n, displayAnswer: String(n) },
        )
      }
    }
  }
  const shuffled = shuffle(pool)
  return count >= shuffled.length ? shuffled : shuffled.slice(0, count)
}

/**
 * Pythagorean triplet questions: finds every integer triple (a, b, c) with a² + b² = c²
 * where the smallest leg `a` falls in [minA, maxA] (the user-selected range), then blanks
 * one randomly-chosen position for the user to fill in, e.g. "(3, 4, _)" or "(_, 4, 5)".
 * Includes scaled (non-primitive) triples like (6, 8, 10), not just primitives.
 */
export function generatePythagoreanQuestions(minA: number, maxA: number, count: number): Question[] {
  const CAP = 500 // keeps b/c to at most 3 digits, comfortable to type
  const triples: [number, number, number][] = []
  for (let a = minA; a <= maxA; a++) {
    for (let b = a + 1; b < CAP; b++) {
      const c = Math.sqrt(a * a + b * b)
      if (c >= CAP) break
      if (Number.isInteger(c)) triples.push([a, b, c])
    }
  }
  const shuffled = shuffle(triples)
  const chosen = count >= shuffled.length ? shuffled : shuffled.slice(0, count)
  return chosen.map(([a, b, c], i) => {
    const values = [a, b, c]
    const blankIndex = Math.floor(Math.random() * 3)
    const answer = values[blankIndex]
    const prompt = `(${values.map((v, idx) => (idx === blankIndex ? '_' : v)).join(', ')})`
    return {
      id: `${a}-${b}-${c}-${i}`,
      prompt,
      answer,
      displayAnswer: String(answer),
    }
  })
}

export type RatioDifficulty = 'basic' | 'advanced'

/** Fraction -> percentage questions, e.g. 1/9 -> 11.11 */
export function generateRatioQuestions(maxDenominator: number, difficulty: RatioDifficulty, count: number, minDenominator = 2, minNumerator = 1, maxNumerator = Infinity): Question[] {
  const pool: Question[] = []
  // a fraction below 1 needs a denominator of at least 2, so a minimum of 1 behaves like 2
  for (let d = Math.max(2, minDenominator); d <= maxDenominator; d++) {
    const numerators = difficulty === 'basic' ? [1] : Array.from({ length: d - 1 }, (_, i) => i + 1)
    for (const n of numerators) {
      if (n >= d) continue
      if (difficulty === 'advanced' && (n < minNumerator || n > maxNumerator)) continue // numerator range applies to n/d questions (1/n always has numerator 1)
      const gcdVal = gcd(n, d)
      if (gcdVal !== 1) continue // keep fractions in lowest terms, avoid duplicates like 2/4
      const raw = (n / d) * 100
      const answer = Math.round(raw * 100) / 100
      pool.push({
        id: `${n}/${d}`,
        prompt: `${n}/${d}`,
        answer,
        displayAnswer: answer.toFixed(2),
      })
    }
  }
  const shuffled = shuffle(pool)
  return count >= shuffled.length ? shuffled : shuffled.slice(0, count)
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b)
}

export interface RatioAnswerQuestion {
  id: string
  prompt: string
  numerator: number
  denominator: number
  displayAnswer: string
}

export type PercentToRatioDifficulty = 'basic' | 'advanced' | 'mixed'

/**
 * Percentage -> fraction questions, e.g. 25% -> 1/4. The answer must be in lowest terms.
 * Basic (1/n) and Advanced (n/d, n>1) are a clean partition so Mixed (n/d, any n) is their
 * union rather than a duplicate of Advanced.
 */
export function generatePercentToRatioQuestions(maxDenominator: number, difficulty: PercentToRatioDifficulty, count: number): RatioAnswerQuestion[] {
  const pool: RatioAnswerQuestion[] = []
  for (let d = 2; d <= maxDenominator; d++) {
    const numerators =
      difficulty === 'basic'
        ? [1]
        : difficulty === 'advanced'
          ? Array.from({ length: d - 2 }, (_, i) => i + 2)
          : Array.from({ length: d - 1 }, (_, i) => i + 1)
    for (const n of numerators) {
      if (n >= d) continue
      const gcdVal = gcd(n, d)
      if (gcdVal !== 1) continue // keep fractions in lowest terms, avoid duplicates like 2/4
      const raw = (n / d) * 100
      const percent = Math.round(raw * 100) / 100
      const promptPercent = Number.isInteger(percent) ? String(percent) : percent.toFixed(2)
      pool.push({
        id: `${n}/${d}`,
        prompt: `${promptPercent}%`,
        numerator: n,
        denominator: d,
        displayAnswer: `${n}/${d}`,
      })
    }
  }
  const shuffled = shuffle(pool)
  return count >= shuffled.length ? shuffled : shuffled.slice(0, count)
}

export type DigitLength = 1 | 2 | 3

function randomForDigitLength(digits: DigitLength): number {
  const min = digits === 1 ? 1 : 10 ** (digits - 1)
  const max = 10 ** digits - 1
  return Math.floor(Math.random() * (max - min + 1)) + min
}

/** Addition questions with independently chosen digit lengths for each side, e.g. double + single: 23 + 9. */
export function generateAdditionQuestions(lhsDigits: DigitLength, rhsDigits: DigitLength, count: number): Question[] {
  const seen = new Set<string>()
  const questions: Question[] = []
  let attempts = 0
  const maxAttempts = count * 25
  while (questions.length < count && attempts < maxAttempts) {
    attempts++
    const a = randomForDigitLength(lhsDigits)
    const b = randomForDigitLength(rhsDigits)
    const key = `${a}+${b}`
    if (seen.has(key)) continue
    seen.add(key)
    const answer = a + b
    questions.push({ id: key, prompt: `${a} + ${b}`, answer, displayAnswer: String(answer) })
  }
  return questions
}

/**
 * Subtraction questions with independently chosen digit lengths for each side, e.g.
 * double − single: 45 − 7. The larger of the two sampled numbers is always used as the
 * minuend (swapped if needed) so the result never goes negative, since the numeric input
 * only accepts digits.
 */
export function generateSubtractionQuestions(lhsDigits: DigitLength, rhsDigits: DigitLength, count: number): Question[] {
  const seen = new Set<string>()
  const questions: Question[] = []
  let attempts = 0
  const maxAttempts = count * 25
  while (questions.length < count && attempts < maxAttempts) {
    attempts++
    let a = randomForDigitLength(lhsDigits)
    let b = randomForDigitLength(rhsDigits)
    if (a < b) {
      ;[a, b] = [b, a]
    }
    const key = `${a}-${b}`
    if (seen.has(key)) continue
    seen.add(key)
    const answer = a - b
    questions.push({ id: key, prompt: `${a} − ${b}`, answer, displayAnswer: String(answer) })
  }
  return questions
}

/**
 * Division questions with independently chosen digit lengths for the dividend (lhs) and
 * divisor (rhs), e.g. double ÷ single: 84 ÷ 7 = 12. A divisor and quotient are picked
 * first, then the dividend is derived as their product so it always divides evenly and
 * still fits the chosen dividend digit length, since the numeric input only accepts
 * whole-number digits. The quotient is at least 2 so questions never degenerate into
 * "N ÷ N" (which otherwise dominates when both sides have the same digit length, since
 * large divisors only fit a quotient of 1); divisors too large for that are skipped.
 */
export function generateDivisionQuestions(lhsDigits: DigitLength, rhsDigits: DigitLength, count: number): Question[] {
  const dividendMin = lhsDigits === 1 ? 1 : 10 ** (lhsDigits - 1)
  const dividendMax = 10 ** lhsDigits - 1
  const seen = new Set<string>()
  const questions: Question[] = []
  let attempts = 0
  const maxAttempts = count * 40
  while (questions.length < count && attempts < maxAttempts) {
    attempts++
    const divisor = randomForDigitLength(rhsDigits)
    const qMin = Math.max(2, Math.ceil(dividendMin / divisor))
    const qMax = Math.floor(dividendMax / divisor)
    if (qMax < qMin) continue
    const quotient = Math.floor(Math.random() * (qMax - qMin + 1)) + qMin
    const dividend = divisor * quotient
    const key = `${dividend}/${divisor}`
    if (seen.has(key)) continue
    seen.add(key)
    questions.push({ id: key, prompt: `${dividend} ÷ ${divisor}`, answer: quotient, displayAnswer: String(quotient) })
  }
  return questions
}

export interface MCQQuestion {
  id: string
  term: string
  correctMeaning: string
  options: string[]
  hint: string
  /** Short label shown above the term (e.g. "Find the next term"). Optional — other games just show the term. */
  instruction?: string
  /** A picture shown above the term (a URL or data URL), e.g. "which word does this picture show?". Optional. */
  image?: string
  /** Why the answer is right, shown under the question in the post-game review. Optional. */
  explanation?: string
  /** Background the question depends on (e.g. a set of coded statements), shown in a box above the term. Optional. */
  context?: string
  /** Show the context large and widely spaced, centred (e.g. a series of letters, digits and symbols). Optional. */
  contextBig?: boolean
  /** Show the term in a smaller, sentence-friendly size (e.g. a fill-in-the-blank sentence). Optional. */
  termSmall?: boolean
  /** Left-align the term (e.g. a statement followed by paragraphs of arguments). Optional. */
  termLeft?: boolean
  /** Never show a speaker/phonetics for this term, even when the runner has `pronounce.term` on (e.g. it is a sentence or Hindi). Optional. */
  noPronounce?: boolean
  /** A drawing of the walk / points the question is about, shown with the question in the final review. Optional. */
  map?: DirectionMapSpec
  /** Statement & Conclusions: the data for the animated step-by-step explanation shown in the final review. Optional. */
  explain?: StatementExplain
  /** Ranking & Order: the data for the visual explanation (clue-by-clue places grid, or a position ruler) shown in the final review. Optional. */
  rankExplain?: RankingExplain
  /** Input–Output: the data for the step-by-step explanation (finding the rule, applying it) shown in the final review. Optional. */
  ioExplain?: IOExplain
  /** Word Rearrangement: the data for the step-by-step explanation (rearranging the word, answering) shown in the final review. Optional. */
  wordExplain?: WordExplain
  /** Meaningful Words: the data for the step-by-step explanation (every arrangement, grouped by first letter) shown in the final review. Optional. */
  formExplain?: WordFormExplain
}

/** MCQ questions: pick an entry from a bank (vocabulary, idioms, ...) at the chosen difficulty (or 'mixed' for all difficulties), with 3 wrong meanings as distractors. */
export function generateMCQQuestions(bank: BankEntry[], difficulty: Difficulty | 'mixed', count: number): MCQQuestion[] {
  const pool = difficulty === 'mixed' ? bank : bank.filter((w) => w.difficulty === difficulty)
  const chosen = shuffle(pool).slice(0, Math.min(count, pool.length))
  return chosen.map((w) => {
    const distractors = shuffle(pool.filter((x) => x.id !== w.id))
      .slice(0, 3)
      .map((x) => x.meaning)
    return {
      id: w.id,
      term: w.term,
      correctMeaning: w.meaning,
      options: shuffle([w.meaning, ...distractors]),
      hint: w.hint,
    }
  })
}

/**
 * MCQ questions from the shared word bank: the correct answer is one of the word's own
 * synonyms or antonyms (whichever `field` the game asks for), with distractors drawn from
 * other words' lists for that same field. Words with an empty list for `field` are excluded,
 * since there's nothing to quiz for them in that mode.
 */
export function generateWordMCQQuestions(
  bank: WordEntry[],
  field: 'synonyms' | 'antonyms',
  difficulty: Difficulty | 'mixed',
  count: number,
): MCQQuestion[] {
  const byDifficulty = difficulty === 'mixed' ? bank : bank.filter((w) => w.difficulty === difficulty)
  const pool = byDifficulty.filter((w) => w[field].length > 0)
  const chosen = shuffle(pool).slice(0, Math.min(count, pool.length))
  return chosen.map((w) => {
    const correctMeaning = w[field][Math.floor(Math.random() * w[field].length)]
    const otherValues = pool
      .filter((x) => x.id !== w.id)
      .flatMap((x) => x[field])
      .filter((v) => v.toLowerCase() !== correctMeaning.toLowerCase())
    const distractors = shuffle([...new Set(otherValues)]).slice(0, 3)
    return {
      id: w.id,
      term: w.word,
      correctMeaning,
      options: shuffle([correctMeaning, ...distractors]),
      hint: w.meaning,
    }
  })
}

export type DivisibilityDifficulty = 'easy' | 'medium' | 'hard' | 'mixed'

interface DivisorSpec {
  divisor: number
  digits: number
  /** Max distance from the correct answer when picking distractors — smaller means options sit closer together and are harder to eliminate by estimation. */
  offsetMax: number
}

// Divisor choice and number size scale up with difficulty; distractor spacing tightens too,
// so "hard" options cluster close enough together that only the actual divisibility rule
// (not rough estimation) can tell them apart — matching SBI PO Mains-level rigor.
const EASY_DIVISOR_SPECS: DivisorSpec[] = [3, 4, 6, 9, 11].map((divisor) => ({ divisor, digits: 4, offsetMax: 50 }))
const MEDIUM_DIVISOR_SPECS: DivisorSpec[] = [7, 8, 12, 13, 16].map((divisor) => ({ divisor, digits: 5, offsetMax: 30 }))
const HARD_DIVISOR_SPECS: DivisorSpec[] = [7, 11, 13, 17, 19, 23].map((divisor) => ({ divisor, digits: 6, offsetMax: 15 }))

function divisorSpecsFor(difficulty: DivisibilityDifficulty): DivisorSpec[] {
  if (difficulty === 'easy') return EASY_DIVISOR_SPECS
  if (difficulty === 'medium') return MEDIUM_DIVISOR_SPECS
  if (difficulty === 'hard') return HARD_DIVISOR_SPECS
  return [...EASY_DIVISOR_SPECS, ...MEDIUM_DIVISOR_SPECS, ...HARD_DIVISOR_SPECS]
}

const DIVISIBILITY_HINTS: Record<number, string> = {
  3: 'Add all the digits — if that sum is divisible by 3, so is the number.',
  4: 'Look at just the last two digits as a number — if that’s divisible by 4, so is the whole number.',
  6: 'The number must pass both the rule for 2 (it’s even) and the rule for 3 (digit sum divisible by 3).',
  7: 'Double the last digit and subtract it from the rest of the number. Repeat until the result is small enough to check directly — if it’s divisible by 7 (or 0), so is the original.',
  8: 'Look at just the last three digits as a number — if that’s divisible by 8, so is the whole number.',
  9: 'Add all the digits — if that sum is divisible by 9, so is the number.',
  11: 'Starting from the right, alternately add and subtract digits. If the result is 0 or divisible by 11, so is the number.',
  12: 'The number must pass both the rule for 3 (digit sum) and the rule for 4 (last two digits).',
  13: 'Multiply the last digit by 4 and add it to the rest of the number. Repeat until small enough to check — if divisible by 13, so is the original.',
  16: 'Look at just the last four digits as a number — if that’s divisible by 16, so is the whole number.',
  17: 'Multiply the last digit by 5 and subtract it from the rest of the number. Repeat until small enough to check — if divisible by 17, so is the original.',
  19: 'Multiply the last digit by 2 and add it to the rest of the number. Repeat until small enough to check — if divisible by 19, so is the original.',
  23: 'Multiply the last digit by 7 and add it to the rest of the number. Repeat until small enough to check — if divisible by 23, so is the original.',
}

function randomInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1))
}

/**
 * One "which of these is divisible by N?" question: the correct option is a genuine multiple
 * of the divisor at the target digit length; the three distractors are numbers of the same
 * length sampled close to the correct answer (within offsetMax) so options can't be told
 * apart by rough size alone — only by actually applying the divisibility rule.
 */
function generateDivisibilityQuestion(spec: DivisorSpec, uniqueSuffix: number): MCQQuestion {
  const { divisor, digits, offsetMax } = spec
  const min = 10 ** (digits - 1)
  const max = 10 ** digits - 1
  const minK = Math.ceil(min / divisor)
  const maxK = Math.floor(max / divisor)
  const correct = randomInt(minK, maxK) * divisor

  const used = new Set<number>([correct])
  const distractors: number[] = []
  let attempts = 0
  while (distractors.length < 3 && attempts < 200) {
    attempts++
    const candidate = correct + randomInt(1, offsetMax) * (Math.random() < 0.5 ? -1 : 1)
    if (candidate < min || candidate > max || candidate % divisor === 0 || used.has(candidate)) continue
    used.add(candidate)
    distractors.push(candidate)
  }
  while (distractors.length < 3) {
    const candidate = randomInt(min, max)
    if (candidate % divisor !== 0 && !used.has(candidate)) {
      used.add(candidate)
      distractors.push(candidate)
    }
  }

  const correctMeaning = correct.toLocaleString('en-IN')
  return {
    id: `div-${divisor}-${correct}-${uniqueSuffix}`,
    term: `Which of the following numbers is exactly divisible by ${divisor}?`,
    correctMeaning,
    options: shuffle([correct, ...distractors]).map((n) => n.toLocaleString('en-IN')),
    hint: DIVISIBILITY_HINTS[divisor],
  }
}

export function generateDivisibilityQuestions(difficulty: DivisibilityDifficulty, count: number): MCQQuestion[] {
  const specs = divisorSpecsFor(difficulty)
  const seen = new Set<string>()
  const questions: MCQQuestion[] = []
  let attempts = 0
  const maxAttempts = count * 25
  while (questions.length < count && attempts < maxAttempts) {
    attempts++
    const spec = specs[randomInt(0, specs.length - 1)]
    const question = generateDivisibilityQuestion(spec, attempts)
    if (seen.has(question.correctMeaning)) continue
    seen.add(question.correctMeaning)
    questions.push(question)
  }
  return questions
}

export type AlphaNumSystem = 'forward' | 'reverse' | 'mixed'
/** 'opposite': the letter at the same place from the other end (A <=> Z); 'all' asks numbers and opposites together. */
export type AlphaNumDirection = 'alpha-to-num' | 'num-to-alpha' | 'mixed' | 'opposite' | 'all'

export interface AlphaNumQuestion {
  id: string
  prompt: string
  kind: 'alpha-to-num' | 'num-to-alpha' | 'opposite'
  /** The expected typed answer: a numeric string (e.g. "-24") or a single uppercase letter. */
  answer: string
  displayAnswer: string
}

const ALPHABET = Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i))

/** A=1, B=2, ... Z=26 for 'forward'; Z=-1, Y=-2, ... A=-26 for 'reverse'. */
function alphaNumValue(letterPosition: number, system: 'forward' | 'reverse'): number {
  return system === 'forward' ? letterPosition : letterPosition - 27
}

/**
 * Alpha Numeric Test questions: convert between a letter and its position number under the
 * chosen numbering system(s). 'mixed' system means each question independently picks forward
 * or reverse; 'mixed' direction means each question independently asks alphabet->number or
 * number->alphabet. A number's sign alone identifies its system (reverse is always negative),
 * so number->alphabet questions need no extra label; alphabet->number questions show which
 * system applies directly in the prompt since the same letter maps to two different numbers.
 */
export function generateAlphaNumericQuestions(system: AlphaNumSystem, direction: AlphaNumDirection, count: number): AlphaNumQuestion[] {
  const systems: ('forward' | 'reverse')[] = system === 'mixed' ? ['forward', 'reverse'] : [system]
  const directions: ('alpha-to-num' | 'num-to-alpha')[] =
    direction === 'opposite' ? [] : direction === 'mixed' || direction === 'all' ? ['alpha-to-num', 'num-to-alpha'] : [direction]

  const pool: AlphaNumQuestion[] = []
  if (direction === 'opposite' || direction === 'all') {
    // every letter in both directions: A <=> Z and Z <=> A, I <=> R and R <=> I … (the two always add up to 27)
    for (let position = 1; position <= 26; position++) {
      const letter = ALPHABET[position - 1]
      const opposite = ALPHABET[26 - position]
      pool.push({ id: `${letter}-opp`, prompt: `${letter}  <=>`, kind: 'opposite', answer: opposite, displayAnswer: opposite })
    }
  }
  for (let position = 1; position <= 26; position++) {
    const letter = ALPHABET[position - 1]
    for (const sys of systems) {
      const value = alphaNumValue(position, sys)
      for (const dir of directions) {
        if (dir === 'alpha-to-num') {
          const sysLabel = sys === 'forward' ? 'A=1 … Z=26' : 'Z=-1 … A=-26'
          pool.push({
            id: `${letter}-${sys}-a2n`,
            prompt: `${letter}   (${sysLabel})`,
            kind: 'alpha-to-num',
            answer: String(value),
            displayAnswer: String(value),
          })
        } else {
          pool.push({
            id: `${letter}-${sys}-n2a`,
            prompt: String(value),
            kind: 'num-to-alpha',
            answer: letter,
            displayAnswer: letter,
          })
        }
      }
    }
  }
  const shuffled = shuffle(pool)
  return count >= shuffled.length ? shuffled : shuffled.slice(0, count)
}

export type TwinProductKind = 'product' | 'start'

export interface TwinProductQuestion {
  id: string
  prompt: string
  kind: TwinProductKind
  /** The expected typed answer: the product for 'product', the starting number for 'start'. */
  answer: string
  /** The full equation, e.g. "7 × 8 = 56" — shown on skip, and as a confirmation after a correct 'start' answer. */
  displayAnswer: string
}

/**
 * Twin (consecutive integer) product questions: n × (n+1) for n in [min, max], e.g. 4×5=20.
 * 'product' questions give both numbers and ask for the product; 'start' questions give only
 * the product and ask for the smaller of the two consecutive numbers, since the product alone
 * doesn't reveal which one is missing without solving for it.
 */
export function generateTwinProductQuestions(min: number, max: number, count: number): TwinProductQuestion[] {
  const pool: TwinProductQuestion[] = []
  for (let n = min; n <= max; n++) {
    const next = n + 1
    const product = n * next
    const equation = `${n} × ${next} = ${product}`
    pool.push({ id: `${n}-product`, kind: 'product', prompt: `${n} × ${next}`, answer: String(product), displayAnswer: equation })
    pool.push({ id: `${n}-start`, kind: 'start', prompt: `_ × _ = ${product}`, answer: String(n), displayAnswer: equation })
  }
  const shuffled = shuffle(pool)
  return count >= shuffled.length ? shuffled : shuffled.slice(0, count)
}

// ---- Statement & Conclusions (coded inequality chains, SBI PO Mains style) ----

export type InequalityRelation = '>' | '≥' | '=' | '≤' | '<'
export type StatementConclusionDifficulty = 'easy' | 'medium' | 'hard' | 'mixed'

const RELATION_SYMBOLS: InequalityRelation[] = ['>', '≥', '=', '≤', '<']

export const ANSWER_OPTIONS = [
  'Only conclusion I follows',
  'Only conclusion II follows',
  'Either conclusion I or II follows',
  'Neither conclusion I nor II follows',
  'Both conclusions I and II follow',
] as const

export function flipRelation(r: InequalityRelation): InequalityRelation {
  if (r === '>') return '<'
  if (r === '<') return '>'
  if (r === '≥') return '≤'
  if (r === '≤') return '≥'
  return '='
}

function randomRelations(count: number): InequalityRelation[] {
  return Array.from({ length: count }, () => RELATION_SYMBOLS[randomInt(0, RELATION_SYMBOLS.length - 1)])
}

function formatChainText(elements: string[], relations: InequalityRelation[]): string {
  return elements.map((el, idx) => (idx < relations.length ? `${el} ${relations[idx]} ` : el)).join('')
}

/** One clause of the statements as written: "A > B ≥ C". */
export interface ChainClause {
  elements: string[]
  relations: InequalityRelation[]
}

export interface ChainDescriptor {
  elements: string[]
  relations: InequalityRelation[]
  /** The statements in plain symbols, clauses joined by "; ". */
  statementsText: string
  /** The clauses one by one, so they can be written in plain or coded symbols. */
  clauses: ChainClause[]
  /** Present only for a "broken" (multi-clause) chain: the [start, end) index range within `elements` each clause contributes, in display order. Adjacent ranges overlap by one index at their shared linking element. */
  blocks?: { start: number; end: number }[]
  /** Present only for a "fork": clauses that join at ANY element of what came before (not just its end), so the elements form a tree and `relations` is empty. Each edge reads "elements[a] rel elements[b]". */
  edges?: { a: number; b: number; rel: InequalityRelation }[]
  /** Fork only: the element indices in each clause, in the order written. */
  members?: number[][]
}

const clausesText = (clauses: ChainClause[]) => clauses.map((c) => formatChainText(c.elements, c.relations)).join('; ')

export function buildSimpleChain(length: number): ChainDescriptor {
  const elements = shuffle(Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i))).slice(0, length)
  const relations = randomRelations(length - 1)
  return { elements, relations, statementsText: formatChainText(elements, relations), clauses: [{ elements, relations }] }
}

/**
 * A "fork": like "A @ B # C & D % E, F $ C @ G # H" — the second clause shares C, which sits in the MIDDLE of both clauses, so the
 * clauses cannot simply be laid end to end. The elements form a tree; the relation between two of them is found along the one path
 * that joins them.
 */
export function buildForkChain(blockSizes: number[]): ChainDescriptor {
  const total = blockSizes.reduce((sum, size) => sum + size, 0) - (blockSizes.length - 1)
  const pool = shuffle(Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i))).slice(0, total)
  const elements: string[] = []
  const edges: { a: number; b: number; rel: InequalityRelation }[] = []
  const members: number[][] = []
  const clauses: ChainClause[] = []
  let next = 0
  for (let i = 0; i < blockSizes.length; i++) {
    const size = blockSizes[i]
    const idx: number[] = []
    const anchor = i === 0 ? -1 : randomInt(0, elements.length - 1)
    const at = randomInt(0, size - 1) // where the shared element stands in this clause
    for (let k = 0; k < size; k++) {
      if (i > 0 && k === at) idx.push(anchor)
      else {
        idx.push(elements.length)
        elements.push(pool[next++])
      }
    }
    const rels = randomRelations(size - 1)
    for (let k = 0; k < size - 1; k++) edges.push({ a: idx[k], b: idx[k + 1], rel: rels[k] })
    members.push(idx)
    clauses.push({ elements: idx.map((j) => elements[j]), relations: rels })
  }
  return { elements, relations: [], statementsText: clausesText(clauses), clauses, edges, members }
}

/** The path from element a to element b through a fork, with each link read in the direction of travel. */
export function forkPath(edges: { a: number; b: number; rel: InequalityRelation }[], a: number, b: number): { nodes: number[]; rels: InequalityRelation[] } {
  const via = new Map<number, { from: number; rel: InequalityRelation }>() // how each element was first reached, searching from a
  const queue = [a]
  via.set(a, { from: -1, rel: '=' })
  for (let q = 0; q < queue.length && !via.has(b); q++) {
    const here = queue[q]
    for (const e of edges) {
      const [to, rel] = e.a === here ? [e.b, e.rel] : e.b === here ? [e.a, flipRelation(e.rel)] : [-1, '=' as InequalityRelation]
      if (to >= 0 && !via.has(to)) {
        via.set(to, { from: here, rel })
        queue.push(to)
      }
    }
  }
  const nodes = [b]
  const rels: InequalityRelation[] = []
  for (let at = b; at !== a; ) {
    const step = via.get(at) as { from: number; rel: InequalityRelation }
    rels.unshift(step.rel)
    at = step.from
    nodes.unshift(at)
  }
  return { nodes, rels }
}

/** The relation the statements certainly give between elements a and b of any chain ('none' when the links point both ways). */
export function deriveIn(chain: ChainDescriptor, a: number, b: number): InequalityRelation | 'none' {
  if (!chain.edges) return deriveChainRelation(chain.relations, a, b)
  const { rels } = forkPath(chain.edges, a, b)
  return deriveChainRelation(rels, 0, rels.length)
}

/**
 * A "broken" statement: a necklace of separate clauses where each one ends in an element
 * shared with the previous clause, e.g. "L ≤ M < N; O ≥ P = N; Q > R ≥ O" (N links clause 1
 * and 2, O links clause 2 and 3). Solving still needs one continuous chain, so each clause
 * after the first is reversed and its relations flipped, then spliced onto the growing chain
 * at the shared element — e.g. clause 2 here splices in as "= P ≤ O", giving the combined
 * chain L ≤ M < N = P ≤ O ≥ R > Q — and the existing single-chain solver runs on that as
 * usual. Only the display text keeps every clause visually separate.
 */
export function buildBrokenChain(blockSizes: number[]): ChainDescriptor {
  const totalUnique = blockSizes.reduce((sum, size) => sum + size, 0) - (blockSizes.length - 1)
  const pool = shuffle(Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i))).slice(0, totalUnique)
  let poolIndex = 0
  const takeLetters = (n: number) => pool.slice(poolIndex, (poolIndex += n))

  const firstElements = takeLetters(blockSizes[0])
  const firstRelations = randomRelations(blockSizes[0] - 1)

  let elements = [...firstElements]
  let relations = [...firstRelations]
  const blocks = [{ start: 0, end: firstElements.length }]
  const clauses: ChainClause[] = [{ elements: firstElements, relations: firstRelations }]

  for (let i = 1; i < blockSizes.length; i++) {
    const anchor = elements[elements.length - 1]
    const fresh = takeLetters(blockSizes[i] - 1)
    const blockElements = [...fresh, anchor]
    const blockRelations = randomRelations(blockSizes[i] - 1)
    clauses.push({ elements: blockElements, relations: blockRelations })

    const start = elements.length - 1
    elements = elements.concat(blockElements.slice(0, -1).reverse())
    relations = relations.concat(blockRelations.slice().reverse().map(flipRelation))
    blocks.push({ start, end: elements.length })
  }

  return { elements, relations, statementsText: clausesText(clauses), clauses, blocks }
}

/**
 * The certain relationship between chain positions a and b, found by transitivity: if every
 * link between them is a non-increasing one ('>', '≥', or '='), the left side is definitely
 * >= the right (and strictly > if any link is a strict '>'); symmetrically for non-decreasing
 * links. If the segment contains links pointing BOTH ways (a "peak" or "valley" between a and
 * b), nothing can be inferred — this is the classic trap in these questions. Returns 'none'
 * for that indeterminate case.
 */
export function deriveChainRelation(relations: InequalityRelation[], a: number, b: number): InequalityRelation | 'none' {
  if (a === b) return '='
  const lo = Math.min(a, b)
  const hi = Math.max(a, b)
  const segment = relations.slice(lo, hi)
  const hasDown = segment.some((r) => r === '>' || r === '≥')
  const hasUp = segment.some((r) => r === '<' || r === '≤')
  let result: InequalityRelation
  if (hasDown && hasUp) return 'none'
  if (hasDown) result = segment.some((r) => r === '>') ? '>' : '≥'
  else if (hasUp) result = segment.some((r) => r === '<') ? '<' : '≤'
  else result = '='
  return a === lo ? result : flipRelation(result)
}

/** Whether a stated conclusion is guaranteed true given the certain derived relation between the same two elements. */
export function conclusionFollows(derived: InequalityRelation | 'none', stated: InequalityRelation): boolean {
  if (derived === 'none') return false
  if (derived === stated) return true
  if (derived === '>' && stated === '≥') return true
  if (derived === '<' && stated === '≤') return true
  if (derived === '=' && (stated === '≥' || stated === '≤')) return true
  return false
}

export interface ConclusionSpec {
  a: number
  b: number
  relation: InequalityRelation
}

/**
 * Combines the truth of both conclusions into one of the five standard answer options,
 * including the "either follows" special case: when neither conclusion is individually
 * guaranteed, but they state the same pair of elements with the two relations that exactly
 * split an ambiguous '≥' (i.e. '>' and '=') or '≤' (i.e. '<' and '=') derived relation, one of
 * them must be true even though we can't tell which.
 */
export function resolveStatementAnswer(chain: ChainDescriptor, I: ConclusionSpec, II: ConclusionSpec): string {
  const derivedI = deriveIn(chain, I.a, I.b)
  const derivedII = deriveIn(chain, II.a, II.b)
  const trueI = conclusionFollows(derivedI, I.relation)
  const trueII = conclusionFollows(derivedII, II.relation)

  if (trueI && trueII) return ANSWER_OPTIONS[4]
  if (trueI) return ANSWER_OPTIONS[0]
  if (trueII) return ANSWER_OPTIONS[1]

  const samePair = (I.a === II.a && I.b === II.b) || (I.a === II.b && I.b === II.a)
  if (samePair) {
    const relIINormalized = I.a === II.a ? II.relation : flipRelation(II.relation)
    if (coversEveryCase(derivedI, I.relation, relIINormalized)) return ANSWER_OPTIONS[2]
  }
  return ANSWER_OPTIONS[3]
}

export type Order = '<' | '=' | '>'
const ORDERS_OF: Record<InequalityRelation, Order[]> = { '>': ['>'], '≥': ['>', '='], '=': ['='], '≤': ['<', '='], '<': ['<'] }

/** Which of "a < b", "a = b", "a > b" the statements still allow, given the certain relation (or 'none') between a and b. */
export const possibleOrders = (derived: InequalityRelation | 'none'): Order[] => (derived === 'none' ? ['<', '=', '>'] : ORDERS_OF[derived])

/**
 * Two conclusions about the same pair (both written the same way round) cover every case the statements allow, so one of them is
 * bound to be true even though neither is certain on its own: "≥" with "<" (or "≤" with ">") when the chain says nothing about the
 * pair, or ">" with "=" when it gives "≥".
 */
function coversEveryCase(derived: InequalityRelation | 'none', rel1: InequalityRelation, rel2: InequalityRelation): boolean {
  const covered = new Set<Order>([...ORDERS_OF[rel1], ...ORDERS_OF[rel2]])
  return possibleOrders(derived).every((o) => covered.has(o))
}

export function relationClause(chain: ChainDescriptor, a: number, b: number): string {
  const { elements } = chain
  const derived = deriveIn(chain, a, b)
  if (derived === 'none') return `${elements[a]} vs ${elements[b]}: the chain changes direction between them, so no certain relationship can be derived.`
  return `${elements[a]} vs ${elements[b]}: the chain gives ${elements[a]} ${derived} ${elements[b]}.`
}

/** A pair of chain positions in a random order, with the relation the chain certainly gives between them ('none' when it changes direction). */
export interface OrientedPair {
  a: number
  b: number
  derived: InequalityRelation | 'none'
}

export function allPairs(chain: ChainDescriptor): OrientedPair[] {
  const out: OrientedPair[] = []
  const n = chain.elements.length
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) {
      const [a, b] = Math.random() < 0.5 ? [i, j] : [j, i]
      out.push({ a, b, derived: deriveIn(chain, a, b) })
    }
  return out
}

export const randomOf = <T,>(items: readonly T[]): T => items[randomInt(0, items.length - 1)]
export const followingRelations = (d: InequalityRelation | 'none') => RELATION_SYMBOLS.filter((s) => conclusionFollows(d, s))
export const nonFollowingRelations = (d: InequalityRelation | 'none') => RELATION_SYMBOLS.filter((s) => !conclusionFollows(d, s))

/** A pair that satisfies `want`; in a broken statement, mostly one that spans two different clauses so the conclusion really uses a shared link. */
export function pickPair(chain: ChainDescriptor, pairs: OrientedPair[], want: (p: OrientedPair) => boolean): OrientedPair | null {
  const ok = pairs.filter(want)
  if (!ok.length) return null
  const sets = chain.members ?? chain.blocks?.map((bl) => Array.from({ length: bl.end - bl.start }, (_, i) => bl.start + i))
  if (sets && Math.random() < 0.7) {
    const across = ok.filter((p) => !sets.some((set) => set.includes(p.a) && set.includes(p.b)))
    if (across.length) return randomOf(across)
  }
  return randomOf(ok)
}

/**
 * Two conclusions whose correct answer is exactly `target`, built on purpose rather than drawn at random (random conclusions
 * almost never follow, so "Neither" would be the answer far too often). Returns null when this chain cannot give that answer,
 * and the caller tries another chain.
 *   - a conclusion that follows: a pair with a certain relation, stated with a relation that relation implies;
 *   - one that does not follow: any pair, stated with a relation the chain does not guarantee;
 *   - "either": one pair, stated twice with relations that together cover every case the chain allows (> and = when it gives ≥,
 *     < and = when it gives ≤, or e.g. ≥ and < when it says nothing about the pair).
 */
export function conclusionsFor(target: (typeof ANSWER_OPTIONS)[number], chain: ChainDescriptor): [ConclusionSpec, ConclusionSpec] | null {
  const pairs = allPairs(chain)
  const known = (p: OrientedPair) => p.derived !== 'none'
  const any = () => true
  const spec = (p: OrientedPair, relation: InequalityRelation): ConclusionSpec => ({ a: p.a, b: p.b, relation })
  const follows = (p: OrientedPair) => spec(p, randomOf(followingRelations(p.derived)))
  const fails = (p: OrientedPair) => spec(p, randomOf(nonFollowingRelations(p.derived)))
  let result: [ConclusionSpec, ConclusionSpec] | null = null

  if (target === ANSWER_OPTIONS[4]) {
    const p = pickPair(chain, pairs, known)
    const q = pickPair(chain, pairs, known)
    result = p && q ? [follows(p), follows(q)] : null
  } else if (target === ANSWER_OPTIONS[0] || target === ANSWER_OPTIONS[1]) {
    const p = pickPair(chain, pairs, known)
    const q = pickPair(chain, pairs, any)
    if (p && q) result = target === ANSWER_OPTIONS[0] ? [follows(p), fails(q)] : [fails(q), follows(p)]
  } else if (target === ANSWER_OPTIONS[3]) {
    const p = pickPair(chain, pairs, any)
    const q = pickPair(chain, pairs, any)
    result = p && q ? [fails(p), fails(q)] : null
  } else {
    // two relations that together cover every case the chain allows, though neither is certain alone
    const splits = (p: OrientedPair) =>
      RELATION_SYMBOLS.flatMap((r1) =>
        RELATION_SYMBOLS.filter((r2) => r1 !== r2 && !conclusionFollows(p.derived, r1) && !conclusionFollows(p.derived, r2) && coversEveryCase(p.derived, r1, r2)).map((r2): [InequalityRelation, InequalityRelation] => [r1, r2]),
      )
    const p = pickPair(chain, pairs, (x) => splits(x).length > 0)
    if (p) {
      const rels = randomOf(splits(p))
      const swap = Math.random() < 0.5
      result = [spec(p, rels[0]), swap ? { a: p.b, b: p.a, relation: flipRelation(rels[1]) } : spec(p, rels[1])]
    }
  }
  if (!result) return null
  const [I, II] = result
  if (I.a === II.a && I.b === II.b && I.relation === II.relation) return null // the same conclusion twice
  // the finished pair must really give the wanted answer
  return resolveStatementAnswer(chain, I, II) === target ? [I, II] : null
}

/** The chain between two elements of a fork written out with its symbols, e.g. "A > B ≥ C ≥ F". */
export function pathText(chain: ChainDescriptor, a: number, b: number): string {
  const edges = chain.edges as { a: number; b: number; rel: InequalityRelation }[]
  const { nodes, rels } = forkPath(edges, a, b)
  return nodes.map((n, i) => (i < rels.length ? `${chain.elements[n]} ${rels[i]} ` : chain.elements[n])).join('')
}

/** One line of the written explanation: what the chain gives for the pair, and whether the conclusion follows. `asked` is the conclusion as the question writes it, when that differs from the plain form. */
export function verdictLine(name: string, chain: ChainDescriptor, c: ConclusionSpec, asked?: string): string {
  const { elements } = chain
  const d = deriveIn(chain, c.a, c.b)
  const via = chain.edges ? `the statements join them through ${pathText(chain, c.a, c.b)}` : ''
  const what =
    d === 'none'
      ? `${via ? via + ': ' : ''}the symbols between them point both ways, so nothing certain can be said`
      : `${via ? via + ', so ' : ''}the chain gives ${elements[c.a]} ${d} ${elements[c.b]}`
  return `${name}. ${asked ?? `${elements[c.a]} ${c.relation} ${elements[c.b]}`}: ${what} → ${conclusionFollows(d, c.relation) ? 'follows' : 'does not follow'}.`
}

function questionFor(chain: ChainDescriptor, I: ConclusionSpec, II: ConclusionSpec, uniqueSuffix: number): MCQQuestion {
  const { elements, statementsText } = chain
  const answer = resolveStatementAnswer(chain, I, II)
  const term =
    `Statements:
${statementsText}

` +
    `Conclusions:
I. ${elements[I.a]} ${I.relation} ${elements[I.b]}` +
    `
II. ${elements[II.a]} ${II.relation} ${elements[II.b]}`

  return {
    id: `stmt-${uniqueSuffix}-${elements.join('')}`,
    term,
    correctMeaning: answer,
    options: [...ANSWER_OPTIONS],
    hint: `${relationClause(chain, I.a, I.b)} ${relationClause(chain, II.a, II.b)}`,
    explanation: `${verdictLine('I', chain, I)}
${verdictLine('II', chain, II)}
Answer: ${answer}.`,
    explain: {
      clauses: statementsText.split('; '),
      elements,
      relations: chain.relations,
      shared: (chain.blocks ?? []).slice(1).map((b) => b.start),
      conclusions: [I, II].map((c) => ({ a: c.a, b: c.b, relation: c.relation })),
      answer,
    },
  }
}

export type StatementTier = 'easy' | 'medium' | 'hard'

/** Chain length for a plain (non-broken) statement: 3-4 elements (easy) up to 8-10 (hard). */
export function simpleChainLengthFor(tier: StatementTier): number {
  if (tier === 'easy') return randomInt(3, 4)
  if (tier === 'medium') return randomInt(5, 7)
  return randomInt(8, 10)
}

/**
 * Clause sizes for a broken statement: easy is always two 3-element clauses (matching the
 * simplest real exam form); medium is three clauses each mixing 3-4 elements; hard is four
 * clauses each with more than three elements.
 */
export function brokenBlockSizesFor(tier: StatementTier): number[] {
  if (tier === 'easy') return [3, 3]
  if (tier === 'medium') return [randomInt(3, 4), randomInt(3, 4), randomInt(3, 4)]
  return [randomInt(4, 5), randomInt(4, 5), randomInt(4, 5), randomInt(4, 5)]
}

export const STATEMENT_TIERS: StatementTier[] = ['easy', 'medium', 'hard']

/**
 * The correct answer for each of `count` questions, shuffled so that every one of the five options is correct equally often
 * (the counts differ by at most one when `count` is not a multiple of five, the extra ones going to randomly chosen options).
 */
export function balancedAnswers(count: number): (typeof ANSWER_OPTIONS)[number][] {
  const out: (typeof ANSWER_OPTIONS)[number][] = []
  for (let i = 0; i < count - (count % ANSWER_OPTIONS.length); i++) out.push(ANSWER_OPTIONS[i % ANSWER_OPTIONS.length])
  out.push(...shuffle([...ANSWER_OPTIONS]).slice(0, count % ANSWER_OPTIONS.length))
  return shuffle(out)
}

/**
 * "Statements & Conclusions" (coded inequality) questions: a chain of elements linked by >,
 * ≥, =, ≤, < is given, followed by two conclusions comparing some pair of elements from it.
 * About two-thirds of questions instead give a "broken" statement — several separate clauses
 * each sharing one linking element with the next, e.g. "L ≤ M < N; O ≥ P = N" — which must be
 * spliced together before the same transitivity rules apply. The answer is always one of the
 * five standard options (only I / only II / either / neither / both), matching the fixed
 * answer key used for this question type in exams like SBI PO Mains, and the five options are
 * correct equally often in a session (see `balancedAnswers`). 'mixed' picks a tier
 * independently for each question rather than blending the ranges together.
 */
export function generateStatementConclusionQuestions(difficulty: StatementConclusionDifficulty, count: number): MCQQuestion[] {
  const seen = new Set<string>()
  const questions: MCQQuestion[] = []
  let attempts = 0
  for (const target of balancedAnswers(count)) {
    // a chain that cannot give this answer (e.g. no ≥ link for "either") is simply replaced by another
    for (let tries = 0; tries < 200; tries++) {
      attempts++
      const tier = difficulty === 'mixed' ? STATEMENT_TIERS[randomInt(0, STATEMENT_TIERS.length - 1)] : difficulty
      const chain = Math.random() < 2 / 3 ? buildBrokenChain(brokenBlockSizesFor(tier)) : buildSimpleChain(simpleChainLengthFor(tier))
      const conclusions = conclusionsFor(target, chain)
      if (!conclusions) continue
      const question = questionFor(chain, conclusions[0], conclusions[1], attempts)
      if (seen.has(question.term)) continue
      seen.add(question.term)
      questions.push(question)
      break
    }
  }
  return shuffle(questions)
}

export type PercentDegreeDirection = 'percent-to-degree' | 'degree-to-percent' | 'mixed'

/** Limits the conversions asked: only those whose percentage (or whose degrees) lie between `from` and `to`, both included. */
export interface PercentDegreeRange {
  by: 'percent' | 'degrees'
  /** Leave out, or null, for no lower limit. */
  from?: number | null
  /** Leave out, or null, for no upper limit. */
  to?: number | null
}

/** True when a conversion falls inside the range (a range of nothing admits everything). */
export function inPercentDegreeRange(percent: number, degrees: number, range?: PercentDegreeRange): boolean {
  if (!range) return true
  const value = range.by === 'percent' ? percent : degrees
  const eps = 1e-9
  if (range.from != null && value < range.from - eps) return false
  if (range.to != null && value > range.to + eps) return false
  return true
}

/** 5%-step percentages (5, 10, ..., 100) — every one converts to a whole number of degrees. */
const WHOLE_DEGREE_PERCENTAGES = Array.from({ length: 20 }, (_, i) => (i + 1) * 5)

/** Extra, less-predictable percentages (including some over 100%) that convert to a one-decimal-place number of degrees, so the game isn't just "multiply by 3.6" on round numbers. */
const EXTRA_PERCENTAGES = [1, 2, 1.5, 2.5, 3, 12, 22, 16, 27, 21, 28, 24, 108, 72, 36]

const PERCENT_DEGREE_VALUES = [...WHOLE_DEGREE_PERCENTAGES, ...EXTRA_PERCENTAGES]

/**
 * Conversions that start from a whole number of degrees and do not give a tidy percentage: 42° = 11⅔% and 48° = 13⅓%.
 * The percentage is kept exact (35/3 and 40/3) and written as a mixed fraction; a typed answer to 2 decimals (11.67, 13.33) is accepted.
 */
const FRACTIONAL_PERCENT_DEGREES = [
  { degrees: 42, percent: 35 / 3, percentLabel: '11⅔' },
  { degrees: 48, percent: 40 / 3, percentLabel: '13⅓' },
]

/** Rounds to 1 decimal place and drops a trailing ".0" so whole results print as e.g. "36" rather than "36.0". */
export function formatPercentDegreeNumber(value: number): string {
  const rounded = Math.round(value * 10) / 10
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1)
}

/** Every percentage this game can ask about, paired with its exact degree conversion — the same pool generatePercentDegreeQuestions draws from, sorted for a reference table. */
export function getPercentDegreeConversions(): { percent: number; degrees: number; percentLabel: string; degreesLabel: string }[] {
  const tidy = PERCENT_DEGREE_VALUES.map((percent) => {
    const degrees = Math.round(percent * 3.6 * 10) / 10
    return { percent, degrees, percentLabel: formatPercentDegreeNumber(percent), degreesLabel: formatPercentDegreeNumber(degrees) }
  })
  const fractional = FRACTIONAL_PERCENT_DEGREES.map((c) => ({ percent: c.percent, degrees: c.degrees, percentLabel: c.percentLabel, degreesLabel: String(c.degrees) }))
  return [...tidy, ...fractional].sort((a, b) => a.percent - b.percent)
}

/**
 * Percentage <-> degree conversions for pie-chart-style questions: a full circle is 360deg =
 * 100%, so 1% = 3.6deg. Most percentages here are 5%-steps, which convert to a whole number of
 * degrees; a smaller set of less-predictable percentages (including a few over 100%) convert
 * to one-decimal-place degrees instead, so answers aren't always a round number.
 */
export function generatePercentDegreeQuestions(direction: PercentDegreeDirection, count: number, range?: PercentDegreeRange): Question[] {
  const directions: ('percent-to-degree' | 'degree-to-percent')[] = direction === 'mixed' ? ['percent-to-degree', 'degree-to-percent'] : [direction]
  const pool: Question[] = []
  // With a range set, every whole and half percentage inside it is asked (1 to 10 gives 1, 1.5, 2, ... 10), not just the fixed list
  const limited = !!range && (range.from != null || range.to != null)
  const values = limited ? [...new Set([...PERCENT_DEGREE_VALUES, ...Array.from({ length: 200 }, (_, i) => (i + 1) / 2)])].sort((a, b) => a - b) : PERCENT_DEGREE_VALUES
  for (const percent of values) {
    const degrees = Math.round(percent * 3.6 * 10) / 10
    if (!inPercentDegreeRange(percent, degrees, range)) continue
    const percentText = formatPercentDegreeNumber(percent)
    const degreesText = formatPercentDegreeNumber(degrees)
    for (const dir of directions) {
      pool.push(
        dir === 'percent-to-degree'
          ? { id: `p2d-${percent}`, prompt: `${percentText}%`, answer: degrees, displayAnswer: `${degreesText}°` }
          : { id: `d2p-${percent}`, prompt: `${degreesText}°`, answer: percent, displayAnswer: `${percentText}%` },
      )
    }
  }
  for (const c of FRACTIONAL_PERCENT_DEGREES) {
    if (!inPercentDegreeRange(c.percent, c.degrees, range)) continue
    const exact = `1% = 3.6°, so ${c.degrees}° = ${c.degrees} ÷ 3.6 = ${c.percentLabel}% = ${(Math.round(c.percent * 100) / 100).toFixed(2)}%`
    for (const dir of directions) {
      pool.push(
        dir === 'percent-to-degree'
          ? { id: `p2d-${c.degrees}deg`, prompt: `${c.percentLabel}%`, answer: c.degrees, displayAnswer: `${c.degrees}°`, note: exact }
          : { id: `d2p-${c.degrees}deg`, prompt: `${c.degrees}°`, answer: c.percent, displayAnswer: `${c.percentLabel}% (${(Math.round(c.percent * 100) / 100).toFixed(2)}%)`, note: `${exact}. Type the answer to 2 decimals.` },
      )
    }
  }
  const shuffled = shuffle(pool)
  return count >= shuffled.length ? shuffled : shuffled.slice(0, count)
}
