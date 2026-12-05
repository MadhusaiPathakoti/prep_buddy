// Extra Ratio & Proportion templates (each carries its own 20-second shortcut and checks its answer a second way).
import type { Rng } from '../../mocks/rng'
import type { MockDifficulty } from '../../mocks/types'
import type { Drafted } from '../boats'
import { F, feq, fmul, ensure, gcd, inr, need, nq, pickNames, ratioStr, strQ } from '../../mocks/quant/util'
import { f as fmt, lcmAll, ratio as ratioOf } from '../shortcutKit'
import { withShortcut, type Template } from './ratioAgesKit'

const TOPIC = 'ratio-partnership' as const

/** "p/q of A's money equals r/s of B's money": the ratio is the fractions turned upside down. */
function fractions(rng: Rng): Drafted {
  const x = rng.int(2, 11)
  const y = rng.int(2, 11)
  need(x !== y && gcd(x, y) === 1, 'ratio not coprime')
  const p = rng.int(1, 5)
  const q = rng.int(p + 1, 9)
  need(gcd(p, q) === 1, 'fraction not reduced')
  const g = gcd(p * x, q * y)
  const r = (p * x) / g
  const s = (q * y) / g
  need(r < s && r <= 9 && s <= 15 && !(r === p && s === q), 'second fraction unsuitable')
  ensure(feq(fmul(F(p, q), F(x)), fmul(F(r, s), F(y))), 'fractions of A and B differ')
  const [A, B] = pickNames(rng, 2)
  const correct = ratioStr(x, y)
  const head = `If ${p}/${q} of ${A}'s money is equal to ${r}/${s} of ${B}'s money`
  const step1 = `${p}/${q} of ${A} = ${r}/${s} of ${B}, so ${A} : ${B} = ${r}/${s} ÷ ${p}/${q} = ${r}×${q} : ${s}×${p} = ${r * q} : ${s * p}.`
  const value = ratioOf(r * q, s * p)
  ensure(value === ratioOf(x, y), 'fractions shortcut ratio differs')
  if (rng.chance(0.5)) {
    const wrong = [ratioStr(y, x), ratioStr(p * s, q * r), ratioStr(p, r), ratioStr(q, s), ratioStr(p * q, r * s), ratioStr(x + 1, y), ratioStr(x, y + 1)]
    const qn = strQ(rng, { topic: TOPIC, stem: `${head}, what is the ratio of ${A}'s money to ${B}'s money?`, correct, wrong, why: `${p}/${q} of A = ${r}/${s} of B.\nA : B = (${r}/${s}) ÷ (${p}/${q}) = ${r * q} : ${s * p} = ${correct}.`, none: 0 })
    return withShortcut(qn, correct, `Equal values: the person with the smaller fraction has more, so the fractions flip over.`, step1, `Cancel the common factor: ${r * q} : ${s * p} = ${value}.`)
  }
  const k = rng.int(2, 60) * 5
  const T = (x + y) * k
  const qn = nq(rng, TOPIC, `${head}, and together they have ${inr(T)}, how much money does ${A} have?`, x * k, [y * k, T / 2, x * k + k, (T * r) / (r + s)], `A : B = ${r * q} : ${s * p} = ${x} : ${y}.\n1 part = ${T}/${x + y} = ${k}.\n${A} has ${x} × ${k} = ${inr(x * k)}.`, { pre: '₹' })
  return withShortcut(qn, x * k, step1, `${r * q} : ${s * p} = ${value}: ${x + y} parts in all, 1 part = ${inr(fmt(T))} ÷ ${x + y} = ${inr(fmt(k))}.`, `${A} = ${x} × ${fmt(k)} = ${inr(fmt(x * k))}.`)
}

const term = (c: number, v: string, first: boolean) => `${first ? '' : c < 0 ? ' − ' : ' + '}${Math.abs(c) === 1 ? '' : Math.abs(c)}${v}`

/** "If A : B = a : b, find (xA + yB) : (zA + wB)": put in A = a, B = b. */
function expression(rng: Rng, d: MockDifficulty): Drafted {
  const a = rng.int(1, 9)
  const b = rng.int(1, 9)
  need(a !== b && gcd(a, b) === 1, 'ratio not coprime')
  const hard = d === 'hard' && rng.chance(0.5)
  const [x, y, z, w] = [rng.int(1, 5), (hard && rng.chance(0.6) ? -1 : 1) * rng.int(1, 5), rng.int(1, 5), (hard && rng.chance(0.6) ? -1 : 1) * rng.int(1, 5)]
  const P = x * a + y * b
  const Q = z * a + w * b
  need(P > 0 && Q > 0 && P !== Q, 'expression ratio unsuitable')
  const correct = ratioStr(P, Q)
  // second way: scale A and B by 7 and compare cross products
  ensure(P * (z * 7 * a + w * 7 * b) === Q * (x * 7 * a + y * 7 * b), 'expression ratio changes with scale')
  const wrong = [ratioStr(Q, P), ratioStr(x + y, z + w), ratioStr(x * a + y, z * a + w), ratioStr(x * b + y * a, z * b + w * a), ratioStr(P + 1, Q), ratioStr(P, Q + 1), ratioStr(Math.abs(x - y), Math.abs(z - w) || 1)]
  const e1 = `(${term(x, 'A', true)}${term(y, 'B', false)})`
  const e2 = `(${term(z, 'A', true)}${term(w, 'B', false)})`
  const q = strQ(rng, { topic: TOPIC, stem: `If A : B = ${a} : ${b}, what is the ratio ${e1} : ${e2}?`, correct, wrong, why: `Take A = ${a}k and B = ${b}k.\n${e1} = ${P}k and ${e2} = ${Q}k.\nRatio = ${P} : ${Q} = ${correct}.`, none: 0 })
  return withShortcut(q, correct, `A : B = ${a} : ${b}, so just put A = ${a} and B = ${b} (the common multiplier cancels).`, `${e1} = ${x}×${a} ${y < 0 ? '−' : '+'} ${Math.abs(y)}×${b} = ${P}; ${e2} = ${z}×${a} ${w < 0 ? '−' : '+'} ${Math.abs(w)}×${b} = ${Q}.`, `Ratio = ${P} : ${Q} = ${ratioOf(P, Q)}.`)
}

/** Percent more / less, equal percentages of two or three quantities. */
function percent(rng: Rng, d: MockDifficulty): Drafted {
  const [A, B, C] = pickNames(rng, 3)
  const form = rng.int(0, d === 'hard' ? 3 : 2)
  if (form <= 1) {
    const more = form === 0
    const p = rng.pick(more ? [10, 20, 25, 30, 40, 50, 60, 75, 80, 120, 150] : [10, 20, 25, 30, 40, 50, 60, 70, 75, 80])
    const top = more ? 100 + p : 100 - p
    const correct = ratioStr(top, 100)
    const wrong = [ratioStr(100, top), ratioStr(p, 100), ratioStr(100 + p, 100 - p), ratioStr(100 - p, 100 + p), ratioStr(top + 5, 100), ratioStr(top, 100 + 5), ratioStr(100, p)]
    const item = rng.pick(['salary', 'income', 'marks', 'weight'])
    const q = strQ(rng, { topic: TOPIC, stem: `${A}'s ${item} is ${p}% ${more ? 'more' : 'less'} than ${B}'s ${item}. What is the ratio of ${A}'s ${item} to ${B}'s ${item}?`, correct, wrong, why: `Take ${B}'s ${item} = 100.\n${A}'s ${item} = 100 ${more ? '+' : '−'} ${p} = ${top}.\nRatio = ${top} : 100 = ${correct}.`, none: 0 })
    return withShortcut(q, correct, `Take ${B} as 100; ${p}% ${more ? 'more' : 'less'} means ${A} = 100 ${more ? '+' : '−'} ${p} = ${top}.`, `${A} : ${B} = ${top} : 100 = ${ratioOf(top, 100)}.`)
  }
  if (form === 2) {
    const pool = [5, 8, 10, 12, 15, 16, 20, 24, 25, 30, 40, 45, 50, 60, 75]
    const [u, v] = rng.sample(pool, 2)
    const correct = ratioStr(v, u)
    const wrong = [ratioStr(u, v), ratioStr(u + v, v), ratioStr(100 - u, 100 - v), ratioStr(u, 100), ratioStr(v * 2, u), ratioStr(v, u + 5), ratioStr(100 + u, 100 + v)]
    const q = strQ(rng, { topic: TOPIC, stem: `${u}% of ${A}'s money is equal to ${v}% of ${B}'s money. What is the ratio of ${A}'s money to ${B}'s money?`, correct, wrong, why: `${u}% of A = ${v}% of B ⇒ ${u}A = ${v}B.\nA : B = ${v} : ${u} = ${correct}.`, none: 0 })
    return withShortcut(q, correct, `Equal amounts: ${u}% of ${A} = ${v}% of ${B}, so the percentages swap sides.`, `${A} : ${B} = ${v} : ${u} = ${ratioOf(v, u)}.`)
  }
  const pool = [10, 12, 15, 20, 25, 30, 40, 50, 60]
  const [u, v, w] = rng.sample(pool, 3)
  const L = lcmAll([u, v, w])
  const nums = [L / u, L / v, L / w]
  need(Math.max(...nums) <= 60, 'ratio too large')
  const correct = ratioStr(...nums)
  ensure((nums[0] * u === nums[1] * v) && nums[1] * v === nums[2] * w, 'three equal percentages mismatch')
  const wrong = [ratioStr(u, v, w), ratioStr(nums[2], nums[1], nums[0]), ratioStr(nums[1], nums[0], nums[2]), ratioStr(nums[0], nums[2], nums[1]), ratioStr(u * v, v * w, w * u), ratioStr(nums[0] + 1, nums[1], nums[2])]
  const q = strQ(rng, { topic: TOPIC, stem: `${u}% of ${A}'s money = ${v}% of ${B}'s money = ${w}% of ${C}'s money. What is the ratio ${A} : ${B} : ${C}?`, correct, wrong, why: `${u}A = ${v}B = ${w}C = common value L.\nA : B : C = 1/${u} : 1/${v} : 1/${w}. Multiply by the LCM ${L}: ${nums.join(' : ')}.`, none: 0 })
  return withShortcut(q, correct, `Equal values: ${A}×${u} = ${B}×${v} = ${C}×${w}, so A : B : C = 1/${u} : 1/${v} : 1/${w}.`, `Multiply through by the LCM of ${u}, ${v}, ${w} = ${L}: ${L}/${u} : ${L}/${v} : ${L}/${w} = ${nums.join(' : ')}.`, `Ratio = ${ratioOf(...nums)}.`)
}

/** Sum-and-difference ratio, HCF and LCM with a ratio, sum and ratio, product and ratio. */
function numbers(rng: Rng, d: MockDifficulty): Drafted {
  const form = rng.int(0, d === 'hard' ? 3 : 2)
  if (form === 0) {
    const s = rng.int(3, 14)
    const t = rng.int(1, s - 1)
    const big = ratioStr(s + t, s - t)
    const wrong = [ratioStr(s, t), ratioStr(s - t, s + t), ratioStr(s + t, t), ratioStr(s, s - t), ratioStr(s + 1, t), ratioStr(s * 2, t + 1)]
    const q = strQ(rng, { topic: TOPIC, stem: `The sum and the difference of two numbers are in the ratio ${s} : ${t}. What is the ratio of the larger number to the smaller number?`, correct: big, wrong, why: `Let the numbers be a and b: (a + b) : (a − b) = ${s} : ${t}.\nBy componendo and dividendo, a : b = (${s} + ${t}) : (${s} − ${t}) = ${s + t} : ${s - t} = ${big}.`, none: 0 })
    return withShortcut(q, big, `Sum : difference = ${s} : ${t}. Add and subtract the terms: larger = ${s} + ${t} = ${s + t}, smaller = ${s} − ${t} = ${s - t}.`, `Larger : smaller = ${s + t} : ${s - t} = ${ratioOf(s + t, s - t)}.`)
  }
  if (form === 1) {
    const a = rng.int(2, 9)
    const b = rng.int(2, 9)
    need(a !== b && gcd(a, b) === 1, 'ratio not coprime')
    const h = rng.int(2, 15)
    const lcm = a * b * h
    ensure(lcm === (a * h * (b * h)) / h, 'LCM mismatch')
    const q = nq(rng, TOPIC, `The ratio of two numbers is ${a} : ${b} and their HCF is ${h}. What is their LCM?`, lcm, [a * b, h * (a + b), lcm * h, lcm + h], `The numbers are ${a}h and ${b}h = ${a * h} and ${b * h}.\nLCM = h × a × b = ${h} × ${a} × ${b} = ${lcm}.`)
    return withShortcut(q, lcm, `Numbers = ${a} × HCF and ${b} × HCF = ${a * h} and ${b * h}.`, `LCM = HCF × ${a} × ${b} (the ratio terms have no common factor) = ${h} × ${a * b} = ${fmt(h * a * b)}.`)
  }
  if (form === 2) {
    const a = rng.int(1, 9)
    const b = rng.int(2, 11)
    need(a < b && gcd(a, b) === 1, 'ratio unsuitable')
    const k = rng.int(2, 40) * (rng.chance(0.5) ? 5 : 1)
    const S = (a + b) * k
    const diff = (b - a) * k
    const q = nq(rng, TOPIC, `The sum of two numbers is ${S} and they are in the ratio ${a} : ${b}. What is the difference between the two numbers?`, diff, [S / 2, (a + b) * k - k, b * k, S - diff], `Parts = ${a} + ${b} = ${a + b}; 1 part = ${S}/${a + b} = ${k}.\nDifference = (${b} − ${a}) × ${k} = ${diff}.`)
    return withShortcut(q, diff, `${a + b} parts = ${fmt(S)}, so 1 part = ${fmt(S)} ÷ ${a + b} = ${fmt(k)}.`, `Difference = (${b} − ${a}) parts = ${b - a} × ${fmt(k)} = ${fmt(diff)}.`)
  }
  const a = rng.int(2, 8)
  const b = rng.int(2, 9)
  need(a < b && gcd(a, b) === 1, 'ratio unsuitable')
  const k = rng.int(2, 14)
  const P = a * b * k * k
  const big = b * k
  ensure(a * k * big === P, 'product mismatch')
  const q = nq(rng, TOPIC, `The product of two numbers is ${P} and their ratio is ${a} : ${b}. What is the larger number?`, big, [a * k, (a + b) * k, big + k, k * k], `Numbers = ${a}k and ${b}k, so ${a}k × ${b}k = ${P}.\nk² = ${P}/${a * b} = ${k * k}, k = ${k}.\nLarger = ${b} × ${k} = ${big}.`)
  return withShortcut(q, big, `Numbers = ${a}k and ${b}k, so the product = ${a}×${b} × k² = ${a * b}k² = ${fmt(P)}.`, `k² = ${fmt(P)} ÷ ${a * b} = ${fmt(P / (a * b))}, so k = ${Math.round(Math.sqrt(P / (a * b)))}.`, `Larger = ${b} × ${Math.round(Math.sqrt(P / (a * b)))} = ${b * Math.round(Math.sqrt(P / (a * b)))}.`)
}

/** Both quantities grow (or one grows, one shrinks) by a percentage: the new ratio. */
function growth(rng: Rng): Drafted {
  const a = rng.int(2, 9)
  const b = rng.int(2, 9)
  need(a !== b && gcd(a, b) === 1, 'ratio not coprime')
  const [A, B] = pickNames(rng, 2)
  const p = rng.pick([10, 20, 25, 30, 40, 50])
  const q = rng.pick([10, 20, 25, 30, 40, 50])
  const upA = rng.chance(0.7)
  const upB = rng.chance(0.5)
  const fa = upA ? 100 + p : 100 - p
  const fb = upB ? 100 + q : 100 - q
  need(fa !== fb && (p !== q || upA !== upB), 'same factors')
  const x = a * fa
  const y = b * fb
  need(Math.max(x, y) / gcd(x, y) <= 60, 'ratio too large')
  const correct = ratioStr(x, y)
  const [word, one] = rng.pick([['salaries', 'salary'], ['incomes', 'income'], ['savings', 'saving']])
  const ch = (up: boolean, k: number) => `${up ? 'increased' : 'decreased'} by ${k}%`
  const wrong = [ratioStr(a, b), ratioStr(a * (100 + p), b * (100 + q)), ratioStr(a * (100 - p), b * (100 - q)), ratioStr(a * p, b * q), ratioStr(a + p, b + q), ratioStr(fa, fb), ratioStr(b * fa, a * fb)]
  const qn = strQ(rng, { topic: TOPIC, stem: `The ${word} of ${A} and ${B} are in the ratio ${a} : ${b}. If ${A}'s ${one} is ${ch(upA, p)} and ${B}'s is ${ch(upB, q)}, what is the new ratio of their ${word}?`, correct, wrong, why: `Take the old values as ${a}k and ${b}k.\nNew = ${a}k × ${fa}/100 and ${b}k × ${fb}/100.\nNew ratio = ${a}×${fa} : ${b}×${fb} = ${x} : ${y} = ${correct}.`, none: 0 })
  return withShortcut(qn, correct, `New value = old × ${fa}% for ${A} (${upA ? '100 + ' : '100 − '}${p}) and old × ${fb}% for ${B} (${upB ? '100 + ' : '100 − '}${q}).`, `New ratio = ${a}×${fa} : ${b}×${fb} = ${fmt(x)} : ${fmt(y)} = ${ratioOf(x, y)}.`)
}

export const RATIO_NEW: Template[] = [
  { name: 'ra2-r-fractions', gen: (r) => fractions(r) },
  { name: 'ra2-r-expr', gen: expression },
  { name: 'ra2-r-percent', gen: percent },
  { name: 'ra2-r-numbers', gen: numbers },
  { name: 'ra2-r-growth', gen: (r) => growth(r) },
]

