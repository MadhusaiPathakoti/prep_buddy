// Extra Ages templates (each carries its own 20-second shortcut and checks its answer a second way).
import type { Rng } from '../../mocks/rng'
import type { MockDifficulty } from '../../mocks/types'
import type { Drafted } from '../boats'
import { ensure, gcd, need, nq, pickNames } from '../../mocks/quant/util'
import { f as fmt } from '../shortcutKit'
import { withShortcut, type Template } from './ratioAgesKit'

const TOPIC = 'ages-averages' as const
const YEARS = { post: ' years' }

/** Ratio of the ages and the difference of the ages: the gap is (b − a) parts. */
function ratioDiff(rng: Rng): Drafted {
  const a = rng.int(1, 8)
  const b = rng.int(a + 1, 9)
  need(gcd(a, b) === 1, 'ratio not coprime')
  const u = rng.int(2, 12)
  const diff = (b - a) * u
  const [A, B] = [a * u, b * u]
  need(B <= 78, 'ages too large')
  const [N1, N2] = pickNames(rng, 2)
  ensure(B - A === diff && A / a === B / b, 'ratio-difference mismatch')
  const gap = rng.chance(0.5) ? `${N2} is ${diff} years older than ${N1}.` : `The difference between their ages is ${diff} years.`
  const head = `The present ages of ${N1} and ${N2} are in the ratio ${a} : ${b}. ${gap}`
  const l1 = `The age gap is ${b} − ${a} = ${b - a} part${b - a > 1 ? 's' : ''} = ${diff} years, so 1 part = ${diff} ÷ ${b - a} = ${u} years.`
  const form = rng.int(0, 3)
  if (form === 0) {
    const q = nq(rng, TOPIC, `${head} What is ${N1}'s present age?`, A, [B, A + u, diff, A + B, a * diff], `1 part = ${diff}/${b - a} = ${u}.\n${N1}'s age = ${a} × ${u} = ${A} years.`, YEARS)
    return withShortcut(q, a * (diff / (b - a)), l1, `${N1} = ${a} × ${u} = ${A} years.`)
  }
  if (form === 1) {
    const q = nq(rng, TOPIC, `${head} What is the sum of their present ages?`, A + B, [B - A, A, B, A + B + u, (a + b) * diff], `1 part = ${diff}/${b - a} = ${u}.\nSum = (${a} + ${b}) × ${u} = ${A + B} years.`, YEARS)
    return withShortcut(q, (a + b) * (diff / (b - a)), l1, `Sum = ${a} + ${b} = ${a + b} parts = ${a + b} × ${u} = ${A + B} years.`)
  }
  if (form === 2) {
    const n = rng.int(3, 12)
    const q = nq(rng, TOPIC, `${head} What will be ${N2}'s age after ${n} years?`, B + n, [B, A + n, B - n, B + 2 * n, A], `1 part = ${diff}/${b - a} = ${u}.\n${N2}'s present age = ${b} × ${u} = ${B}; after ${n} years = ${B + n} years.`, YEARS)
    return withShortcut(q, b * (diff / (b - a)) + n, l1, `${N2} now = ${b} × ${u} = ${B}; after ${n} years = ${B} + ${n} = ${B + n} years.`)
  }
  const n = rng.int(2, Math.min(12, A - 1))
  const q = nq(rng, TOPIC, `${head} What was ${N1}'s age ${n} years ago?`, A - n, [A, B - n, A + n, A - 2 * n > 0 ? A - 2 * n : A + 2 * n, B], `1 part = ${diff}/${b - a} = ${u}.\n${N1}'s present age = ${a} × ${u} = ${A}; ${n} years ago = ${A - n} years.`, YEARS)
  return withShortcut(q, a * (diff / (b - a)) - n, l1, `${N1} now = ${a} × ${u} = ${A}; ${n} years ago = ${A} − ${n} = ${A - n} years.`)
}

/** Father and son: sums, multiples now and then. */
function fatherSon(rng: Rng, d: MockDifficulty): Drafted {
  const form = rng.int(0, d === 'hard' ? 3 : 1)
  if (form === 0) {
    const m = rng.int(3, 6)
    const s = rng.int(6, 16)
    const S = (m + 1) * s
    const father = rng.chance(0.5)
    const q = nq(rng, TOPIC, `A father is ${m} times as old as his son. The sum of their present ages is ${S} years. What is the ${father ? "father's" : "son's"} present age?`, father ? m * s : s, [father ? s : m * s, S / 2, father ? m * s + m : s + 2, S - 2 * m], `Father : son = ${m} : 1, total ${m + 1} parts = ${S}.\n1 part = ${S}/${m + 1} = ${s}.\n${father ? `Father = ${m} × ${s} = ${m * s}` : `Son = ${s}`} years.`, YEARS)
    return withShortcut(q, father ? m * (S / (m + 1)) : S / (m + 1), `Ages are ${m} : 1, so together ${m} + 1 = ${m + 1} parts = ${S} years, and 1 part = ${S} ÷ ${m + 1} = ${fmt(S / (m + 1))}.`, father ? `Father = ${m} × ${fmt(S / (m + 1))} = ${fmt(m * (S / (m + 1)))} years.` : `Son = 1 part = ${fmt(S / (m + 1))} years.`)
  }
  if (form === 1) {
    const m = rng.int(3, 7)
    const p = rng.int(2, m - 1)
    const s = rng.int(4, 20)
    const n = (s * (m - p)) / (p - 1)
    need(Number.isInteger(n) && n >= 2 && n <= 20 && m * s <= 80, 'years unsuitable')
    ensure(m * s + n === p * (s + n), 'father-son multiple mismatch')
    const father = rng.chance(0.5)
    const q = nq(rng, TOPIC, `A father is ${m} times as old as his son. After ${n} years, the father will be ${p} times as old as his son. What is the ${father ? "father's" : "son's"} present age?`, father ? m * s : s, [father ? s : m * s, father ? m * s + n : s + n, s - n > 0 ? s - n : s + 2, (m * s + s) / 2], `Let son = x, father = ${m}x.\n${m}x + ${n} = ${p}(x + ${n}) ⇒ ${m - p}x = ${(p - 1) * n} ⇒ x = ${s}.\n${father ? `Father = ${m} × ${s} = ${m * s}` : `Son = ${s}`} years.`, YEARS)
    const x = ((p - 1) * n) / (m - p)
    return withShortcut(q, father ? m * x : x, `The age gap never changes. Now: father − son = ${m} s − s = ${m - 1}s. After ${n} years: ${p}(s + ${n}) − (s + ${n}) = ${p - 1}(s + ${n}).`, `So ${m - 1}s = ${p - 1}s + ${(p - 1) * n}, i.e. ${m - p}s = ${(p - 1) * n}.`, `Son s = ${(p - 1) * n} ÷ ${m - p} = ${fmt(x)}${father ? `; father = ${m} × ${fmt(x)} = ${fmt(m * x)}` : ''} years.`)
  }
  if (form === 2) {
    const m = rng.int(2, 5)
    const qq = rng.int(m + 1, 9)
    const s = rng.int(8, 20)
    const n = (s * (qq - m)) / (qq - 1)
    need(Number.isInteger(n) && n >= 2 && n < s && m * s <= 80, 'years unsuitable')
    ensure(m * s - n === qq * (s - n), 'father-son ago mismatch')
    const q = nq(rng, TOPIC, `A father is ${m} times as old as his son. ${n} years ago, he was ${qq} times as old as his son. What is the father's present age?`, m * s, [s, m * s - n, m * s + n, (m + 1) * s], `Let son = x, father = ${m}x.\n${m}x − ${n} = ${qq}(x − ${n}) ⇒ ${qq - m}x = ${(qq - 1) * n} ⇒ x = ${s}.\nFather = ${m} × ${s} = ${m * s} years.`, YEARS)
    const x = ((qq - 1) * n) / (qq - m)
    return withShortcut(q, m * x, `The gap never changes. Now: ${m}s − s = ${m - 1}s. ${n} years ago: ${qq}(s − ${n}) − (s − ${n}) = ${qq - 1}(s − ${n}).`, `So ${m - 1}s = ${qq - 1}s − ${(qq - 1) * n}, i.e. ${qq - m}s = ${(qq - 1) * n}, and s = ${(qq - 1) * n} ÷ ${qq - m} = ${fmt(x)}.`, `Father = ${m} × ${fmt(x)} = ${fmt(m * x)} years.`)
  }
  const m = rng.int(3, 6)
  const s = rng.int(6, 16)
  const n = rng.int(2, 10)
  const S = (m + 1) * s + 2 * n
  const q = nq(rng, TOPIC, `A father is ${m} times as old as his son. After ${n} years, the sum of their ages will be ${S} years. What is the father's present age?`, m * s, [s, m * s + n, S / 2, (S - n) / (m + 1) * m], `Sum of present ages = ${S} − 2 × ${n} = ${S - 2 * n}.\nSon = ${S - 2 * n}/${m + 1} = ${s}.\nFather = ${m} × ${s} = ${m * s} years.`, YEARS)
  const now = S - 2 * n
  return withShortcut(q, m * (now / (m + 1)), `After ${n} years each is ${n} older, so the sum now = ${S} − 2×${n} = ${now}.`, `Ages are ${m} : 1 (${m + 1} parts): 1 part = ${now} ÷ ${m + 1} = ${fmt(now / (m + 1))}.`, `Father = ${m} × ${fmt(now / (m + 1))} = ${fmt(m * (now / (m + 1)))} years.`)
}

/** Family average now and at the birth of the youngest. */
function birth(rng: Rng): Drafted {
  const n = rng.int(3, 8)
  const j = rng.int(1, 6)
  const y = rng.int(3, 12)
  const x = y + (n - 1) * j
  need(x >= 18 && x <= 48, 'average out of range')
  const z = n * j
  ensure((n * x - y - (n - 1) * y) / (n - 1) === z && x - (z * (n - 1)) / n === y, 'birth mismatch')
  const T = n * x
  if (rng.chance(0.5)) {
    const q = nq(rng, TOPIC, `The average age of a family of ${n} members is ${x} years. If the youngest member is ${y} years old, what was the average age of the rest of the family at the birth of the youngest member?`, z, [x - y, x, (n * x - y) / (n - 1) - y, (n * x) / n - y + 1, z + 1], `Total age now = ${n} × ${x} = ${T}.\nAt the youngest's birth (${y} years ago) the other ${n - 1} were each ${y} years younger.\nTheir total then = ${T} − ${y} − ${n - 1} × ${y} = ${T - n * y}; average = ${T - n * y}/${n - 1} = ${z}.`, YEARS)
    return withShortcut(q, (T - n * y) / (n - 1), `Total now = ${n} × ${x} = ${T}. Take away the youngest (${y}): the others total ${T - y}.`, `${y} years ago each of those ${n - 1} was ${y} younger: total then = ${T - y} − ${n - 1}×${y} = ${T - n * y}.`, `Average then = ${T - n * y} ÷ ${n - 1} = ${fmt((T - n * y) / (n - 1))} years.`)
  }
  const q = nq(rng, TOPIC, `The average age of a family of ${n} members is ${x} years. At the birth of the youngest member, the average age of the rest of the family was ${z} years. How old is the youngest member now?`, y, [x - z, z, x - j, y + j, x - y], `Total age now = ${n} × ${x} = ${T}.\nTotal of the others at the birth = ${n - 1} × ${z} = ${(n - 1) * z}.\nNow: ${T} = ${(n - 1) * z} + ${n - 1}y + y = ${(n - 1) * z} + ${n}y ⇒ y = ${(T - (n - 1) * z) / n}.`, YEARS)
  return withShortcut(q, (T - (n - 1) * z) / n, `Total now = ${n} × ${x} = ${T}. At the birth the others totalled ${n - 1} × ${z} = ${(n - 1) * z}.`, `Since then each of the ${n - 1} gained y years and the youngest is y: ${T} = ${(n - 1) * z} + ${n - 1}y + y = ${(n - 1) * z} + ${n}y.`, `y = (${T} − ${(n - 1) * z}) ÷ ${n} = ${fmt((T - (n - 1) * z) / n)} years.`)
}

/** Three persons in a ratio, with a sum now, in the future or in the past. */
function three(rng: Rng, d: MockDifficulty): Drafted {
  const a = rng.int(1, 6)
  const b = rng.int(a + 1, 8)
  const c = rng.int(b + 1, 9)
  need(gcd(gcd(a, b), c) === 1 && a + b + c <= 24, 'ratio unsuitable')
  const u = rng.int(2, 9)
  need(c * u <= 75, 'ages too large')
  const nm = pickNames(rng, 3)
  const parts = a + b + c
  const S = parts * u
  const ratioTxt = `The ages of ${nm[0]}, ${nm[1]} and ${nm[2]} are in the ratio ${a} : ${b} : ${c}.`
  const form = rng.int(0, d === 'hard' ? 2 : 1)
  const oldest = rng.chance(0.5)
  const who = oldest ? 'oldest' : 'youngest'
  const mine = oldest ? c : a
  if (form === 0) {
    const q = nq(rng, TOPIC, `${ratioTxt} The sum of their ages is ${S} years. What is the age of the ${who} of the three?`, mine * u, [(oldest ? a : c) * u, b * u, S / 3, mine * u + u], `Total parts = ${a} + ${b} + ${c} = ${parts}; 1 part = ${S}/${parts} = ${u}.\nThe ${who} = ${mine} × ${u} = ${mine * u} years.`, YEARS)
    return withShortcut(q, mine * (S / parts), `Total parts = ${a} + ${b} + ${c} = ${parts}, so 1 part = ${S} ÷ ${parts} = ${fmt(S / parts)}.`, `The ${who} has ${mine} parts = ${mine} × ${fmt(S / parts)} = ${fmt(mine * (S / parts))} years.`)
  }
  const n = rng.int(2, 10)
  if (form === 1) {
    const S2 = S + 3 * n
    const q = nq(rng, TOPIC, `${ratioTxt} After ${n} years the sum of their ages will be ${S2} years. What is the present age of the ${who} of the three?`, mine * u, [(oldest ? a : c) * u, mine * u + n, mine * u - n > 0 ? mine * u - n : mine * u + 2 * n, S2 / 3], `Sum of present ages = ${S2} − 3 × ${n} = ${S}.\n1 part = ${S}/${parts} = ${u}.\nThe ${who} = ${mine} × ${u} = ${mine * u} years.`, YEARS)
    const now = S2 - 3 * n
    return withShortcut(q, mine * (now / parts), `Each of the three gains ${n} years, so the present sum = ${S2} − 3×${n} = ${now}.`, `Total parts = ${parts}, 1 part = ${now} ÷ ${parts} = ${fmt(now / parts)}; the ${who} = ${mine} × ${fmt(now / parts)} = ${fmt(mine * (now / parts))} years.`)
  }
  need(a * u > n, 'youngest not born yet')
  const m = rng.int(2, 10)
  const S0 = S - 3 * n
  const q = nq(rng, TOPIC, `${ratioTxt} ${n} years ago the sum of their ages was ${S0} years. What will be the age of the oldest after ${m} years?`, c * u + m, [c * u, c * u - n, c * u + m + n, (S0 / parts) * c + m], `Sum of present ages = ${S0} + 3 × ${n} = ${S}.\n1 part = ${S}/${parts} = ${u}.\nOldest now = ${c} × ${u} = ${c * u}; after ${m} years = ${c * u + m} years.`, YEARS)
  const now = S0 + 3 * n
  return withShortcut(q, c * (now / parts) + m, `Each of the three was ${n} younger, so the present sum = ${S0} + 3×${n} = ${now}.`, `Total parts = ${parts}, 1 part = ${now} ÷ ${parts} = ${fmt(now / parts)}; oldest now = ${c} × ${fmt(now / parts)} = ${fmt(c * (now / parts))}.`, `After ${m} years the oldest = ${fmt(c * (now / parts))} + ${m} = ${fmt(c * (now / parts) + m)} years.`)
}

/** Ratio of ages some years ago and the ratio now. */
function twoRatios(rng: Rng): Drafted {
  const a = rng.int(2, 9)
  const b = rng.int(2, 9)
  need(a !== b && gcd(a, b) === 1, 'ratio not coprime')
  const k = rng.int(5, 15)
  const n = rng.int(2, 12)
  const x = a * k - n
  const y = b * k - n
  need(x > 0 && y > 0, 'age not born')
  const g = gcd(x, y)
  const [p, qq] = [x / g, y / g]
  need(p !== qq && p <= 15 && qq <= 15 && !(p === a && qq === b), 'past ratio unsuitable')
  const L = qq * a - p * b
  const R = n * (qq - p)
  need(L !== 0 && R / L === k, 'ratio equation unsuitable')
  const [N1, N2] = pickNames(rng, 2)
  const head = `${n} years ago, the ages of ${N1} and ${N2} were in the ratio ${p} : ${qq}. At present their ages are in the ratio ${a} : ${b}.`
  const line1 = `Present ages = ${a}k and ${b}k. ${n} years ago: (${a}k − ${n}) : (${b}k − ${n}) = ${p} : ${qq}.`
  const line2 = `Cross-multiply: ${qq}(${a}k − ${n}) = ${p}(${b}k − ${n}), so ${L > 0 ? `${qq * a}k − ${p * b}k = ${qq * n} − ${p * n}` : `${p * b}k − ${qq * a}k = ${p * n} − ${qq * n}`}, i.e. ${Math.abs(L) === 1 ? '' : Math.abs(L)}k = ${Math.abs(R)}.`
  const kk = R / L
  const form = rng.int(0, 2)
  if (form === 0) {
    const q = nq(rng, TOPIC, `${head} What is the sum of their present ages?`, (a + b) * k, [a * k, b * k, (a + b) * k - 2 * n, (a + b) * k + 2 * n, (x + y)], `Let present ages be ${a}k and ${b}k.\n${qq}(${a}k − ${n}) = ${p}(${b}k − ${n}) ⇒ ${Math.abs(L)}k = ${Math.abs(R)} ⇒ k = ${k}.\nSum = (${a} + ${b}) × ${k} = ${(a + b) * k} years.`, YEARS)
    return withShortcut(q, (a + b) * kk, line1, line2, `k = ${Math.abs(R)} ÷ ${Math.abs(L)} = ${fmt(kk)}, so the sum = (${a} + ${b}) × ${fmt(kk)} = ${fmt((a + b) * kk)} years.`)
  }
  if (form === 1) {
    const q = nq(rng, TOPIC, `${head} What is ${N1}'s present age?`, a * k, [b * k, a * k - n, a * k + n, x, (a + b) * k], `Let present ages be ${a}k and ${b}k.\n${qq}(${a}k − ${n}) = ${p}(${b}k − ${n}) ⇒ ${Math.abs(L)}k = ${Math.abs(R)} ⇒ k = ${k}.\n${N1} = ${a} × ${k} = ${a * k} years.`, YEARS)
    return withShortcut(q, a * kk, line1, line2, `k = ${Math.abs(R)} ÷ ${Math.abs(L)} = ${fmt(kk)}, so ${N1} = ${a} × ${fmt(kk)} = ${fmt(a * kk)} years.`)
  }
  const m = rng.int(3, 12)
  const q = nq(rng, TOPIC, `${head} What will be ${N2}'s age after ${m} years?`, b * k + m, [b * k, a * k + m, b * k - m > 0 ? b * k - m : b * k + 2 * m, y + m, b * k + n], `Let present ages be ${a}k and ${b}k.\n${qq}(${a}k − ${n}) = ${p}(${b}k − ${n}) ⇒ ${Math.abs(L)}k = ${Math.abs(R)} ⇒ k = ${k}.\n${N2} now = ${b} × ${k} = ${b * k}; after ${m} years = ${b * k + m} years.`, YEARS)
  return withShortcut(q, b * kk + m, line1, line2, `k = ${Math.abs(R)} ÷ ${Math.abs(L)} = ${fmt(kk)}; ${N2} now = ${b} × ${fmt(kk)} = ${fmt(b * kk)}, after ${m} years = ${fmt(b * kk + m)} years.`)
}

/** Ages compared by years older / younger. */
function relative(rng: Rng): Drafted {
  const nm = pickNames(rng, 3)
  const form = rng.int(0, 2)
  if (form === 0) {
    const p = rng.int(2, 9)
    const q = rng.int(2, 9)
    const A = rng.int(20, 45)
    need(A - p >= 3 && p !== q, 'ages unsuitable')
    const [B, C] = [A - p, A + q]
    const S = A + B + C
    const who = rng.int(0, 2)
    const ans = [A, B, C][who]
    ensure(3 * A - p + q === S, 'relative sum mismatch')
    const stem = `${nm[0]} is ${p} years older than ${nm[1]} and ${q} years younger than ${nm[2]}. If the sum of their ages is ${S} years, what is ${nm[who]}'s age?`
    const qn = nq(rng, TOPIC, stem, ans, [A, B, C, S / 3, ans + 2].filter((v) => v !== ans), `Let ${nm[0]} = x, so ${nm[1]} = x − ${p} and ${nm[2]} = x + ${q}.\n3x − ${p} + ${q} = ${S} ⇒ 3x = ${S + p - q} ⇒ x = ${A}.\n${nm[1]} = ${B}, ${nm[2]} = ${C}.`, YEARS)
    const x = (S + p - q) / 3
    return withShortcut(qn, [x, x - p, x + q][who], `Put everything in terms of ${nm[0]} = x: ${nm[1]} = x − ${p}, ${nm[2]} = x + ${q}.`, `Sum = 3x − ${p} + ${q} = 3x ${q - p < 0 ? '−' : '+'} ${Math.abs(q - p)} = ${S}, so 3x = ${S + p - q} and x = ${fmt(x)}.`, who === 0 ? `${nm[0]}'s age = ${fmt(x)} years.` : who === 1 ? `${nm[1]} = ${fmt(x)} − ${p} = ${fmt(x - p)} years.` : `${nm[2]} = ${fmt(x)} + ${q} = ${fmt(x + q)} years.`)
  }
  if (form === 1) {
    const c = rng.int(12, 40)
    const p = rng.int(2, 9)
    const q = rng.int(2, 9)
    need((2 * q + p) % 3 === 0, 'average not whole')
    const [B, A] = [c + q, c + q + p]
    const x = (c + B + A) / 3
    ensure(Number.isInteger(x) && 3 * x === 3 * c + 2 * q + p, 'relative average mismatch')
    const qn = nq(rng, TOPIC, `The average age of ${nm[0]}, ${nm[1]} and ${nm[2]} is ${x} years. ${nm[0]} is ${p} years older than ${nm[1]}, and ${nm[1]} is ${q} years older than ${nm[2]}. What is ${nm[0]}'s age?`, A, [B, c, x, A + p, x + p], `Let ${nm[2]} = y, ${nm[1]} = y + ${q}, ${nm[0]} = y + ${q + p}.\n3y + ${2 * q + p} = ${3 * x} ⇒ y = ${c}.\n${nm[0]} = ${c} + ${q + p} = ${A} years.`, YEARS)
    const y = (3 * x - 2 * q - p) / 3
    return withShortcut(qn, y + q + p, `Youngest ${nm[2]} = y, ${nm[1]} = y + ${q}, ${nm[0]} = y + ${q + p}. Total = 3 × ${x} = ${3 * x}.`, `3y + ${q} + ${q + p} = ${3 * x}, so 3y = ${3 * x} − ${2 * q + p} = ${3 * x - 2 * q - p} and y = ${fmt(y)}.`, `${nm[0]}'s age = ${fmt(y)} + ${q + p} = ${fmt(y + q + p)} years.`)
  }
  const p = rng.int(2, 12)
  const B = rng.int(10, 45)
  const A = B + p
  const S = A + B
  const younger = rng.chance(0.5)
  const qn = nq(rng, TOPIC, `The sum of the present ages of ${nm[0]} and ${nm[1]} is ${S} years. ${nm[0]} is ${p} years older than ${nm[1]}. What is ${younger ? `${nm[1]}'s` : `${nm[0]}'s`} present age?`, younger ? B : A, [younger ? A : B, S / 2, younger ? B + p : A - p * 2 > 0 ? A - p * 2 : A + p, S - p], `Let ${nm[1]} = x, ${nm[0]} = x + ${p}.\n2x + ${p} = ${S} ⇒ x = ${B}.\n${nm[0]} = ${A} years.`, YEARS)
  const x = (S - p) / 2
  return withShortcut(qn, younger ? x : x + p, `Take out the gap: ${S} − ${p} = ${S - p}, which is twice the younger's age.`, `Younger = ${S - p} ÷ 2 = ${fmt(x)}; elder = ${fmt(x)} + ${p} = ${fmt(x + p)} years.`, younger ? `${nm[1]} (younger) = ${fmt(x)} years.` : `${nm[0]} (elder) = ${fmt(x + p)} years.`)
}

export const AGES_NEW: Template[] = [
  { name: 'ra2-ag-ratiodiff', gen: (r) => ratioDiff(r) },
  { name: 'ra2-ag-fatherson', gen: fatherSon },
  { name: 'ra2-ag-birth', gen: (r) => birth(r) },
  { name: 'ra2-ag-three', gen: three },
  { name: 'ra2-ag-tworatios', gen: (r) => twoRatios(r) },
  { name: 'ra2-ag-relative', gen: (r) => relative(r) },
]
