import type { Question } from './types'
import { between, chance, collect, pick, qid } from './mentalMath'

/**
 * Series Warm-up: instant recognition of the standard number series. Five terms are shown; type the next one.
 *
 * A series is only used when every pattern in our family list (all offsets, plus ×m + c recurrences, add-the-previous-two
 * and degree-3 polynomial fits) that reproduces the shown terms predicts the same next term — so the answer is unique.
 */

export type SeriesWarmupDifficulty = 'easy' | 'medium' | 'hard' | 'mixed'
type Level = 'easy' | 'medium' | 'hard'

const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97]
const sum = (n: number, f: (j: number) => number) => {
  let s = 0
  for (let j = 1; j <= n; j++) s += f(j)
  return s
}
const fact = (k: number): number => (k <= 1 ? 1 : k * fact(k - 1))
/** 146 -> 1 + 4 + 6 = 11 */
const digitSum = (n: number): number => [...String(n)].reduce((a, d) => a + Number(d), 0)

interface Family {
  id: string
  level: Level
  label: string
  f: (k: number) => number
  start: [number, number]
  /** How the rule reads, used in the worked note: "k² for k = 4, 5, 6 …" */
  rule: string
}

const FAMILIES: Family[] = [
  { id: 'sq', level: 'easy', label: 'squares', f: (k) => k * k, start: [2, 9], rule: 'k²' },
  { id: 'cu', level: 'easy', label: 'cubes', f: (k) => k ** 3, start: [2, 6], rule: 'k³' },
  { id: 'tri', level: 'easy', label: 'triangular numbers', f: (k) => (k * (k + 1)) / 2, start: [2, 9], rule: 'k(k+1)/2' },
  { id: 'p2', level: 'easy', label: 'powers of 2', f: (k) => 2 ** k, start: [1, 7], rule: '2ᵏ' },
  { id: 'p3', level: 'easy', label: 'powers of 3', f: (k) => 3 ** k, start: [1, 5], rule: '3ᵏ' },
  { id: 'pr', level: 'easy', label: 'primes', f: (k) => PRIMES[k], start: [0, 8], rule: 'the k-th prime' },
  { id: 'sqp1', level: 'easy', label: 'squares plus 1', f: (k) => k * k + 1, start: [2, 9], rule: 'k² + 1' },
  { id: 'sqm1', level: 'easy', label: 'squares minus 1', f: (k) => k * k - 1, start: [2, 9], rule: 'k² − 1' },
  { id: 'n2pn', level: 'easy', label: 'n² + n', f: (k) => k * k + k, start: [1, 8], rule: 'k² + k' },
  { id: 'n2mn', level: 'easy', label: 'n² − n', f: (k) => k * k - k, start: [2, 9], rule: 'k² − k' },
  { id: 'k2k', level: 'easy', label: 'k × (k + 2)', f: (k) => k * (k + 2), start: [1, 8], rule: 'k(k+2)' },
  { id: 'cup1', level: 'medium', label: 'cubes plus 1', f: (k) => k ** 3 + 1, start: [2, 6], rule: 'k³ + 1' },
  { id: 'cum1', level: 'medium', label: 'cubes minus 1', f: (k) => k ** 3 - 1, start: [2, 6], rule: 'k³ − 1' },
  { id: 'c3pk', level: 'medium', label: 'k³ + k', f: (k) => k ** 3 + k, start: [1, 6], rule: 'k³ + k' },
  { id: 'c3mk', level: 'medium', label: 'k³ − k', f: (k) => k ** 3 - k, start: [2, 6], rule: 'k³ − k' },
  { id: 'prsq', level: 'medium', label: 'squares of primes', f: (k) => PRIMES[k] ** 2, start: [0, 6], rule: '(k-th prime)²' },
  { id: 'fact', level: 'medium', label: 'factorials', f: (k) => fact(k), start: [1, 4], rule: 'k!' },
  { id: 'k3', level: 'medium', label: 'k(k+1)(k+2)', f: (k) => k * (k + 1) * (k + 2), start: [1, 5], rule: 'k(k+1)(k+2)' },
  { id: 'cumsq', level: 'medium', label: 'running total of squares', f: (k) => sum(k, (j) => j * j), start: [1, 3], rule: '1² + 2² + … + k²' },
  { id: 'cumpr', level: 'medium', label: 'running total of primes', f: (k) => sum(k, (j) => PRIMES[j - 1]), start: [1, 5], rule: 'sum of the first k primes' },
  { id: 'cumcu', level: 'medium', label: 'running total of cubes', f: (k) => sum(k, (j) => j ** 3), start: [1, 3], rule: '1³ + 2³ + … + k³' },
  { id: 'sqs', level: 'medium', label: 'sum of consecutive squares', f: (k) => k * k + (k + 1) * (k + 1), start: [0, 6], rule: 'k² + (k+1)²' },
  { id: 'k4', level: 'hard', label: 'fourth powers', f: (k) => k ** 4, start: [2, 5], rule: 'k⁴' },
  { id: 'p2pk', level: 'hard', label: '2ᵏ + k', f: (k) => 2 ** k + k, start: [2, 6], rule: '2ᵏ + k' },
  { id: 'p2mk', level: 'hard', label: '2ᵏ − k', f: (k) => 2 ** k - k, start: [2, 6], rule: '2ᵏ − k' },
  { id: 'prpr', level: 'hard', label: 'products of consecutive primes', f: (k) => PRIMES[k] * PRIMES[k + 1], start: [0, 6], rule: 'pₖ × pₖ₊₁' },
  { id: 'c3p2', level: 'hard', label: 'k³ + k²', f: (k) => k ** 3 + k * k, start: [1, 5], rule: 'k³ + k²' },
  { id: 'factp1', level: 'hard', label: 'factorial plus 1', f: (k) => fact(k) + 1, start: [1, 4], rule: 'k! + 1' },
  { id: 'k2k1', level: 'hard', label: 'k² × (k + 1)', f: (k) => k * k * (k + 1), start: [1, 5], rule: 'k²(k+1)' },
]

// ---------- hypotheses: every pattern that could explain a list of terms ----------

type Predictor = (t: number[]) => number | null

function allHypotheses(): Predictor[] {
  const out: Predictor[] = []
  for (const fam of FAMILIES) {
    for (let o = 0; o <= 14; o++) {
      out.push((t) => {
        const f = (k: number) => {
          try {
            return fam.f(k)
          } catch {
            return NaN
          }
        }
        for (let i = 0; i < t.length; i++) if (f(o + i) !== t[i]) return null
        const next = f(o + t.length)
        return Number.isFinite(next) ? next : null
      })
    }
  }
  for (let m = 1; m <= 6; m++) {
    for (let c = -9; c <= 12; c++) {
      out.push((t) => {
        for (let i = 0; i + 1 < t.length; i++) if (m * t[i] + c !== t[i + 1]) return null
        return m * t[t.length - 1] + c
      })
    }
  }
  // add the previous two terms (optionally plus a constant)
  for (let c = 0; c <= 5; c++) {
    out.push((t) => {
      for (let i = 2; i < t.length; i++) if (t[i - 1] + t[i - 2] + c !== t[i]) return null
      return t[t.length - 1] + t[t.length - 2] + c
    })
  }
  // each term = a × the previous + b × the one before (+ c): 3, 8, 19, 46, 111, 268 (2 × previous + the one before)
  for (const a of [1, 2, 3]) {
    for (const b of [1, 2, 3]) {
      for (let c = 0; c <= 2; c++) {
        out.push((t) => {
          if (t.length < 4) return null
          for (let i = 2; i < t.length; i++) if (a * t[i - 1] + b * t[i - 2] + c !== t[i]) return null
          return a * t[t.length - 1] + b * t[t.length - 2] + c
        })
      }
    }
  }
  // t(n+1) = n·t(n) + c
  for (let c = 0; c <= 3; c++) {
    out.push((t) => {
      for (let i = 0; i + 1 < t.length; i++) if ((i + 1) * t[i] + c !== t[i + 1]) return null
      return t.length * t[t.length - 1] + c
    })
  }
  // add (or subtract) the sum of the digits of the previous term
  for (const sign of [1, -1]) {
    out.push((t) => {
      for (let i = 0; i + 1 < t.length; i++) if (t[i] + sign * digitSum(t[i]) !== t[i + 1]) return null
      return t[t.length - 1] + sign * digitSum(t[t.length - 1])
    })
  }
  // polynomials of degree ≤ 3 through every shown term
  out.push((t) => {
    if (t.length < 5) return null
    let row = t.slice()
    const lasts: number[] = [row[row.length - 1]]
    for (let d = 0; d < 4; d++) {
      row = row.slice(1).map((v, i) => v - row[i])
      lasts.push(row[row.length - 1])
    }
    if (row.some((v) => v !== 0)) return null
    return lasts.reduce((a, b) => a + b, 0)
  })
  return out
}
const HYPS = allHypotheses()

const predictions = (terms: number[]): Set<number> => {
  const s = new Set<number>()
  for (const h of HYPS) {
    const p = h(terms)
    if (p !== null) s.add(p)
  }
  return s
}

// ---------- building a question ----------

const LEVEL_FAMS: Record<Level, Family[]> = {
  easy: FAMILIES.filter((f) => f.level === 'easy'),
  medium: FAMILIES.filter((f) => f.level !== 'hard'),
  hard: FAMILIES.filter((f) => f.level !== 'easy'),
}

function describe(fam: Family, k0: number, terms: number[], answer: number): string {
  // the prime families index from 0 internally, but people count primes from 1 (2 is the 1st prime)
  const shift = fam.id === 'prsq' || fam.id === 'prpr' ? 1 : 0
  const ks = terms.map((_, i) => k0 + i + shift)
  const nextK = k0 + terms.length + shift
  return `${fam.label[0].toUpperCase()}${fam.label.slice(1)}: ${fam.rule}${fam.id === 'pr' ? '' : ` for k = ${ks.join(', ')}`} → ${terms.join(', ')}.\nNext: k = ${nextK} gives ${answer}.`
}

function fromFamily(level: Level): Question | null {
  const fam = pick(LEVEL_FAMS[level])
  const k0 = between(fam.start[0], fam.start[1])
  const terms = Array.from({ length: 5 }, (_, i) => fam.f(k0 + i))
  const answer = fam.f(k0 + 5)
  return finalise(terms, answer, describe(fam, k0, terms, answer))
}

function fromRecurrence(level: Level): Question | null {
  const kind = pick(level === 'hard' ? (['mul', 'fibc', 'nmul', 'two', 'two'] as const) : (['mul', 'fib', 'two'] as const))
  const terms: number[] = []
  let note = ''
  if (kind === 'mul') {
    const m = between(2, level === 'hard' ? 5 : 4)
    const c = between(level === 'hard' ? -5 : -3, level === 'hard' ? 9 : 6)
    let t = between(1, 8)
    for (let i = 0; i < 6; i++) {
      terms.push(t)
      t = m * t + c
    }
    note = `Each term = previous × ${m} ${c < 0 ? '−' : '+'} ${Math.abs(c)}: ${terms.slice(0, 5).join(', ')} → next ${terms[5]}.`
  } else if (kind === 'two') {
    // a × previous + b × the one before: the first two terms look unrelated, the rule starts from the third
    const [a, b] = pick([[2, 1], [2, 1], [3, 1], [1, 2], [3, 2]] as const)
    terms.push(between(1, 5), between(2, 9))
    for (let i = 2; i < 6; i++) terms.push(a * terms[i - 1] + b * terms[i - 2])
    const part = (m: number, w: string) => (m === 1 ? w : `${m} × ${w}`)
    note = `Each term = ${part(a, 'the previous term')} + ${part(b, 'the term before that')}: ${terms[2]} = ${a} × ${terms[1]} + ${b} × ${terms[0]}, ${terms[3]} = ${a} × ${terms[2]} + ${b} × ${terms[1]}, … → next ${terms[5]}.`
  } else if (kind === 'fib' || kind === 'fibc') {
    const c = kind === 'fibc' ? between(1, 3) : 0
    let a = between(1, 6)
    let b = between(2, 9)
    for (let i = 0; i < 6; i++) {
      terms.push(a)
      ;[a, b] = [b, a + b + c]
    }
    note = `Each term = sum of the previous two${c ? ` + ${c}` : ''}: ${terms.slice(0, 5).join(', ')} → next ${terms[5]}.`
  } else {
    const c = between(0, 2)
    let t = between(1, 3)
    for (let i = 0; i < 6; i++) {
      terms.push(t)
      t = (i + 1) * t + c
    }
    note = `Term(n+1) = n × term(n) + ${c}: ${terms.slice(0, 5).join(', ')} → next ${terms[5]}.`
  }
  return finalise(terms.slice(0, 5), terms[5], note)
}

/** Two interleaved series: positions 1, 3, 5, 7 follow one rule and 2, 4, 6, 8 another. */
function interleaved(): Question | null {
  const sub = (): { f: (i: number) => number; text: string } => {
    const kind = pick(['arith', 'arith', 'sq', 'geo'] as const)
    if (kind === 'arith') {
      const a = between(2, 20)
      const d = between(2, 9)
      return { f: (i) => a + d * i, text: `+${d} each time` }
    }
    if (kind === 'sq') {
      const k = between(2, 6)
      return { f: (i) => (k + i) ** 2, text: 'consecutive squares' }
    }
    const a = between(2, 6)
    const r = pick([2, 3])
    return { f: (i) => a * r ** i, text: `×${r} each time` }
  }
  const A = sub()
  const B = sub()
  const terms: number[] = []
  for (let i = 0; i < 8; i++) terms.push(i % 2 === 0 ? A.f(i / 2) : B.f((i - 1) / 2))
  const shown = terms.slice(0, 7)
  const answer = terms[7]
  // alternative explanations must not disagree; the interleaved reading itself is the intended one
  const preds = predictions(shown)
  preds.delete(answer)
  if (preds.size > 0 || terms.some((t) => t > 99999 || t < 1)) return null
  // the two halves must be different rules, or it is just one ordinary series
  if (A.text === B.text) return null
  return {
    id: qid('sw'),
    prompt: shown.join(', '),
    answer,
    displayAnswer: String(answer),
    note: `Two series are interleaved.\n1st, 3rd, 5th, 7th terms: ${[0, 2, 4, 6].map((i) => terms[i]).join(', ')} (${A.text}).\n2nd, 4th, 6th terms: ${[1, 3, 5].map((i) => terms[i]).join(', ')} (${B.text}) → next ${answer}.`,
  }
}

/**
 * Each term is the previous one plus (or minus) the sum of ITS digits: 124, 131, 136, 146, 157, 170 (124 + 1+2+4 = 131 …).
 * The gaps (7, 5, 10, 11, 13) look random until you check the digits. Shown either as "type the next term" or, as in the exam,
 * with one term missing from the middle: 124, 131, 136, ?, 157, 170.
 */
function digitSumSeries(level: Level): Question | null {
  const sign = level === 'hard' && chance(0.35) ? -1 : 1
  const start = sign === 1 ? between(level === 'hard' ? 120 : 100, level === 'hard' ? 4800 : 700) : between(300, 9000)
  const terms: number[] = [start]
  for (let i = 0; i < 6; i++) terms.push(terms[i] + sign * digitSum(terms[i]))
  if (terms.some((t) => t < 1 || t > 99999)) return null
  const verb = sign === 1 ? 'plus' : 'minus'
  const step = (a: number, b: number) => `${a} ${sign === 1 ? '+' : '−'} ${digitSum(a)} = ${b}   (digits of ${a}: ${[...String(a)].join(' + ')} = ${digitSum(a)})`
  const hint = `The terms ${sign === 1 ? 'grow' : 'fall'} slowly by uneven amounts, so check whether each change is the digit sum of the term before it.`

  if (chance(0.6)) {
    // one term hidden from the middle of six
    const shown = terms.slice(0, 6)
    const hidden = between(2, 3)
    const answer = shown[hidden]
    // a different value in the gap must not also fit the series under any other rule we know
    const lo = Math.min(shown[hidden - 1], shown[hidden + 1])
    const hi = Math.max(shown[hidden - 1], shown[hidden + 1])
    for (let v = lo; v <= hi; v++) {
      if (v === answer) continue
      const alt = shown.slice(0, hidden).concat([v], shown.slice(hidden + 1, 5))
      if (predictions(alt).has(shown[5])) return null
    }
    if (new Set(shown).size < 6) return null
    const prompt = shown.map((t, i) => (i === hidden ? '?' : String(t))).join(', ')
    return {
      id: qid('sw'),
      prompt,
      answer,
      displayAnswer: String(answer),
      promptSuffix: '',
      answerHint: 'missing?',
      reviewJoiner: ' → missing term ',
      note: `${hint}\nEach term = previous ${verb} the sum of its digits.\n${shown
        .slice(0, 5)
        .map((t, i) => `${step(t, shown[i + 1])}${i + 1 === hidden ? '  ← the missing term' : ''}`)
        .join('\n')}`,
    }
  }
  const shown = terms.slice(0, 5)
  return finalise(shown, terms[5], `${hint}\nEach term = previous ${verb} the sum of its digits.\n${shown.map((t, i) => step(t, terms[i + 1])).join('\n')}`)
}

function finalise(terms: number[], answer: number, note: string): Question | null {
  if (terms.some((t) => !Number.isFinite(t) || t < 1 || t > 99999) || !Number.isFinite(answer) || answer < 1 || answer > 99999) return null
  if (new Set(terms).size < 4) return null
  const preds = predictions(terms)
  if (preds.size !== 1 || !preds.has(answer)) return null
  return { id: qid('sw'), prompt: terms.join(', '), answer, displayAnswer: String(answer), note }
}

function make(level: Level): Question | null {
  if (level === 'easy') return fromFamily('easy')
  if (level === 'medium') {
    const m = Math.random()
    if (m < 0.15) return digitSumSeries('medium')
    return m < 0.35 ? fromRecurrence('medium') : fromFamily('medium')
  }
  const r = Math.random()
  if (r < 0.18) return digitSumSeries('hard')
  if (r < 0.4) return interleaved()
  if (r < 0.55) return fromRecurrence('hard')
  return fromFamily('hard')
}

export function generateSeriesWarmupQuestions(difficulty: SeriesWarmupDifficulty, count: number): Question[] {
  let i = 0
  return collect(count, () => make(difficulty === 'mixed' ? (['easy', 'medium', 'hard'] as Level[])[i++ % 3] : difficulty))
}
