// Extra Number System and HCF & LCM templates (mn2-*). Each builds its answer one way, checks it a second way (ensure) and carries
// its own shortcut.
import type { Rng } from '../../mocks/rng'
import type { MockDifficulty } from '../../mocks/types'
import { ensure, need, nq, strQ } from '../../mocks/quant/util'
import type { Drafted } from '../boats'
import { f, gcd, lcm } from '../shortcutKit'
import { digitsOf, euclid, hcfFactors, lcmFactors, sqText, withSc } from './mensNumberKit'
import { cycleValue } from './mensNumberNumRules'

const NS = 'number-system' as const
const gcdAll = (xs: number[]) => xs.reduce(gcd, 0)
const lcmAll = (xs: number[]) => xs.reduce(lcm, 1)
/** "a/b" in lowest terms, or just "a" when b is 1 (the text the question options use). */
const fr = (n: number, d: number): string => {
  const g = gcd(n, d)
  return d / g === 1 ? String(n / g) : `${n / g}/${d / g}`
}

// ------------------------------------------------------------------------------------------------------- missing digits and divisibility
function missingDigit(rng: Rng): Drafted {
  const form = rng.int(0, 4)
  const len = rng.int(4, 6)
  const ds = Array.from({ length: len }, (_, i) => rng.int(i === 0 ? 1 : 0, 9))
  if (form <= 2) {
    const p = rng.int(1, len - 1)
    const rest = ds.map((d, i) => (i === p ? -1 : d))
    const text = rest.map((d) => (d < 0 ? '*' : String(d))).join('')
    const known = rest.filter((d) => d >= 0)
    const S = known.reduce((a, b) => a + b, 0)
    const withDigit = (d: number) => Number(rest.map((x) => (x < 0 ? d : x)).join(''))
    if (form === 0) {
      const m = S % 3
      need(m !== 0, 'digit sum already a multiple of 3')
      const smallest = rng.chance(0.5)
      const works = [...Array(10).keys()].filter((d) => withDigit(d) % 3 === 0)
      ensure(JSON.stringify(works) === JSON.stringify([...Array(10).keys()].filter((d) => (S + d) % 3 === 0)), 'missing digit (3): digit-sum rule disagrees with brute force')
      const ans = smallest ? works[0] : works[works.length - 1]
      const q = nq(rng, NS, `What is the ${smallest ? 'smallest' : 'largest'} digit that can replace * in the number ${text} so that it is divisible by 3?`, ans, [(ans + 1) % 10, (ans + 3) % 10, 9 - ans, S % 3].filter((x) => x > 0 && x !== ans), `Digit sum = ${S} + * must be a multiple of 3.\nDigits that work: ${[...Array(10).keys()].filter((d) => (S + d) % 3 === 0).join(', ')}; the ${smallest ? 'smallest' : 'largest'} is ${ans}.`, { sort: 'asc' })
      const worksDigits = [...Array(10).keys()].filter((d) => (S + d) % 3 === 0)
      return withSc(q, smallest ? worksDigits[0] : worksDigits[worksDigits.length - 1], `Divisible by 3 means the digit sum is a multiple of 3. Known digits add to ${known.join(' + ')} = ${S}.`, `${S} + * must be in the 3 table: * can be ${worksDigits.join(', ')}.`, `The ${smallest ? 'smallest' : 'largest'} digit is ${smallest ? worksDigits[0] : worksDigits[worksDigits.length - 1]}.`)
    }
    if (form === 1) {
      need(S % 9 !== 0, 'digit sum already a multiple of 9')
      const ans = 9 - (S % 9)
      ensure(withDigit(ans) % 9 === 0 && [...Array(10).keys()].filter((d) => withDigit(d) % 9 === 0).length === 1, 'missing digit (9) mismatch')
      const q = nq(rng, NS, `What digit should replace * in the number ${text} so that it is divisible by 9?`, ans, [S % 9, (ans + 1) % 10, (ans + 3) % 10, 9 - ans].filter((x) => x > 0 && x !== ans), `Digit sum = ${S} + * must be a multiple of 9.\n${S} leaves ${S % 9} when divided by 9, so * = 9 − ${S % 9} = ${ans}.`, { sort: 'asc' })
      const next = Math.ceil(S / 9) * 9
      return withSc(q, next - S, `Divisible by 9 means the digit sum is a multiple of 9. Known digits add to ${known.join(' + ')} = ${S}.`, `The next multiple of 9 is ${next}, so * = ${next} − ${S} = ${next - S}.`)
    }
    // divisible by 11: odd places (from the right) minus even places
    const fromRight = [...rest].reverse()
    const star = fromRight.indexOf(-1)
    const A = fromRight.filter((d, i) => i % 2 === 0 && d >= 0).reduce((a, b) => a + b, 0)
    const B = fromRight.filter((d, i) => i % 2 === 1 && d >= 0).reduce((a, b) => a + b, 0)
    const starOdd = star % 2 === 0
    const need11 = starOdd ? (((B - A) % 11) + 11) % 11 : (((A - B) % 11) + 11) % 11
    need(need11 > 0 && need11 <= 9, 'no single digit for 11')
    const ok = [...Array(10).keys()].filter((d) => withDigit(d) % 11 === 0)
    ensure(ok.length === 1 && ok[0] === need11, 'missing digit (11) mismatch')
    const q = nq(rng, NS, `What digit should replace * in the number ${text} so that it is divisible by 11?`, need11, [(need11 + 1) % 10, (need11 + 2) % 10, 11 - need11 > 0 && 11 - need11 < 10 ? 11 - need11 : need11 + 3, A % 10].filter((x) => x > 0 && x !== need11), `Sum of digits at odd places (from the right) − sum at even places must be 0 or a multiple of 11.\nOdd places = ${A}${starOdd ? ' + *' : ''}, even places = ${B}${starOdd ? '' : ' + *'}.\n* = ${need11}.`, { sort: 'asc' })
    const sumOdd = `${A}${starOdd ? ' + *' : ''}`
    const sumEven = `${B}${starOdd ? '' : ' + *'}`
    return withSc(q, need11, `Divisible by 11: (sum of digits at odd places) − (sum at even places) = 0 or ±11. Count places from the right.`, `Odd places (1st, 3rd, 5th): ${sumOdd}. Even places (2nd, 4th, 6th): ${sumEven}.`, starOdd ? `${A} + * − ${B} must be 0 or 11: * = ${B} − ${A} = ${B - A}${B - A < 0 ? `, add 11 = ${need11}` : ''}.` : `${A} − (${B} + *) must be 0 or 11: * = ${A} − ${B} = ${A - B}${A - B < 0 ? `, add 11 = ${need11}` : ''}.`)
  }
  const N = Number(ds.join(''))
  if (form === 3) {
    const S = digitsOf(N).reduce((a, b) => a + b, 0)
    need(S % 9 !== 0, 'already a multiple of 9')
    const ans = 9 - (N % 9)
    ensure((N + ans) % 9 === 0 && N % 9 === S % 9, 'add-to-9 mismatch')
    const q = nq(rng, NS, `What is the smallest number that can be added to ${N} to make it a multiple of 9?`, ans, [N % 9, ans + 1, ans + 9 > 0 ? 9 - ans : ans + 2, ans + 2].filter((x) => x > 0 && x !== ans), `A number leaves the same remainder as its digit sum when divided by 9.\nDigit sum = ${S}, remainder = ${S % 9}.\nNumber to add = 9 − ${S % 9} = ${ans}.`)
    return withSc(q, 9 - (S % 9), `A number and its digit sum leave the same remainder on division by 9: ${digitsOf(N).join(' + ')} = ${S}.`, `${S} ÷ 9 leaves ${S % 9}, so add 9 − ${S % 9} = ${9 - (S % 9)}.`)
  }
  const fromRight = digitsOf(N).reverse()
  const A = fromRight.filter((_, i) => i % 2 === 0).reduce((a, b) => a + b, 0)
  const B = fromRight.filter((_, i) => i % 2 === 1).reduce((a, b) => a + b, 0)
  const rem = N % 11
  need(rem > 0, 'already a multiple of 11')
  ensure((((A - B) % 11) + 11) % 11 === rem, 'alternating-sum remainder mismatch')
  const q = nq(rng, NS, `What is the smallest number that must be subtracted from ${N} to leave a multiple of 11?`, rem, [11 - rem, rem + 1, A - B > 0 ? A - B : B - A, rem + 11].filter((x) => x > 0 && x !== rem), `Alternate-digit sum from the right: odd places ${A}, even places ${B}.\n${A} − ${B} = ${A - B}, which leaves remainder ${rem} on division by 11.\nNumber to subtract = ${rem}.`)
  const diff = A - B
  const r = ((diff % 11) + 11) % 11
  return withSc(q, r, `Remainder on division by 11 = (odd-place digit sum − even-place digit sum) mod 11. Places from the right.`, `Odd places: ${fromRight.filter((_, i) => i % 2 === 0).join(' + ')} = ${A}; even places: ${fromRight.filter((_, i) => i % 2 === 1).join(' + ')} = ${B}.`, `${A} − ${B} = ${diff}${diff < 0 ? `; add 11 = ${diff + 11}` : diff >= 11 ? `; remove 11s = ${r}` : ''}, so the remainder, and the number to subtract, is ${r}.`)
}

// ------------------------------------------------------------------------------------------------------- sums of series
function sumSeries(rng: Rng, d: MockDifficulty): Drafted {
  const form = rng.int(0, d === 'hard' ? 5 : 3)
  if (form === 0) {
    const n = rng.int(20, 150)
    const S = (n * (n + 1)) / 2
    let loop = 0
    for (let i = 1; i <= n; i++) loop += i
    ensure(loop === S, 'natural sum mismatch')
    const q = nq(rng, NS, `What is the sum of the first ${n} natural numbers?`, S, [n * n, S + n, n * (n + 1), S - n], `Sum = n(n + 1)/2 = ${n} × ${n + 1}/2 = ${S}.`)
    return withSc(q, S, `Sum of the first n natural numbers = n(n + 1)/2.`, `${n} × ${n + 1} ÷ 2 = ${n % 2 === 0 ? `${n / 2} × ${n + 1}` : `${n} × ${(n + 1) / 2}`} = ${f(S)}.`)
  }
  if (form === 1) {
    const n = rng.int(12, 45)
    let loop = 0
    for (let i = 0; i < n; i++) loop += 2 * i + 1
    ensure(loop === n * n, 'odd sum mismatch')
    const q = nq(rng, NS, `What is the sum of the first ${n} odd numbers?`, n * n, [n * (n + 1), n * n - n, n * n + n, (n * (n + 1)) / 2], `The sum of the first n odd numbers is n² = ${n}² = ${n * n}.`)
    return withSc(q, n * n, `The sum of the first n odd numbers is simply n².`, `${sqText(n)}.`)
  }
  if (form === 2) {
    const n = rng.int(12, 60)
    let loop = 0
    for (let i = 1; i <= n; i++) loop += 2 * i
    ensure(loop === n * (n + 1), 'even sum mismatch')
    const q = nq(rng, NS, `What is the sum of the first ${n} even numbers?`, n * (n + 1), [n * n, (n * (n + 1)) / 2, n * (n - 1), n * (n + 2)], `The sum of the first n even numbers is n(n + 1) = ${n} × ${n + 1} = ${n * (n + 1)}.`)
    return withSc(q, n * (n + 1), `The sum of the first n even numbers is n(n + 1), twice the sum of 1 to n.`, `${n} × ${n + 1} = ${f(n * (n + 1))}.`)
  }
  if (form === 3) {
    const k = rng.int(3, 13)
    const N = rng.int(60, 220)
    let loop = 0
    for (let i = k; i <= N; i += k) loop += i
    const cnt = Math.floor(N / k)
    ensure(loop === (k * cnt * (cnt + 1)) / 2, 'multiples sum mismatch')
    const q = nq(rng, NS, `What is the sum of all the multiples of ${k} from 1 to ${N}?`, loop, [(N * (N + 1)) / 2, loop + k, loop - k, k * cnt * cnt], `Number of multiples = ⌊${N}/${k}⌋ = ${cnt}.\nSum = ${k} × (1 + 2 + … + ${cnt}) = ${k} × ${cnt} × ${cnt + 1}/2 = ${loop}.`)
    const last = cnt * k
    return withSc(q, ((k + last) * cnt) / 2, `Multiples of ${k} up to ${N}: ${k}, ${2 * k}, …, ${last} — that is ⌊${N} ÷ ${k}⌋ = ${cnt} terms.`, `Sum = number of terms × (first + last)/2 = ${cnt} × (${k} + ${last})/2 = ${cnt} × ${f((k + last) / 2)} = ${f(((k + last) * cnt) / 2)}.`)
  }
  if (form === 4) {
    const n = rng.int(5, 20)
    let loop = 0
    for (let i = 1; i <= n; i++) loop += i * i
    const S = (n * (n + 1) * (2 * n + 1)) / 6
    ensure(loop === S, 'squares sum mismatch')
    const q = nq(rng, NS, `What is the sum of the squares of the first ${n} natural numbers?`, S, [(n * (n + 1)) / 2, S + n * n, (n * (n + 1) * (2 * n + 1)) / 3, S - n], `Sum = n(n + 1)(2n + 1)/6 = ${n} × ${n + 1} × ${2 * n + 1}/6 = ${S}.`)
    return withSc(q, S, `Sum of squares 1² + … + n² = n(n + 1)(2n + 1)/6.`, `${n} × ${n + 1} × ${2 * n + 1} = ${f(n * (n + 1) * (2 * n + 1))}; ÷ 6 = ${f(S)}.`)
  }
  const n = rng.int(4, 12)
  let loop = 0
  for (let i = 1; i <= n; i++) loop += i ** 3
  const S = ((n * (n + 1)) / 2) ** 2
  ensure(loop === S, 'cubes sum mismatch')
  const q = nq(rng, NS, `What is the sum of the cubes of the first ${n} natural numbers?`, S, [(n * (n + 1)) / 2, (n * (n + 1) * (2 * n + 1)) / 6, S + n ** 3, S - n], `Sum of cubes = (n(n + 1)/2)² = (${(n * (n + 1)) / 2})² = ${S}.`)
  const t = (n * (n + 1)) / 2
  return withSc(q, t * t, `Sum of cubes 1³ + … + n³ = (sum of 1 to n)².`, `Sum of 1 to ${n} = ${n} × ${n + 1}/2 = ${t}.`, `Answer = ${sqText(t)}.`)
}

// ------------------------------------------------------------------------------------------------------- division algorithm
function divAlgo(rng: Rng, d: MockDifficulty): Drafted {
  const form = rng.int(0, d === 'hard' ? 3 : 2)
  if (form === 0) {
    const D = rng.int(12, 60)
    const Q = rng.int(15, 90)
    const R = rng.int(1, D - 1)
    const N = D * Q + R
    ensure(Math.floor(N / D) === Q && N % D === R, 'division algorithm mismatch')
    const q = nq(rng, NS, `When a number is divided by ${D}, the quotient is ${Q} and the remainder is ${R}. What is the number?`, N, [D * Q, D * Q - R, (D + Q) * R, D * Q + R + D], `Number = divisor × quotient + remainder = ${D} × ${Q} + ${R} = ${D * Q} + ${R} = ${N}.`)
    return withSc(q, D * Q + R, `Dividend = divisor × quotient + remainder.`, `${D} × ${Q} = ${f(D * Q)}; add the remainder ${R}: ${f(D * Q + R)}.`)
  }
  if (form === 1) {
    const D = rng.int(30, 999)
    const dv = rng.int(11, 99)
    const rem = D % dv
    need(rem > 0, 'already a multiple')
    const q = nq(rng, NS, `What is the smallest number that must be subtracted from ${D} so that the result is exactly divisible by ${dv}?`, rem, [dv - rem, rem + 1, Math.floor(D / dv), rem + dv], `${D} ÷ ${dv}: ${dv} × ${Math.floor(D / dv)} = ${dv * Math.floor(D / dv)}, remainder ${rem}.\nNumber to subtract = remainder = ${rem}.`)
    const k = Math.floor(D / dv)
    return withSc(q, D - dv * k, `Divide: ${dv} × ${k} = ${f(dv * k)}, which is the multiple of ${dv} just below ${f(D)}.`, `Subtract that from ${f(D)}: ${f(D)} − ${f(dv * k)} = ${D - dv * k}, so ${D - dv * k} must be taken away.`)
  }
  if (form === 2) {
    const D = rng.int(120, 999)
    const dv = rng.int(11, 99)
    const rem = D % dv
    need(rem > 0, 'already a multiple')
    const q = nq(rng, NS, `What is the smallest number that must be added to ${D} so that the sum is exactly divisible by ${dv}?`, dv - rem, [rem, dv - rem + 1, dv, dv - rem - 1 > 0 ? dv - rem - 1 : dv - rem + 2], `${D} ÷ ${dv} leaves remainder ${rem}.\nNumber to add = ${dv} − ${rem} = ${dv - rem}.`)
    const k = Math.floor(D / dv)
    return withSc(q, dv * (k + 1) - D, `${dv} × ${k} = ${f(dv * k)} is just below ${f(D)}, so the next multiple is ${dv} × ${k + 1} = ${f(dv * (k + 1))}.`, `Number to add = ${f(dv * (k + 1))} − ${f(D)} = ${dv * (k + 1) - D}.`)
  }
  for (let tries = 0; tries < 200; tries++) {
    const a = rng.pick([10, 5, 4, 8, 6])
    const b = rng.pick([5, 3, 4, 6, 2])
    const R = rng.int(4, 40)
    const D = b * R
    if (D % a !== 0 || R >= D) continue
    const Q = D / a
    const N = D * Q + R
    ensure(N % D === R && Math.floor(N / D) === Q && D === a * Q && D === b * R, 'division sum mismatch')
    const q = nq(rng, NS, `In a division sum the divisor is ${a} times the quotient and ${b} times the remainder. If the remainder is ${R}, what is the dividend?`, N, [D * Q, D + Q + R, D * R, N - R], `Divisor = ${b} × ${R} = ${D}; quotient = ${D}/${a} = ${Q}.\nDividend = ${D} × ${Q} + ${R} = ${N}.`)
    return withSc(q, D * Q + R, `Divisor = ${b} × remainder = ${b} × ${R} = ${D}.`, `Quotient = divisor ÷ ${a} = ${D} ÷ ${a} = ${f(Q)}.`, `Dividend = divisor × quotient + remainder = ${D} × ${f(Q)} + ${R} = ${f(D * Q)} + ${R} = ${f(N)}.`)
  }
  throw new Error('divAlgo: no case')
}

// ------------------------------------------------------------------------------------------------------- unit digits of products, sums and powers
function unitProduct(rng: Rng): Drafted {
  const form = rng.int(0, 3)
  const digitWrongs = (ans: number) => [(ans + 1) % 10, (ans + 2) % 10, (ans + 5) % 10, (ans + 7) % 10, (ans + 3) % 10].filter((x) => x !== ans)
  if (form === 0) {
    const [a, b, c] = [rng.int(21, 999), rng.int(21, 999), rng.int(21, 999)]
    const u = [a, b, c].map((x) => x % 10)
    const ans = (u[0] * u[1] * u[2]) % 10
    need(ans !== 0 && u.every((x) => x > 1), 'unit digit product trivial')
    ensure(Number((BigInt(a) * BigInt(b) * BigInt(c)) % 10n) === ans, 'unit digit product mismatch')
    const q = nq(rng, NS, `What is the unit digit of the product ${a} × ${b} × ${c}?`, ans, digitWrongs(ans), `Only the unit digits matter: ${u[0]} × ${u[1]} × ${u[2]}.\n${u[0]} × ${u[1]} = ${u[0] * u[1]}, unit digit ${(u[0] * u[1]) % 10}; ${(u[0] * u[1]) % 10} × ${u[2]} = ${((u[0] * u[1]) % 10) * u[2]}.\nUnit digit = ${ans}.`, { sort: 'asc' })
    const p1 = (u[0] * u[1]) % 10
    return withSc(q, (p1 * u[2]) % 10, `The unit digit of a product depends only on the unit digits: ${u.join(', ')}.`, `${u[0]} × ${u[1]} = ${u[0] * u[1]} → unit digit ${p1}; then ${p1} × ${u[2]} = ${p1 * u[2]} → unit digit ${(p1 * u[2]) % 10}.`)
  }
  if (form === 1) {
    const a = rng.int(21, 999)
    const b = rng.int(21, 999)
    const c = rng.int(21, 999)
    const u = [a, b, c].map((x) => x % 10)
    const ans = (u[0] + u[1] + u[2]) % 10
    need(ans !== 0, 'zero unit digit')
    ensure(Number((BigInt(a) + BigInt(b) + BigInt(c)) % 10n) === ans, 'unit digit sum mismatch')
    const q = nq(rng, NS, `What is the unit digit of the sum ${a} + ${b} + ${c}?`, ans, digitWrongs(ans), `Add the unit digits only: ${u[0]} + ${u[1]} + ${u[2]} = ${u[0] + u[1] + u[2]}.\nUnit digit = ${ans}.`, { sort: 'asc' })
    return withSc(q, (u[0] + u[1] + u[2]) % 10, `Only the unit digits matter when adding: ${u.join(' + ')} = ${u[0] + u[1] + u[2]}.`, `The unit digit of ${u[0] + u[1] + u[2]} is ${(u[0] + u[1] + u[2]) % 10}.`)
  }
  const a = rng.int(2, 19)
  const b = rng.int(2, 19)
  const m = rng.int(21, 150)
  const n = rng.int(21, 150)
  const u1 = cycleValue(a % 10, m, 10)
  const u2 = cycleValue(b % 10, n, 10)
  const product = form === 2
  const ans = product ? (u1.v * u2.v) % 10 : (u1.v + u2.v) % 10
  need(ans !== 0 && a % 10 > 1 && b % 10 > 1, 'zero unit digit')
  const direct = (x: number, e: number) => {
    let r = 1n
    for (let i = 0; i < e; i++) r = (r * BigInt(x)) % 10n
    return Number(r)
  }
  ensure((product ? (direct(a, m) * direct(b, n)) % 10 : (direct(a, m) + direct(b, n)) % 10) === ans, 'unit digit of powers mismatch')
  const q = nq(rng, NS, `What is the unit digit of ${a}^${m} ${product ? '×' : '+'} ${b}^${n}?`, ans, digitWrongs(ans), `Unit digit of ${a}^${m}: the last digit ${a % 10} repeats in cycles; ${m} ÷ 4 leaves ${m % 4}, giving ${u1.v}.\nUnit digit of ${b}^${n}: ${n} ÷ 4 leaves ${n % 4}, giving ${u2.v}.\nUnit digit of ${u1.v} ${product ? '×' : '+'} ${u2.v} = ${ans}.`, { sort: 'asc' })
  const cyc = (x: number, e: number, u: ReturnType<typeof cycleValue>) => (u.cyc.len === 1 ? `last digit ${x % 10}: every power ends in ${u.v}` : `last digit ${x % 10}: powers end in ${u.cyc.seq.join(', ')} (cycle of ${u.cyc.len}); ${e} ÷ ${u.cyc.len} leaves ${e % u.cyc.len}, so ${u.v}`)
  return withSc(q, ans, `Unit digit of ${a}^${m}: ${cyc(a, m, u1)}.`, `Unit digit of ${b}^${n}: ${cyc(b, n, u2)}.`, `${product ? `${u1.v} × ${u2.v} = ${u1.v * u2.v}` : `${u1.v} + ${u2.v} = ${u1.v + u2.v}`}, so the unit digit is ${ans}.`)
}

// ------------------------------------------------------------------------------------------------------- highest power in a factorial
function powerInFactorial(rng: Rng): Drafted {
  const p = rng.pick([2, 3, 5, 7, 6, 12])
  const n = rng.int(20, 100)
  const leg = (x: number) => {
    let s = 0
    for (let k = x; k <= n; k *= x) s += Math.floor(n / k)
    return s
  }
  const v = p === 6 ? Math.min(leg(2), leg(3)) : p === 12 ? Math.min(Math.floor(leg(2) / 2), leg(3)) : leg(p)
  let fct = 1n
  for (let i = 2; i <= n; i++) fct *= BigInt(i)
  let cnt = 0
  let rest = fct
  while (rest % BigInt(p) === 0n) {
    rest /= BigInt(p)
    cnt++
  }
  ensure(cnt === v, 'power in factorial: big-integer division disagrees with the formula')
  const q = nq(rng, NS, `What is the highest power of ${p} that divides ${n}! exactly?`, v, [Math.floor(n / p), v + 1, v - 1 > 0 ? v - 1 : v + 3, n - 1, leg(p === 12 ? 2 : p === 6 ? 2 : p) + 1], `Count the factors of ${p} in ${n}! by dividing repeatedly: ${n}/${p}, ${n}/${p}², …\nHighest power = ${v}.`)
  const terms = (x: number) => {
    const t: number[] = []
    for (let k = x; k <= n; k *= x) t.push(Math.floor(n / k))
    return { t, sum: t.reduce((a, b) => a + b, 0), text: `${n} ÷ ${x}` + t.map((_, i) => (i === 0 ? '' : `, ${n} ÷ ${x ** (i + 1)}`)).join('') }
  }
  if (p === 6 || p === 12) {
    const a = terms(2)
    const b = terms(3)
    const e2 = p === 12 ? Math.floor(a.sum / 2) : a.sum
    const val = Math.min(e2, b.sum)
    return withSc(q, val, `${p} = ${p === 6 ? '2 × 3' : '2² × 3'}, so count the powers of 2 and of 3 in ${n}!; the scarcer one decides.`, `Powers of 3: ${b.t.join(' + ')} = ${b.sum}. Powers of 2: ${a.t.join(' + ')} = ${a.sum}${p === 12 ? `, and 12 needs two 2s per copy: ⌊${a.sum}/2⌋ = ${e2}` : ''}.`, `Smaller of ${e2} and ${b.sum} = ${val}.`)
  }
  const t = terms(p)
  return withSc(q, t.sum, `Highest power of ${p} in ${n}! = ⌊${n}/${p}⌋ + ⌊${n}/${p}²⌋ + … (ignore remainders).`, `${t.t.map((x, i) => `⌊${n}/${p ** (i + 1)}⌋ = ${x}`).join(', ')}.`, `Total = ${t.t.join(' + ')} = ${t.sum}.`)
}

// ------------------------------------------------------------------------------------------------------- HCF and LCM of given numbers
const LCM_POOL = [4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 24, 25, 28, 30, 35, 36, 40, 45, 48, 50, 60]
function hcfLcmFind(rng: Rng, d: MockDifficulty): Drafted {
  const form = rng.int(0, d === 'hard' ? 3 : 2)
  if (form === 0 || form === 3 && rng.chance(0.5)) {
    for (let tries = 0; tries < 200; tries++) {
      const g = rng.int(3, 24)
      const ks = [rng.int(2, 16), rng.int(2, 16), rng.int(2, 16)]
      if (new Set(ks).size < 3 || gcdAll(ks) !== 1) continue
      const nums = ks.map((k) => g * k).sort((x, y) => x - y)
      let best = 0
      for (let c = nums[0]; c >= 1; c--) if (nums.every((x) => x % c === 0)) { best = c; break }
      ensure(best === g, 'HCF of three: brute force disagrees')
      const wording = rng.pick([`What is the HCF of ${nums[0]}, ${nums[1]} and ${nums[2]}?`, `What is the greatest number that exactly divides ${nums[0]}, ${nums[1]} and ${nums[2]}?`])
      const q = nq(rng, NS, wording, g, [g * 2, g + 2, nums[0] - nums[1] > 0 ? nums[0] - nums[1] : nums[1] - nums[0], g - 1 > 0 ? g - 1 : g + 3], `Prime factors of each number; the HCF takes the common primes with the lowest powers.\nHCF = ${g}.`)
      const h = hcfFactors(nums)
      return withSc(q, h.H, h.text + '.', `Check with the differences: ${nums[1]} − ${nums[0]} = ${nums[1] - nums[0]} and ${nums[2]} − ${nums[1]} = ${nums[2] - nums[1]}; the HCF divides both.`)
    }
    throw new Error('hcfLcmFind: no HCF set')
  }
  if (form === 1 || form === 3) {
    for (let tries = 0; tries < 200; tries++) {
      const nums = rng.sample(LCM_POOL, 3).sort((x, y) => x - y)
      const L = lcmAll(nums)
      if (L > 1500) continue
      let loopL = nums[2]
      while (!nums.every((x) => loopL % x === 0)) loopL += nums[2]
      ensure(loopL === L, 'LCM of three: brute force disagrees')
      const wording = rng.pick([`What is the LCM of ${nums[0]}, ${nums[1]} and ${nums[2]}?`, `What is the least number that is exactly divisible by ${nums[0]}, ${nums[1]} and ${nums[2]}?`])
      const q = nq(rng, NS, wording, L, [nums[0] * nums[1] * nums[2], L / 2, L * 2, nums[2] * 2], `Prime factors of each number; the LCM takes every prime with its highest power.\nLCM = ${L}.`)
      const l = lcmFactors(nums)
      return withSc(q, l.L, l.text + '.', `Check: ${l.L} ÷ ${nums[0]} = ${f(l.L / nums[0])}, ${l.L} ÷ ${nums[1]} = ${f(l.L / nums[1])}, ${l.L} ÷ ${nums[2]} = ${f(l.L / nums[2])}, all whole numbers.`)
    }
    throw new Error('hcfLcmFind: no LCM set')
  }
  for (let tries = 0; tries < 200; tries++) {
    const h = rng.int(2, 15)
    const p = rng.int(2, 12)
    const qn = rng.int(2, 12)
    if (gcd(p, qn) !== 1 || p === qn) continue
    const a = h * p
    const b = h * qn
    const L = h * p * qn
    ensure(gcd(a, b) === h && lcm(a, b) === L, 'sum of HCF and LCM identities')
    const [x, y] = a < b ? [a, b] : [b, a]
    const q = nq(rng, NS, `What is the sum of the HCF and the LCM of ${x} and ${y}?`, h + L, [L, h * L, h + h * L, L - h], `HCF = ${h} and LCM = ${x} × ${y}/${h} = ${L}.\nSum = ${h} + ${L} = ${h + L}.`)
    const e = euclid(x, y)
    const lc = (x * y) / e.hcf
    return withSc(q, e.hcf + lc, `HCF by division: ${e.text}, so HCF = ${e.hcf}.`, `LCM = product ÷ HCF = ${x} × ${y} ÷ ${e.hcf} = ${f(x * y)} ÷ ${e.hcf} = ${f(lc)}.`, `Sum = ${e.hcf} + ${f(lc)} = ${f(e.hcf + lc)}.`)
  }
  throw new Error('hcfLcmFind: no pair')
}

// ------------------------------------------------------------------------------------------------------- HCF and LCM of fractions and decimals
function hcfLcmFractions(rng: Rng): Drafted {
  const form = rng.int(0, 3)
  if (form <= 1) {
    for (let tries = 0; tries < 300; tries++) {
      const dens = [rng.int(2, 15), rng.int(2, 15), rng.int(2, 15)]
      const nums = [rng.int(1, 18), rng.int(1, 18), rng.int(1, 18)]
      if (nums.some((n, i) => gcd(n, dens[i]) !== 1 || n === dens[i])) continue
      if (new Set(nums.map((n, i) => `${n}/${dens[i]}`)).size < 3) continue
      const hcfN = gcdAll(nums)
      const lcmN = lcmAll(nums)
      const hcfD = gcdAll(dens)
      const lcmD = lcmAll(dens)
      need(lcmN <= 400 && lcmD <= 400, 'too large')
      const list = nums.map((n, i) => `${n}/${dens[i]}`)
      const isHcf = form === 0
      const correct = isHcf ? fr(hcfN, lcmD) : fr(lcmN, hcfD)
      // second route: the HCF goes into every fraction a whole number of times, and every fraction goes into the LCM
      if (isHcf) ensure(nums.every((n, i) => (n * lcmD) % (dens[i] * hcfN) === 0), 'fraction HCF does not go into every fraction a whole number of times')
      else ensure(nums.every((n, i) => (lcmN * dens[i]) % (hcfD * n) === 0), 'fraction LCM is not a whole-number multiple of every fraction')
      const wrong = [isHcf ? fr(lcmN, hcfD) : fr(hcfN, lcmD), fr(hcfN, hcfD), fr(lcmN, lcmD), isHcf ? fr(hcfN, lcmD * 2) : fr(lcmN * 2, hcfD), fr(hcfD, lcmN), fr(hcfN * 2, lcmD)]
      const q = strQ(rng, { topic: NS, stem: `What is the ${isHcf ? 'HCF' : 'LCM'} of ${list[0]}, ${list[1]} and ${list[2]}?`, correct, wrong, why: isHcf ? `HCF of fractions = HCF of numerators ÷ LCM of denominators = HCF(${nums.join(', ')}) ÷ LCM(${dens.join(', ')}) = ${hcfN}/${lcmD}.` : `LCM of fractions = LCM of numerators ÷ HCF of denominators = LCM(${nums.join(', ')}) ÷ HCF(${dens.join(', ')}) = ${lcmN}/${hcfD}.`, none: 0.1 })
      return withSc(q, correct, isHcf ? `HCF of fractions = HCF of numerators ÷ LCM of denominators (fractions in lowest terms).` : `LCM of fractions = LCM of numerators ÷ HCF of denominators (fractions in lowest terms).`, isHcf ? `Numerators ${nums.join(', ')}: HCF = ${hcfN}. Denominators ${dens.join(', ')}: LCM = ${lcmD}.` : `Numerators ${nums.join(', ')}: LCM = ${lcmN}. Denominators ${dens.join(', ')}: HCF = ${hcfD}.`, `Answer = ${isHcf ? `${hcfN}/${lcmD}` : `${lcmN}/${hcfD}`}${(isHcf ? `${hcfN}/${lcmD}` : `${lcmN}/${hcfD}`) === correct ? '' : ` = ${correct}`}.`)
    }
    throw new Error('fractions: no set')
  }
  for (let tries = 0; tries < 300; tries++) {
    const g = rng.int(1, 9)
    const ks = [rng.int(2, 14), rng.int(2, 14), rng.int(2, 14)].slice(0, 3)
    if (new Set(ks).size < 3 || gcdAll(ks) !== 1) continue
    const vals = ks.map((k) => g * k).sort((x, y) => x - y)
    need(vals.every((v) => v % 10 !== 0) && vals.length === 3, 'decimal set')
    const text = vals.map((v) => (v / 10).toFixed(1))
    const isHcf = form === 2
    const H = gcdAll(vals)
    const L = lcmAll(vals)
    need(L <= 3000, 'LCM too big')
    ensure(vals.every((v) => v % H === 0) && vals.every((v) => L % v === 0), 'decimal HCF/LCM mismatch')
    const ans = (isHcf ? H : L) / 10
    const q = nq(rng, NS, `What is the ${isHcf ? 'HCF' : 'LCM'} of ${text[0]}, ${text[1]} and ${text[2]}?`, ans, [isHcf ? L / 10 : H / 10, isHcf ? H : L, ans * 10, ans / 10, ans + 0.1].filter((x) => x > 0), `Remove the decimal point: ${vals.join(', ')}.\n${isHcf ? 'HCF' : 'LCM'} = ${isHcf ? H : L}; bring back one decimal place: ${ans}.`)
    const h = isHcf ? hcfFactors(vals) : lcmFactors(vals)
    return withSc(q, ans, `Multiply by 10 to remove the decimal point: ${vals.join(', ')}.`, h.text + '.', `Put the point back (one place): ${f(isHcf ? H : L)} ÷ 10 = ${f(ans)}.`)
  }
  throw new Error('decimals: no set')
}

// ------------------------------------------------------------------------------------------------------- greatest equal pieces, largest tiles
function pieces(rng: Rng, d: MockDifficulty): Drafted {
  const form = rng.int(0, d === 'hard' ? 4 : 3)
  for (let tries = 0; tries < 300; tries++) {
    const g = rng.int(3, 30)
    if (form <= 1 || form === 4) {
      const ks = [rng.int(2, 18), rng.int(2, 18), rng.int(2, 18)]
      if (new Set(ks).size < 3 || gcdAll(ks) !== 1) continue
      const lens = ks.map((k) => g * k).sort((x, y) => x - y)
      need(lens[2] <= 400, 'too long')
      let best = 0
      for (let c = lens[0]; c >= 1; c--) if (lens.every((x) => x % c === 0)) { best = c; break }
      ensure(best === g, 'pieces: brute force disagrees')
      const total = lens.reduce((a, b) => a + b, 0) / g
      const h = hcfFactors(lens)
      if (form === 0) {
        const q = nq(rng, NS, `Three ropes of lengths ${lens[0]} m, ${lens[1]} m and ${lens[2]} m are cut into pieces of equal length, as long as possible, with nothing left over. What is the length of each piece (in metres)?`, g, [g * 2, g + 2, g - 1 > 0 ? g - 1 : g + 3, lens[1] - lens[0]], `Longest equal piece = HCF of the lengths = HCF(${lens.join(', ')}) = ${g} m.`, { post: ' m' })
        return withSc(q, h.H, `The longest equal piece that fits every rope exactly is the HCF of the lengths.`, h.text + ' m.')
      }
      if (form === 1) {
        const q = nq(rng, NS, `Three ropes of lengths ${lens[0]} m, ${lens[1]} m and ${lens[2]} m are cut into pieces of equal length, as long as possible, with nothing left over. How many pieces are there in all?`, total, [lens[0] / g + lens[1] / g, total + 1, total - 1, total * 2], `Piece length = HCF = ${g} m.\nPieces = ${lens.map((x) => `${x}/${g}`).join(' + ')} = ${lens.map((x) => x / g).join(' + ')} = ${total}.`)
        return withSc(q, (lens[0] + lens[1] + lens[2]) / h.H, `Longest piece = HCF: ${h.text} m.`, `Pieces = total length ÷ piece = ${lens.join(' + ')} = ${f(lens[0] + lens[1] + lens[2])}; ÷ ${h.H} = ${f((lens[0] + lens[1] + lens[2]) / h.H)}.`)
      }
      const q = nq(rng, NS, `Three containers hold ${lens[0]} litres, ${lens[1]} litres and ${lens[2]} litres of milk. What is the largest measure (in litres) that can measure the milk in each container an exact number of times?`, g, [g * 2, g + 2, g - 1 > 0 ? g - 1 : g + 3, lens[1] - lens[0]], `Largest measure = HCF(${lens.join(', ')}) = ${g} litres.`, { post: ' litres' })
      return withSc(q, h.H, `The largest measure that goes into every quantity exactly is their HCF.`, h.text + ' litres.')
    }
    const k1 = rng.int(3, 24)
    const k2 = rng.int(3, 24)
    if (gcd(k1, k2) !== 1 || k1 === k2) continue
    const [L, B] = [Math.max(k1, k2) * g, Math.min(k1, k2) * g]
    need(L <= 600 && g >= 5, 'hall size')
    let best = 0
    for (let c = B; c >= 1; c--) if (L % c === 0 && B % c === 0) { best = c; break }
    ensure(best === g, 'tile side: brute force disagrees')
    const e = euclid(L, B)
    if (form === 2) {
      const q = nq(rng, NS, `A rectangular hall is ${L} cm long and ${B} cm wide. What is the side (in cm) of the largest square tile that can pave it exactly, without cutting any tile?`, g, [g * 2, g + 5, L - B, g - 2 > 0 ? g - 2 : g + 7], `Side of the largest tile = HCF(${L}, ${B}) = ${g} cm.`, { post: ' cm' })
      return withSc(q, e.hcf, `The largest square tile that fits both sides exactly has side = HCF of the length and width.`, `HCF by division: ${e.text}.`, `Side = ${e.hcf} cm.`)
    }
    const count = (L / g) * (B / g)
    const q = nq(rng, NS, `A rectangular hall is ${L} cm long and ${B} cm wide. It is paved with the largest possible square tiles, none cut. How many tiles are needed?`, count, [(L * B) / g, count + L / g, count - 1, L / g + B / g], `Side of the largest tile = HCF(${L}, ${B}) = ${g} cm.\nTiles = (${L}/${g}) × (${B}/${g}) = ${L / g} × ${B / g} = ${count}.`)
    return withSc(q, (L / e.hcf) * (B / e.hcf), `Largest square tile: side = HCF of ${L} and ${B}. Division steps: ${e.text}, so the side is ${e.hcf} cm.`, `Tiles along the length = ${L} ÷ ${e.hcf} = ${L / e.hcf}; along the width = ${B} ÷ ${e.hcf} = ${B / e.hcf}.`, `Tiles = ${L / e.hcf} × ${B / e.hcf} = ${f((L / e.hcf) * (B / e.hcf))}.`)
  }
  throw new Error('pieces: no case')
}

// ------------------------------------------------------------------------------------------------------- meeting again on a circular track
const LAP_POOL = [12, 15, 18, 20, 24, 30, 36, 40, 45, 48, 50, 60, 72, 75, 90]
function circleTrack(rng: Rng, d: MockDifficulty): Drafted {
  const form = rng.int(0, d === 'hard' ? 3 : 2)
  for (let tries = 0; tries < 300; tries++) {
    const k = form === 1 ? 3 : 2
    const laps = rng.sample(LAP_POOL, k).sort((x, y) => x - y)
    const L = lcmAll(laps)
    if (L > 900 || L === laps[k - 1]) continue
    let loopL = laps[k - 1]
    while (!laps.every((x) => loopL % x === 0)) loopL += laps[k - 1]
    ensure(loopL === L, 'circular track: brute-force LCM disagrees')
    const head = k === 2 ? `Two runners A and B start together from the same point of a circular track and run in the same direction. A takes ${laps[0]} seconds and B takes ${laps[1]} seconds to complete one round.` : `Three runners A, B and C start together from the same point of a circular track and run in the same direction. They take ${laps[0]}, ${laps[1]} and ${laps[2]} seconds respectively to complete one round.`
    const l = lcmFactors(laps)
    if (form <= 1) {
      const q = nq(rng, NS, `${head} After how many seconds will they all be together at the starting point again?`, L, [laps.reduce((a, b) => a + b, 0), laps[k - 1] * 2, L / 2, L * 2].filter((x) => x !== L), `They meet at the start after LCM(${laps.join(', ')}) = ${L} seconds.`, { post: ' seconds' })
      return withSc(q, l.L, `Together again at the start after the LCM of the lap times.`, l.text + ' seconds.')
    }
    if (form === 2) {
      const q = nq(rng, NS, `${head} How many rounds will the fastest runner have completed when they first meet again at the starting point?`, L / laps[0], [L / laps[k - 1], L, L / laps[0] + 1, L / laps[0] - 1 > 0 ? L / laps[0] - 1 : L / laps[0] + 2], `They meet after LCM(${laps.join(', ')}) = ${L} seconds.\nThe fastest takes ${laps[0]} s per round: ${L}/${laps[0]} = ${L / laps[0]} rounds.`)
      return withSc(q, l.L / laps[0], l.text + ' seconds.', `Fastest runner (${laps[0]} s a round): ${l.L} ÷ ${laps[0]} = ${f(l.L / laps[0])} rounds.`)
    }
    need(L % 30 === 0, 'not a clean number of minutes')
    const q = nq(rng, NS, `${head} After how many minutes will they meet again at the starting point?`, L / 60, [L / 6, L / 30, laps[k - 1] / 6, L / 60 + 1], `They meet after LCM(${laps.join(', ')}) = ${L} seconds.\n${L} seconds = ${L}/60 = ${L / 60} minutes.`, { post: ' minutes' })
    return withSc(q, l.L / 60, l.text + ' seconds.', `Convert to minutes: ${l.L} ÷ 60 = ${f(l.L / 60)} minutes.`)
  }
  throw new Error('circleTrack: no case')
}

// ------------------------------------------------------------------------------------------------------- HCF, LCM and ratios, co-primes
function ratioHcf(rng: Rng, d: MockDifficulty): Drafted {
  const form = rng.int(0, d === 'hard' ? 3 : 2)
  for (let tries = 0; tries < 300; tries++) {
    const p = rng.int(1, 9)
    const qn = rng.int(2, 9)
    if (p >= qn || gcd(p, qn) !== 1) continue
    const h = rng.int(2, 20)
    const x = h * p
    const y = h * qn
    ensure(gcd(x, y) === h && lcm(x, y) === h * p * qn, 'ratio HCF identities')
    if (form === 0) {
      need(p > 1, 'ratio 1 : n is dull')
      const q = nq(rng, NS, `Two numbers are in the ratio ${p} : ${qn} and their HCF is ${h}. What is their LCM?`, h * p * qn, [x + y, h * (p + qn), p * qn, h * h * p * qn], `Numbers = ${p}h and ${qn}h = ${x} and ${y}.\nLCM = h × ${p} × ${qn} = ${h} × ${p * qn} = ${h * p * qn}.`)
      return withSc(q, h * p * qn, `The numbers are ${p} × ${h} and ${qn} × ${h}; since ${p} and ${qn} are co-prime, LCM = HCF × ${p} × ${qn}.`, `LCM = ${h} × ${p * qn} = ${f(h * p * qn)}.`)
    }
    if (form === 1) {
      need(p > 1, 'ratio 1 : n is dull')
      const L = h * p * qn
      const asked = rng.chance(0.5) ? 'sum' : 'smaller'
      const ans = asked === 'sum' ? h * (p + qn) : h * p
      const q = nq(rng, NS, `Two numbers are in the ratio ${p} : ${qn} and their LCM is ${L}. What is the ${asked === 'sum' ? 'sum of the two numbers' : 'smaller number'}?`, ans, [h * qn, L / p, asked === 'sum' ? h * p : h * (p + qn), ans + h], `LCM = h × ${p} × ${qn} = ${L} ⇒ h = ${L}/${p * qn} = ${h}.\n${asked === 'sum' ? `Sum = ${h} × (${p} + ${qn}) = ${ans}` : `Smaller = ${p} × ${h} = ${ans}`}.`)
      return withSc(q, ans, `With HCF h the numbers are ${p}h and ${qn}h, and their LCM is h × ${p} × ${qn} = ${p * qn}h.`, `h = ${f(L)} ÷ ${p * qn} = ${f(L / (p * qn))}.`, asked === 'sum' ? `Sum = ${p + qn} × ${f(L / (p * qn))} = ${f((p + qn) * (L / (p * qn)))}.` : `Smaller = ${p} × ${f(L / (p * qn))} = ${f(p * (L / (p * qn)))}.`)
    }
    if (form === 2) {
      const a = rng.int(3, 24)
      const b = rng.int(3, 24)
      if (gcd(a, b) !== 1 || a === b) continue
      const [s, t] = [Math.min(a, b), Math.max(a, b)]
      const q = nq(rng, NS, `Two numbers are co-prime and their LCM is ${a * b}. If one of them is ${s}, what is the other number?`, t, [a * b - s, t + 1, a + b, a * b / (s + 1)].filter((x) => Number.isInteger(x) && x > 0), `Co-prime numbers have HCF 1, so LCM = product.\nOther number = ${a * b}/${s} = ${t}.`)
      return withSc(q, (a * b) / s, `Co-prime means HCF = 1, so LCM = product of the two numbers.`, `Other number = ${f(a * b)} ÷ ${s} = ${f((a * b) / s)}.`)
    }
    // hard: sum of reciprocals = (x + y)/(xy) = S/(HCF × LCM)
    need(p > 1, 'ratio 1 : n is dull')
    const S = x + y
    const L = h * p * qn
    const correct = fr(S, h * L)
    ensure(Math.abs(S / (h * L) - (1 / x + 1 / y)) < 1e-12, 'reciprocal sum mismatch')
    const q = strQ(rng, { topic: NS, stem: `The sum of two numbers is ${S}, their HCF is ${h} and their LCM is ${L}. What is the sum of their reciprocals?`, correct, wrong: [fr(h * L, S), fr(S, L), fr(S, h), fr(L, S), fr(S + h, h * L), fr(S, h * L * 2)], why: `Product of the numbers = HCF × LCM = ${h} × ${L} = ${h * L}.\n1/x + 1/y = (x + y)/(xy) = ${S}/${h * L} = ${correct}.`, none: 0.1 })
    return withSc(q, correct, `Product of the numbers = HCF × LCM = ${h} × ${f(L)} = ${f(h * L)}.`, `1/x + 1/y = (x + y)/xy = ${S}/${f(h * L)}.`, `In lowest terms: ${correct}.`)
  }
  throw new Error('ratioHcf: no case')
}

export const NUM_TEMPLATES: { name: string; gen: (rng: Rng, d: MockDifficulty) => Drafted }[] = [
  { name: 'mn2-missingdigit', gen: (r) => missingDigit(r) },
  { name: 'mn2-sumseries', gen: sumSeries },
  { name: 'mn2-divalgo', gen: divAlgo },
  { name: 'mn2-unitproduct', gen: (r) => unitProduct(r) },
  { name: 'mn2-powerfact', gen: (r) => powerInFactorial(r) },
]

export const HCF_TEMPLATES: { name: string; gen: (rng: Rng, d: MockDifficulty) => Drafted }[] = [
  { name: 'mn2-hcflcmfind', gen: hcfLcmFind },
  { name: 'mn2-hcffrac', gen: (r) => hcfLcmFractions(r) },
  { name: 'mn2-pieces', gen: pieces },
  { name: 'mn2-circletrack', gen: circleTrack },
  { name: 'mn2-ratiohcf', gen: ratioHcf },
]
