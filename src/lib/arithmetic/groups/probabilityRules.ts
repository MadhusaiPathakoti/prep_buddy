// 20-second shortcuts for the existing Quant mock templates pp-* (src/lib/mocks/quant/arith3.ts): one rule per wording.
import { F, choose, fact, fadd, fmul, fracStr, fsub, lcm, type Frac } from '../../mocks/quant/util'
import { sc, type Rule, type Shortcut } from '../shortcutKit'
import { arr, arrFull, cShort, countsOf, distinct, downProd, downText, fq, isVowel, pLine, total, without, wordOf } from './probabilityKit'

// ------------------------------------------------------------------------------------------------------------ pp-letters

const LETTERS: Rule[] = [
  {
    re: /different ways can the letters of the word/,
    make: (_n, stem) => {
      const w = wordOf(stem)
      const m = countsOf(w)
      const reps = Object.entries(m).filter(([, c]) => c > 1)
      return sc(arr(m), `'${w}' has ${w.length} letters${reps.length ? `; ${reps.map(([l, c]) => `${l} appears ${c} times`).join(', ')}` : ''}.`, 'All arranged: n!, divided by the factorial of every repeat count.', `Arrangements = ${arrFull(m)}.`)
    },
  },
  {
    re: /arrangements begin with a vowel/,
    make: (_n, stem) => {
      const w = wordOf(stem)
      const m = countsOf(w)
      const vs = distinct(w, isVowel)
      const terms = vs.map((v) => ({ v, val: arr(without(m, v)), txt: arrFull(without(m, v)) }))
      const sum = terms.reduce((a, t) => a + t.val, 0)
      return sc(sum, `Put a vowel first. The different vowels in ${w} are ${vs.join(', ')}.`, `For each, arrange the other ${w.length - 1} letters: ${terms.map((t) => `${t.v} first: ${t.txt}`).join('; ')}.`, `Total = ${terms.map((t) => t.val).join(' + ')} = ${sum}.`)
    },
  },
  {
    re: /arrangements have all the vowels together/,
    make: (_n, stem) => {
      const w = wordOf(stem)
      const vm = countsOf(w, isVowel)
      const cm = countsOf(w, (c) => !isVowel(c))
      const units = { ...cm, '[vowels]': 1 }
      const a = arr(units)
      const b = arr(vm)
      return sc(a * b, `Tie the vowels into one block: ${total(cm)} consonants + 1 block = ${total(cm) + 1} units.`, `Arrange the units: ${arrFull(units)}.`, `Vowels inside the block: ${arrFull(vm)}.`, `Total = ${a} × ${b} = ${a * b}.`)
    },
  },
  {
    re: /arrangements begin with a consonant and end with a vowel/,
    make: (_n, stem) => {
      const w = wordOf(stem)
      const m = countsOf(w)
      const cs = distinct(w, (c) => !isVowel(c))
      const vs = distinct(w, isVowel)
      const terms: { c: string; v: string; val: number }[] = []
      for (const c of cs) for (const v of vs) terms.push({ c, v, val: arr(without(m, c, v)) })
      const sum = terms.reduce((a, t) => a + t.val, 0)
      return sc(sum, `First a consonant (${cs.join(', ')}), last a vowel (${vs.join(', ')}); arrange the middle ${w.length - 2} letters each time.`, `Each pair: ${terms.map((t) => `${t.c}…${t.v} = ${t.val}`).join(', ')}.`, `Total = ${terms.map((t) => t.val).join(' + ')} = ${sum}.`)
    },
  },
]

// ---------------------------------------------------------------------------------------------------------- pp-committee

const nkw = (n: number[]) => ({ k: n[0], m: n[1], w: n[2], t: n[1] + n[2] })
const COMMITTEE: Rule[] = [
  {
    re: /the committee has at least 2 women\?/,
    make: (n) => {
      const { k, m, w, t } = nkw(n)
      const all = choose(t, k)
      const zero = choose(m, k)
      const one = w * choose(m, k - 1)
      return sc(all - zero - one, `At least 2 women = total − (no woman) − (exactly 1 woman).`, `Total = ${cShort(t, k)}.`, `No woman = ${cShort(m, k)}; exactly 1 woman = ${w} × ${cShort(m, k - 1)} = ${one}.`, `Answer = ${all} − ${zero} − ${one} = ${all - zero - one}.`)
    },
  },
  {
    re: /the committee has exactly 2 men\?/,
    make: (n) => {
      const { k, m, w } = nkw(n)
      const a = choose(m, 2)
      const b = choose(w, k - 2)
      return sc(a * b, `Exactly 2 men means the other ${k - 2} are women: pick each group separately and multiply.`, `Men: ${cShort(m, 2)}.`, `Women: ${cShort(w, k - 2)}.`, `Answer = ${a} × ${b} = ${a * b}.`)
    },
  },
  {
    re: /a particular man is always included in the committee\?/,
    make: (n) => {
      const { k, t } = nkw(n)
      return sc(choose(t - 1, k - 1), `A man who is always in takes one seat: choose the other ${k - 1} from the remaining ${t - 1} people.`, `Answer = ${cShort(t - 1, k - 1)}.`)
    },
  },
  {
    re: /at least one man and at least one woman\?/,
    make: (n) => {
      const { k, m, w, t } = nkw(n)
      const all = choose(t, k)
      return sc(all - choose(m, k) - choose(w, k), `"At least one of each" = total − all men − all women.`, `Total = ${cShort(t, k)}.`, `All men = ${cShort(m, k)}; all women = ${cShort(w, k)}.`, `Answer = ${all} − ${choose(m, k)} − ${choose(w, k)} = ${all - choose(m, k) - choose(w, k)}.`)
    },
  },
]

// ------------------------------------------------------------------------------------------------------------ pp-digits

function digitsRule(kind: 'any' | 'even' | 'five'): Rule {
  return {
    re: kind === 'any' ? /How many \d-digit numbers can be formed/ : kind === 'even' ? /How many even \d-digit numbers/ : /How many divisible by 5 \d-digit numbers/,
    make: (_n, stem) => {
      const k = Number(/(\d)-digit/.exec(stem)?.[1])
      const pool = (/using the digits ([\d, ]+) if/.exec(stem)?.[1] ?? '').split(',').map((x) => Number(x.trim()))
      const n = pool.length
      if (kind === 'any') {
        const v = downProd(n, k)
        return sc(v, `${k} places, ${n} digits, no repeats: ${n} choices, then ${n - 1}, and so on.`, `Answer = ${downText(n, k)} = ${v}.`)
      }
      if (kind === 'even') {
        const evens = pool.filter((x) => x % 2 === 0)
        const rest = downProd(n - 1, k - 1)
        return sc(evens.length * rest, `Fill the units place first: it must be even (${evens.join(', ')}), so ${evens.length} ways.`, `The other ${k - 1} places: ${downText(n - 1, k - 1)} = ${rest}.`, `Answer = ${evens.length} × ${rest} = ${evens.length * rest}.`)
      }
      const rest = downProd(n - 1, k - 1)
      return sc(rest, `Divisible by 5: the units digit must be 5, only 1 way.`, `The other ${k - 1} places from the remaining ${n - 1} digits: ${downText(n - 1, k - 1)} = ${rest}.`)
    },
  }
}
const DIGITS: Rule[] = [digitsRule('any'), digitsRule('even'), digitsRule('five')]

// ---------------------------------------------------------------------------------------------------------- pp-counting

const COUNTING: Rule[] = [
  {
    re: /shakes hands with every other participant exactly once/,
    make: ([n]) => sc((n * (n - 1)) / 2, `Each handshake is a pair of people: ${n}C2.`, `${n}C2 = ${n} × ${n - 1}/2 = ${n * (n - 1)}/2 = ${(n * (n - 1)) / 2}.`),
  },
  {
    re: /How many diagonals does a polygon with/,
    make: ([n]) => sc((n * (n - 3)) / 2, `Each vertex joins to ${n - 3} others by a diagonal (not itself, not its 2 neighbours).`, `Every diagonal is counted twice: ${n} × ${n - 3}/2 = ${n * (n - 3)}/2 = ${(n * (n - 3)) / 2}.`),
  },
  {
    re: /seated in a row so that A and B always sit together/,
    make: ([m]) => sc(2 * fact(m - 1), `Glue A and B into one block: ${m - 1} units in a row = ${m - 1}! = ${fact(m - 1)} ways.`, `A and B can swap inside the block: × 2.`, `Answer = 2 × ${fact(m - 1)} = ${2 * fact(m - 1)}.`),
  },
  {
    re: /circular table so that two particular persons always sit next to each other/,
    make: ([m]) => sc(2 * fact(m - 2), `Glue the two into one block: ${m - 1} units round a table = (${m - 1} − 1)! = ${m - 2}! = ${fact(m - 2)}.`, `The two can swap inside the block: × 2.`, `Answer = 2 × ${fact(m - 2)} = ${2 * fact(m - 2)}.`),
  },
]

// ----------------------------------------------------------------------------------------------------------- pp-balls

function ballsRule(re: RegExp, how: (c: { r: number; b: number; g: number; k: number; n: number }) => { fav: number; lines: string[] }): Rule {
  return {
    re,
    make: (_n, stem) => {
      const r = Number(/(\d+) red/.exec(stem)?.[1])
      const b = Number(/(\d+) blue/.exec(stem)?.[1])
      const g = Number(/(\d+) green/.exec(stem)?.[1] ?? 0)
      const k = Number(/the (\d) balls drawn/.exec(stem)?.[1])
      const n = r + b + g
      const tot = choose(n, k)
      const { fav, lines } = how({ r, b, g, k, n })
      return sc(fq(fav, tot), `Total ways = ${cShort(n, k)}.`, ...lines, pLine(fav, tot))
    },
  }
}
const BALLS: Rule[] = [
  ballsRule(/balls drawn are all red\?/, ({ r, k }) => ({ fav: choose(r, k), lines: [`All red: ${cShort(r, k)}.`] })),
  ballsRule(/balls drawn are all of the same colour\?/, ({ r, b, g, k }) => ({
    fav: choose(r, k) + choose(b, k) + choose(g, k),
    lines: [`Same colour = all red + all blue${g ? ' + all green' : ''}: ${choose(r, k)} + ${choose(b, k)}${g ? ` + ${choose(g, k)}` : ''} = ${choose(r, k) + choose(b, k) + choose(g, k)}.`],
  })),
  ballsRule(/balls drawn include exactly one red ball\?/, ({ r, n }) => ({ fav: r * (n - r), lines: [`One red and one non-red: ${r} × ${n - r} = ${r * (n - r)}.`] })),
  ballsRule(/balls drawn include at least one blue ball\?/, ({ b, k, n }) => ({ fav: choose(n, k) - choose(n - b, k), lines: [`"At least one blue" = total − none blue. None blue: all ${k} from the other ${n - b} balls, ${cShort(n - b, k)}.`, `Favourable = ${choose(n, k)} − ${choose(n - b, k)} = ${choose(n, k) - choose(n - b, k)}.`] })),
  ballsRule(/balls drawn include no red ball\?/, ({ r, k, n }) => ({ fav: choose(n - r, k), lines: [`No red means all ${k} come from the ${n - r} non-red balls: ${cShort(n - r, k)}.`] })),
]

// ----------------------------------------------------------------------------------------------------------- pp-cards

const one = (fav: number, ...lines: string[]): Shortcut => sc(fq(fav, 52), ...lines, pLine(fav, 52))
const CARDS_ONE: Rule[] = [
  { re: /it is a king or a heart\?/, make: () => one(4 + 13 - 1, `Kings 4 + hearts 13 − king of hearts (in both) 1 = ${4 + 13 - 1}.`) },
  { re: /it is a face card \(king, queen or jack\)\?/, make: () => one(3 * 4, `3 face ranks × 4 suits = ${3 * 4} cards.`) },
  { re: /it is a red queen\?/, make: () => one(2, `Queens of hearts and diamonds only: 2 cards.`) },
  { re: /it is neither a spade nor an ace\?/, make: () => one(52 - (13 + 4 - 1), `Spade or ace = 13 + 4 − 1 = ${13 + 4 - 1}; neither = 52 − ${13 + 4 - 1} = ${52 - (13 + 4 - 1)}.`) },
  { re: /it is a red card or a king\?/, make: () => one(26 + 4 - 2, `Red 26 + kings 4 − red kings (in both) 2 = ${26 + 4 - 2}.`) },
]

function twoCards(n1: number, d1: number, n2: number, d2: number, line1: string): Shortcut {
  const a = F(n1, d1)
  const b = F(n2, d2)
  const p = fmul(a, b)
  return sc(fracStr(p), line1, `P = ${n1}/${d1} × ${n2}/${d2} = ${fracStr(a)} × ${fracStr(b)} = ${fracStr(p)}.`)
}
const CARDS_TWO: Rule[] = [
  { re: /the two cards are both kings\?/, make: () => twoCards(4, 52, 3, 51, `Pick one at a time: first a king (4 of 52), then another king (3 of the 51 left).`) },
  { re: /the two cards are both hearts\?/, make: () => twoCards(13, 52, 12, 51, `First a heart (13 of 52), then another heart (12 of the 51 left).`) },
  { re: /the two cards are both red cards\?/, make: () => twoCards(26, 52, 25, 51, `First a red card (26 of 52), then another red (25 of the 51 left).`) },
  {
    re: /the two cards are of the same suit\?/,
    make: () => sc(fq(12, 51), `The first card can be anything; the second must match its suit: 12 of the remaining 51 cards.`, `P = ${pLine(12, 51).slice(4)}.`),
  },
]

// ------------------------------------------------------------------------------------------------------------ pp-dice

const ways2 = (s: number): number => (s < 2 || s > 12 ? 0 : 6 - Math.abs(7 - s))
const dice = (fav: number, ...lines: string[]): Shortcut => sc(fq(fav, 36), ...lines, pLine(fav, 36))
const DICE: Rule[] = [
  {
    re: /the sum of the numbers on the two dice is \d+\?/,
    make: ([t]) => dice(ways2(t), `Ways to make ${t} with two dice: sums nearer 7 are likelier, ways = 6 − |7 − ${t}| = ${ways2(t)}.`),
  },
  {
    re: /the sum of the numbers is a prime number\?/,
    make: () => {
      const primes = [2, 3, 5, 7, 11]
      const w = primes.map(ways2)
      return dice(w.reduce((a, b) => a + b, 0), `Prime sums: ${primes.join(', ')} have ${w.join(', ')} ways.`, `Favourable = ${w.join(' + ')} = ${w.reduce((a, b) => a + b, 0)} out of 36.`)
    },
  },
  {
    re: /the product of the numbers is even\?/,
    make: () => {
      const odd = 3 * 3
      return dice(36 - odd, `Easier by the complement: the product is odd only when both numbers are odd, 3 × 3 = ${odd}.`, `Even product = 36 − ${odd} = ${36 - odd}.`)
    },
  },
  { re: /both dice show the same number\?/, make: () => dice(6, `A doublet: the second die must copy the first, so 6 outcomes (1-1 to 6-6).`) },
  {
    re: /the sum of the numbers is a multiple of 4\?/,
    make: () => {
      const s = [4, 8, 12]
      const w = s.map(ways2)
      return dice(w.reduce((a, b) => a + b, 0), `Multiples of 4 as sums: ${s.join(', ')} with ${w.join(', ')} ways.`, `Favourable = ${w.join(' + ')} = ${w.reduce((a, b) => a + b, 0)}.`)
    },
  },
  {
    re: /the number on the first die is greater than the number on the second\?/,
    make: () => dice((36 - 6) / 2, `6 of the 36 outcomes are doublets; the other ${36 - 6} split equally between "first bigger" and "second bigger".`, `Favourable = ${36 - 6}/2 = ${(36 - 6) / 2}.`),
  },
  {
    re: /the numbers on the two dice differ by exactly 2\?/,
    make: () => {
      const pairs = [1, 2, 3, 4].length
      return dice(pairs * 2, `Pairs differing by 2: (1,3), (2,4), (3,5), (4,6) = ${pairs} pairs.`, `Each pair can fall in 2 orders: ${pairs} × 2 = ${pairs * 2}.`)
    },
  },
  {
    re: /Three fair dice are thrown simultaneously\. What is the probability that the sum/,
    make: ([t]) => {
      const parts: string[] = []
      let ways = 0
      for (let a = 1; a <= 6; a++) {
        const w = ways2(t - a)
        ways += w
        parts.push(`${a}→${w}`)
      }
      return sc(fq(ways, 216), `Total outcomes = 6³ = 216. Fix the first die a and count two-dice ways to make ${t} − a (ways = 6 − |7 − (${t} − a)|).`, `a → ways: ${parts.join(', ')}.`, `Favourable = ${ways}.`, pLine(ways, 216))
    },
  },
]

// ------------------------------------------------------------------------------------------------------------- pp-multiples

const MULTIPLES: Rule[] = [
  {
    re: /multiple of \d+ or \d+\?/,
    make: ([, N, a, b]) => {
      const L = lcm(a, b)
      const fa = Math.floor(N / a)
      const fb = Math.floor(N / b)
      const fl = Math.floor(N / L)
      const fav = fa + fb - fl
      return sc(fq(fav, N), `Multiples of ${a}: ${fa}; of ${b}: ${fb}; of both (LCM ${L}): ${fl}.`, `"Or" = ${fa} + ${fb} − ${fl} = ${fav} (the common ones were counted twice).`, pLine(fav, N))
    },
  },
]

// --------------------------------------------------------------------------------------------------------- pp-replacement

const REPLACEMENT: Rule[] = [
  {
    re: /two balls drawn both are red\?/,
    make: ([r, b]) => {
      const n = r + b
      return sc(fq(r * r, n * n), `With replacement every draw is the same: P(red) = ${r}/${n} each time.`, `Both red = (${r}/${n})² = ${r * r}/${n * n}${fq(r * r, n * n) !== `${r * r}/${n * n}` ? ` = ${fq(r * r, n * n)}` : ''}.`)
    },
  },
  {
    re: /two balls drawn are of different colours\?/,
    make: ([r, b]) => {
      const n = r + b
      const p: Frac = fmul(F(2), fmul(F(r, n), F(b, n)))
      return sc(fracStr(p), `Different colours: red then blue, or blue then red.`, `P = 2 × (${r}/${n}) × (${b}/${n}) = ${2 * r * b}/${n * n}${fracStr(p) !== `${2 * r * b}/${n * n}` ? ` = ${fracStr(p)}` : ''}.`)
    },
  },
  {
    re: /two balls drawn are of the same colour\?/,
    make: ([r, b]) => {
      const n = r + b
      const diff = fmul(F(2), fmul(F(r, n), F(b, n)))
      const p = fsub(F(1), diff)
      const direct = fadd(fmul(F(r, n), F(r, n)), fmul(F(b, n), F(b, n)))
      return sc(fracStr(direct), `Same colour = both red + both blue = (${r}/${n})² + (${b}/${n})² = ${r * r}/${n * n} + ${b * b}/${n * n}.`, `= ${r * r + b * b}/${n * n} = ${fracStr(direct)} (check: 1 − different = ${fracStr(p)}).`)
    },
  },
]

export const PP_RULES: Record<string, Rule[]> = {
  'pp-letters': LETTERS,
  'pp-committee': COMMITTEE,
  'pp-digits': DIGITS,
  'pp-counting': COUNTING,
  'pp-balls': BALLS,
  'pp-cards': [...CARDS_ONE, ...CARDS_TWO],
  'pp-dice': DICE,
  'pp-multiples': MULTIPLES,
  'pp-replacement': REPLACEMENT,
}
