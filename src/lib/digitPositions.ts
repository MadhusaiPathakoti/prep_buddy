import type { MCQQuestion } from './generators'
import { createRng, randomSeed, type Rng } from './mocks/rng'

/**
 * Digit Positions (SBI / IBPS Prelims style): the digits of a number are rearranged within the number, then a question is asked
 * about the new number's positions.
 *
 *   "If the digits of the number '73682945' are arranged in descending order within the number, then which of the following is the
 *    smallest four-digit number that can be formed using the digits at the 1st, 4th, 6th, and 8th position from the left end?"
 *
 * Rules fixed by this game so that every question has exactly one answer:
 *  - the digits of a number are all different (so "the digit at a position" and "a digit that stays put" are never in doubt);
 *  - positions always refer to the NEW number, counted from the end the question names;
 *  - the digits chosen for a number never include 0, so "smallest k-digit number" never needs a leading zero;
 *  - "arranged among themselves" (hard): only the digits at the odd (or even) positions are sorted; the others do not move.
 * Answers are computed from an explicit spec; `scripts/verify-digit-positions.ts` re-derives each from the question text by brute force.
 */

export type PositionDifficulty = 'easy' | 'medium' | 'hard' | 'mixed'
export type PositionQType = 'mixed' | 'form' | 'same'
type Level = 'easy' | 'medium' | 'hard'

export type Order = 'ascending' | 'descending'
export type Scope = 'all' | 'odd' | 'even'
export type FormKind = 'smallest' | 'largest' | 'second smallest' | 'second largest' | 'difference'
export type Ask = { t: 'form'; kind: FormKind; k: number; from: 'left' | 'right'; positions: number[] } | { t: 'same'; what: 'count' | 'sum' }

export interface PositionSpec {
  digits: number[]
  scope: Scope
  order: Order
  ask: Ask
}

// ---------- the engine ----------

/** The number after the rearrangement: all the digits sorted, or only those at the odd (or even) positions. */
export function rearrange(digits: number[], scope: Scope, order: Order): number[] {
  const cmp = (a: number, b: number) => (order === 'ascending' ? a - b : b - a)
  if (scope === 'all') return digits.slice().sort(cmp)
  const out = digits.slice()
  const idx = digits.map((_, i) => i).filter((i) => (scope === 'odd' ? i % 2 === 0 : i % 2 === 1))
  const sorted = idx.map((i) => digits[i]).sort(cmp)
  idx.forEach((i, k) => {
    out[i] = sorted[k]
  })
  return out
}

/** The 1-based places, counted from the left, that a question's positions point at. */
export const leftPlaces = (positions: number[], from: 'left' | 'right', len: number): number[] => positions.map((p) => (from === 'left' ? p : len - p + 1))

/** Smallest / largest / second smallest / second largest arrangement of distinct non-zero digits. */
export function formed(digits: number[], kind: Exclude<FormKind, 'difference'>): number {
  const asc = digits.slice().sort((a, b) => a - b)
  const desc = asc.slice().reverse()
  const swapLast = (d: number[]) => {
    const c = d.slice()
    ;[c[c.length - 1], c[c.length - 2]] = [c[c.length - 2], c[c.length - 1]]
    return c
  }
  const chosen = kind === 'smallest' ? asc : kind === 'largest' ? desc : kind === 'second smallest' ? swapLast(asc) : swapLast(desc)
  return Number(chosen.join(''))
}

// ---------- wording ----------

function ordinal(n: number): string {
  const m100 = n % 100
  if (m100 >= 11 && m100 <= 13) return `${n}th`
  return `${n}${({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th'}`
}

const WORDS = ['', '', 'two', 'three', 'four', 'five']

const listOf = (ps: number[]): string => {
  const o = ps.map(ordinal)
  return o.length === 2 ? `${o[0]} and ${o[1]}` : `${o.slice(0, -1).join(', ')}, and ${o[o.length - 1]}`
}

const scopeText = (num: string, scope: Scope, order: Order): string =>
  scope === 'all'
    ? `the digits of the number '${num}' are arranged in ${order} order within the number`
    : `the digits at the ${scope} positions of the number '${num}' are arranged among themselves in ${order} order, while the other digits stay where they are`

const askText = (a: Ask): string => {
  if (a.t === 'same') return a.what === 'count' ? 'how many digits remain at the same position as in the original number' : 'what is the sum of the digits that remain at the same position as in the original number'
  const where = `using the digits at the ${listOf(a.positions)} position from the ${a.from} end`
  if (a.kind === 'difference') return `what is the difference between the largest and the smallest ${WORDS[a.k]}-digit numbers that can be formed ${where}`
  return `which of the following is the ${a.kind} ${WORDS[a.k]}-digit number that can be formed ${where}`
}

export function stemOf(spec: PositionSpec): string {
  return `If ${scopeText(spec.digits.join(''), spec.scope, spec.order)}, then ${askText(spec.ask)}?`
}

// ---------- building one question ----------

const spaced = (d: number[]) => d.join(' ')

interface Built {
  spec: PositionSpec
  stem: string
  options: string[]
  answer: number
  explanation: string
  hint: string
}

const NUM_HINT = 'Write the new number out with its places under it (1st, 2nd, …). Pick the digits at the places asked for, then sort just those digits.'

/** Numbers close to a value (multiples of `step` away), the right one included, in increasing order. */
function nearNumbers(rng: Rng, correct: number, step: number, lowest: number): { options: string[]; answer: number } | null {
  const pool = [-4, -3, -2, -1, 1, 2, 3, 4].map((m) => correct + m * step).filter((v) => v >= lowest && v !== correct)
  if (pool.length < 4) return null
  const nums = [correct, ...rng.shuffle(pool).slice(0, 4)].sort((a, b) => a - b)
  return { options: nums.map(String), answer: nums.indexOf(correct) }
}

function formOptions(rng: Rng, correct: number, k: number, traps: number[], chosen: number[]): { options: string[]; answer: number } | null {
  const valid = (v: number) => Number.isInteger(v) && v >= 10 ** (k - 1) && v < 10 ** k && v !== correct
  const out: number[] = []
  const add = (v: number) => {
    if (valid(v) && !out.includes(v) && out.length < 4) out.push(v)
  }
  // the usual mistakes first, then other arrangements of the same digits (the closest to the right answer are the most tempting)
  rng.shuffle([...new Set(traps)]).slice(0, 3).forEach(add)
  const perms: number[] = []
  const rec = (rest: number[], acc: number[]) => {
    if (!rest.length) perms.push(Number(acc.join('')))
    for (let i = 0; i < rest.length; i++) rec([...rest.slice(0, i), ...rest.slice(i + 1)], [...acc, rest[i]])
  }
  rec(chosen, [])
  perms.sort((x, y) => Math.abs(x - correct) - Math.abs(y - correct)).forEach(add)
  rng.shuffle(traps).forEach(add)
  // last resort: change one digit of the right answer
  for (let tries = 0; out.length < 4 && tries < 60; tries++) {
    const t = String(correct).split('')
    const at = rng.int(0, k - 1)
    t[at] = String(rng.int(at === 0 ? 1 : 0, 9))
    add(Number(t.join('')))
  }
  if (out.length < 4) return null
  const nums = [correct, ...out].sort((x, y) => x - y)
  return { options: nums.map(String), answer: nums.indexOf(correct) }
}

const LENGTH: Record<Level, number[]> = { easy: [6], medium: [7, 8], hard: [8, 9] }

function build(rng: Rng, level: Level, type: PositionQType): Built | null {
  const n = rng.pick(LENGTH[level])
  const digits = rng.sample([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], n)
  const scope: Scope = level === 'hard' && rng.chance(0.5) ? rng.pick(['odd', 'even'] as const) : 'all'
  const order: Order = rng.pick(['ascending', 'descending'] as const)
  const now = rearrange(digits, scope, order)
  if (now.join('') === digits.join('')) return null // nothing moved: no test

  const wantForm = type === 'form' || (type === 'mixed' && rng.chance(level === 'easy' ? 0.8 : 0.65))
  const trail = [`Number: ${spaced(digits)}`, `${scope === 'all' ? `Arranged in ${order} order` : `Digits at the ${scope} positions arranged in ${order} order`}: ${spaced(now)}`]

  if (!wantForm) {
    const what = level === 'easy' || rng.chance(0.55) ? 'count' : 'sum'
    const stay = digits.map((_, i) => i).filter((i) => digits[i] === now[i])
    if (stay.length === 0 && rng.chance(0.8)) return null
    if (what === 'sum' && stay.length === 0) return null
    const spec: PositionSpec = { digits, scope, order, ask: { t: 'same', what } }
    const marks = digits.map((d, i) => `${ordinal(i + 1)}: ${d} → ${now[i]}${digits[i] === now[i] ? ' (same)' : ''}`)
    const value = what === 'count' ? stay.length : stay.reduce((s, i) => s + digits[i], 0)
    const opts = what === 'count' ? nearNumbers(rng, value, 1, 0) : nearNumbers(rng, value, 1, 1)
    if (!opts) return null
    const finish =
      what === 'count'
        ? `${stay.length} digit${stay.length === 1 ? '' : 's'} stay${stay.length === 1 ? 's' : ''} in place${stay.length ? ` (${stay.map((i) => digits[i]).join(', ')})` : ''}.`
        : `The digits that stay in place are ${stay.map((i) => digits[i]).join(', ')}; their sum is ${stay.map((i) => digits[i]).join(' + ')} = ${value}.`
    return { spec, stem: stemOf(spec), ...opts, explanation: `${trail.join('\n')}\nPlace by place (old → new): ${marks.join('; ')}.\n${finish}`, hint: 'Write the old and the new number one under the other and compare them place by place.' }
  }

  const k = level === 'easy' ? 3 : rng.pick([3, 4, 4])
  const from = level === 'easy' || rng.chance(0.6) ? 'left' : 'right'
  const positions = rng.sample(Array.from({ length: n }, (_, i) => i + 1), k).sort((a, b) => a - b)
  const places = leftPlaces(positions, from, n)
  const chosen = places.map((p) => now[p - 1])
  if (chosen.includes(0)) return null
  const kinds: FormKind[] = level === 'easy' ? ['smallest', 'largest'] : level === 'medium' ? ['smallest', 'largest'] : ['smallest', 'largest', 'second smallest', 'second largest', 'difference']
  const kind = rng.pick(kinds)
  const spec: PositionSpec = { digits, scope, order, ask: { t: 'form', kind, k, from, positions } }
  trail.push(`Positions ${positions.map(ordinal).join(', ')} from the ${from} end${from === 'right' ? ` (that is ${places.map(ordinal).join(', ')} from the left)` : ''}: ${chosen.join(', ')}`)

  const small = formed(chosen, 'smallest')
  const large = formed(chosen, 'largest')
  let opts: { options: string[]; answer: number } | null
  let finish: string
  if (kind === 'difference') {
    const value = large - small
    opts = nearNumbers(rng, value, 9, 9)
    finish = `Largest ${WORDS[k]}-digit number: ${large}; smallest: ${small}. ${large} − ${small} = ${value}.`
  } else {
    const value = formed(chosen, kind)
    // the mistakes people make: digits left in the order of their places, the opposite end of the sorting, the places read on the unsorted number, the places counted from the wrong end
    const unsorted = Number(chosen.join(''))
    const wrongNumber = (ps: number[], src: number[]) => formed(ps.map((p) => src[p - 1]), kind === 'second smallest' || kind === 'second largest' ? kind : (kind as 'smallest' | 'largest'))
    const otherEnd = leftPlaces(positions, from === 'left' ? 'right' : 'left', n)
    const traps = [
      unsorted,
      kind === 'smallest' ? large : kind === 'largest' ? small : kind === 'second smallest' ? formed(chosen, 'second largest') : formed(chosen, 'second smallest'),
      kind === 'smallest' ? formed(chosen, 'second smallest') : kind === 'largest' ? formed(chosen, 'second largest') : kind === 'second smallest' ? small : large,
      wrongNumber(places, digits),
      wrongNumber(otherEnd, now),
    ]
    opts = formOptions(rng, value, k, traps, chosen)
    finish = `${kind === 'second smallest' || kind === 'second largest' ? `Arrange ${chosen.slice().sort((a, b) => (kind === 'second smallest' ? a - b : b - a)).join('')}, then swap its last two digits for the ${kind}: ` : kind === 'smallest' ? `Smallest: digits in increasing order: ` : `Largest: digits in decreasing order: `}${value}.`
  }
  if (!opts) return null
  return { spec, stem: stemOf(spec), ...opts, explanation: `${trail.join('\n')}\n${finish}`, hint: NUM_HINT }
}

export interface PositionQuestion extends Built {
  level: Level
}

export function generatePositionQuestions(difficulty: PositionDifficulty, type: PositionQType, count: number, rng: Rng = createRng(randomSeed())): PositionQuestion[] {
  const out: PositionQuestion[] = []
  const seen = new Set<string>()
  for (let n = 0; n < count; n++) {
    const level: Level = difficulty === 'mixed' ? (['easy', 'medium', 'hard'] as Level[])[n % 3] : difficulty
    let got: Built | null = null
    for (let attempt = 0; attempt < 3000 && !got; attempt++) {
      const b = build(rng, level, type)
      if (b && !seen.has(b.spec.digits.join(''))) got = b
    }
    if (!got) throw new Error(`digit positions: could not build a ${level} question`)
    seen.add(got.spec.digits.join(''))
    out.push({ ...got, level })
  }
  return out
}

export function generateDigitPositionQuestions(difficulty: PositionDifficulty, type: PositionQType, count: number): MCQQuestion[] {
  const run = randomSeed().toString(36)
  return generatePositionQuestions(difficulty, type, count).map((q, i) => ({
    id: `digitpos-${run}-${i}`,
    instruction: 'Digit positions',
    term: q.stem,
    termSmall: true,
    correctMeaning: q.options[q.answer],
    options: q.options,
    hint: q.hint,
    explanation: q.explanation,
    noPronounce: true,
  }))
}
