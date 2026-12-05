// Data Sufficiency templates: a question and two statements, the classic five answer options.
//
// Every story has hidden numbers and a list of statements that are true of them (each one a linear equation). Whether a statement
// (or both) fixes the asked quantity is decided by exact algebra: the quantity is fixed when its form lies in the span of the
// statements' equations. The same decision is then checked by brute force over a grid of whole numbers: where the algebra says
// "fixed" every whole-number solution must give the same value, and where it says "not fixed" two different values must turn up.
import type { Rng } from '../../mocks/rng'
import type { MockDifficulty } from '../../mocks/types'
import { F, fadd, fdiv, feq, fixedQ, fmul, fsub, ensure, gcd, need, pickNames, type Frac } from '../../mocks/quant/util'
import type { Drafted } from '../boats'
import { TOPIC, fracText, mixed, withShortcut, type Tpl } from './surdsClocksUtil'

const OPTIONS = [
  'The data in statement I alone are sufficient to answer the question, while the data in statement II alone are not sufficient.',
  'The data in statement II alone are sufficient to answer the question, while the data in statement I alone are not sufficient.',
  'The data in either statement I alone or statement II alone are sufficient to answer the question.',
  'The data in both statements I and II together are necessary to answer the question.',
  'The data even in both statements I and II together are not sufficient to answer the question.',
]

const fr = (x: number | Frac): Frac => (typeof x === 'number' ? F(x) : x)

interface Stmt {
  text: string
  /** Short symbolic form shown in the working. */
  eq: string
  /** Equation row over the story's algebra variables: row · x = rhs. */
  row: Frac[]
  rhs: Frac
  /** The same statement tested on a whole-number assignment (the brute-force variables). */
  ok: (v: number[]) => boolean
}

interface Query {
  text: string
  /** What is asked, in a few words. */
  label: string
  /** Value on the brute-force variables. */
  val: (v: number[]) => Frac
  /** The same value on the algebra variables: (n·x + n0) / (m·x + m0). */
  n: Frac[]
  n0: Frac
  m: Frac[]
  m0: Frac
  show?: (f: Frac) => string
}

interface Story {
  vars: string[]
  truth: number[]
  algTruth: Frac[]
  step: number
  max: number
  stmts: Stmt[]
  queries: Query[]
  fmtVars: (v: number[]) => string
}

// ------------------------------------------------------------------------------------------------ builders
const dot = (c: number[], v: number[]): number => c.reduce((s, x, i) => s + x * v[i], 0)
const lin = (text: string, eq: string, coefs: number[], rhs: number): Stmt => ({ text, eq, row: coefs.map((c) => F(c)), rhs: F(rhs), ok: (v) => dot(coefs, v) === rhs })
/** value = coefs·x + k, with whole or fractional coefficients */
function qLin(text: string, label: string, coefs: (number | Frac)[], k = 0, show?: (f: Frac) => string): Query {
  const n = coefs.map(fr)
  return { text, label, n, n0: F(k), m: coefs.map(() => F(0)), m0: F(1), show, val: (v) => n.reduce((s, c, i) => fadd(s, fmul(c, F(v[i]))), F(k)) }
}
/** value = (num·x) / (den·x) */
function qRatio(text: string, label: string, num: number[], den: number[], show?: (f: Frac) => string): Query {
  return { text, label, n: num.map((c) => F(c)), n0: F(0), m: den.map((c) => F(c)), m0: F(0), show, val: (v) => F(dot(num, v), dot(den, v)) }
}
const asRatio = (f: Frac): string => `${f.n} : ${f.d}`

// ------------------------------------------------------------------------------------------------ the decision
function rank(rows: Frac[][]): number {
  const m = rows.map((r) => r.slice())
  const cols = m.length ? m[0].length : 0
  let rk = 0
  for (let c = 0; c < cols && rk < m.length; c++) {
    let p = -1
    for (let r = rk; r < m.length; r++)
      if (m[r][c].n !== 0) {
        p = r
        break
      }
    if (p < 0) continue
    ;[m[rk], m[p]] = [m[p], m[rk]]
    for (let r = 0; r < m.length; r++) {
      if (r === rk || m[r][c].n === 0) continue
      const k = fdiv(m[r][c], m[rk][c])
      m[r] = m[r].map((x, j) => fsub(x, fmul(k, m[rk][j])))
    }
    rk++
  }
  return rk
}

/** True when the quantity (whose true value is q0) is fixed by these equations. */
function fixes(rows: Frac[][], q: Query, q0: Frac): boolean {
  const form = q.n.map((x, i) => fsub(x, fmul(q0, q.m[i])))
  return rank(rows) === rank([...rows, form])
}

interface Found {
  /** up to three different values with a solution each */
  seen: Map<string, { v: number[]; val: Frac }>
}
function bruteForce(story: Story, s1: Stmt, s2: Stmt, q: Query): { I: Found; II: Found; both: Found } {
  const mk = (): Found => ({ seen: new Map() })
  const out = { I: mk(), II: mk(), both: mk() }
  const vals = Array.from({ length: story.max }, (_, i) => story.step * (i + 1))
  const dims = story.vars.length
  const v = new Array<number>(dims).fill(0)
  const note = (f: Found): void => {
    if (f.seen.size >= 3) return
    let val: Frac
    try {
      val = q.val(v)
    } catch {
      return
    }
    const key = `${val.n}/${val.d}`
    if (!f.seen.has(key)) f.seen.set(key, { v: v.slice(), val })
  }
  const rec = (i: number): void => {
    if (i === dims) {
      const a = s1.ok(v)
      const b = s2.ok(v)
      if (a) note(out.I)
      if (b) note(out.II)
      if (a && b) note(out.both)
      return
    }
    for (const x of vals) {
      v[i] = x
      rec(i + 1)
    }
  }
  rec(0)
  return out
}

function outcomeOf(dI: boolean, dII: boolean, dBoth: boolean): number {
  if (dI && dII) return 2
  if (dI) return 0
  if (dII) return 1
  return dBoth ? 3 : 4
}

function build(rng: Rng, story: Story): Drafted {
  const target = rng.int(0, 4)
  const tq = story.queries
  let chosen: { s1: Stmt; s2: Stmt; q: Query; q0: Frac; dI: boolean; dII: boolean; dB: boolean } | null = null
  for (let i = 0; i < 150 && !chosen; i++) {
    const [s1, s2] = rng.sample(story.stmts, 2)
    const q = rng.pick(tq)
    const num = q.n.reduce((s, c, j) => fadd(s, fmul(c, story.algTruth[j])), q.n0)
    const den = q.m.reduce((s, c, j) => fadd(s, fmul(c, story.algTruth[j])), q.m0)
    const q0 = fdiv(num, den)
    if (!feq(q0, q.val(story.truth))) throw new Error(`SELF-CHECK FAILED: query "${q.label}" differs between the two ways of computing it`)
    for (const s of [s1, s2]) {
      ensure(s.ok(story.truth) && feq(s.rhs, s.row.reduce((a, c, j) => fadd(a, fmul(c, story.algTruth[j])), F(0))), `statement "${s.text}" is not true of the hidden numbers`)
    }
    const dI = fixes([s1.row], q, q0)
    const dII = fixes([s2.row], q, q0)
    const dB = fixes([s1.row, s2.row], q, q0)
    if (outcomeOf(dI, dII, dB) === target) chosen = { s1, s2, q, q0, dI, dII, dB }
  }
  need(chosen, 'no pair gives that outcome')
  const { s1, s2, q, q0, dI, dII, dB } = chosen
  // the brute-force check
  const bf = bruteForce(story, s1, s2, q)
  const verdict = (found: Found, byAlgebra: boolean, label: string): void => {
    if (byAlgebra) ensure(found.seen.size === 1, `brute force disagrees: ${label} should fix "${q.label}"`)
    else need(found.seen.size >= 2, 'grid too small to show the ambiguity')
  }
  verdict(bf.I, dI, 'statement I')
  verdict(bf.II, dII, 'statement II')
  verdict(bf.both, dB, 'both statements')
  ensure(bf.both.seen.size >= 1, 'no solution for both statements')
  const ans = outcomeOf(dI, dII, dB)
  const show = q.show ?? fracText
  const shown = show(q0)
  const stem = `${q.text}\nI. ${s1.text}\nII. ${s2.text}`
  const example = (f: Found): string => {
    const [a, b] = [...f.seen.values()]
    return `${story.fmtVars(a.v)} gives ${show(a.val)}, but ${story.fmtVars(b.v)} gives ${show(b.val)}`
  }
  const part = (name: string, st: Stmt, fixed: boolean, f: Found): string => (fixed ? `${name} (${st.eq}) fixes the answer: ${q.label} = ${shown}.` : `${name} (${st.eq}) is not enough: ${example(f)}.`)
  const why = [part('Statement I', s1, dI, bf.I), part('Statement II', s2, dII, bf.II), dI || dII ? '' : dB ? `Together, ${s1.eq} and ${s2.eq} fix the answer: ${q.label} = ${shown}.` : `Even together they leave it open: ${example(bf.both)}.`, `So the correct choice is: ${OPTIONS[ans]}`].filter(Boolean).join('\n')
  const lines = [`Each statement is one equation in the unknowns ${story.vars.join(', ')}; it is enough only if it pins down ${q.label}.`, `I: ${s1.eq} → ${dI ? 'fixes it' : 'leaves it open'}.`, `II: ${s2.eq} → ${dII ? 'fixes it' : 'leaves it open'}.`]
  if (!dI && !dII) lines.push(`I and II together: ${s1.eq} and ${s2.eq} → ${dB ? 'enough equations, so it is fixed' : 'still not enough to fix it'}.`)
  lines.push(`Answer: ${OPTIONS[ans]}`)
  return withShortcut(fixedQ(TOPIC, stem, OPTIONS, ans, why), OPTIONS[ans], ...lines)
}

// ------------------------------------------------------------------------------------------------ small helpers
function twoNames(rng: Rng): [string, string] {
  for (let i = 0; i < 40; i++) {
    const [a, b] = pickNames(rng, 2)
    if (a[0] !== b[0]) return [a, b]
  }
  return ['Ramesh', 'Suresh']
}
const years = (n: number): string => `${n} year${n === 1 ? '' : 's'}`

// ------------------------------------------------------------------------------------------------ ages
function ageStory(rng: Rng, d: MockDifficulty): Story {
  const hard = d === 'hard'
  const [na, nb] = twoNames(rng)
  const [ia, ib] = [na[0], nb[0]]
  const A = rng.int(10, hard ? 70 : 55)
  const B = rng.int(10, hard ? 70 : 55)
  need(A !== B && Math.abs(A - B) >= 2, 'ages too close')
  const stmts: Stmt[] = []
  const n = rng.int(2, Math.min(A, B) - 2 > 10 ? 10 : Math.min(A, B) - 2)
  stmts.push(lin(`The sum of the present ages of ${na} and ${nb} is ${A + B} years.`, `${ia} + ${ib} = ${A + B}`, [1, 1], A + B))
  if ((A + B) % 2 === 0) stmts.push(lin(`The average of the present ages of ${na} and ${nb} is ${(A + B) / 2} years.`, `(${ia} + ${ib})/2 = ${(A + B) / 2}`, [1, 1], A + B))
  const older = A > B ? 0 : 1
  const [no, ny] = older === 0 ? [na, nb] : [nb, na]
  const diff = Math.abs(A - B)
  stmts.push(lin(`${no} is ${years(diff)} older than ${ny}.`, `${no[0]} − ${ny[0]} = ${diff}`, older === 0 ? [1, -1] : [-1, 1], diff))
  const g = gcd(A, B)
  stmts.push(lin(`The ratio of the present ages of ${na} and ${nb} is ${A / g} : ${B / g}.`, `${ia} : ${ib} = ${A / g} : ${B / g}`, [B / g, -A / g], 0))
  if (A % B === 0 && A / B >= 2) stmts.push(lin(`${na}'s present age is ${A / B} times ${nb}'s present age.`, `${ia} = ${A / B}${ib}`, [1, -(A / B)], 0))
  if (B % A === 0 && B / A >= 2) stmts.push(lin(`${nb}'s present age is ${B / A} times ${na}'s present age.`, `${ib} = ${B / A}${ia}`, [-(B / A), 1], 0))
  {
    const g1 = gcd(A - n, B - n)
    const [p, q] = [(A - n) / g1, (B - n) / g1]
    stmts.push(lin(`${years(n)} ago, the ratio of the ages of ${na} and ${nb} was ${p} : ${q}.`, `(${ia} − ${n}) : (${ib} − ${n}) = ${p} : ${q}`, [q, -p], n * (q - p)))
    const g2 = gcd(A + n, B + n)
    const [p2, q2] = [(A + n) / g2, (B + n) / g2]
    stmts.push(lin(`After ${years(n)}, the ratio of the ages of ${na} and ${nb} will be ${p2} : ${q2}.`, `(${ia} + ${n}) : (${ib} + ${n}) = ${p2} : ${q2}`, [q2, -p2], n * (p2 - q2)))
    stmts.push(lin(`After ${years(n)}, the sum of their ages will be ${A + B + 2 * n} years.`, `(${ia} + ${n}) + (${ib} + ${n}) = ${A + B + 2 * n}`, [1, 1], A + B))
  }
  stmts.push(lin(`${na}'s present age is ${A} years.`, `${ia} = ${A}`, [1, 0], A))
  stmts.push(lin(`${nb} will be ${B + n} years old after ${years(n)}.`, `${ib} + ${n} = ${B + n}`, [0, 1], B))
  for (const m of [2, 3]) {
    if (A - m * B > 0) stmts.push(lin(`${na}'s age is ${years(A - m * B)} more than ${m === 2 ? 'twice' : 'three times'} ${nb}'s age.`, `${ia} = ${m}${ib} + ${A - m * B}`, [1, -m], A - m * B))
    if (B - m * A > 0) stmts.push(lin(`${nb}'s age is ${years(B - m * A)} more than ${m === 2 ? 'twice' : 'three times'} ${na}'s age.`, `${ib} = ${m}${ia} + ${B - m * A}`, [-m, 1], B - m * A))
  }
  if ((100 * B) % A === 0 && (100 * B) / A !== 100 && (100 * B) / A <= 300) stmts.push(lin(`${nb}'s present age is ${(100 * B) / A}% of ${na}'s present age.`, `${ib} = ${(100 * B) / A}% of ${ia}`, [-(100 * B) / A, 100], 0))
  if ((100 * A) % B === 0 && (100 * A) / B !== 100 && (100 * A) / B <= 300) stmts.push(lin(`${na}'s present age is ${(100 * A) / B}% of ${nb}'s present age.`, `${ia} = ${(100 * A) / B}% of ${ib}`, [100, -(100 * A) / B], 0))
  const queries: Query[] = [
    qLin(`What is the present age of ${na}?`, `${na}'s present age`, [1, 0]),
    qLin(`What is the present age of ${nb}?`, `${nb}'s present age`, [0, 1]),
    qLin(`What is the sum of the present ages of ${na} and ${nb}?`, `the sum of the ages`, [1, 1]),
    qLin(`By how many years is ${no} older than ${ny}?`, `the age difference`, older === 0 ? [1, -1] : [-1, 1]),
    qLin(`What will be ${na}'s age after ${years(n)}?`, `${na}'s age after ${years(n)}`, [1, 0], n),
    qLin(`What was ${nb}'s age ${years(n)} ago?`, `${nb}'s age ${years(n)} ago`, [0, 1], -n),
    qRatio(`What is the ratio of the present ages of ${na} and ${nb}?`, `the ratio of the ages`, [1, 0], [0, 1], asRatio),
  ]
  return { vars: [ia, ib], truth: [A, B], algTruth: [F(A), F(B)], step: 1, max: 130, stmts, queries, fmtVars: (v) => `${ia} = ${v[0]}, ${ib} = ${v[1]}` }
}

// ------------------------------------------------------------------------------------------------ two numbers
function numberStory(rng: Rng, d: MockDifficulty): Story {
  const hard = d === 'hard'
  const X = rng.int(4, hard ? 90 : 60)
  const Y = rng.int(4, hard ? 90 : 60)
  need(X !== Y, 'same numbers')
  const stmts: Stmt[] = []
  stmts.push(lin(`The sum of X and Y is ${X + Y}.`, `X + Y = ${X + Y}`, [1, 1], X + Y))
  if ((X + Y) % 2 === 0) stmts.push(lin(`The average of X and Y is ${(X + Y) / 2}.`, `(X + Y)/2 = ${(X + Y) / 2}`, [1, 1], X + Y))
  const bigger = X > Y ? 0 : 1
  stmts.push(lin(`${bigger === 0 ? 'X' : 'Y'} is ${Math.abs(X - Y)} more than ${bigger === 0 ? 'Y' : 'X'}.`, `${bigger === 0 ? 'X − Y' : 'Y − X'} = ${Math.abs(X - Y)}`, bigger === 0 ? [1, -1] : [-1, 1], Math.abs(X - Y)))
  const g = gcd(X, Y)
  stmts.push(lin(`X and Y are in the ratio ${X / g} : ${Y / g}.`, `X : Y = ${X / g} : ${Y / g}`, [Y / g, -X / g], 0))
  if (X % Y === 0 && X / Y >= 2) stmts.push(lin(`X is ${X / Y} times Y.`, `X = ${X / Y}Y`, [1, -(X / Y)], 0))
  if (Y % X === 0 && Y / X >= 2) stmts.push(lin(`Y is ${Y / X} times X.`, `Y = ${Y / X}X`, [-(Y / X), 1], 0))
  for (const c of [2, 3, 4]) {
    stmts.push(lin(`X + ${c}Y = ${X + c * Y}.`, `X + ${c}Y = ${X + c * Y}`, [1, c], X + c * Y))
    if (c * Y < 2 * X) stmts.push(lin(`Twice X exceeds ${c} times Y by ${2 * X - c * Y}.`, `2X − ${c}Y = ${2 * X - c * Y}`, [2, -c], 2 * X - c * Y))
  }
  if ((100 * (X - Y)) % Y === 0 && X > Y) stmts.push(lin(`X is ${(100 * (X - Y)) / Y}% more than Y.`, `X = Y + ${(100 * (X - Y)) / Y}% of Y`, [100, -(100 + (100 * (X - Y)) / Y)], 0))
  if ((100 * (Y - X)) % X === 0 && Y > X) stmts.push(lin(`Y is ${(100 * (Y - X)) / X}% more than X.`, `Y = X + ${(100 * (Y - X)) / X}% of X`, [-(100 + (100 * (Y - X)) / X), 100], 0))
  stmts.push(lin(`The value of X is ${X}.`, `X = ${X}`, [1, 0], X))
  stmts.push(lin(`The value of ${Y > 9 ? 'Y' : 'Y'} is ${Y}.`, `Y = ${Y}`, [0, 1], Y))
  const a = rng.int(1, 4)
  const b = rng.int(1, 4)
  const intro = 'X and Y are two positive numbers. '
  const queries: Query[] = [
    qLin(`${intro}What is the value of X?`, 'X', [1, 0]),
    qLin(`${intro}What is the value of Y?`, 'Y', [0, 1]),
    qLin(`${intro}What is the value of X + Y?`, 'X + Y', [1, 1]),
    qLin(`${intro}What is the value of ${bigger === 0 ? 'X − Y' : 'Y − X'}?`, 'the difference', bigger === 0 ? [1, -1] : [-1, 1]),
    qLin(`${intro}What is the value of ${a === 1 ? '' : a}X + ${b === 1 ? '' : b}Y?`, `${a === 1 ? '' : a}X + ${b === 1 ? '' : b}Y`, [a, b]),
    qRatio(`${intro}What is the ratio of X to Y?`, 'X : Y', [1, 0], [0, 1], asRatio),
    qRatio(`${intro}X is what percent of Y?`, 'X as a percent of Y', [100, 0], [0, 1]),
  ]
  return { vars: ['X', 'Y'], truth: [X, Y], algTruth: [F(X), F(Y)], step: 1, max: 140, stmts, queries, fmtVars: (v) => `X = ${v[0]}, Y = ${v[1]}` }
}

// ------------------------------------------------------------------------------------------------ boys and girls
function classStory(rng: Rng, d: MockDifficulty): Story {
  const hard = d === 'hard'
  const Bo = rng.int(10, hard ? 80 : 60)
  const G = rng.int(10, hard ? 80 : 60)
  need(Bo !== G, 'equal numbers')
  const T = Bo + G
  const stmts: Stmt[] = []
  stmts.push(lin(`There are ${T} students in the class.`, `B + G = ${T}`, [1, 1], T))
  const g = gcd(Bo, G)
  stmts.push(lin(`The ratio of boys to girls in the class is ${Bo / g} : ${G / g}.`, `B : G = ${Bo / g} : ${G / g}`, [G / g, -Bo / g], 0))
  stmts.push(lin(`${Bo > G ? 'Boys' : 'Girls'} outnumber ${Bo > G ? 'girls' : 'boys'} by ${Math.abs(Bo - G)}.`, `${Bo > G ? 'B − G' : 'G − B'} = ${Math.abs(Bo - G)}`, Bo > G ? [1, -1] : [-1, 1], Math.abs(Bo - G)))
  if ((100 * G) % Bo === 0 && (100 * G) / Bo !== 100 && (100 * G) / Bo <= 300) stmts.push(lin(`The number of girls is ${(100 * G) / Bo}% of the number of boys.`, `G = ${(100 * G) / Bo}% of B`, [-(100 * G) / Bo, 100], 0))
  if ((100 * Bo) % G === 0 && (100 * Bo) / G !== 100 && (100 * Bo) / G <= 300) stmts.push(lin(`The number of boys is ${(100 * Bo) / G}% of the number of girls.`, `B = ${(100 * Bo) / G}% of G`, [100, -(100 * Bo) / G], 0))
  if ((100 * G) % T === 0) stmts.push(lin(`${(100 * G) / T}% of the students in the class are girls.`, `G = ${(100 * G) / T}% of (B + G)`, [(100 * G) / T, -(100 - (100 * G) / T)], 0))
  const n = rng.int(2, 9)
  if (Bo > n) {
    const g1 = gcd(Bo - n, G)
    const [p, q] = [(Bo - n) / g1, G / g1]
    stmts.push(lin(`If ${n} boys leave the class, the ratio of boys to girls becomes ${p} : ${q}.`, `(B − ${n}) : G = ${p} : ${q}`, [q, -p], q * n))
  }
  {
    const g2 = gcd(Bo, G + n)
    const [p, q] = [Bo / g2, (G + n) / g2]
    stmts.push(lin(`If ${n} more girls join the class, the ratio of boys to girls becomes ${p} : ${q}.`, `B : (G + ${n}) = ${p} : ${q}`, [q, -p], p * n))
  }
  stmts.push(lin(`The number of boys in the class is ${Bo}.`, `B = ${Bo}`, [1, 0], Bo))
  stmts.push(lin(`The class has ${G} girls.`, `G = ${G}`, [0, 1], G))
  const queries: Query[] = [
    qLin('How many boys are there in the class?', 'the number of boys', [1, 0]),
    qLin('How many girls are there in the class?', 'the number of girls', [0, 1]),
    qLin('How many students are there in the class?', 'the total number of students', [1, 1]),
    qLin(`What is the difference between the number of ${Bo > G ? 'boys and girls' : 'girls and boys'} in the class?`, 'the difference', Bo > G ? [1, -1] : [-1, 1]),
    qRatio('What is the ratio of boys to girls in the class?', 'B : G', [1, 0], [0, 1], asRatio),
    qRatio('What percent of the students in the class are girls?', 'the percentage of girls', [0, 100], [1, 1]),
  ]
  return { vars: ['B', 'G'], truth: [Bo, G], algTruth: [F(Bo), F(G)], step: 1, max: 140, stmts, queries, fmtVars: (v) => `B = ${v[0]}, G = ${v[1]}` }
}

// ------------------------------------------------------------------------------------------------ milk and water
function mixtureStory(rng: Rng, d: MockDifficulty): Story {
  const hard = d === 'hard'
  const M = rng.int(6, hard ? 90 : 60)
  const W = rng.int(6, hard ? 90 : 60)
  need(M !== W, 'equal quantities')
  const T = M + W
  const stmts: Stmt[] = []
  stmts.push(lin(`The mixture has ${T} litres in all.`, `M + W = ${T}`, [1, 1], T))
  const g = gcd(M, W)
  stmts.push(lin(`The ratio of milk to water in the mixture is ${M / g} : ${W / g}.`, `M : W = ${M / g} : ${W / g}`, [W / g, -M / g], 0))
  stmts.push(lin(`There ${M > W ? 'is' : 'are'} ${Math.abs(M - W)} litres ${M > W ? 'more milk than water' : 'more water than milk'}.`, `${M > W ? 'M − W' : 'W − M'} = ${Math.abs(M - W)}`, M > W ? [1, -1] : [-1, 1], Math.abs(M - W)))
  if ((100 * M) % T === 0) stmts.push(lin(`Milk makes up ${(100 * M) / T}% of the mixture.`, `M = ${(100 * M) / T}% of (M + W)`, [100 - (100 * M) / T, -(100 * M) / T], 0))
  const n = rng.int(2, 12)
  {
    const g2 = gcd(M, W + n)
    const [p, q] = [M / g2, (W + n) / g2]
    stmts.push(lin(`If ${n} litres of water are added, the ratio of milk to water becomes ${p} : ${q}.`, `M : (W + ${n}) = ${p} : ${q}`, [q, -p], p * n))
  }
  if (W > n) {
    const g3 = gcd(M, W - n)
    const [p, q] = [M / g3, (W - n) / g3]
    stmts.push(lin(`If ${n} litres of water are taken out, the ratio of milk to water becomes ${p} : ${q}.`, `M : (W − ${n}) = ${p} : ${q}`, [q, -p], -p * n))
  }
  stmts.push(lin(`The quantity of milk in the mixture is ${M} litres.`, `M = ${M}`, [1, 0], M))
  stmts.push(lin(`The quantity of water in the mixture is ${W} litres.`, `W = ${W}`, [0, 1], W))
  const queries: Query[] = [
    qLin('How many litres of milk are there in the mixture?', 'the milk', [1, 0]),
    qLin('How many litres of water are there in the mixture?', 'the water', [0, 1]),
    qLin('What is the total quantity of the mixture (in litres)?', 'the total', [1, 1]),
    qRatio('What is the ratio of milk to water in the mixture?', 'M : W', [1, 0], [0, 1], asRatio),
    qRatio('What percent of the mixture is milk?', 'the percentage of milk', [100, 0], [1, 1]),
  ]
  // how much water to add for a target ratio p : q: w = q·M/p − W
  const tp = rng.int(1, 4)
  const tq = rng.int(2, 6)
  const gt = gcd(tp, tq)
  if ((tq * M) % tp === 0 && (tq * M) / tp - W > 0 && (tq * M) / tp - W <= 200) {
    queries.push(qLin(`How many litres of water must be added to the mixture to make the ratio of milk to water ${tp / gt} : ${tq / gt}?`, 'the water to be added', [F(tq / gt, tp / gt), -1]))
  }
  return { vars: ['M', 'W'], truth: [M, W], algTruth: [F(M), F(W)], step: 1, max: 140, stmts, queries, fmtVars: (v) => `M = ${v[0]}, W = ${v[1]}` }
}

// ------------------------------------------------------------------------------------------------ profit and discount
function profitStory(rng: Rng, d: MockDifficulty): Story {
  const hard = d === 'hard'
  const CP = 20 * rng.int(3, hard ? 20 : 15)
  const mk = rng.pick([20, 25, 30, 40, 50, 60, 75, 80, 100])
  const disc = rng.pick([5, 10, 15, 20, 25])
  need((CP * (100 + mk)) % 100 === 0, 'marked price not whole')
  const MP = (CP * (100 + mk)) / 100
  need((MP * (100 - disc)) % 100 === 0, 'selling price not whole')
  const SP = (MP * (100 - disc)) / 100
  need(MP % 20 === 0 && SP % 20 === 0 && SP > CP && MP <= 880, 'prices off the grid')
  const profit = SP - CP
  const stmts: Stmt[] = []
  stmts.push(lin(`The cost price of the article is ₹${CP}.`, `CP = ${CP}`, [1, 0, 0], CP))
  stmts.push(lin(`The marked price of the article is ₹${MP}.`, `MP = ${MP}`, [0, 1, 0], MP))
  stmts.push(lin(`The article was sold for ₹${SP}.`, `SP = ${SP}`, [0, 0, 1], SP))
  stmts.push(lin(`The shopkeeper marked the article ${mk}% above its cost price.`, `MP = CP × ${100 + mk}/100`, [-(100 + mk), 100, 0], 0))
  stmts.push(lin(`A discount of ${disc}% was given on the marked price.`, `SP = MP × ${100 - disc}/100`, [0, -(100 - disc), 100], 0))
  stmts.push(lin(`The profit made on the sale was ₹${profit}.`, `SP − CP = ${profit}`, [-1, 0, 1], profit))
  if ((100 * profit) % CP === 0) stmts.push(lin(`The profit percent on the sale was ${(100 * profit) / CP}%.`, `SP = CP × ${100 + (100 * profit) / CP}/100`, [-(100 + (100 * profit) / CP), 0, 100], 0))
  stmts.push(lin(`The discount given was ₹${MP - SP}.`, `MP − SP = ${MP - SP}`, [0, 1, -1], MP - SP))
  const queries: Query[] = [
    qLin('What is the cost price of the article?', 'the cost price', [1, 0, 0]),
    qLin('What is the marked price of the article?', 'the marked price', [0, 1, 0]),
    qLin('What is the selling price of the article?', 'the selling price', [0, 0, 1]),
    qLin('What is the profit made on the article?', 'the profit', [-1, 0, 1]),
    qRatio('What is the profit percent on the article?', 'the profit percent', [-100, 0, 100], [1, 0, 0]),
    qRatio('What is the rate of discount given on the article?', 'the discount percent', [0, 100, -100], [0, 1, 0]),
  ]
  return { vars: ['CP', 'MP', 'SP'], truth: [CP, MP, SP], algTruth: [F(CP), F(MP), F(SP)], step: 20, max: 44, stmts, queries, fmtVars: (v) => `CP = ₹${v[0]}, MP = ₹${v[1]}, SP = ₹${v[2]}` }
}

// ------------------------------------------------------------------------------------------------ work
function workStory(rng: Rng, d: MockDifficulty): Story {
  const hard = d === 'hard'
  const three = rng.chance(hard ? 0.6 : 0.25)
  const k = three ? 3 : 2
  const [n1, n2] = twoNames(rng)
  const names = three ? ['A', 'B', 'C'] : [n1, n2]
  const POOL = three ? [6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36, 40, 45] : [6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36, 40, 45, 48, 60, 72, 90]
  const days = rng.sample(POOL, k)
  const rate = days.map((x) => F(1, x))
  const e = (...idx: number[]): Frac[] => Array.from({ length: k }, (_, i) => F(idx.includes(i) ? 1 : 0))
  const stmts: Stmt[] = []
  const tName = (i: number): string => names[i]
  days.forEach((a, i) => stmts.push({ text: `${tName(i)} alone can complete the work in ${a} days.`, eq: `rate of ${tName(i)} = 1/${a} per day`, row: e(i), rhs: F(1, a), ok: (v) => v[i] === a }))
  for (let i = 0; i < k; i++)
    for (let j = i + 1; j < k; j++) {
      const T = fdiv(F(days[i] * days[j]), F(days[i] + days[j]))
      if (T.d <= 4)
        stmts.push({ text: `${tName(i)} and ${tName(j)} together can complete the work in ${mixed(T)} days.`, eq: `rate of ${tName(i)} + rate of ${tName(j)} = 1/${fracText(T)}`, row: e(i, j), rhs: F(T.d, T.n), ok: (v) => v[i] * v[j] * T.d === T.n * (v[i] + v[j]) })
      for (const [x, y] of [[i, j], [j, i]]) {
        if (days[y] % days[x] === 0 && days[y] / days[x] >= 2) {
          const r = days[y] / days[x]
          stmts.push({ text: `${tName(x)} is ${r} times as efficient as ${tName(y)}.`, eq: `rate of ${tName(x)} = ${r} × rate of ${tName(y)}`, row: e(x).map((c, idx) => (idx === y ? F(-r) : c)), rhs: F(0), ok: (v) => v[y] === r * v[x] })
        }
      }
      const g = gcd(days[i], days[j])
      const [p, q] = [days[i] / g, days[j] / g]
      stmts.push({ text: `The times taken by ${tName(i)} and ${tName(j)} to complete the work alone are in the ratio ${p} : ${q}.`, eq: `time ${tName(i)} : time ${tName(j)} = ${p} : ${q}`, row: e().map((_, idx) => (idx === i ? F(p) : idx === j ? F(-q) : F(0))), rhs: F(0), ok: (v) => q * v[i] === p * v[j] })
    }
  if (three) {
    const [a, b, c] = days
    const T = fdiv(F(a * b * c), F(a * b + b * c + a * c))
    if (T.d <= 4) stmts.push({ text: `A, B and C together can complete the work in ${mixed(T)} days.`, eq: `rate A + rate B + rate C = 1/${fracText(T)}`, row: e(0, 1, 2), rhs: F(T.d, T.n), ok: (v) => v[0] * v[1] * v[2] * T.d === T.n * (v[0] * v[1] + v[1] * v[2] + v[0] * v[2]) })
  }
  const recip = (text: string, label: string, idx: number[], val: (v: number[]) => Frac): Query => ({ text, label, n: e().map(() => F(0)), n0: F(1), m: e(...idx), m0: F(0), val })
  const queries: Query[] = days.map((_, i) => recip(`In how many days can ${tName(i)} alone complete the work?`, `the days ${tName(i)} needs alone`, [i], (v) => F(v[i])))
  for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) queries.push(recip(`In how many days can ${tName(i)} and ${tName(j)} together complete the work?`, `the days ${tName(i)} and ${tName(j)} need together`, [i, j], (v) => F(v[i] * v[j], v[i] + v[j])))
  if (three) queries.push(recip('In how many days can A, B and C together complete the work?', 'the days all three need together', [0, 1, 2], (v) => F(v[0] * v[1] * v[2], v[0] * v[1] + v[1] * v[2] + v[0] * v[2])))
  return {
    vars: names.map((n) => `${n} (days alone)`),
    truth: days,
    algTruth: rate,
    step: 1,
    max: three ? 46 : 100,
    stmts,
    queries,
    fmtVars: (v) => names.map((n, i) => `${n} alone ${v[i]} days`).join(', '),
  }
}

// ------------------------------------------------------------------------------------------------ boats
function boatStory(rng: Rng, d: MockDifficulty): Story {
  const hard = d === 'hard'
  const s = rng.int(1, hard ? 12 : 9)
  const b = rng.int(s + 2, hard ? 36 : 28)
  const dn = b + s
  const up = b - s
  const stmts: Stmt[] = []
  stmts.push(lin(`The speed of the boat downstream is ${dn} km/h.`, `B + S = ${dn}`, [1, 1], dn))
  stmts.push(lin(`The speed of the boat upstream is ${up} km/h.`, `B − S = ${up}`, [1, -1], up))
  const t1 = rng.int(2, 5)
  stmts.push(lin(`The boat covers ${dn * t1} km downstream in ${t1} hours.`, `B + S = ${dn * t1}/${t1}`, [1, 1], dn))
  const t2 = rng.int(2, 5)
  stmts.push(lin(`The boat takes ${t2} hours to cover ${up * t2} km upstream.`, `B − S = ${up * t2}/${t2}`, [1, -1], up))
  stmts.push(lin(`The speed of the stream is ${s} km/h.`, `S = ${s}`, [0, 1], s))
  stmts.push(lin(`The speed of the boat in still water is ${b} km/h.`, `B = ${b}`, [1, 0], b))
  if (b % s === 0 && b / s >= 2) stmts.push(lin(`The speed of the boat in still water is ${b / s} times the speed of the stream.`, `B = ${b / s}S`, [1, -(b / s)], 0))
  const g = gcd(b, s)
  stmts.push(lin(`The speed of the boat in still water and the speed of the stream are in the ratio ${b / g} : ${s / g}.`, `B : S = ${b / g} : ${s / g}`, [s / g, -b / g], 0))
  const g2 = gcd(up, dn)
  stmts.push(lin(`The ratio of the upstream speed to the downstream speed of the boat is ${up / g2} : ${dn / g2}.`, `(B − S) : (B + S) = ${up / g2} : ${dn / g2}`, [dn / g2 - up / g2, -(dn / g2 + up / g2)].map((x) => x), 0))
  const Dd = dn * rng.int(1, 3)
  const Du = up * rng.int(1, 3)
  const recip = (text: string, label: string, m: number[], num: number, val: (v: number[]) => Frac): Query => ({ text, label, n: [F(0), F(0)], n0: F(num), m: m.map((x) => F(x)), m0: F(0), val })
  const queries: Query[] = [
    qLin('What is the speed of the boat in still water (in km/h)?', 'the still-water speed', [1, 0]),
    qLin('What is the speed of the stream (in km/h)?', 'the stream speed', [0, 1]),
    qLin('What is the downstream speed of the boat (in km/h)?', 'the downstream speed', [1, 1]),
    qLin('What is the upstream speed of the boat (in km/h)?', 'the upstream speed', [1, -1]),
    recip(`How long will the boat take to cover ${Dd} km downstream (in hours)?`, 'the downstream time', [1, 1], Dd, (v) => F(Dd, v[0] + v[1])),
    recip(`How long will the boat take to cover ${Du} km upstream (in hours)?`, 'the upstream time', [1, -1], Du, (v) => F(Du, v[0] - v[1])),
  ]
  return { vars: ['B', 'S'], truth: [b, s], algTruth: [F(b), F(s)], step: 1, max: 120, stmts, queries, fmtVars: (v) => `B = ${v[0]} km/h, S = ${v[1]} km/h` }
}

// ------------------------------------------------------------------------------------------------ two vehicles
function carStory(rng: Rng, d: MockDifficulty): Story {
  const hard = d === 'hard'
  const [na, nb] = twoNames(rng)
  const [ia, ib] = [na[0], nb[0]]
  const u = rng.int(20, hard ? 95 : 80)
  const w = rng.int(20, hard ? 95 : 80)
  need(u !== w && Math.abs(u - w) >= 2, 'speeds too close')
  const stmts: Stmt[] = []
  const g = gcd(u, w)
  stmts.push(lin(`The ratio of the speeds of ${na} and ${nb} is ${u / g} : ${w / g}.`, `${ia} : ${ib} = ${u / g} : ${w / g}`, [w / g, -u / g], 0))
  const fast = u > w ? 0 : 1
  const [nf, ns] = fast === 0 ? [na, nb] : [nb, na]
  stmts.push(lin(`${nf} travels ${Math.abs(u - w)} km/h faster than ${ns}.`, `${nf[0]} − ${ns[0]} = ${Math.abs(u - w)}`, fast === 0 ? [1, -1] : [-1, 1], Math.abs(u - w)))
  stmts.push(lin(`The sum of the speeds of ${na} and ${nb} is ${u + w} km/h.`, `${ia} + ${ib} = ${u + w}`, [1, 1], u + w))
  const t1 = rng.int(2, 6)
  stmts.push(lin(`Starting together from two places ${(u + w) * t1} km apart and travelling towards each other, ${na} and ${nb} meet after ${t1} hours.`, `${ia} + ${ib} = ${(u + w) * t1}/${t1}`, [1, 1], u + w))
  const t2 = rng.int(2, 8)
  stmts.push(lin(`${nf}, starting ${Math.abs(u - w) * t2} km behind ${ns} on the same road, catches up with ${ns} after ${t2} hours.`, `${nf[0]} − ${ns[0]} = ${Math.abs(u - w) * t2}/${t2}`, fast === 0 ? [1, -1] : [-1, 1], Math.abs(u - w)))
  const t3 = rng.int(2, 5)
  stmts.push(lin(`${na} covers ${u * t3} km in ${t3} hours.`, `${ia} = ${u * t3}/${t3}`, [1, 0], u))
  const t4 = rng.int(2, 5)
  stmts.push(lin(`${nb} covers ${w * t4} km in ${t4} hours.`, `${ib} = ${w * t4}/${t4}`, [0, 1], w))
  if (u % w === 0 && u / w >= 2) stmts.push(lin(`${na}'s speed is ${u / w} times ${nb}'s speed.`, `${ia} = ${u / w}${ib}`, [1, -(u / w)], 0))
  if (w % u === 0 && w / u >= 2) stmts.push(lin(`${nb}'s speed is ${w / u} times ${na}'s speed.`, `${ib} = ${w / u}${ia}`, [-(w / u), 1], 0))
  const Da = u * rng.int(2, 5)
  const Db = w * rng.int(2, 5)
  const recip = (text: string, label: string, m: number[], num: number, val: (v: number[]) => Frac): Query => ({ text, label, n: [F(0), F(0)], n0: F(num), m: m.map((x) => F(x)), m0: F(0), val })
  const queries: Query[] = [
    qLin(`What is the speed of ${na} (in km/h)?`, `${na}'s speed`, [1, 0]),
    qLin(`What is the speed of ${nb} (in km/h)?`, `${nb}'s speed`, [0, 1]),
    qLin(`What is the sum of the speeds of ${na} and ${nb} (in km/h)?`, 'the sum of the speeds', [1, 1]),
    qLin(`By how many km/h is ${nf} faster than ${ns}?`, 'the speed difference', fast === 0 ? [1, -1] : [-1, 1]),
    recip(`How long will ${na} take to cover ${Da} km (in hours)?`, `${na}'s time`, [1, 0], Da, (v) => F(Da, v[0])),
    recip(`How long will ${nb} take to cover ${Db} km (in hours)?`, `${nb}'s time`, [0, 1], Db, (v) => F(Db, v[1])),
    qRatio(`What is the ratio of the speed of ${na} to the speed of ${nb}?`, 'the ratio of the speeds', [1, 0], [0, 1], asRatio),
  ]
  return { vars: [ia, ib], truth: [u, w], algTruth: [F(u), F(w)], step: 1, max: 140, stmts, queries, fmtVars: (v) => `${ia} = ${v[0]} km/h, ${ib} = ${v[1]} km/h` }
}

const mkTpl = (name: string, story: (rng: Rng, d: MockDifficulty) => Story): Tpl => ({ name, gen: (rng, d) => build(rng, story(rng, d)) })

export const DS_TEMPLATES: Tpl[] = [
  mkTpl('ds2-age', ageStory),
  mkTpl('ds2-number', numberStory),
  mkTpl('ds2-class', classStory),
  mkTpl('ds2-mixture', mixtureStory),
  mkTpl('ds2-profit', profitStory),
  mkTpl('ds2-work', workStory),
  mkTpl('ds2-boat', boatStory),
  mkTpl('ds2-cars', carStory),
]
