import type { MCQQuestion } from '../generators'
import { createRng, randomSeed, type Rng } from '../mocks/rng'
import { fracStr, gcd, pickNames, type Frac } from '../mocks/quant/util'
import { determines, rank, satisfied, targetValue, type Eq, type Target } from './linear'

/**
 * Data Sufficiency (SBI PO Prelims and Mains, Data Analysis section). Every statement is turned into linear equations in the
 * unknowns of the question, and the hidden true values satisfy all of them; which statements are sufficient is then worked out
 * exactly (linear.ts), never guessed, so the key always matches the statements.
 *
 * Pre: a question with two statements and the standard five options.
 * Mains: three statements; the answer names every smallest group of statements that is enough ("Either I alone or II and III together").
 */

export type DsLevel = 'pre' | 'mains'
export type DsChoice = DsLevel | 'mixed'

interface Stmt {
  text: string
  /** The equation(s) it gives, as shown in the solution. Empty = it gives no usable relation. */
  math: string
  eqs: Eq[]
}

export interface DsTemplate {
  /** Unknowns, as named in the solution. */
  vars: string[]
  truth: number[]
  /** Facts in the question itself (shown in the stem and used in every check). */
  given?: { text: string; eqs: Eq[] }
  question: string
  target: Target
  answer: (v: Frac) => string
  pool: Stmt[]
}

const ratio = (a: number, b: number): [number, number] => {
  const g = gcd(a, b)
  return [a / g, b / g]
}
const S = (text: string, math: string, ...eqs: Eq[]): Stmt => ({ text, math, eqs })
const eq = (coef: number[], rhs = 0): Eq => ({ coef, rhs })
/** "u − v = d" written with a positive difference. */
const dm = (u: string, v: string, d: number) => (d >= 0 ? `${u} − ${v} = ${d}` : `${v} − ${u} = ${-d}`)

// ------------------------------------------------------------------ templates (two unknowns)

function tplAges2(rng: Rng): DsTemplate {
  const [x, y] = pickNames(rng, 2)
  let a = 0
  let b = 0
  do {
    a = rng.int(18, 48)
    b = a + rng.pick([-12, -10, -8, -6, -5, -4, 4, 5, 6, 8, 10, 12])
  } while (b < 12 || b > 56)
  const pool: Stmt[] = []
  const sum = a + b
  pool.push(S(`The sum of the present ages of ${x} and ${y} is ${sum} years.`, `x + y = ${sum}`, eq([1, 1], sum)))
  const [p, q] = ratio(a, b)
  if (p <= 15 && q <= 15) pool.push(S(`The ratio of the present ages of ${x} and ${y} is ${p} : ${q}.`, `x : y = ${p} : ${q}, i.e. ${q}x = ${p}y`, eq([q, -p])))
  pool.push(
    a > b
      ? S(`${x} is ${a - b} years older than ${y}.`, `x − y = ${a - b}`, eq([1, -1], a - b))
      : S(`${x} is ${b - a} years younger than ${y}.`, `y − x = ${b - a}`, eq([-1, 1], b - a)),
  )
  for (const n of rng.sample([2, 3, 4, 5, 6, 8, 10], 3)) {
    const [r, s] = ratio(a + n, b + n)
    if (r <= 15 && s <= 15 && r * b !== s * a) {
      pool.push(S(`After ${n} years, the ratio of the ages of ${x} and ${y} will be ${r} : ${s}.`, `(x + ${n}) : (y + ${n}) = ${r} : ${s}`, eq([s, -r], r * n - s * n)))
      break
    }
  }
  for (const n of rng.sample([2, 3, 4, 5, 6], 3)) {
    const [r, s] = ratio(a - n, b - n)
    if (a - n > 0 && b - n > 0 && r <= 15 && s <= 15 && r * b !== s * a) {
      pool.push(S(`${n} years ago, the ratio of the ages of ${x} and ${y} was ${r} : ${s}.`, `(x − ${n}) : (y − ${n}) = ${r} : ${s}`, eq([s, -r], s * n - r * n)))
      break
    }
  }
  const n = rng.pick([3, 4, 5, 6])
  pool.push(S(`${n} years ago, the sum of their ages was ${sum - 2 * n} years.`, `(x − ${n}) + (y − ${n}) = ${sum - 2 * n}, i.e. x + y = ${sum}`, eq([1, 1], sum)))
  if (sum % 2 === 0) pool.push(S(`The average of the present ages of ${x} and ${y} is ${sum / 2} years.`, `x + y = ${sum}`, eq([1, 1], sum)))
  if ((a * 100) % b === 0 && a !== b) pool.push(S(`${x}'s present age is ${(a * 100) / b}% of ${y}'s present age.`, `x = ${(a * 100) / b}% of y`, eq([100, -(a * 100) / b])))
  const h = rng.pick([4, 5, 6, 10])
  pool.push(S(`After ${h} years, ${x} will be ${a + h} years old.`, `x + ${h} = ${a + h}`, eq([1, 0], a)))
  pool.push(S(`${x} was born ${a > b ? 'before' : 'after'} ${y}.`, ''))
  pool.push(S(`${y}'s age is ${rng.pick(['a prime number', 'more than 10 years', 'an even number'].filter((t) => (t === 'a prime number' ? isPrime(b) : t === 'an even number' ? b % 2 === 0 : true)))}.`, ''))
  return { vars: [`x (${x}'s age)`, `y (${y}'s age)`], truth: [a, b], question: `What is the present age of ${x}?`, target: { kind: 'lin', coef: [1, 0] }, answer: (v) => `${fracStr(v)} years`, pool }
}

function isPrime(n: number): boolean {
  if (n < 2) return false
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false
  return true
}

function tplSavings(rng: Rng): DsTemplate {
  const name = pickNames(rng, 1)[0]
  const pct = rng.pick([60, 65, 70, 75, 80, 85])
  const inc = rng.int(3, 12) * 4000
  const exp = (inc * pct) / 100
  const save = inc - exp
  const pool: Stmt[] = [
    S(`${name}'s monthly income is ₹${inc}.`, `I = ${inc}`, eq([1, 0], inc)),
    S(`${name} spends ₹${exp} every month.`, `E = ${exp}`, eq([0, 1], exp)),
    S(`${name} spends ${pct}% of the monthly income.`, `E = ${pct}% of I`, eq([-pct, 100])),
    S(`${name}'s monthly expenditure is ₹${save} less than the monthly income.`, `I − E = ${save}`, eq([1, -1], save)),
    S(`If the income rises by 10% and the expenditure stays the same, the monthly saving becomes ₹${save + inc / 10}.`, `1.1I − E = ${save + inc / 10}`, eq([11, -10], 10 * (save + inc / 10))),
    S(`${name}'s monthly income is ₹${rng.pick([2000, 3000, 5000])} more than that of a colleague.`, ''),
    S(`${name} saves money every month in a recurring deposit.`, ''),
    S(`If ${name} spent ₹${inc / 20} more each month, the monthly saving would be ₹${save - inc / 20}.`, `I − (E + ${inc / 20}) = ${save - inc / 20}`, eq([1, -1], save)),
  ]
  const [r, s] = ratio(inc, exp)
  if (r <= 20) pool.push(S(`The ratio of ${name}'s income to expenditure is ${r} : ${s}.`, `I : E = ${r} : ${s}`, eq([s, -r])))
  return {
    vars: ['I (income)', 'E (expenditure)'],
    truth: [inc, exp],
    question: `What is ${name}'s monthly saving?`,
    target: { kind: 'lin', coef: [1, -1] },
    answer: (v) => `₹${fracStr(v)}`,
    pool,
  }
}

function tplTrain(rng: Rng, ask: 'speed' | 'length'): DsTemplate {
  let v = 0
  let t = 0
  let L = 0
  do {
    v = rng.pick([10, 15, 20, 25, 30])
    t = rng.int(6, 20)
    L = v * t
  } while (L < 100 || L > 450)
  const kmh = (v * 18) / 5
  const pool: Stmt[] = [S(`The train crosses a signal pole in ${t} seconds.`, `L = ${t} × v`, eq([1, -t]))]
  const P = v * rng.int(5, 20)
  pool.push(S(`The train crosses a ${P} m long platform in ${(L + P) / v} seconds.`, `L + ${P} = ${(L + P) / v} × v`, eq([1, -(L + P) / v], -P)))
  for (const w of rng.shuffle([5, 10])) {
    if (w < v && L % (v - w) === 0) {
      const t3 = L / (v - w)
      pool.push(S(`The train crosses a man running at ${(w * 18) / 5} km/h in the same direction in ${t3} seconds.`, `L = ${t3} × (v − ${w})`, eq([1, -t3], -t3 * w)))
      break
    }
  }
  pool.push(S(`The length of the train is ${L} m.`, `L = ${L}`, eq([1, 0], L)))
  pool.push(S(`The train runs at ${kmh} km/h.`, `v = ${kmh} × 5/18 = ${v} m/s`, eq([0, 1], v)))
  pool.push(S(`The train covers ${kmh * 2} km in 2 hours.`, `v = ${kmh} km/h = ${v} m/s`, eq([0, 1], v)))
  pool.push(S(`The train has ${rng.int(12, 24)} coaches.`, ''))
  pool.push(S(`The platform is ${rng.pick([20, 25, 50])}% longer than the train.`, '' /* the platform is not part of the question */))
  return {
    vars: ['L (length, m)', 'v (speed, m/s)'],
    truth: [L, v],
    question: ask === 'speed' ? 'What is the speed of the train?' : 'What is the length of the train?',
    target: { kind: 'lin', coef: ask === 'speed' ? [0, 1] : [1, 0] },
    answer: (x) => (ask === 'speed' ? `${fracStr(x)} m/s (${(x.n * 18) / (5 * x.d)} km/h)` : `${fracStr(x)} m`),
    pool,
  }
}

const WORK_PAIRS: [number, number][] = [
  [12, 24],
  [10, 15],
  [20, 30],
  [12, 36],
  [15, 30],
  [24, 40],
  [18, 36],
  [20, 60],
  [6, 12],
  [30, 60],
  [36, 45],
  [21, 42],
]
function tplWork(rng: Rng): DsTemplate {
  const [p, q] = rng.pick(WORK_PAIRS)
  const [da, db] = rng.chance(0.5) ? [p, q] : [q, p]
  const W = (da * db) / gcd(da, db)
  const a = W / da
  const b = W / db
  const T = (da * db) / (da + db)
  const pool: Stmt[] = [
    S(`A and B together can finish the work in ${T} days.`, `${T}(a + b) = W`, eq([T, T, -1])),
    S(`B alone can finish the work in ${db} days.`, `${db}b = W`, eq([0, db, -1])),
    S(`The efficiencies of A and B are in the ratio ${ratio(a, b).join(' : ')}.`, `a : b = ${ratio(a, b).join(' : ')}`, eq([ratio(a, b)[1], -ratio(a, b)[0], 0])),
    S(`A works ${rng.pick([6, 8, 9])} hours a day.`, ''),
  ]
  if (T % 2 === 0) pool.push(S(`A and B together finish half of the work in ${T / 2} days.`, `${T / 2}(a + b) = W/2, i.e. ${T}(a + b) = W`, eq([T, T, -1])))
  if (da % 3 === 0) pool.push(S(`A alone can finish one-third of the work in ${da / 3} days.`, `${da / 3}a = W/3, i.e. ${da}a = W`, eq([da, 0, -1])))
  if (db % 2 === 0) pool.push(S(`B alone can finish half of the work in ${db / 2} days.`, `${db / 2}b = W/2, i.e. ${db}b = W`, eq([0, db, -1])))
  if (a > b && a % b === 0) pool.push(S(`A is ${a / b} times as efficient as B.`, `a = ${a / b}b`, eq([1, -(a / b), 0])))
  return {
    vars: ['a (A’s work per day)', 'b (B’s work per day)', 'W (total work)'],
    truth: [a, b, W],
    question: 'In how many days can A alone finish the work?',
    target: { kind: 'ratio', num: [0, 0, 1], den: [1, 0, 0] },
    answer: (v) => `${fracStr(v)} days`,
    pool,
  }
}

function tplProfit(rng: Rng): DsTemplate {
  for (;;) {
    const C = rng.int(4, 30) * 100
    const up = rng.pick([20, 25, 40, 50, 60])
    const d = rng.pick([10, 20, 25])
    const M = (C * (100 + up)) / 100
    const SP = (M * (100 - d)) / 100
    if (!Number.isInteger(M) || !Number.isInteger(SP)) continue
    const g = ((SP - C) * 100) / C
    const pool: Stmt[] = [
      S(`The article is marked ${up}% above its cost price.`, `M = ${(100 + up) / 100}C`, eq([-(100 + up), 100])),
      S(`After a discount of ${d}% on the marked price, it is sold for ₹${SP}.`, `${(100 - d) / 100}M = ${SP}`, eq([0, 100 - d], 100 * SP)),
      S(`The marked price is ₹${M - C} more than the cost price.`, `M − C = ${M - C}`, eq([-1, 1], M - C)),
      S(`The marked price of the article is ₹${M}.`, `M = ${M}`, eq([0, 1], M)),
      S(`The shopkeeper bought ${rng.pick([40, 50, 60])} such articles.`, ''),
      S(`Selling the article for ₹${C + C / 4} gives a profit of 25%.`, `1.25C = ${C + C / 4}`, eq([1, 0], C)),
    ]
    if (Number.isInteger(g) && g !== 0)
      pool.push(S(`After a discount of ${d}% on the marked price, the shopkeeper makes a ${g > 0 ? 'profit' : 'loss'} of ${Math.abs(g)}%.`, `${(100 - d) / 100}M = ${(100 + g) / 100}C`, eq([-(100 + g), 100 - d])))
    return { vars: ['C (cost price)', 'M (marked price)'], truth: [C, M], question: 'What is the cost price of the article?', target: { kind: 'lin', coef: [1, 0] }, answer: (v) => `₹${fracStr(v)}`, pool }
  }
}

// ------------------------------------------------------------------ templates (three unknowns, Mains)

function tplAges3(rng: Rng): DsTemplate {
  const [x, y, z] = pickNames(rng, 3)
  const a = rng.int(24, 50)
  const b = a + rng.pick([-8, -6, -5, -4, 4, 5, 6, 8])
  const c = a + rng.pick([-14, -12, -10, -9, 6, 8, 10])
  const pool: Stmt[] = []
  if ((a + b + c) % 3 === 0) pool.push(S(`The average age of ${x}, ${y} and ${z} is ${(a + b + c) / 3} years.`, `x + y + z = ${a + b + c}`, eq([1, 1, 1], a + b + c)))
  else pool.push(S(`The sum of the ages of ${x}, ${y} and ${z} is ${a + b + c} years.`, `x + y + z = ${a + b + c}`, eq([1, 1, 1], a + b + c)))
  pool.push(S(`The sum of the ages of ${x} and ${y} is ${a + b} years.`, `x + y = ${a + b}`, eq([1, 1, 0], a + b)))
  const [p, q] = ratio(a, b)
  if (p <= 15 && q <= 15) pool.push(S(`The ratio of the ages of ${x} and ${y} is ${p} : ${q}, and ${y} is ${Math.abs(b - c)} years ${b > c ? 'older' : 'younger'} than ${z}.`, `${q}x = ${p}y and ${dm('y', 'z', b - c)}`, eq([q, -p, 0]), eq([0, 1, -1], b - c)))
  pool.push(S(`${z} is ${Math.abs(a - c)} years ${c > a ? 'older' : 'younger'} than ${x}.`, dm('z', 'x', c - a), eq([-1, 0, 1], c - a)))
  for (const n of rng.sample([2, 4, 5, 6], 2)) {
    const [r, s] = ratio(b + n, c + n)
    if (r <= 15 && s <= 15 && r * c !== s * b) {
      pool.push(S(`After ${n} years, the ratio of the ages of ${y} and ${z} will be ${r} : ${s}.`, `(y + ${n}) : (z + ${n}) = ${r} : ${s}`, eq([0, s, -r], r * n - s * n)))
      break
    }
  }
  pool.push(S(`${x} is ${Math.abs(a - b)} years ${a > b ? 'older' : 'younger'} than ${y}, and the sum of the ages of ${x} and ${z} is ${a + c} years.`, `${dm('x', 'y', a - b)} and x + z = ${a + c}`, eq([1, -1, 0], a - b), eq([1, 0, 1], a + c)))
  pool.push(S(`${x} is the eldest of the three.`, ''))
  return {
    vars: [`x (${x})`, `y (${y})`, `z (${z})`],
    truth: [a, b, c],
    question: `What is the present age of ${z}?`,
    target: { kind: 'lin', coef: [0, 0, 1] },
    answer: (v) => `${fracStr(v)} years`,
    pool,
  }
}

function tplSalaries3(rng: Rng): DsTemplate {
  const [x, y, z] = pickNames(rng, 3)
  for (;;) {
    const q = rng.int(10, 40) * 1000
    const up = rng.pick([20, 25, 40, 50])
    const p = (q * (100 + up)) / 100
    const r = q + rng.pick([-6000, -4000, 3000, 5000, 8000])
    if (!Number.isInteger(p) || r <= 0) continue
    const tot = p + q + r
    const pool: Stmt[] = [
      S(`${x}'s salary is ${up}% more than ${y}'s salary.`, `P = ${(100 + up) / 100}Q`, eq([100, -(100 + up), 0])),
      S(`The total salary of ${x} and ${y} is ₹${p + q}.`, `P + Q = ${p + q}`, eq([1, 1, 0], p + q)),
      S(`${z} earns ₹${Math.abs(r - q)} ${r > q ? 'more' : 'less'} than ${y}.`, dm('R', 'Q', r - q), eq([0, -1, 1], r - q)),
      tot % 3 === 0
        ? S(`The average salary of ${x}, ${y} and ${z} is ₹${tot / 3}.`, `P + Q + R = ${tot}`, eq([1, 1, 1], tot))
        : S(`The total salary of ${x}, ${y} and ${z} is ₹${tot}.`, `P + Q + R = ${tot}`, eq([1, 1, 1], tot)),
      S(`${x} and ${z} together earn ₹${p + r}.`, `P + R = ${p + r}`, eq([1, 0, 1], p + r)),
      S(`${z} gets the highest bonus in the team.`, ''),
    ]
    const [m, n] = ratio(q, r)
    if (m <= 20 && n <= 20) pool.push(S(`The ratio of the salaries of ${y} and ${z} is ${m} : ${n}.`, `Q : R = ${m} : ${n}`, eq([0, n, -m])))
    const askTotal = rng.chance(0.4)
    return {
      vars: [`P (${x})`, `Q (${y})`, `R (${z})`],
      truth: [p, q, r],
      question: askTotal ? `What is the total monthly salary of ${x}, ${y} and ${z}?` : `What is ${z}'s monthly salary?`,
      target: { kind: 'lin', coef: askTotal ? [1, 1, 1] : [0, 0, 1] },
      answer: (v) => `₹${fracStr(v)}`,
      pool,
    }
  }
}

export const PRE_TEMPLATES = [tplAges2, tplSavings, (r: Rng) => tplTrain(r, r.chance(0.5) ? 'speed' : 'length'), tplWork, tplProfit]
export const MAINS_TEMPLATES = [tplAges3, tplSalaries3, (r: Rng) => tplTrain(r, r.chance(0.5) ? 'speed' : 'length'), tplWork, tplProfit, tplAges3, tplSalaries3]

// ------------------------------------------------------------------ deciding sufficiency

const ROMAN = ['I', 'II', 'III']

export function isSufficient(t: DsTemplate, stmts: Stmt[]): boolean {
  const eqs = [...(t.given?.eqs ?? []), ...stmts.flatMap((s) => s.eqs)]
  return determines(eqs, t.vars.length, t.target, t.truth)
}

/** The smallest groups of statements (as index lists) that are enough, e.g. [[0], [1, 2]]. */
export function minimalSets(t: DsTemplate, stmts: Stmt[]): number[][] {
  const n = stmts.length
  const subsets: number[][] = []
  for (let m = 1; m < 1 << n; m++) subsets.push([...Array(n).keys()].filter((i) => m & (1 << i)))
  subsets.sort((a, b) => a.length - b.length || a.join().localeCompare(b.join()))
  const out: number[][] = []
  for (const s of subsets) {
    if (out.some((m) => m.every((i) => s.includes(i)))) continue
    if (isSufficient(t, s.map((i) => stmts[i]))) out.push(s)
  }
  return out
}

// Pre: the standard five options, in the order the SBI papers use.
export const PRE_OPTIONS = [
  '(a) The data in statement I alone are sufficient to answer the question, while the data in statement II alone are not sufficient.',
  '(b) The data in statement II alone are sufficient to answer the question, while the data in statement I alone are not sufficient.',
  '(c) The data either in statement I alone or in statement II alone are sufficient to answer the question.',
  '(d) The data in both the statements I and II together are not sufficient to answer the question.',
  '(e) The data in both the statements I and II together are necessary to answer the question.',
]

function preCategory(t: DsTemplate, s: Stmt[]): number {
  const one = isSufficient(t, [s[0]])
  const two = isSufficient(t, [s[1]])
  if (one && two) return 2
  if (one) return 0
  if (two) return 1
  return isSufficient(t, s) ? 4 : 3
}

/** Words for a family of smallest sufficient groups (Mains options). */
export function familyPhrase(fam: number[][]): string {
  const key = fam.map((s) => s.join('')).join('|')
  if (fam.length === 0) return 'The data in all three statements together are not sufficient to answer the question.'
  if (key === '012') return 'The data in all three statements I, II and III together are necessary to answer the question.'
  if (key === '01|02|12') return 'The data in any two of the three statements together are sufficient to answer the question.'
  if (key === '0|1|2') return 'The data in any one of the three statements alone are sufficient to answer the question.'
  const part = (s: number[]) => (s.length === 1 ? `statement ${ROMAN[s[0]]} alone` : `statements ${s.map((i) => ROMAN[i]).join(' and ')} together`)
  if (fam.length === 1) return `Only ${part(fam[0])} ${fam[0].length === 1 ? 'is' : 'are'} sufficient to answer the question.`
  return `Either ${fam.map(part).join(' or ')} are sufficient to answer the question.`
}

const CANONICAL: number[][][] = [
  [],
  [[0, 1, 2]],
  [[0, 1], [0, 2], [1, 2]],
  [[0], [1], [2]],
  [[0]],
  [[1]],
  [[2]],
  [[0, 1]],
  [[0, 2]],
  [[1, 2]],
  [[0], [1, 2]],
  [[1], [0, 2]],
  [[2], [0, 1]],
  [[0], [1]],
  [[0], [2]],
  [[1], [2]],
  [[0, 1], [0, 2]],
  [[0, 1], [1, 2]],
  [[0, 2], [1, 2]],
]

// ------------------------------------------------------------------ explanation

function why(t: DsTemplate, stmts: Stmt[], label: string): string {
  const eqs = [...(t.given?.eqs ?? []), ...stmts.flatMap((s) => s.eqs)]
  if (isSufficient(t, stmts)) return `${label}: ${stmts.map((s) => s.math).filter(Boolean).join('; ')} → ${t.answer(targetValue(t.target, t.truth))}. Sufficient ✓`
  if (stmts.every((s) => s.eqs.length === 0)) return `${label}: gives no numerical relation between the unknowns. Not sufficient ✗`
  const r = rank(eqs, t.vars.length)
  const alone = stmts.map((s) => rank([...(t.given?.eqs ?? []), ...s.eqs], t.vars.length))
  const same = stmts.length > 1 && alone.every((x) => x === r) && alone.every((x) => x > 0)
  const maths = stmts.map((s) => s.math).filter(Boolean).join('; ')
  if (same) return `${label}: ${maths} — the statements give the same information (one can be rewritten as the other), so we still have only ${r} independent equation${r === 1 ? '' : 's'}. Not sufficient ✗`
  return `${label}: ${maths} → ${r} independent equation${r === 1 ? '' : 's'} in ${t.vars.length} unknowns; the value asked for cannot be pinned down. Not sufficient ✗`
}

// ------------------------------------------------------------------ building questions

function pickStatements(rng: Rng, t: DsTemplate, n: number): Stmt[] {
  const useful = t.pool.filter((s) => s.eqs.length > 0)
  const idle = t.pool.filter((s) => s.eqs.length === 0)
  // mostly useful statements; an occasional "no information" statement is a classic trap
  const out: Stmt[] = []
  const src = rng.shuffle(useful)
  for (const s of src) if (out.length < n && !out.some((o) => o.text === s.text)) out.push(s)
  if (idle.length && rng.chance(n === 2 ? 0.15 : 0.25)) out[rng.int(0, out.length - 1)] = rng.pick(idle)
  return rng.shuffle(out).slice(0, n)
}

function stemText(t: DsTemplate, s: Stmt[]): string {
  return [t.given?.text, t.question].filter(Boolean).join(' ') + '\n\n' + s.map((x, i) => `${ROMAN[i]}. ${x.text}`).join('\n')
}

let uid = 0

function prequestion(rng: Rng): MCQQuestion {
  const want = rng.int(0, 4)
  let best: { t: DsTemplate; s: Stmt[]; cat: number } | null = null
  for (let tries = 0; tries < 400; tries++) {
    const t = rng.pick(PRE_TEMPLATES)(rng)
    for (const e of t.pool) if (!satisfied(e.eqs, t.truth)) throw new Error(`template bug: ${e.text}`)
    if (t.pool.filter((s) => s.eqs.length > 0).length < 2) continue
    const s = pickStatements(rng, t, 2)
    if (s.length < 2) continue
    const cat = preCategory(t, s)
    best = { t, s, cat }
    if (cat === want) break
  }
  const { t, s, cat } = best!
  const steps = [
    `Let ${t.vars.join(', ')}. ${t.question}`,
    why(t, [s[0]], 'Statement I alone'),
    why(t, [s[1]], 'Statement II alone'),
  ]
  if (cat === 3 || cat === 4) steps.push(why(t, s, 'I and II together'))
  steps.push(`So the answer is ${PRE_OPTIONS[cat].slice(0, 3)}.`)
  return {
    id: `ds-pre-${++uid}-${randomTag(rng)}`,
    instruction: 'Data Sufficiency · Pre',
    term: stemText(t, s),
    termLeft: true,
    noPronounce: true,
    correctMeaning: PRE_OPTIONS[cat],
    options: PRE_OPTIONS,
    hint: 'Check each statement on its own first. Count unknowns against independent equations — and watch for two statements that say the same thing.',
    explanation: steps.join('\n'),
  }
}

function mainsQuestion(rng: Rng): MCQQuestion {
  const buckets = new Map<string, { t: DsTemplate; s: Stmt[]; fam: number[][] }>()
  for (let tries = 0; tries < 90 && buckets.size < 6; tries++) {
    const t = rng.pick(MAINS_TEMPLATES)(rng)
    for (const e of t.pool) if (!satisfied(e.eqs, t.truth)) throw new Error(`template bug: ${e.text}`)
    if (t.pool.filter((s) => s.eqs.length > 0).length < 3) continue
    const s = pickStatements(rng, t, 3)
    if (s.length < 3) continue
    const fam = minimalSets(t, s)
    const key = fam.map((x) => x.join('')).join('|')
    if (!buckets.has(key)) buckets.set(key, { t, s, fam })
  }
  const pick = rng.pick([...buckets.values()])
  const { t, s, fam } = pick
  const correct = familyPhrase(fam)
  const near = CANONICAL.map(familyPhrase).filter((p) => p !== correct)
  const opts = rng.shuffle([correct, ...rng.sample(near, 4)]).map((o, i) => `(${'abcde'[i]}) ${o}`)
  const correctOpt = opts.find((o) => o.endsWith(correct))!
  const lines = [`Let ${t.vars.join(', ')}. ${t.question}`]
  for (const sub of [[0], [1], [2], [0, 1], [0, 2], [1, 2], [0, 1, 2]]) {
    // skip groups that already contain a smaller sufficient group: they are sufficient for that reason
    if (sub.length > 1 && fam.some((m) => m.length < sub.length && m.every((i) => sub.includes(i)))) continue
    lines.push(why(t, sub.map((i) => s[i]), sub.length === 1 ? `Statement ${ROMAN[sub[0]]} alone` : sub.map((i) => ROMAN[i]).join(' + ')))
  }
  lines.push(`So: ${correct}`)
  return {
    id: `ds-mains-${++uid}-${randomTag(rng)}`,
    instruction: 'Data Sufficiency · Mains',
    term: stemText(t, s),
    termLeft: true,
    noPronounce: true,
    correctMeaning: correctOpt,
    options: opts,
    hint: 'Test each statement alone, then each pair. A group only counts if none of its smaller parts is already enough.',
    explanation: lines.join('\n'),
  }
}

const randomTag = (rng: Rng) => rng.int(0, 1e9).toString(36)

export function generateDataSufficiency(level: DsChoice, count: number, seed = randomSeed()): MCQQuestion[] {
  const rng = createRng(seed)
  const out: MCQQuestion[] = []
  const seen = new Set<string>()
  for (let i = 0; out.length < count && i < count * 6; i++) {
    const lvl: DsLevel = level === 'mixed' ? (rng.chance(0.5) ? 'pre' : 'mains') : level
    const q = lvl === 'pre' ? prequestion(rng) : mainsQuestion(rng)
    if (seen.has(q.term)) continue
    seen.add(q.term)
    out.push(q)
  }
  return out
}
