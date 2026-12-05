// Small helpers shared by the Mensuration / Number System / HCF & LCM shortcut rules and templates.
import type { Drafted } from '../boats'
import type { QuestionDraft } from '../../mocks/types'
import { f, gcd, lcm } from '../shortcutKit'

/** A question together with its own 20-second method (the way boats.ts does it). */
export const withSc = (q: QuestionDraft, value: number | string, ...lines: string[]): Drafted => ({ ...q, shortcut: { value, lines } })

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹'
/** 12 → "¹²" */
export const sup = (n: number): string => String(n).split('').map((c) => SUP[Number(c)] ?? c).join('')

/** Prime factorisation as [prime, exponent] pairs. */
export function factorize(n: number): [number, number][] {
  const out: [number, number][] = []
  let m = n
  for (let p = 2; p * p <= m; p++) {
    let e = 0
    while (m % p === 0) {
      m /= p
      e++
    }
    if (e) out.push([p, e])
  }
  if (m > 1) out.push([m, 1])
  return out
}
/** 360 → "2³ × 3² × 5" */
export const factorText = (n: number): string => factorize(n).map(([p, e]) => (e > 1 ? `${p}${sup(e)}` : String(p))).join(' × ')

/** Multiplying by π = 22/7: cancels the 7 when it can. v = 22x/7, t = the working. */
export function pi(x: number): { v: number; t: string } {
  const v = (22 * x) / 7
  const q = x / 7
  const clean = Math.abs(q * 100 - Math.round(q * 100)) < 1e-9
  return { v, t: clean ? `22 × ${f(q)} = ${f(v)}` : `22/7 × ${f(x)} = ${f(v)}` }
}

/** A square worked the quick way: 47² = 50 × 44 + 3² = 2209. */
export function sqText(n: number): string {
  if (!Number.isInteger(n) || n < 15) return `${f(n)}² = ${f(n * n)}`
  const m = Math.round(n / 10) * 10
  const e = n - m
  if (e === 0) return `${n}² = ${f(n * n)}`
  return `${n}² = ${m} × ${n + e} + ${Math.abs(e)}² = ${f(m * (n + e))} + ${e * e} = ${f(n * n)}`
}

/** Known Pythagorean triples (primitive). */
export const BASE_TRIPLES: [number, number, number][] = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37], [11, 60, 61]]
/** "(35, 120, 125) = 5 × (7, 24, 25)" for a right triangle with legs a, b and hypotenuse c. */
export function tripleText(a: number, b: number, c: number): string {
  const g = gcd(gcd(a, b), c)
  const base = [a / g, b / g, c / g]
  const known = BASE_TRIPLES.some(([x, y, z]) => (x === base[0] && y === base[1] && z === base[2]) || (x === base[1] && y === base[0] && z === base[2]))
  if (g === 1) return `(${a}, ${b}, ${c}) is a Pythagorean triple`
  return known ? `(${a}, ${b}, ${c}) = ${g} × (${base.join(', ')}), a Pythagorean triple` : `(${a}, ${b}, ${c}) = ${g} × (${base.join(', ')})`
}
/** The hypotenuse of legs a, b when it is a whole number (always, in the questions that use it). */
export const hyp = (a: number, b: number): number => Math.round(Math.sqrt(a * a + b * b))

/** Euclid's division steps for HCF(a, b): "624 = 1 × 303 + 321, …". */
export function euclid(a: number, b: number): { hcf: number; text: string } {
  let x = Math.max(a, b)
  let y = Math.min(a, b)
  const steps: string[] = []
  while (y) {
    const q = Math.floor(x / y)
    const r = x - q * y
    steps.push(`${f(x)} = ${q} × ${f(y)} + ${r}`)
    x = y
    y = r
  }
  return { hcf: x, text: steps.join('; ') }
}

/** "12 = 2² × 3", or "5 (prime)". */
const factorLine = (n: number): string => (factorize(n).length === 1 && factorize(n)[0][1] === 1 ? `${n} (prime)` : `${n} = ${factorText(n) || '1'}`)

/** LCM by highest powers of the primes: "12 = 2² × 3; 10 = 2 × 5 → 2² × 3 × 5 = 60". */
export function lcmFactors(nums: number[]): { L: number; text: string } {
  const best = new Map<number, number>()
  for (const n of nums) for (const [p, e] of factorize(n)) best.set(p, Math.max(best.get(p) ?? 0, e))
  const ps = [...best.entries()].sort((x, y) => x[0] - y[0])
  const L = ps.reduce((a, [p, e]) => a * p ** e, 1)
  const each = nums.map(factorLine).join('; ')
  const expr = ps.map(([p, e]) => (e > 1 ? `${p}${sup(e)}` : String(p))).join(' × ')
  return { L, text: `${each} → LCM = ${expr}${expr === String(L) ? '' : ` = ${f(L)}`}` }
}
/** HCF by lowest powers of the common primes. */
export function hcfFactors(nums: number[]): { H: number; text: string } {
  const [first, ...rest] = nums.map((n) => new Map(factorize(n)))
  const common: [number, number][] = []
  for (const [p, e] of first) {
    const lo = Math.min(e, ...rest.map((m) => m.get(p) ?? 0))
    if (lo > 0) common.push([p, lo])
  }
  const H = common.reduce((a, [p, e]) => a * p ** e, 1)
  const each = nums.map(factorLine).join('; ')
  const expr = common.length ? common.map(([p, e]) => (e > 1 ? `${p}${sup(e)}` : String(p))).join(' × ') : '1'
  return { H, text: `${each} → HCF = ${expr}${expr === String(H) ? '' : ` = ${f(H)}`}` }
}

/** Plain-English list: "12, 10 and 4". */
export const andList = (xs: (number | string)[]): string => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)

export const lcmOf = (xs: number[]): number => xs.reduce(lcm, 1)
export const gcdOf = (xs: number[]): number => xs.reduce(gcd, 0)

/** How many multiples of k lie strictly between lo and hi: first and last multiple, then count. */
export function multiplesBetween(lo: number, hi: number, k: number): { first: number; last: number; count: number } {
  const first = (Math.floor(lo / k) + 1) * k
  const last = Math.floor((hi - 1) / k) * k
  return { first, last, count: last >= first ? (last - first) / k + 1 : 0 }
}

/** Digit list of a positive integer. */
export const digitsOf = (n: number): number[] => String(n).split('').map(Number)
