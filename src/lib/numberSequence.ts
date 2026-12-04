import type { MCQQuestion } from './generators'
import { createRng, randomSeed, type Rng } from './mocks/rng'

/**
 * Number Sequence (SBI / IBPS Prelims style): one long row of single-digit numbers, then five questions on it.
 *
 *   "7 8 6 5 4 4 1 2 4 8 7 5 5 4 3 8 8 6 7 7 2 3 5 4 5 6"
 *   "If 3 is added to all the even numbers less than 6, how many even numbers are immediately followed as well as preceded by an odd number?"
 *   "If every fourth digit starting from the left end of the series is dropped, how many even numbers are immediately preceded by an odd number?"
 *   "If all the numbers in the sequence are arranged in ascending order, how many odd numbers are immediately followed by an even number?"
 *   "If 1 is added to all the odd numbers, how many numbers are perfect squares in the new series?"
 *
 * The row uses the digits 1-9 (with repeats), so a changed number can reach 10 or more but never 0 or less. A question may first
 * change the row (add to or subtract from some of the numbers, drop every k-th number, sort, reverse, drop a kind of number) and then
 * ask about the NEW row. Rules fixed so that every question has exactly one answer:
 *  - "even", "odd", "prime" (2, 3, 5, 7, 11 …), "perfect square" (1, 4, 9, 16 …) and "multiple of 3" are judged on the value after any change;
 *  - "immediately preceded / followed by" means the number just to the left / right; the first number has nothing before it, the last nothing after;
 *  - "every k-th number starting from the left (right) end" are the k-th, 2k-th, 3k-th … counted from that end;
 *  - "the first A" and "the last B" mean the leftmost A and the rightmost B.
 * Every answer is computed from an explicit spec; `scripts/verify-number-sequence.ts` re-derives each one from the question text.
 */

export type SeqDifficulty = 'easy' | 'medium' | 'hard' | 'mixed'
export type SeqQType = 'mixed' | 'count' | 'position' | 'between' | 'modified'
type Level = 'easy' | 'medium' | 'hard'

export type NumBase = 'any' | 'even' | 'odd' | 'prime' | 'square' | 'mult3'
export interface NumClass {
  base: NumBase
  lt?: number
  gt?: number
}

export type SeqTransform =
  | { t: 'add'; cls: NumClass; k: number; sign: 1 | -1 }
  | { t: 'dropEvery'; k: number; from: 'left' | 'right' }
  | { t: 'sort'; dir: 'ascending' | 'descending' }
  | { t: 'reverse' }
  | { t: 'dropClass'; cls: NumClass }

export type SeqAsk =
  | { t: 'nb'; cur: NumClass; prev?: NumClass; next?: NumClass }
  | { t: 'cls'; cls: NumClass }
  | { t: 'nth'; from: 'left' | 'right'; n: number }
  | { t: 'sum'; n: number; m: number }
  /** the numbers strictly between the leftmost `a` and the rightmost `b`, all of them or only those of one kind */
  | { t: 'between'; a: number; b: number; cls?: NumClass }

export interface SeqSpec {
  seq: number[]
  transform: SeqTransform | null
  ask: SeqAsk
}

// ---------- the engine ----------

const isPrime = (v: number) => {
  if (v < 2) return false
  for (let d = 2; d * d <= v; d++) if (v % d === 0) return false
  return true
}
const isSquare = (v: number) => v > 0 && Number.isInteger(Math.sqrt(v))

export function inClass(v: number, c: NumClass): boolean {
  const base = c.base === 'any' ? true : c.base === 'even' ? v % 2 === 0 : c.base === 'odd' ? v % 2 === 1 : c.base === 'prime' ? isPrime(v) : c.base === 'square' ? isSquare(v) : v % 3 === 0
  return base && (c.lt === undefined || v < c.lt) && (c.gt === undefined || v > c.gt)
}

export function applyTransform(seq: number[], t: SeqTransform | null): number[] {
  if (!t) return seq
  switch (t.t) {
    case 'add':
      return seq.map((v) => (inClass(v, t.cls) ? v + t.sign * t.k : v))
    case 'dropEvery':
      return t.from === 'left' ? seq.filter((_, i) => (i + 1) % t.k !== 0) : seq.filter((_, i) => (seq.length - i) % t.k !== 0)
    case 'sort':
      return seq.slice().sort((a, b) => (t.dir === 'ascending' ? a - b : b - a))
    case 'reverse':
      return seq.slice().reverse()
    case 'dropClass':
      return seq.filter((v) => !inClass(v, t.cls))
  }
}

/** indices of the numbers of class `cur` whose neighbours are of the required classes */
export function neighbourMatches(seq: number[], a: { cur: NumClass; prev?: NumClass; next?: NumClass }): number[] {
  const out: number[] = []
  seq.forEach((v, i) => {
    if (!inClass(v, a.cur)) return
    if (a.prev && (i === 0 || !inClass(seq[i - 1], a.prev))) return
    if (a.next && (i === seq.length - 1 || !inClass(seq[i + 1], a.next))) return
    out.push(i)
  })
  return out
}

// ---------- wording ----------

const ORD = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh']
const ordinal = (n: number) => {
  const m100 = n % 100
  if (m100 >= 11 && m100 <= 13) return `${n}th`
  return `${n}${({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th'}`
}

const BASE_NOUN: Record<NumBase, [string, string]> = {
  any: ['number', 'numbers'],
  even: ['even number', 'even numbers'],
  odd: ['odd number', 'odd numbers'],
  prime: ['prime number', 'prime numbers'],
  square: ['perfect square', 'perfect squares'],
  mult3: ['multiple of 3', 'multiples of 3'],
}
export const noun = (c: NumClass, plural = false): string => `${BASE_NOUN[c.base][plural ? 1 : 0]}${c.lt !== undefined ? ` less than ${c.lt}` : ''}${c.gt !== undefined ? ` greater than ${c.gt}` : ''}`
const a = (c: NumClass) => `${/^[aeiou]/.test(noun(c)) ? 'an' : 'a'} ${noun(c)}`

const transformText = (t: SeqTransform): string => {
  switch (t.t) {
    case 'add':
      return `${t.k} is ${t.sign > 0 ? 'added to' : 'subtracted from'} all the ${noun(t.cls, true)}`
    case 'dropEvery':
      return `every ${ORD[t.k]} digit starting from the ${t.from} end of the series is dropped`
    case 'sort':
      return `all the numbers in the sequence are arranged in ${t.dir} order from left to right`
    case 'reverse':
      return 'the sequence is written in the reverse order'
    case 'dropClass':
      return `all the ${noun(t.cls, true)} are dropped from the sequence`
  }
}

function askText(k: SeqAsk, changed: boolean): string {
  const where = changed ? 'in the new sequence' : 'in the sequence'
  switch (k.t) {
    case 'nb': {
      const both = k.prev && k.next && k.prev.base === k.next.base && k.prev.lt === k.next.lt && k.prev.gt === k.next.gt
      const cond = both
        ? `immediately followed as well as preceded by ${a(k.prev as NumClass)}`
        : [k.prev ? `immediately preceded by ${a(k.prev)}` : '', k.next ? `immediately followed by ${a(k.next)}` : ''].filter(Boolean).join(' and ')
      return `how many ${noun(k.cur, true)} are ${cond} ${where}`
    }
    case 'cls':
      return `how many numbers are ${noun(k.cls, true)} ${changed ? 'in the new series' : 'in the series'}`
    case 'nth':
      return `which number is ${ordinal(k.n)} from the ${k.from} end of the ${changed ? 'new sequence' : 'sequence'}`
    case 'sum':
      return `what is the sum of the ${ordinal(k.n)} number from the left end and the ${ordinal(k.m)} number from the right end of the ${changed ? 'new sequence' : 'sequence'}`
    case 'between':
      return `how many ${k.cls ? noun(k.cls, true) : 'numbers'} are there between the first ${k.a} and the last ${k.b} ${where}`
  }
}

export function stemOf(spec: SeqSpec): string {
  if (!spec.transform) {
    const t = askText(spec.ask, false)
    return `${t.charAt(0).toUpperCase()}${t.slice(1)}?`
  }
  return `If ${transformText(spec.transform)}, then ${askText(spec.ask, true)}?`
}

// ---------- answers ----------

/** the answer as text, or null when the question cannot be asked of this row */
export function answerOf(row: number[], ask: SeqAsk): string | null {
  switch (ask.t) {
    case 'nb':
      return String(neighbourMatches(row, ask).length)
    case 'cls':
      return String(row.filter((v) => inClass(v, ask.cls)).length)
    case 'nth': {
      const v = ask.from === 'left' ? row[ask.n - 1] : row[row.length - ask.n]
      return v === undefined ? null : String(v)
    }
    case 'sum': {
      const x = row[ask.n - 1]
      const y = row[row.length - ask.m]
      return x === undefined || y === undefined ? null : String(x + y)
    }
    case 'between': {
      const i = row.indexOf(ask.a)
      const j = row.lastIndexOf(ask.b)
      return i < 0 || j < 0 || j - i < 2 ? null : String(row.slice(i + 1, j).filter((v) => !ask.cls || inClass(v, ask.cls)).length)
    }
  }
}

// ---------- building the questions ----------

const LENGTH: Record<Level, [number, number]> = { easy: [18, 20], medium: [22, 25], hard: [26, 30] }

function makeRow(rng: Rng, level: Level): number[] {
  for (;;) {
    const n = rng.int(...LENGTH[level])
    const row = Array.from({ length: n }, () => rng.int(1, 9))
    const evens = row.filter((v) => v % 2 === 0).length
    // enough of both kinds for neighbour questions to matter, and no long runs of one number
    if (evens >= n * 0.38 && evens <= n * 0.62 && !row.some((v, i) => i > 1 && v === row[i - 1] && v === row[i - 2])) return row
  }
}

const SIMPLE: NumClass[] = [{ base: 'even' }, { base: 'odd' }, { base: 'prime' }, { base: 'square' }]
const COUNTABLE: NumClass[] = [{ base: 'even' }, { base: 'odd' }, { base: 'prime' }]
const CHANGEABLE: NumClass[] = [{ base: 'even' }, { base: 'odd' }, { base: 'prime' }, { base: 'even', lt: 6 }, { base: 'odd', gt: 4 }, { base: 'any', lt: 4 }, { base: 'any', gt: 6 }, { base: 'mult3' }]

interface Built {
  spec: SeqSpec
  stem: string
  options: string[]
  answer: number
  hint: string
  explanation: string
}

const show = (r: number[]) => r.join(' ')

/** a number answer with its neighbours in value, in increasing order; 0 reads "None" */
function countOptions(rng: Rng, correct: number): { options: string[]; answer: number } | null {
  // five consecutive counts, the right one at a random place in the list (not always the middle)
  const lo = Math.max(0, correct - Math.floor(rng.next() * 5))
  const nums: number[] = []
  for (let v = lo; v < lo + 5; v++) nums.push(v)
  return { options: nums.map((v) => (v === 0 ? 'None' : String(v))), answer: nums.indexOf(correct) }
}

/** a value answer (a number from the row, or a sum) with other plausible values */
function valueOptions(rng: Rng, correct: number, row: number[]): { options: string[]; answer: number } | null {
  // others lie within 3 of the answer (or are numbers of the row), so the right one is not always the middle value
  const near = [correct - 3, correct - 2, correct - 1, correct + 1, correct + 2, correct + 3, ...row.filter((v) => Math.abs(v - correct) <= 4)].filter((v) => v >= 1 && v !== correct)
  const picked: number[] = []
  for (const v of rng.shuffle([...new Set(near)])) if (picked.length < 4) picked.push(v)
  if (picked.length < 4) return null
  const nums = [...picked, correct].sort((x, y) => x - y)
  return { options: nums.map(String), answer: nums.indexOf(correct) }
}

const transformShort = (t: SeqTransform | null): string => {
  if (!t) return ''
  switch (t.t) {
    case 'add':
      return `${t.sign > 0 ? 'Adding' : 'Subtracting'} ${t.k} ${t.sign > 0 ? 'to' : 'from'} the ${noun(t.cls, true)}`
    case 'dropEvery':
      return `Dropping every ${ORD[t.k]} digit from the ${t.from}`
    case 'sort':
      return `Arranging in ${t.dir} order`
    case 'reverse':
      return 'Reversing the sequence'
    case 'dropClass':
      return `Dropping the ${noun(t.cls, true)}`
  }
}

function build(rng: Rng, row: number[], transform: SeqTransform | null, ask: SeqAsk): Built | null {
  const now = applyTransform(row, transform)
  if (transform && now.join() === row.join()) return null // the change did nothing
  if (ask.t === 'cls' && transform && (transform.t === 'sort' || transform.t === 'reverse')) return null // the order cannot change how many numbers are of a kind
  if (now.length < 12 || now.some((v) => v < 1)) return null
  const ans = answerOf(now, ask)
  if (ans === null) return null
  const spec: SeqSpec = { seq: row, transform, ask }
  const lines = [`Sequence: ${show(row)}`]
  if (transform) lines.push(`${transformShort(transform)}: ${show(now)}`)
  let opts: { options: string[]; answer: number } | null
  let finish: string
  let hint: string
  if (ask.t === 'nb' || ask.t === 'cls') {
    const c = Number(ans)
    if (c === 0 && !rng.chance(0.08)) return null
    if (c > (ask.t === 'cls' ? 14 : 7)) return null
    opts = countOptions(rng, c)
    if (ask.t === 'nb') {
      const m = neighbourMatches(now, ask)
      const marked = now.map((v, i) => (m.includes(i) ? `[${v}]` : String(v))).join(' ')
      finish = `${marked}\nThe numbers in brackets are the ${noun(ask.cur, true)} with the required neighbours: ${c === 0 ? 'none' : c}.`
    } else {
      const marked = now.map((v) => (inClass(v, ask.cls) ? `[${v}]` : String(v))).join(' ')
      finish = `${marked}\nThe numbers in brackets are ${noun(ask.cls, true)}: ${c}.`
    }
    hint = 'Write the new row out first. Then go through it number by number, and for each one that is of the kind asked, look at its left and right neighbours.'
  } else if (ask.t === 'nth') {
    opts = valueOptions(rng, Number(ans), now)
    const idx = ask.from === 'left' ? ask.n : now.length - ask.n + 1
    finish = `The row has ${now.length} numbers, so the ${ordinal(ask.n)} from the ${ask.from} end is the ${ordinal(idx)} from the left: ${ans}.`
    hint = 'Write the row out and number its places. From the right end, the 1st place is the last number.'
  } else if (ask.t === 'sum') {
    opts = valueOptions(rng, Number(ans), now.map((v) => v + 2))
    const y = now.length - ask.m + 1
    finish = `The ${ordinal(ask.n)} from the left is ${now[ask.n - 1]}; the ${ordinal(ask.m)} from the right (the ${ordinal(y)} from the left) is ${now[y - 1]}. ${now[ask.n - 1]} + ${now[y - 1]} = ${ans}.`
    hint = 'Find each number by its place (from its own end), then add.'
  } else {
    const i = now.indexOf(ask.a)
    const j = now.lastIndexOf(ask.b)
    const inside = now.slice(i + 1, j)
    if (Number(ans) > 8 || (Number(ans) === 0 && !rng.chance(0.08))) return null
    opts = countOptions(rng, Number(ans))
    finish = `The first ${ask.a} is at place ${i + 1} and the last ${ask.b} is at place ${j + 1}. Between them (places ${i + 2} to ${j}): ${inside.map((v) => (!ask.cls || inClass(v, ask.cls) ? `[${v}]` : String(v))).join(' ')}${ask.cls ? `
The numbers in brackets are ${noun(ask.cls, true)}: ${ans}.` : `
${inside.length} numbers: ${ans}.`}`
    hint = 'Mark the leftmost A and the rightmost B, then count the numbers strictly between them: the difference of their places minus 1.'
  }
  if (!opts || new Set(opts.options).size !== 5) return null
  return { spec, stem: stemOf(spec), ...opts, hint, explanation: `${lines.join('\n')}\n${finish}` }
}

/** one random question of the wanted kind */
function attempt(rng: Rng, row: number[], kind: 'count' | 'position' | 'between' | 'modified', level: Level): Built | null {
  const hard = level === 'hard'
  const easy = level === 'easy'
  const pickCls = (pool: NumClass[]) => rng.pick(pool)
  const twoSided = (): SeqAsk => {
    const cur = pickCls(COUNTABLE)
    const p = pickCls(COUNTABLE)
    if (!easy && rng.chance(hard ? 0.65 : 0.4)) return rng.chance(0.55) ? { t: 'nb', cur, prev: p, next: p } : { t: 'nb', cur, prev: p, next: pickCls(COUNTABLE) }
    return rng.chance(0.5) ? { t: 'nb', cur, prev: p } : { t: 'nb', cur, next: p }
  }
  if (kind === 'count') return build(rng, row, null, twoSided())
  if (kind === 'between') return build(rng, row, null, { t: 'between', a: rng.int(1, 9), b: rng.int(1, 9), ...(rng.chance(0.8) ? { cls: pickCls(COUNTABLE) } : {}) })
  if (kind === 'position') {
    const n = rng.int(3, Math.min(10, row.length - 4))
    if (rng.chance(0.5)) return build(rng, row, null, { t: 'nth', from: rng.pick(['left', 'right'] as const), n })
    return build(rng, row, null, { t: 'sum', n, m: rng.int(2, Math.min(10, row.length - 4)) })
  }
  // modified: change the row, then ask about the new row
  const kinds: SeqTransform['t'][] = easy ? ['add', 'add', 'dropEvery'] : level === 'medium' ? ['add', 'dropEvery', 'sort', 'reverse', 'dropClass'] : ['add', 'add', 'dropEvery', 'sort', 'dropClass', 'reverse']
  const tk = rng.pick(kinds)
  let t: SeqTransform
  if (tk === 'add') {
    const cls = pickCls(easy ? CHANGEABLE.slice(0, 3) : CHANGEABLE)
    const sign = rng.chance(0.75) ? 1 : -1
    const k = rng.int(1, 3)
    t = { t: 'add', cls, k, sign }
  } else if (tk === 'dropEvery') t = { t: 'dropEvery', k: rng.int(3, 5), from: rng.pick(['left', 'right'] as const) }
  else if (tk === 'sort') t = { t: 'sort', dir: rng.pick(['ascending', 'descending'] as const) }
  else if (tk === 'reverse') t = { t: 'reverse' }
  else t = { t: 'dropClass', cls: pickCls(COUNTABLE) }
  // after a change, the row may hold new kinds of number (perfect squares appear when 1 is added to 3)
  const asks: SeqAsk[] = [twoSided(), twoSided(), { t: 'cls', cls: pickCls(SIMPLE) }]
  if (tk === 'add') asks.push({ t: 'cls', cls: { base: 'square' } }, { t: 'cls', cls: { base: 'prime' } })
  return build(rng, row, t, rng.pick(asks))
}

const KINDS = ['count', 'position', 'between', 'modified'] as const
type Kind = (typeof KINDS)[number]

function plan(rng: Rng, level: Level, type: SeqQType): Kind[] {
  if (type !== 'mixed') return Array<Kind>(5).fill(type)
  return rng.shuffle<Kind>(['count', 'modified', 'modified', rng.pick(['position', 'between'] as const), level === 'easy' ? 'position' : rng.pick(['modified', 'between'] as const)])
}

export interface SeqSet {
  row: number[]
  built: Built[]
}

function buildSet(rng: Rng, level: Level, type: SeqQType, size: number): SeqSet {
  for (let tries = 0; tries < 4000; tries++) {
    const row = makeRow(rng, level)
    const stems = new Set<string>()
    const built: Built[] = []
    let ok = true
    for (const kind of plan(rng, level, type).slice(0, size)) {
      let got: Built | null = null
      for (let t = 0; t < 250 && !got; t++) {
        const b = attempt(rng, row, kind, level)
        if (b && !stems.has(b.stem)) got = b
      }
      if (!got) {
        ok = false
        break
      }
      stems.add(got.stem)
      built.push(got)
    }
    if (ok) return { row, built }
  }
  throw new Error('number sequence: generation failed')
}

const SET_SIZE = 5

/** Sets of five questions, each on its own row. Also the entry point for the verifier. */
export function generateSequenceSets(difficulty: SeqDifficulty, type: SeqQType, count: number, rng: Rng = createRng(randomSeed())): SeqSet[] {
  const sets: SeqSet[] = []
  for (let made = 0; made < count; made += SET_SIZE) {
    const level: Level = difficulty === 'mixed' ? (['easy', 'medium', 'hard'] as Level[])[sets.length % 3] : difficulty
    sets.push(buildSet(rng, level, type, Math.min(SET_SIZE, count - made)))
  }
  return sets
}

export function generateNumberSequenceQuestions(difficulty: SeqDifficulty, type: SeqQType, count: number): MCQQuestion[] {
  const run = randomSeed().toString(36)
  const out: MCQQuestion[] = []
  generateSequenceSets(difficulty, type, count).forEach((set, si) => {
    set.built.forEach((b, qi) => {
      out.push({
        id: `numseq-${run}-${si}-${qi}`,
        instruction: `Number sequence · question ${qi + 1} of ${set.built.length}`,
        context: show(set.row),
        contextBig: true,
        term: b.stem,
        termSmall: true,
        correctMeaning: b.options[b.answer],
        options: b.options,
        hint: b.hint,
        explanation: b.explanation,
        noPronounce: true,
      })
    })
  })
  return out
}
