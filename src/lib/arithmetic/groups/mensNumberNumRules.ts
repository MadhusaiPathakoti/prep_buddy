// 20-second shortcuts for the Number System and HCF & LCM generators (ns-* in src/lib/mocks/quant/arith3.ts), one rule per wording.
import { f, lcm, sc, type Rule } from '../shortcutKit'
import { euclid, factorText, factorize, lcmFactors, multiplesBetween, sup } from './mensNumberKit'

/** Powers of `base` modulo `m`: the list up to the repeat, where the cycle starts and its length. */
export function powerCycle(base: number, m: number): { seq: number[]; start: number; len: number } {
  const seq: number[] = []
  const seen = new Map<number, number>()
  let cur = 1
  for (let k = 1; k <= m + 2; k++) {
    cur = (cur * base) % m
    const at = seen.get(cur)
    if (at !== undefined) return { seq, start: at, len: k - at }
    seen.set(cur, k)
    seq.push(cur)
  }
  return { seq, start: 1, len: seq.length }
}
/** base^e mod m by the cycle method (the value the shortcut reaches). */
export function cycleValue(base: number, e: number, m: number): { v: number; cyc: ReturnType<typeof powerCycle>; pos: number } {
  const cyc = powerCycle(base, m)
  const pos = e <= cyc.seq.length && e < cyc.start + cyc.len ? e : cyc.start + ((e - cyc.start) % cyc.len)
  return { v: cyc.seq[pos - 1], cyc, pos }
}

const joinLcm = (nums: number[]) => lcmFactors(nums)

export const NUM_RULES: Record<string, Rule[]> = {
  'ns-consecutive': [
    {
      re: /consecutive/,
      make: (n, stem) => {
        const multiples = /multiples of/.test(stem)
        const cnt = n[0]
        const step = multiples ? n[1] : /even|odd/.test(stem) ? 2 : 1
        const S = n[multiples ? 2 : 1]
        const largest = /largest/.test(stem)
        const avg = S / cnt
        const half = (step * (cnt - 1)) / 2
        const v = largest ? avg + half : avg - half
        return sc(v, `Average = ${f(S)} ÷ ${cnt} = ${f(avg)}${cnt % 2 === 1 ? ', the middle number' : ', halfway between the two middle numbers'}.`, `The numbers are ${step} apart: ${cnt - 1} gaps × ${step}, half of that = ${f(half)} from the average to each end.`, `${largest ? 'Largest' : 'Smallest'} = ${f(avg)} ${largest ? '+' : '−'} ${f(half)} = ${f(v)}.`)
      },
    },
  ],

  'ns-digits': [
    {
      re: /reversing its digits/,
      make: ([S, diff]) => {
        const d = diff / 9
        const x = (S + d) / 2
        const y = (S - d) / 2
        return sc(10 * x + y, `Original − reversed = 9 × (tens − units) = ${diff}, so tens − units = ${diff}/9 = ${d}.`, `Tens + units = ${S}, tens − units = ${d}: tens = (${S} + ${d})/2 = ${x}, units = ${y}.`, `Number = ${x}${y}.`)
      },
    },
    {
      re: /product of the digits/,
      make: ([S, d]) => {
        const x = (S + d) / 2
        const y = (S - d) / 2
        return sc(x * y, `Sum ${S} and difference ${d}: larger digit = (${S} + ${d})/2 = ${x}, smaller = (${S} − ${d})/2 = ${y}.`, `Product = ${x} × ${y} = ${x * y}.`)
      },
    },
  ],

  'ns-remainders': [
    {
      re: /When a number is divided by .* the remainder is/,
      make: ([big, rem, small]) => sc(rem % small, `${small} divides ${big}, so the remainder ${rem} can be reduced further by ${small}.`, `${rem} = ${Math.floor(rem / small)} × ${small} + ${rem % small}, so the remainder is ${rem % small}.`),
    },
    {
      re: /when their sum is divided/,
      make: ([m, r1, r2]) => sc((r1 + r2) % m, `Remainder of a sum = remainder of (sum of the remainders): ${r1} + ${r2} = ${r1 + r2}.`, `${r1 + r2} ÷ ${m} leaves ${(r1 + r2) % m}.`),
    },
    {
      re: /when their product is divided/,
      make: ([m, r1, r2]) => sc((r1 * r2) % m, `Remainder of a product = remainder of (product of the remainders): ${r1} × ${r2} = ${r1 * r2}.`, `${r1 * r2} ÷ ${m} leaves ${(r1 * r2) % m}.`),
    },
  ],

  'ns-count': [
    {
      re: /divisible by both/,
      make: ([lo, hi, a, b]) => {
        const L = lcm(a, b)
        const m = multiplesBetween(lo, hi, L)
        return sc(m.count, `Divisible by both ${a} and ${b} means divisible by their LCM = ${L}.`, `First multiple of ${L} above ${lo} is ${m.first}; last below ${hi} is ${m.last}.`, `Count = (${m.last} − ${m.first}) ÷ ${L} + 1 = ${m.count}.`)
      },
    },
    {
      re: /but not by/,
      make: ([lo, hi, a, b]) => {
        const L = lcm(a, b)
        const ma = multiplesBetween(lo, hi, a)
        const ml = multiplesBetween(lo, hi, L)
        return sc(ma.count - ml.count, `Multiples of ${a} between ${lo} and ${hi}: from ${ma.first} to ${ma.last}, (${ma.last} − ${ma.first}) ÷ ${a} + 1 = ${ma.count}.`, `Those that are also multiples of ${b} are multiples of LCM = ${L}: ${ml.count ? `${ml.first} to ${ml.last}, so ${ml.count}` : 'none'}.`, `Required = ${ma.count} − ${ml.count} = ${ma.count - ml.count}.`)
      },
    },
    {
      re: /divisible by \d+\?$/,
      make: ([lo, hi, a]) => {
        const m = multiplesBetween(lo, hi, a)
        return sc(m.count, `First multiple of ${a} above ${lo} is ${m.first}; last below ${hi} is ${m.last}.`, `Count = (${m.last} − ${m.first}) ÷ ${a} + 1 = ${m.count}.`)
      },
    },
  ],

  'ns-hcflcm': [
    {
      re: /The HCF and LCM of two numbers are/,
      make: ([h, L, x]) => sc((h * L) / x, `Product of the two numbers = HCF × LCM = ${h} × ${f(L)} = ${f(h * L)}.`, `Other number = ${f(h * L)} ÷ ${x} = ${f((h * L) / x)}.`),
    },
    {
      re: /If the numbers are in the ratio/,
      make: ([L, h, p, q]) => sc(h * Math.max(p, q), `Numbers = ${p}k and ${q}k with k = HCF = ${h}.`, `Check with the LCM: ${h} × ${p} × ${q} = ${f(h * p * q)} = ${f(L)}.`, `Larger number = ${Math.max(p, q)} × ${h} = ${h * Math.max(p, q)}.`),
    },
    {
      re: /The product of two numbers is/,
      make: ([P, h]) => sc(P / h, `HCF × LCM = product of the two numbers.`, `LCM = ${f(P)} ÷ ${h} = ${f(P / h)}.`),
    },
  ],

  'ns-hcfremainder': [
    {
      re: /leaving a remainder of/,
      make: ([x, y, r]) => {
        const e = euclid(x - r, y - r)
        return sc(e.hcf, `Take the remainder away first: ${x} − ${r} = ${x - r} and ${y} − ${r} = ${y - r}.`, `The required number is their HCF. Division steps: ${e.text}.`, `HCF = ${e.hcf} (bigger than the remainder ${r}, as it must be).`)
      },
    },
    {
      re: /leaving remainders/,
      make: ([x, y, r1, r2]) => {
        const e = euclid(x - r1, y - r2)
        return sc(e.hcf, `Remove each remainder: ${x} − ${r1} = ${x - r1} and ${y} − ${r2} = ${y - r2}.`, `The required number is their HCF. Division steps: ${e.text}.`, `HCF = ${e.hcf}.`)
      },
    },
  ],

  'ns-lcmremainder': [
    {
      re: /must be added to/,
      make: ([x, ...nums]) => {
        const l = joinLcm(nums)
        const rem = x % l.L
        return sc((l.L - rem) % l.L, l.text + '.', `${f(x)} ÷ ${l.L} leaves ${rem}.`, `Number to add = ${l.L} − ${rem} = ${l.L - rem}.`)
      },
    },
    {
      re: /leaves a remainder of/,
      make: (n) => {
        const nums = n.slice(1, -1)
        const r = n[n.length - 1]
        const l = joinLcm(nums)
        const lo = 100
        const k = Math.ceil((lo - r) / l.L)
        return sc(l.L * k + r, l.text + '.', `The numbers are LCM × k + ${r} = ${l.L}k + ${r}. Smallest 3-digit one: ${l.L} × ${k} + ${r}.`, `${l.L * k} + ${r} = ${l.L * k + r}.`)
      },
    },
    {
      re: /exactly divisible by/,
      make: (n) => {
        const dgt = n[0]
        const nums = n.slice(1)
        const l = joinLcm(nums)
        const lo = 10 ** (dgt - 1)
        const rem = lo % l.L
        const v = Math.ceil(lo / l.L) * l.L
        return sc(v, l.text + '.', `Smallest ${dgt}-digit number is ${f(lo)}; ${f(lo)} ÷ ${l.L} leaves ${rem}.`, rem === 0 ? `${f(lo)} is already a multiple, so the answer is ${f(v)}.` : `Add the shortfall: ${f(lo)} + (${l.L} − ${rem}) = ${f(v)}.`)
      },
    },
  ],

  'ns-bells': [
    {
      re: /after how many minutes/,
      make: (n) => {
        const nums = n.slice(0, 3)
        const l = joinLcm(nums)
        return sc(l.L, `They toll together again after the LCM of the intervals.`, l.text + ' minutes.')
      },
    },
    {
      re: /How many times will they toll together/,
      make: (n) => {
        const nums = n.slice(0, 3)
        const hours = n[3]
        const l = joinLcm(nums)
        const total = hours * 60
        const times = Math.floor(total / l.L) + 1
        return sc(times, l.text + ' minutes.', `${hours} hours = ${total} minutes; ${total} ÷ ${l.L} = ${Math.floor(total / l.L)} full gaps (remainder ${total % l.L}).`, `Add the toll at the start: ${Math.floor(total / l.L)} + 1 = ${times}.`)
      },
    },
  ],

  'ns-perfectsquare': [
    {
      re: /must be added to/,
      make: ([n]) => {
        const root = Math.floor(Math.sqrt(n))
        const next = (root + 1) ** 2
        return sc(next - n, `${n} lies between ${root}² = ${f(root * root)} and ${root + 1}² = ${f(next)}.`, `To reach the next square: ${f(next)} − ${n} = ${next - n}.`)
      },
    },
    {
      re: /must be subtracted from/,
      make: ([n]) => {
        const root = Math.floor(Math.sqrt(n))
        return sc(n - root * root, `${n} lies between ${root}² = ${f(root * root)} and ${root + 1}² = ${f((root + 1) ** 2)}.`, `Drop back to the square below: ${n} − ${f(root * root)} = ${n - root * root}.`)
      },
    },
  ],

  'ns-factors': [
    {
      re: /How many factors/,
      make: ([n]) => {
        const fa = factorize(n)
        const cnt = fa.reduce((a, [, e]) => a * (e + 1), 1)
        return sc(cnt, `Prime factors: ${n} = ${factorText(n)}.`, `Add 1 to each power and multiply: ${fa.map(([, e]) => `(${e} + 1)`).join(' × ')} = ${cnt}.`)
      },
    },
    {
      re: /How many odd factors/,
      make: ([n]) => {
        const fa = factorize(n)
        const odd = fa.filter(([p]) => p !== 2)
        const cnt = odd.reduce((a, [, e]) => a * (e + 1), 1)
        return sc(cnt, `Prime factors: ${n} = ${factorText(n)}.`, `Odd factors use no 2s, so ignore the power of 2.`, `Odd factors = ${odd.length ? odd.map(([p, e]) => `(${e} + 1) for ${p}${e > 1 ? sup(e) : ''}`).join(' × ') : '1'} = ${cnt}.`)
      },
    },
  ],

  'ns-unitdigit': [
    {
      re: /unit digit of/,
      make: ([b, e]) => {
        const d = b % 10
        const c = cycleValue(d, e, 10)
        const cycle = c.cyc.seq.slice(c.cyc.start - 1)
        const lead = c.cyc.seq.slice(0, c.cyc.start - 1)
        const all = [...lead, ...cycle]
        return sc(c.v, `Only the last digit ${d} of ${b} matters. Its powers end in ${all.join(', ')}${c.cyc.len > 1 ? `, repeating every ${c.cyc.len}` : ' forever'}.`, c.cyc.len > 1 ? `${e} ÷ ${c.cyc.len} leaves remainder ${e % c.cyc.len}, so take the ${e % c.cyc.len === 0 ? `last (${c.cyc.len}th)` : `${e % c.cyc.len}${['th', 'st', 'nd', 'rd'][e % c.cyc.len] ?? 'th'}`} in the cycle.` : `The cycle has length 1, so every power ends in ${c.v}.`, `Unit digit = ${c.v}.`)
      },
    },
    {
      re: /remainder when .*\^.* is divided by/,
      make: ([b, e, m]) => {
        const c = cycleValue(b, e, m)
        return sc(c.v, `Powers of ${b} leave remainders ${c.cyc.seq.join(', ')} when divided by ${m}, then repeat (cycle of ${c.cyc.len}).`, `${e} ÷ ${c.cyc.len} leaves remainder ${e % c.cyc.len}, so use the ${e % c.cyc.len === 0 ? 'last' : `${e % c.cyc.len}${['th', 'st', 'nd', 'rd'][e % c.cyc.len] ?? 'th'}`} one in the cycle.`, `Remainder = ${c.v}.`)
      },
    },
  ],

  'ns-trailingzeros': [
    {
      re: /zeros are there at the end of/,
      make: ([n]) => {
        const terms: number[] = []
        for (let p = 5; p <= n; p *= 5) terms.push(Math.floor(n / p))
        const v = terms.reduce((a, b) => a + b, 0)
        return sc(v, `Each trailing zero needs a 2 and a 5; there are plenty of 2s, so count the 5s in ${n}!.`, `${[...terms.keys()].map((i) => `${n} ÷ ${5 ** (i + 1)} = ${terms[i]}`).join(', ')} (ignore remainders).`, `Zeros = ${terms.join(' + ')} = ${v}.`)
      },
    },
  ],

  'ns-sumdiffsq': [
    {
      re: /difference of their squares is .* What is the larger/,
      make: ([S, D]) => {
        const d = D / S
        return sc((S + d) / 2, `x² − y² = (x + y)(x − y), so x − y = ${f(D)} ÷ ${S} = ${f(d)}.`, `Larger = (sum + difference)/2 = (${S} + ${f(d)})/2 = ${f((S + d) / 2)}.`)
      },
    },
    {
      re: /and their difference is/,
      make: ([S, d]) => sc(S * d, `x² − y² = (x + y)(x − y) = sum × difference.`, `${S} × ${d} = ${f(S * d)}.`),
    },
  ],
}
