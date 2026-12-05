// Probability templates: coins, two and three cards, dice, independent events, bags, ordered draws, odds, number and letter picks.
// Each works the answer out by counting and checks it a second way by listing every outcome, and carries its own quick method.
import type { Rng } from '../../mocks/rng'
import type { MockDifficulty } from '../../mocks/types'
import { F, choose, ensure, fadd, fmul, fracStr, fsub, feq, gcd, need, ratioStr, strQ, type Frac } from '../../mocks/quant/util'
import type { Drafted } from '../boats'
import { PROB_FRACS, TOPIC, cShort, eachOrdered, eachSubset, fq, isVowel, pLine, probCount, probDraft, withSc } from './probabilityKit'

const f1 = F(1)
const fs = (x: Frac) => fracStr(x)

// ------------------------------------------------------------------------------------------------------------------ coins

function coins(rng: Rng, d: MockDifficulty): Drafted {
  const hard = d === 'hard'
  const form = rng.int(0, hard ? 6 : 4)
  const n = form === 4 ? rng.int(3, 5) : rng.int(3, hard ? 7 : 5)
  const tot = 2 ** n
  const heads = (mask: number) => mask.toString(2).split('1').length - 1
  const count = (test: (h: number, mask: number) => boolean) => {
    let c = 0
    for (let mask = 0; mask < tot; mask++) if (test(heads(mask), mask)) c++
    return c
  }
  const head = `A fair coin is tossed ${n} times.`
  if (form === 0) {
    const k = rng.int(1, n - 1)
    const fav = count((h) => h === k)
    ensure(fav === choose(n, k), 'coins exactly k: listing and formula disagree')
    return probCount(rng, `${head} What is the probability of getting exactly ${k} head${k === 1 ? '' : 's'}?`, fav, tot, [F(k, n), F(choose(n, k), 2 * n)], `There are 2^${n} = ${tot} outcomes; ${cShort(n, k)} of them have exactly ${k} heads.`, `${n} tosses give 2^${n} = ${tot} equally likely outcomes.`, `Exactly ${k} heads: choose which ${k} of the ${n} tosses are heads. ${cShort(n, k)}.`, pLine(choose(n, k), tot))
  }
  if (form === 1) {
    const fav = count((h) => h >= 1)
    ensure(fav === tot - 1, 'coins at least one head: listing and formula disagree')
    return probCount(rng, `${head} What is the probability of getting at least one head?`, fav, tot, [F(1, tot), F(1, 2)], `P(at least one head) = 1 − P(no head) = 1 − 1/${tot}.`, `"At least one" = 1 − P(none).`, `P(no head) = (1/2)^${n} = 1/${tot}.`, `P = 1 − 1/${tot} = ${tot - 1}/${tot}.`)
  }
  if (form === 2) {
    const k = rng.int(2, n - 1)
    const terms = Array.from({ length: n - k + 1 }, (_, i) => ({ j: k + i, v: choose(n, k + i) }))
    const fav = count((h) => h >= k)
    ensure(fav === terms.reduce((a, t) => a + t.v, 0), 'coins at least k: listing and formula disagree')
    const sum = terms.reduce((a, t) => a + t.v, 0)
    return probCount(rng, `${head} What is the probability of getting at least ${k} heads?`, fav, tot, [F(1, 2), F(choose(n, k), tot)], `Add the cases ${k} to ${n} heads: ${terms.map((t) => `${n}C${t.j} = ${t.v}`).join(', ')}; out of ${tot}.`, `${tot} equally likely outcomes. Add the ways for ${k} up to ${n} heads.`, `${terms.map((t) => `${t.j} ${t.j === 1 ? 'head' : 'heads'}: ${n}C${t.j} = ${t.v}`).join('; ')}.`, `Favourable = ${terms.map((t) => t.v).join(' + ')} = ${sum}.`, pLine(sum, tot))
  }
  if (form === 3) {
    const k = rng.int(1, n - 2)
    const terms = Array.from({ length: k + 1 }, (_, j) => ({ j, v: choose(n, j) }))
    const fav = count((h) => h <= k)
    const sum = terms.reduce((a, t) => a + t.v, 0)
    ensure(fav === sum, 'coins at most k: listing and formula disagree')
    return probCount(rng, `${head} What is the probability of getting at most ${k} head${k === 1 ? '' : 's'}?`, fav, tot, [F(k, n), F(choose(n, k), tot)], `Add the cases 0 to ${k} heads: ${terms.map((t) => `${n}C${t.j} = ${t.v}`).join(', ')}; out of ${tot}.`, `${tot} equally likely outcomes. At most ${k} heads = 0 up to ${k} heads.`, `${terms.map((t) => `${t.j} ${t.j === 1 ? 'head' : 'heads'}: ${n}C${t.j} = ${t.v}`).join('; ')}.`, `Favourable = ${terms.map((t) => t.v).join(' + ')} = ${sum}.`, pLine(sum, tot))
  }
  if (form === 4) {
    const fav = count((h) => h === 0 || h === n)
    ensure(fav === 2, 'coins same face: listing disagrees')
    return probCount(rng, `${n} fair coins are tossed together. What is the probability that all of them show the same face?`, fav, tot, [F(1, tot), F(1, 2)], `Only all heads or all tails: 2 outcomes out of 2^${n} = ${tot}.`, `${n} coins: 2^${n} = ${tot} outcomes.`, `All the same face: all heads or all tails, just 2 outcomes.`, pLine(2, tot))
  }
  if (form === 5) {
    const fav = count((h) => h >= 1 && h <= n - 1)
    ensure(fav === tot - 2, 'coins both faces: listing and formula disagree')
    return probCount(rng, `${head} What is the probability of getting at least one head and at least one tail?`, fav, tot, [F(1, tot), F(tot - 1, tot)], `P = 1 − P(all heads) − P(all tails) = 1 − 2/${tot}.`, `Easiest by the complement: the only failures are all heads and all tails.`, `P(all heads or all tails) = 2/${tot} = ${fq(2, tot)}.`, `P = 1 − ${fq(2, tot)} = ${fq(tot - 2, tot)}.`)
  }
  const k = rng.int(2, n - 1)
  const fav = count((h, mask) => h === k && (mask & 1) === 1)
  ensure(fav === choose(n - 1, k - 1), 'coins first head: listing and formula disagree')
  return probCount(rng, `${head} What is the probability that the first toss is a head and there are exactly ${k} heads in all?`, fav, tot, [F(choose(n, k), tot), F(k, n)], `First toss is a head; the other ${k - 1} heads are among the remaining ${n - 1} tosses: ${n - 1}C${k - 1} = ${fav} ways out of ${tot}.`, `${tot} equally likely outcomes.`, `The first toss is a head already, so ${k - 1} more heads are needed among the other ${n - 1} tosses: ${cShort(n - 1, k - 1)}.`, pLine(fav, tot))
}

// ------------------------------------------------------------------------------------------------------ two and three cards

const suitOf = (i: number) => Math.floor(i / 13)
const rankOf = (i: number) => i % 13 // 0 = ace, 10 = jack, 11 = queen, 12 = king
const isFace = (i: number) => rankOf(i) >= 10

/** The probability of picking several cards in turn, as the product of the chances at each pick. */
function seq(fsq: [number, number][]): { p: Frac; text: string } {
  const p = fsq.reduce((a, [x, y]) => fmul(a, F(x, y)), f1)
  const raw = fsq.map(([x, y]) => `${x}/${y}`).join(' × ')
  const red = fsq.map(([x, y]) => fq(x, y)).join(' × ')
  return { p, text: `P = ${raw}${red !== raw ? ` = ${red}` : ''} = ${fs(p)}.` }
}

function cardsMore(rng: Rng, d: MockDifficulty): Drafted {
  const three = d === 'hard' && rng.chance(0.5)
  const k = three ? 3 : 2
  const pairForm = rng.int(0, 6)
  const tripleForm = rng.int(0, 3)
  const intro = `${three ? 'Three' : 'Two'} cards are drawn at random, without replacement, from a well-shuffled pack of 52 cards.`
  const total = choose(52, k)
  let fav = 0
  let cond = ''
  let extra: Frac[] = []
  let why = ''
  let lines: string[] = []
  let p: Frac
  const test: ((c: number[]) => boolean)[] = []
  if (!three) {
    if (pairForm === 0) {
      cond = 'one is an ace and the other is a king'
      test.push((c) => (rankOf(c[0]) === 0 && rankOf(c[1]) === 12) || (rankOf(c[0]) === 12 && rankOf(c[1]) === 0))
      const f = 4 * 4
      p = F(f, total)
      lines = [`Total pairs = ${cShort(52, 2)}.`, `One ace (4 ways) and one king (4 ways): 4 × 4 = ${f} pairs.`, pLine(f, total)]
      extra = [F(f, 52 * 52), F(2 * f, total)]
    } else if (pairForm === 1) {
      cond = 'at least one of them is an ace'
      test.push((c) => c.some((x) => rankOf(x) === 0))
      p = fsub(f1, F(choose(48, 2), total))
      lines = [`"At least one ace" = 1 − P(no ace).`, `No ace: both from the 48 other cards: 48/52 × 47/51 = ${fs(fmul(F(48, 52), F(47, 51)))}.`, `P = 1 − ${fs(fmul(F(48, 52), F(47, 51)))} = ${fs(p)}.`]
      extra = [F(8, 52), F(choose(48, 2), total)]
    } else if (pairForm === 2) {
      cond = 'neither of them is a face card'
      test.push((c) => c.every((x) => !isFace(x)))
      p = fmul(F(40, 52), F(39, 51))
      lines = [`52 − 12 face cards = 40 cards that are not face cards.`, ...seq([[40, 52], [39, 51]]).text.split('\n')]
      extra = [F(40 * 40, 52 * 52), F(12, 52)]
    } else if (pairForm === 3) {
      cond = 'they are of different suits'
      test.push((c) => suitOf(c[0]) !== suitOf(c[1]))
      p = F(39, 51)
      lines = [`The first card can be anything; the second must come from another suit: 52 − 13 = 39 of the remaining 51.`, pLine(39, 51)]
      extra = [F(3, 4), F(12, 51)]
    } else if (pairForm === 4) {
      cond = 'one is a heart and the other is a spade'
      test.push((c) => (suitOf(c[0]) === 1 && suitOf(c[1]) === 0) || (suitOf(c[0]) === 0 && suitOf(c[1]) === 1))
      const f = 13 * 13
      p = F(f, total)
      lines = [`Total pairs = ${cShort(52, 2)}.`, `One of the 13 hearts and one of the 13 spades: 13 × 13 = ${f} pairs.`, pLine(f, total)]
      extra = [F(f, 52 * 52), F(2 * f, total)]
    } else if (pairForm === 5) {
      cond = 'both are face cards'
      test.push((c) => c.every(isFace))
      p = fmul(F(12, 52), F(11, 51))
      lines = [`There are 12 face cards (J, Q, K in 4 suits).`, ...seq([[12, 52], [11, 51]]).text.split('\n')]
      extra = [F(12 * 12, 52 * 52), F(12, 52)]
    } else {
      cond = 'both cards have the same rank'
      test.push((c) => rankOf(c[0]) === rankOf(c[1]))
      p = F(3, 51)
      lines = [`The first card can be anything; the second must match its rank: 3 other cards of that rank out of 51.`, pLine(3, 51)]
      extra = [F(4, 52), F(1, 13)]
    }
    why = `Two cards: ${total} equally likely pairs.`
  } else {
    if (tripleForm === 0) {
      cond = 'all three are hearts'
      test.push((c) => c.every((x) => suitOf(x) === 1))
      const s = seq([[13, 52], [12, 51], [11, 50]])
      p = s.p
      lines = [`Each pick must be a heart: 13 of 52, then 12 of 51, then 11 of 50.`, s.text]
      extra = [F(13 * 13 * 13, 52 ** 3), F(choose(13, 3), 52 * 51 * 50)]
    } else if (tripleForm === 1) {
      cond = 'none of the three is an ace'
      test.push((c) => c.every((x) => rankOf(x) !== 0))
      const s = seq([[48, 52], [47, 51], [46, 50]])
      p = s.p
      lines = [`No ace: every pick comes from the 48 other cards.`, s.text]
      extra = [F(48 ** 3, 52 ** 3), F(4, 52)]
    } else if (tripleForm === 2) {
      cond = 'all three are of different suits'
      test.push((c) => new Set(c.map(suitOf)).size === 3)
      const s = seq([[39, 51], [26, 50]])
      p = s.p
      lines = [`The first card can be anything. The second must avoid its suit: 39 of 51. The third must avoid both suits: 26 of 50.`, s.text]
      extra = [F(3 * 2, 4 * 4), F(39 * 26, 52 * 51)]
    } else {
      cond = 'all three are kings'
      test.push((c) => c.every((x) => rankOf(x) === 12))
      const s = seq([[4, 52], [3, 51], [2, 50]])
      p = s.p
      lines = [`Kings one after another: 4 of 52, 3 of 51, 2 of 50.`, s.text]
      extra = [F(4, 52 * 52 * 52), F(choose(4, 3), 52)]
    }
    why = `Three cards: ${total} equally likely triples.`
  }
  eachSubset(52, k, (idx) => {
    if (test[0](idx)) fav++
  })
  ensure(feq(p, F(fav, total)), 'cards: listing and the quick method disagree')
  return probDraft(rng, `${intro} What is the probability that ${cond}?`, p, extra, why, ...lines)
}

// ------------------------------------------------------------------------------------------------------------------- dice

const ways2 = (s: number): number => (s < 2 || s > 12 ? 0 : 6 - Math.abs(7 - s))
/** Ways to roll sum t with three dice, counted by patterns: three equal 1 way, two equal 3 ways, all different 6 ways. */
function ways3(t: number): number {
  let w = 0
  for (let a = 1; a <= 6; a++) for (let b = a; b <= 6; b++) for (let c = b; c <= 6; c++) if (a + b + c === t) w += a === b && b === c ? 1 : a === b || b === c ? 3 : 6
  return w
}

function diceSum(rng: Rng, d: MockDifficulty): Drafted {
  const hard = d === 'hard'
  const form = rng.int(0, hard ? 10 : 6)
  const two = form <= 6
  const dice: number[][] = []
  const faces = two ? 2 : 3
  const roll: number[] = new Array(faces).fill(1)
  const rec = (i: number): void => {
    if (i === faces) {
      dice.push([...roll])
      return
    }
    for (let v = 1; v <= 6; v++) {
      roll[i] = v
      rec(i + 1)
    }
  }
  rec(0)
  const tot = dice.length
  const count = (test: (r: number[]) => boolean) => dice.filter(test).length
  const sum = (r: number[]) => r.reduce((a, b) => a + b, 0)
  const waysList = (sums: number[]) => `${sums.map((s) => `${s}: ${ways2(s)}`).join(', ')}`
  const intro = two ? 'Two fair dice are rolled.' : 'Three fair dice are rolled.'
  const ask = (c: string) => `${intro} What is the probability that ${c}?`
  if (form === 0) {
    const t = rng.int(7, 10)
    const sums = Array.from({ length: 12 - t }, (_, i) => t + 1 + i)
    const fav = sums.reduce((a, s) => a + ways2(s), 0)
    ensure(count((r) => sum(r) > t) === fav, 'dice sum greater: listing disagrees')
    return probCount(rng, ask(`the sum is greater than ${t}`), fav, tot, [F(ways2(t + 1), 36), F(fav + ways2(t), 36)], `Sums from ${t + 1} to 12: ${waysList(sums)}.`, `Sums above ${t} are ${sums.join(', ')}. Ways to make each (6 − |7 − sum|): ${waysList(sums)}.`, `Favourable = ${sums.map(ways2).join(' + ')} = ${fav} out of 36.`, pLine(fav, 36))
  }
  if (form === 1) {
    const t = rng.int(4, 7)
    const sums = Array.from({ length: t - 2 }, (_, i) => 2 + i)
    const fav = sums.reduce((a, s) => a + ways2(s), 0)
    ensure(count((r) => sum(r) < t) === fav, 'dice sum less: listing disagrees')
    return probCount(rng, ask(`the sum is less than ${t}`), fav, tot, [F(ways2(t), 36), F(fav + 1, 36)], `Sums from 2 to ${t - 1}: ${waysList(sums)}.`, `Sums below ${t} are ${sums.join(', ')}. Ways to make each: ${waysList(sums)}.`, `Favourable = ${sums.map(ways2).join(' + ')} = ${fav} out of 36.`, pLine(fav, 36))
  }
  if (form === 2) {
    const a = rng.int(1, 6)
    const fav = count((r) => r.includes(a))
    ensure(fav === 36 - 25, 'dice at least one: listing disagrees')
    return probCount(rng, ask(`at least one die shows a ${a}`), fav, tot, [F(2, 6), F(25, 36)], `No ${a} on either die: 5 × 5 = 25; so 36 − 25 = 11.`, `"At least one" = 1 − P(none).`, `Neither die shows ${a}: (5/6) × (5/6) = 25/36.`, `P = 1 − 25/36 = 11/36.`)
  }
  if (form === 3) {
    const s1 = rng.int(2, 12)
    const s2 = rng.int(2, 12)
    need(s1 < s2 && Math.abs(s1 - 7) !== Math.abs(s2 - 7), 'sums too alike')
    const fav = ways2(s1) + ways2(s2)
    ensure(count((r) => sum(r) === s1 || sum(r) === s2) === fav, 'dice sum a or b: listing disagrees')
    return probCount(rng, ask(`the sum is ${s1} or ${s2}`), fav, tot, [F(ways2(s1) * ways2(s2), 36), F(fav, 12)], `Sum ${s1}: ${ways2(s1)} ways; sum ${s2}: ${ways2(s2)} ways.`, `Ways to make a sum = 6 − |7 − sum|: sum ${s1} → ${ways2(s1)}, sum ${s2} → ${ways2(s2)}.`, `"Or" with no overlap: ${ways2(s1)} + ${ways2(s2)} = ${fav} out of 36.`, pLine(fav, 36))
  }
  if (form === 4) {
    const prods = [4, 6, 8, 9, 10, 12, 15, 16, 18, 20, 24, 30]
    const pr = rng.pick(prods)
    const pairs: [number, number][] = []
    for (let a = 1; a <= 6; a++) if (pr % a === 0 && pr / a <= 6) pairs.push([a, pr / a])
    const fav = pairs.length
    ensure(count((r) => r[0] * r[1] === pr) === fav, 'dice product: listing disagrees')
    return probCount(rng, ask(`the product of the two numbers is ${pr}`), fav, tot, [F(fav, 12), F(fav * 2, 36)], `Ordered pairs with product ${pr}: ${pairs.map(([a, b]) => `(${a},${b})`).join(' ')} = ${fav}.`, `List the ordered pairs with product ${pr} and both numbers at most 6.`, `${pairs.map(([a, b]) => `(${a},${b})`).join(' ')}: ${fav} pairs (each order counts).`, pLine(fav, 36))
  }
  if (form === 5) {
    const t = rng.int(3, 11)
    const overlap = t % 2 === 0 && t / 2 >= 1 && t / 2 <= 6 ? 1 : 0
    const fav = 6 + ways2(t) - overlap
    ensure(count((r) => r[0] === r[1] || sum(r) === t) === fav, 'dice doublet or sum: listing disagrees')
    return probCount(rng, ask(`the two numbers are the same or the sum is ${t}`), fav, tot, [F(6 + ways2(t), 36), F(ways2(t), 36)], `Doublets 6 + sum ${t} ways ${ways2(t)}${overlap ? ' − 1 counted twice' : ''} = ${fav}.`, `Doublets: 6. Sum ${t}: ${ways2(t)} ways.`, overlap ? `The doublet (${t / 2},${t / 2}) is in both lists, so subtract it once: 6 + ${ways2(t)} − 1 = ${fav}.` : `No overlap: 6 + ${ways2(t)} = ${fav}.`, pLine(fav, 36))
  }
  if (form === 6) {
    const sums = [3, 6, 9, 12]
    const fav = sums.reduce((a, s) => a + ways2(s), 0)
    ensure(count((r) => sum(r) % 3 === 0) === fav, 'dice multiple of 3: listing disagrees')
    return probCount(rng, ask('the sum is a multiple of 3'), fav, tot, [F(fav, 12), F(fav + 1, 36)], `Sums 3, 6, 9, 12: ${waysList(sums)}.`, `Multiples of 3 as sums: ${sums.join(', ')}. Ways: ${waysList(sums)}.`, `Favourable = ${sums.map(ways2).join(' + ')} = ${fav} out of 36.`, pLine(fav, 36))
  }
  if (form === 7) {
    const fav = count((r) => r.includes(6))
    ensure(fav === 216 - 125, 'three dice at least one six: listing disagrees')
    return probCount(rng, ask('at least one of them shows a 6'), fav, tot, [F(1, 6), F(125, 216)], `No 6 on any die: 5³ = 125 of 216; so 216 − 125 = 91.`, `"At least one" = 1 − P(none).`, `No 6 on all three: (5/6)³ = 125/216.`, `P = 1 − 125/216 = 91/216.`)
  }
  if (form === 8) {
    const fav = count((r) => new Set(r).size === 3)
    ensure(fav === 6 * 5 * 4, 'three dice all different: listing disagrees')
    return probCount(rng, ask('all three show different numbers'), fav, tot, [F(1, 6), F(5, 6)], `First die any (6), second differs (5), third differs from both (4): 120 of 216.`, `Count the outcomes where all three differ: 6 × 5 × 4 = 120.`, pLine(120, 216), `(Or as chances: 1 × 5/6 × 4/6 = 20/36 = 5/9.)`)
  }
  if (form === 9) {
    const fav = count((r) => r.every((x) => x % 2 === 1))
    ensure(fav === 27, 'three dice all odd: listing disagrees')
    return probCount(rng, ask('the product of the three numbers is odd'), fav, tot, [F(1, 4), F(1, 2)], `Product odd needs all three odd: 3³ = 27 of 216.`, `A product is odd only when every factor is odd.`, `Each die is odd with chance 1/2: (1/2)³ = 1/8.`, pLine(27, 216))
  }
  const t = rng.int(5, 6)
  const sums = Array.from({ length: t - 2 }, (_, i) => 3 + i)
  const fav = sums.reduce((a, s) => a + ways3(s), 0)
  ensure(count((r) => sum(r) <= t) === fav, 'three dice sum at most: listing disagrees')
  return probCount(rng, ask(`the sum is at most ${t}`), fav, tot, [F(fav, 36), F(fav + 1, 216)], `Sums 3 to ${t}: ${sums.map((s) => `${s}: ${ways3(s)}`).join(', ')}; out of 216.`, `Count ways for each small sum (three equal numbers 1 way, two equal 3 ways, all different 6 ways).`, `${sums.map((s) => `sum ${s}: ${ways3(s)}`).join(', ')}.`, `Favourable = ${sums.map(ways3).join(' + ')} = ${fav} out of 216.`, pLine(fav, 216))
}

// ----------------------------------------------------------------------------------------- independent events, at least one

const frac = (x: [number, number]): Frac => F(x[0], x[1])

function independent(rng: Rng, d: MockDifficulty): Drafted {
  const hard = d === 'hard'
  const form = rng.int(0, hard ? 5 : 3)
  const three = form >= 4
  const ps = rng.sample(PROB_FRACS, three ? 3 : 2).map(frac)
  const qs = ps.map((p) => fsub(f1, p))
  const names = three ? ['A', 'B', 'C'] : ['A', 'B']
  // second way: list every combination of success and failure with its weight
  const outcomes: { succ: boolean[]; w: Frac }[] = []
  const n = ps.length
  for (let mask = 0; mask < 2 ** n; mask++) {
    const succ = ps.map((_, i) => ((mask >> i) & 1) === 1)
    outcomes.push({ succ, w: succ.reduce((w, s, i) => fmul(w, s ? ps[i] : qs[i]), f1) })
  }
  const prob = (test: (succ: boolean[]) => boolean): Frac => outcomes.filter((o) => test(o.succ)).reduce((a, o) => fadd(a, o.w), F(0))
  const fails = qs.map((q, i) => `P(${names[i]} fails) = 1 − ${fs(ps[i])} = ${fs(q)}`)
  if (!three) {
    const head = `The probability that A solves a problem is ${fs(ps[0])} and that B solves it is ${fs(ps[1])}. A and B try independently.`
    if (form === 0) {
      const p = prob((s) => s[0] || s[1])
      const none = fmul(qs[0], qs[1])
      ensure(feq(p, fsub(f1, none)), 'at least one solves: listing and complement disagree')
      return probDraft(rng, `${head} What is the probability that the problem is solved?`, p, [fadd(ps[0], ps[1]), fmul(ps[0], ps[1])], `P(solved) = 1 − P(neither solves) = 1 − (${fs(qs[0])} × ${fs(qs[1])}).`, `"Solved" means at least one succeeds = 1 − P(both fail).`, `${fails[0]}; ${fails[1]}.`, `P(both fail) = ${fs(qs[0])} × ${fs(qs[1])} = ${fs(none)}.`, `P(solved) = 1 − ${fs(none)} = ${fs(p)}.`)
    }
    if (form === 1) {
      const p = prob((s) => s[0] !== s[1])
      const a = fmul(ps[0], qs[1])
      const b = fmul(qs[0], ps[1])
      ensure(feq(p, fadd(a, b)), 'exactly one solves: listing and formula disagree')
      return probDraft(rng, `${head} What is the probability that exactly one of them solves the problem?`, p, [fadd(ps[0], ps[1]), fsub(f1, fmul(qs[0], qs[1]))], `Exactly one = (A solves, B fails) + (A fails, B solves).`, `Exactly one: either A solves and B fails, or A fails and B solves.`, `A only = ${fs(ps[0])} × ${fs(qs[1])} = ${fs(a)}; B only = ${fs(qs[0])} × ${fs(ps[1])} = ${fs(b)}.`, `P = ${fs(a)} + ${fs(b)} = ${fs(p)}.`)
    }
    if (form === 2) {
      const p = prob((s) => s[0] && s[1])
      return probDraft(rng, `${head} What is the probability that both of them solve the problem?`, p, [fadd(ps[0], ps[1]), fsub(f1, fmul(qs[0], qs[1]))], `Independent events: multiply, ${fs(ps[0])} × ${fs(ps[1])}.`, `Independent events: "and" means multiply.`, `P(both) = ${fs(ps[0])} × ${fs(ps[1])} = ${fs(fmul(ps[0], ps[1]))}.`)
    }
    const p = prob((s) => !s[0] && !s[1])
    return probDraft(rng, `${head} What is the probability that neither of them solves the problem?`, p, [fmul(ps[0], ps[1]), fsub(f1, fmul(ps[0], ps[1]))], `Both fail: ${fs(qs[0])} × ${fs(qs[1])}.`, `${fails[0]}; ${fails[1]}.`, `P(neither) = ${fs(qs[0])} × ${fs(qs[1])} = ${fs(fmul(qs[0], qs[1]))}.`)
  }
  const headFixed = `A, B and C can hit a target with probabilities ${fs(ps[0])}, ${fs(ps[1])} and ${fs(ps[2])} respectively. Each fires one shot at the target.`
  if (form === 4) {
    const p = prob((s) => s.some(Boolean))
    const none = fmul(fmul(qs[0], qs[1]), qs[2])
    ensure(feq(p, fsub(f1, none)), 'three shooters at least one: listing and complement disagree')
    return probDraft(rng, `${headFixed} What is the probability that the target is hit at least once?`, p, [fadd(fadd(ps[0], ps[1]), ps[2]), fmul(fmul(ps[0], ps[1]), ps[2])], `1 − P(all three miss) = 1 − ${fs(qs[0])} × ${fs(qs[1])} × ${fs(qs[2])}.`, `"At least once" = 1 − P(all miss).`, `${fails.join('; ')}.`, `P(all miss) = ${fs(qs[0])} × ${fs(qs[1])} × ${fs(qs[2])} = ${fs(none)}.`, `P(hit) = 1 − ${fs(none)} = ${fs(p)}.`)
  }
  const p = prob((s) => s.filter(Boolean).length === 1)
  const terms = [0, 1, 2].map((i) => [0, 1, 2].reduce((w, j) => fmul(w, j === i ? ps[j] : qs[j]), f1))
  const sumT = terms.reduce(fadd, F(0))
  ensure(feq(p, sumT), 'three shooters exactly one: listing and formula disagree')
  return probDraft(rng, `${headFixed} What is the probability that exactly one of them hits the target?`, p, [fadd(fadd(ps[0], ps[1]), ps[2]), fsub(f1, fmul(fmul(qs[0], qs[1]), qs[2]))], `Exactly one hits: add the three cases A only, B only, C only.`, `Exactly one hits: A only, B only or C only. Add the three cases.`, `${fails.join('; ')}.`, `A only = ${fs(terms[0])}; B only = ${fs(terms[1])}; C only = ${fs(terms[2])}.`, `P = ${terms.map(fs).join(' + ')} = ${fs(p)}.`)
}

// --------------------------------------------------------------------------------------- addition rule, conditional, exclusive

function unionRule(rng: Rng): Drafted {
  const form = rng.int(0, 5)
  if (form === 4 || form === 5) {
    const [pa, pb] = rng.sample(PROB_FRACS, 2).map(frac)
    if (form === 4) {
      const both = fmul(pa, pb)
      const p = fsub(fadd(pa, pb), both)
      ensure(feq(p, fsub(f1, fmul(fsub(f1, pa), fsub(f1, pb)))), 'independent union: two methods disagree')
      return probDraft(rng, `A and B are independent events with P(A) = ${fs(pa)} and P(B) = ${fs(pb)}. What is P(A or B)?`, p, [fadd(pa, pb), both], `P(A or B) = 1 − P(A fails) × P(B fails) = 1 − ${fs(fsub(f1, pa))} × ${fs(fsub(f1, pb))}.`, `Independent: P(A or B) = 1 − P(neither).`, `P(neither) = (1 − ${fs(pa)}) × (1 − ${fs(pb)}) = ${fs(fsub(f1, pa))} × ${fs(fsub(f1, pb))} = ${fs(fmul(fsub(f1, pa), fsub(f1, pb)))}.`, `P(A or B) = 1 − ${fs(fmul(fsub(f1, pa), fsub(f1, pb)))} = ${fs(p)}.`)
    }
    need(fval(fadd(pa, pb)) < 1, 'exclusive probabilities too big')
    const p = fsub(f1, fadd(pa, pb))
    return probDraft(rng, `A and B are mutually exclusive events with P(A) = ${fs(pa)} and P(B) = ${fs(pb)}. What is the probability that neither A nor B occurs?`, p, [fadd(pa, pb), fmul(pa, pb)], `Exclusive: P(A or B) = ${fs(pa)} + ${fs(pb)} = ${fs(fadd(pa, pb))}; neither = 1 − that.`, `Mutually exclusive: they cannot happen together, so P(A or B) = P(A) + P(B).`, `P(A or B) = ${fs(pa)} + ${fs(pb)} = ${fs(fadd(pa, pb))}.`, `P(neither) = 1 − ${fs(fadd(pa, pb))} = ${fs(p)}.`)
  }
  const D = rng.pick([10, 12, 15, 20, 24])
  const a = rng.int(3, D - 3)
  const b = rng.int(3, D - 3)
  const c = rng.int(1, Math.min(a, b) - 1)
  need(a + b - c < D && c < a && c < b, 'numbers not usable')
  const [pa, pb, pab] = [F(a, D), F(b, D), F(c, D)]
  const head = `For two events A and B, P(A) = ${fs(pa)}, P(B) = ${fs(pb)} and P(A and B) = ${fs(pab)}.`
  const common = `Use ${D} as the common denominator: P(A) = ${a}/${D}, P(B) = ${b}/${D}, P(A and B) = ${c}/${D}.`
  if (form === 0) {
    const p = F(a + b - c, D)
    ensure(feq(p, fsub(fadd(pa, pb), pab)), 'union: two computations disagree')
    return probDraft(rng, `${head} What is P(A or B)?`, p, [fadd(pa, pb), fsub(pa, pab)], `P(A or B) = P(A) + P(B) − P(A and B) = (${a} + ${b} − ${c})/${D}.`, common, `P(A or B) = (${a} + ${b} − ${c})/${D} = ${a + b - c}/${D}.`, `The overlap is subtracted once because it was counted in both.`, pLine(a + b - c, D))
  }
  if (form === 1) {
    const p = F(D - (a + b - c), D)
    ensure(feq(p, fsub(f1, fsub(fadd(pa, pb), pab))), 'neither: two computations disagree')
    return probDraft(rng, `${head} What is the probability that neither A nor B occurs?`, p, [fsub(fadd(pa, pb), pab), fsub(f1, fadd(pa, pb))], `Neither = 1 − P(A or B) = 1 − (${a} + ${b} − ${c})/${D}.`, common, `P(A or B) = (${a} + ${b} − ${c})/${D} = ${a + b - c}/${D}.`, `P(neither) = 1 − ${a + b - c}/${D} = ${D - (a + b - c)}/${D}.`, pLine(D - (a + b - c), D, 'So P'))
  }
  if (form === 2) {
    const p = F(a - c, D)
    return probDraft(rng, `${head} What is the probability that A occurs but B does not?`, p, [fsub(pa, pb), fsub(pb, pab)], `A but not B = P(A) − P(A and B) = (${a} − ${c})/${D}.`, common, `A but not B = P(A) − P(A and B): take away the part of A that lies inside B.`, `= (${a} − ${c})/${D} = ${a - c}/${D}.`, pLine(a - c, D, 'So P'))
  }
  const p = F(c, b)
  ensure(feq(p, F(c * D, b * D)), 'conditional mismatch')
  return probDraft(rng, `${head} What is P(A given B), the probability of A when B is known to have occurred?`, p, [fdivSafe(pab, pa), pab], `P(A | B) = P(A and B)/P(B) = (${c}/${D})/(${b}/${D}) = ${c}/${b}.`, `P(A | B) = P(A and B) ÷ P(B).`, `${common.replace('Use', 'With')}`, `P(A | B) = ${c}/${b}${fq(c, b) !== `${c}/${b}` ? ` = ${fq(c, b)}` : ''} (the ${D}s cancel).`)
}
const fval = (x: Frac) => x.n / x.d
const fdivSafe = (a: Frac, b: Frac): Frac => F(a.n * b.d, a.d * b.n)

// ------------------------------------------------------------------------------------------------------------- two bags

function twoBags(rng: Rng, d: MockDifficulty): Drafted {
  const r1 = rng.int(2, 8)
  const b1 = rng.int(2, 8)
  const r2 = rng.int(2, 8)
  const b2 = rng.int(2, 8)
  const n1 = r1 + b1
  const n2 = r2 + b2
  const form = rng.int(0, d === 'hard' ? 5 : 4)
  const head = `Bag A holds ${r1} red and ${b1} blue balls; bag B holds ${r2} red and ${b2} blue balls.`
  const colA = (i: number) => (i < r1 ? 'R' : 'B')
  const colB = (j: number) => (j < r2 ? 'R' : 'B')
  const pairCount = (test: (x: string, y: string) => boolean) => {
    let c = 0
    for (let i = 0; i < n1; i++) for (let j = 0; j < n2; j++) if (test(colA(i), colB(j))) c++
    return c
  }
  const PA = F(r1, n1)
  const PB = F(r2, n2)
  const QA = F(b1, n1)
  const QB = F(b2, n2)
  const probLine = `P(red from A) = ${r1}/${n1}${fq(r1, n1) !== `${r1}/${n1}` ? ` = ${fq(r1, n1)}` : ''}, P(red from B) = ${r2}/${n2}${fq(r2, n2) !== `${r2}/${n2}` ? ` = ${fq(r2, n2)}` : ''}.`
  const ask = (c: string) => `${head} One ball is drawn from each bag. What is the probability that ${c}?`
  if (form === 0) {
    const fav = pairCount((x, y) => x === 'R' && y === 'R')
    ensure(fav === r1 * r2, 'two bags both red: listing disagrees')
    const p = fmul(PA, PB)
    return probDraft(rng, ask('both balls are red'), p, [fadd(PA, PB), F(r1 + r2, n1 + n2)], `P = ${r1}/${n1} × ${r2}/${n2} = ${fs(p)}.`, probLine, `The draws are independent, so multiply: ${fs(PA)} × ${fs(PB)} = ${fs(p)}.`)
  }
  if (form === 1) {
    const fav = pairCount((x, y) => x === 'B' && y === 'B')
    ensure(fav === b1 * b2, 'two bags both blue: listing disagrees')
    const p = fmul(QA, QB)
    return probDraft(rng, ask('both balls are blue'), p, [fadd(QA, QB), F(b1 + b2, n1 + n2)], `P = ${b1}/${n1} × ${b2}/${n2} = ${fs(p)}.`, `P(blue from A) = ${b1}/${n1}, P(blue from B) = ${b2}/${n2}.`, `Independent draws multiply: ${fs(QA)} × ${fs(QB)} = ${fs(p)}.`)
  }
  if (form === 2) {
    const fav = pairCount((x, y) => x === y)
    const same = fadd(fmul(PA, PB), fmul(QA, QB))
    ensure(feq(same, F(fav, n1 * n2)), 'two bags same colour: listing disagrees')
    return probDraft(rng, ask('the two balls are of the same colour'), same, [fadd(PA, PB), fmul(PA, PB)], `Same colour = both red + both blue = ${fs(fmul(PA, PB))} + ${fs(fmul(QA, QB))}.`, `Same colour: both red, or both blue. Add the two cases.`, `Both red = ${fs(PA)} × ${fs(PB)} = ${fs(fmul(PA, PB))}; both blue = ${fs(QA)} × ${fs(QB)} = ${fs(fmul(QA, QB))}.`, `P = ${fs(fmul(PA, PB))} + ${fs(fmul(QA, QB))} = ${fs(same)}.`)
  }
  if (form === 3) {
    const fav = pairCount((x, y) => x !== y)
    const diff = fadd(fmul(PA, QB), fmul(QA, PB))
    ensure(feq(diff, F(fav, n1 * n2)), 'two bags different colours: listing disagrees')
    return probDraft(rng, ask('the two balls are of different colours'), diff, [fadd(PA, PB), fmul(PA, QB)], `Different = (red from A, blue from B) + (blue from A, red from B) = ${fs(fmul(PA, QB))} + ${fs(fmul(QA, PB))}.`, `Different colours: red from A with blue from B, or blue from A with red from B.`, `${fs(PA)} × ${fs(QB)} = ${fs(fmul(PA, QB))}; ${fs(QA)} × ${fs(PB)} = ${fs(fmul(QA, PB))}.`, `P = ${fs(fmul(PA, QB))} + ${fs(fmul(QA, PB))} = ${fs(diff)}.`)
  }
  if (form === 4) {
    const fav = pairCount((x, y) => x === 'R' || y === 'R')
    const bothBlue = fmul(QA, QB)
    const p = fsub(f1, bothBlue)
    ensure(feq(p, F(fav, n1 * n2)), 'two bags at least one red: listing disagrees')
    return probDraft(rng, ask('at least one ball is red'), p, [fadd(PA, PB), bothBlue], `At least one red = 1 − P(both blue) = 1 − ${fs(bothBlue)}.`, `"At least one red" = 1 − P(no red) = 1 − P(both blue).`, `P(both blue) = ${fs(QA)} × ${fs(QB)} = ${fs(bothBlue)}.`, `P = 1 − ${fs(bothBlue)} = ${fs(p)}.`)
  }
  const p = fmul(F(1, 2), fadd(PA, PB))
  // second way: weigh every ball of the chosen bag
  let w = F(0)
  for (let i = 0; i < n1; i++) if (colA(i) === 'R') w = fadd(w, F(1, 2 * n1))
  for (let j = 0; j < n2; j++) if (colB(j) === 'R') w = fadd(w, F(1, 2 * n2))
  ensure(feq(w, p), 'random bag: listing disagrees')
  return probDraft(rng, `${head} One of the two bags is chosen at random and a ball is drawn from it. What is the probability that the ball is red?`, p, [fadd(PA, PB), F(r1 + r2, n1 + n2)], `P = ½ × ${fs(PA)} + ½ × ${fs(PB)} = ${fs(p)}.`, `Each bag is chosen with chance ½: add the two routes to a red ball.`, `${probLine}`, `P = ½ × ${fs(PA)} + ½ × ${fs(PB)} = ${fs(fmul(F(1, 2), PA))} + ${fs(fmul(F(1, 2), PB))} = ${fs(p)}.`)
}

// ------------------------------------------------------------------------------------ one after another without replacement

function seqDraw(rng: Rng, d: MockDifficulty): Drafted {
  const r = rng.int(3, 8)
  const b = rng.int(3, 8)
  const n = r + b
  const form = rng.int(0, d === 'hard' ? 6 : 3)
  const col = (i: number) => (i < r ? 'R' : 'W')
  const head = `A bag contains ${r} red and ${b} white balls.`
  const k = form >= 4 ? 3 : 2
  const verb = k === 2 ? 'Two balls are drawn one after the other' : 'Three balls are drawn one after another'
  let fav = 0
  let all = 0
  const test: ((c: string[]) => boolean)[] = []
  let cond = ''
  let p: Frac
  let lines: string[]
  let extra: Frac[]
  if (form === 0) {
    cond = 'the first is red and the second is white'
    test.push((c) => c[0] === 'R' && c[1] === 'W')
    p = fmul(F(r, n), F(b, n - 1))
    lines = [`Pick in order, with the bag shrinking after each pick.`, `P(first red) = ${r}/${n}; then P(second white) = ${b}/${n - 1}.`, seq([[r, n], [b, n - 1]]).text]
    extra = [fmul(F(r, n), F(b, n)), F(2 * r * b, n * (n - 1))]
  } else if (form === 1) {
    cond = 'the second ball drawn is white'
    test.push((c) => c[1] === 'W')
    p = F(b, n)
    lines = [`By symmetry, the second ball is just as likely to be any ball in the bag as the first one is.`, `So P(second is white) = P(first is white) = ${b}/${n}.`, `P = ${b}/${n}${fq(b, n) !== `${b}/${n}` ? ` = ${fq(b, n)}` : ''}.`]
    extra = [F(b, n - 1), fmul(F(b, n), F(b - 1, n - 1))]
  } else if (form === 2) {
    cond = 'one ball is red and the other is white'
    test.push((c) => c[0] !== c[1])
    p = F(2 * r * b, n * (n - 1))
    lines = [`Red then white, or white then red: the two orders have the same chance.`, `Red then white = ${r}/${n} × ${b}/${n - 1} = ${fs(fmul(F(r, n), F(b, n - 1)))}.`, `P = 2 × ${fs(fmul(F(r, n), F(b, n - 1)))} = ${fs(p)}.`]
    extra = [fmul(F(r, n), F(b, n - 1)), F(2 * r * b, n * n)]
  } else if (form === 3) {
    cond = 'the second is red, given that the first one drawn was white'
    test.push(() => false)
    p = F(r, n - 1)
    lines = [`Given that the first ball was white, the bag holds ${n - 1} balls, ${r} of them red.`, `P = ${r}/${n - 1}${fq(r, n - 1) !== `${r}/${n - 1}` ? ` = ${fq(r, n - 1)}` : ''}.`]
    extra = [F(r, n), F(b, n - 1)]
  } else if (form === 4) {
    cond = 'they are red, white, red in that order'
    test.push((c) => c[0] === 'R' && c[1] === 'W' && c[2] === 'R')
    const s = seq([[r, n], [b, n - 1], [r - 1, n - 2]])
    p = s.p
    lines = [`Red first: ${r}/${n}. White next: ${b}/${n - 1}. Red again: ${r - 1}/${n - 2} (one red is gone).`, s.text]
    extra = [fmul(fmul(F(r, n), F(b, n)), F(r, n)), F(r * b * (r - 1), n * (n - 1) * (n - 2) * 2)]
  } else if (form === 5) {
    cond = 'the third ball drawn is red'
    test.push((c) => c[2] === 'R')
    p = F(r, n)
    lines = [`By symmetry, the third ball is as likely to be red as the first ball is.`, `P = ${r}/${n}${fq(r, n) !== `${r}/${n}` ? ` = ${fq(r, n)}` : ''}.`]
    extra = [F(r, n - 2), fmul(F(r, n), F(r - 1, n - 1))]
  } else {
    cond = 'all three are white'
    test.push((c) => c.every((x) => x === 'W'))
    const s = seq([[b, n], [b - 1, n - 1], [b - 2, n - 2]])
    p = s.p
    lines = [`Each pick must be white: ${b}/${n}, then ${b - 1}/${n - 1}, then ${b - 2}/${n - 2}.`, s.text]
    extra = [F(b * b * b, n ** 3), F(choose(b, 3), n)]
  }
  if (form === 3) {
    // brute force the conditional: among ordered pairs whose first ball is white
    let cond1 = 0
    let both = 0
    eachOrdered(n, 2, ([i, j]) => {
      if (col(i) === 'W') {
        cond1++
        if (col(j) === 'R') both++
      }
    })
    ensure(feq(p, F(both, cond1)), 'ordered draws conditional: listing disagrees')
  } else {
    eachOrdered(n, k, (idx) => {
      all++
      if (test[0](idx.map(col))) fav++
    })
    ensure(feq(p, F(fav, all)), 'ordered draws: listing disagrees')
  }
  need(p.n > 0, 'impossible')
  const stem = form === 3 ? `${head} Two balls are drawn one after the other without replacement. What is the probability that ${cond}?` : `${head} ${verb} without replacement. What is the probability that ${cond}?`
  return probDraft(rng, stem, p, extra, `Draw in order, without replacement.`, ...lines)
}

// ---------------------------------------------------------------------------------------------------------------- odds

function odds(rng: Rng, d: MockDifficulty): Drafted {
  const form = rng.int(0, d === 'hard' ? 3 : 2)
  const a = rng.int(1, 9)
  const b = rng.int(1, 9)
  const g = (x: number, y: number): number => (y ? g(y, x % y) : x)
  need(g(a, b) === 1 && a !== b, 'odds not in lowest terms')
  if (form === 0) {
    const p = F(a, a + b)
    ensure(feq(fdivSafe(p, fsub(f1, p)), F(a, b)), 'odds to probability: round trip disagrees')
    return probDraft(rng, `The odds in favour of an event are ${a} : ${b}. What is the probability that the event occurs?`, p, [F(a, b), F(b, a + b)], `Odds ${a} : ${b} means ${a} chances for and ${b} against: ${a}/(${a} + ${b}).`, `Odds in favour a : b means a chances for, b chances against, ${a + b} chances in all.`, `P = ${a}/(${a} + ${b}) = ${a}/${a + b}.`)
  }
  if (form === 3) {
    const p = F(b, a + b)
    return probDraft(rng, `The odds against an event are ${a} : ${b}. What is the probability that the event occurs?`, p, [F(a, a + b), F(b, a)], `Odds against ${a} : ${b}: ${a} chances against, ${b} for, so P = ${b}/(${a} + ${b}).`, `Odds against a : b means a chances against and b chances for, ${a + b} in all.`, `P(event) = ${b}/(${a} + ${b}) = ${b}/${a + b}.`)
  }
  // probability to odds: p/q with p < q
  const q = a + b
  const p = F(a, q)
  const inFavour = form === 1
  const correct = inFavour ? ratioStr(p.n, p.d - p.n) : ratioStr(p.d - p.n, p.n)
  const wrong = [ratioStr(p.n, p.d), ratioStr(p.d, p.n), inFavour ? ratioStr(p.d - p.n, p.n) : ratioStr(p.n, p.d - p.n), ratioStr(p.n + 1, p.d - p.n), ratioStr(p.n, p.d - p.n + 1), ratioStr(p.d - p.n, p.n + 1)]
  const ratioOk = `${p.n} : ${p.d - p.n}`
  const stem = `The probability that a team wins a match is ${fs(p)}. What are the odds ${inFavour ? 'in favour of' : 'against'} the team winning?`
  const qd = strQ(rng, { topic: TOPIC, stem, correct, wrong, why: `P(win) = ${fs(p)}, so P(lose) = ${p.d - p.n}/${p.d}.\nOdds in favour = ${ratioOk}; odds against = ${p.d - p.n} : ${p.n}.`, none: 0 })
  return withSc(qd, correct, `P(win) = ${fs(p)}, so P(not win) = 1 − ${fs(p)} = ${fs(fsub(f1, p))}.`, `Odds in favour = P(win) : P(lose) = ${p.n} : ${p.d - p.n}. Odds against is the reverse, ${p.d - p.n} : ${p.n}.`, `Odds ${inFavour ? 'in favour' : 'against'} = ${correct}.`)
}

// -------------------------------------------------------------------------------------------------------- number and letter picks

function numberPick(rng: Rng): Drafted {
  const N = rng.pick([20, 30, 40, 50, 60, 100])
  const form = rng.int(0, 5)
  const nums = Array.from({ length: N }, (_, i) => i + 1)
  const a = rng.pick([2, 3, 4, 5, 6])
  const b = rng.pick([3, 5, 7, 4, 6].filter((x) => x !== a))
  const L = (a * b) / gcd(a, b)
  const stemOf = (c: string) => `A number is chosen at random from the numbers 1 to ${N}. What is the probability that it is ${c}?`
  const isPrimeN = (x: number) => x > 1 && Array.from({ length: Math.floor(Math.sqrt(x)) - 1 }, (_, i) => i + 2).every((q) => x % q !== 0)
  if (form === 0) {
    const fav = nums.filter(isPrimeN).length
    const primes = nums.filter(isPrimeN)
    return probCount(rng, stemOf('a prime number'), fav, N, [F(fav + 1, N), F(N - fav, N)], `Primes up to ${N}: ${primes.join(', ')} = ${fav}.`, `List the primes up to ${N}: ${primes.join(', ')}.`, `That is ${fav} primes (1 is not prime) out of ${N}.`, pLine(fav, N))
  }
  if (form === 1) {
    const root = Math.floor(Math.sqrt(N))
    const fav = nums.filter((x) => Math.sqrt(x) % 1 === 0).length
    ensure(fav === root, 'perfect squares: listing disagrees')
    return probCount(rng, stemOf('a perfect square'), fav, N, [F(root + 1, N), F(fav, N + 10)], `Squares up to ${N}: ${Array.from({ length: root }, (_, i) => (i + 1) ** 2).join(', ')} = ${root}.`, `Perfect squares up to ${N}: ${Array.from({ length: root }, (_, i) => (i + 1) ** 2).join(', ')}.`, `Count: ${root} (since ${root}² ≤ ${N} < ${(root + 1) ** 2}).`, pLine(root, N))
  }
  if (form === 2) {
    const fav = nums.filter((x) => x % a !== 0 && x % b !== 0).length
    const mult = Math.floor(N / a) + Math.floor(N / b) - Math.floor(N / L)
    ensure(fav === N - mult, 'neither multiple: listing and formula disagree')
    return probCount(rng, stemOf(`neither a multiple of ${a} nor a multiple of ${b}`), fav, N, [F(mult, N), F(N - Math.floor(N / a) - Math.floor(N / b), N)], `Multiples of ${a} or ${b}: ${Math.floor(N / a)} + ${Math.floor(N / b)} − ${Math.floor(N / L)} = ${mult}; neither = ${N} − ${mult} = ${fav}.`, `Count the multiples of ${a} or ${b} first: ${Math.floor(N / a)} + ${Math.floor(N / b)} − ${Math.floor(N / L)} (multiples of ${L} twice) = ${mult}.`, `Neither = ${N} − ${mult} = ${fav}.`, pLine(fav, N))
  }
  if (form === 3) {
    const fav = nums.filter((x) => x % a === 0 && x % b !== 0).length
    const formula = Math.floor(N / a) - Math.floor(N / L)
    ensure(fav === formula, 'multiple of a but not b: listing and formula disagree')
    return probCount(rng, stemOf(`a multiple of ${a} but not a multiple of ${b}`), fav, N, [F(Math.floor(N / a), N), F(formula + 1, N)], `Multiples of ${a}: ${Math.floor(N / a)}; of these, multiples of ${L} are also multiples of ${b}: ${Math.floor(N / L)}.`, `Multiples of ${a}: ⌊${N}/${a}⌋ = ${Math.floor(N / a)}.`, `Remove those that are also multiples of ${b}, i.e. of ${L}: ${Math.floor(N / L)}. Favourable = ${Math.floor(N / a)} − ${Math.floor(N / L)} = ${formula}.`, pLine(formula, N))
  }
  if (form === 4) {
    const sq = Math.floor(Math.sqrt(N))
    const cu = Math.floor(Math.cbrt(N + 0.5))
    const sixth = Math.floor(Math.pow(N, 1 / 6) + 1e-9)
    const fav = nums.filter((x) => Math.sqrt(x) % 1 === 0 || Math.round(Math.cbrt(x)) ** 3 === x).length
    ensure(fav === sq + cu - sixth, 'squares or cubes: listing and formula disagree')
    return probCount(rng, stemOf('a perfect square or a perfect cube'), fav, N, [F(sq + cu, N), F(sq, N)], `Squares ${sq}, cubes ${cu}, both (sixth powers) ${sixth}: ${sq} + ${cu} − ${sixth} = ${fav}.`, `Perfect squares up to ${N}: ${sq}. Perfect cubes: ${cu} (${Array.from({ length: cu }, (_, i) => (i + 1) ** 3).join(', ')}).`, `Numbers in both lists (sixth powers): ${sixth}. Favourable = ${sq} + ${cu} − ${sixth} = ${fav}.`, pLine(fav, N))
  }
  const fav = nums.filter((x) => x % L === 0).length
  need(fav > 1, 'too few common multiples')
  ensure(fav === Math.floor(N / L), 'common multiples: listing disagrees')
  return probCount(rng, stemOf(`divisible by both ${a} and ${b}`), fav, N, [F(Math.floor(N / a) + Math.floor(N / b), N), F(fav + 1, N)], `Divisible by both means a multiple of the LCM ${L}: ⌊${N}/${L}⌋ = ${fav}.`, `Divisible by both ${a} and ${b} = a multiple of their LCM, ${L}.`, `Count = ⌊${N}/${L}⌋ = ${fav}.`, pLine(fav, N))
}

const WORDS = ['MATHEMATICS', 'PROBABILITY', 'EXAMINATION', 'PERMUTATION', 'COMBINATION', 'STATISTICS', 'ARITHMETIC', 'PERCENTAGE', 'CALCULATION']

function wordPick(rng: Rng, d: MockDifficulty): Drafted {
  const word = rng.pick(WORDS)
  const n = word.length
  const letters = [...word]
  const v = letters.filter(isVowel).length
  const c = n - v
  const form = rng.int(0, d === 'hard' ? 5 : 3)
  const ask1 = (cnd: string) => `A letter is chosen at random from the letters of the word ${word}. What is the probability that it is ${cnd}?`
  const countOf = (ch: string) => letters.filter((x) => x === ch).length
  if (form === 0 || form === 1) {
    const want = form === 0 ? v : c
    const list = letters.filter((x) => (form === 0 ? isVowel(x) : !isVowel(x)))
    ensure(list.length === want, 'vowel count mismatch')
    return probCount(rng, ask1(form === 0 ? 'a vowel' : 'a consonant'), want, n, [F(want, n - 1), F(v, c)], `${word} has ${n} letters: ${v} vowels, ${c} consonants.`, `Count the letters of ${word}: ${n} in all (repeats count).`, form === 0 ? `Vowels: ${list.join(', ')} = ${v}.` : `Consonants = ${n} − ${v} vowels (${letters.filter(isVowel).join(', ')}) = ${c}.`, pLine(want, n))
  }
  if (form === 2) {
    const distinctL = [...new Set(letters)]
    const ch = rng.pick(distinctL)
    const want = countOf(ch)
    need(want < n, 'one letter only')
    return probCount(rng, ask1(`the letter ${ch}`), want, n, [F(1, n), F(1, distinctL.length)], `${ch} appears ${want} time${want === 1 ? '' : 's'} among ${n} letters.`, `${word} has ${n} letters in all.`, `The letter ${ch} appears ${want} time${want === 1 ? '' : 's'}: look at every position, repeats count.`, pLine(want, n))
  }
  if (form === 3) {
    const [x, y] = rng.sample([...new Set(letters)], 2)
    const want = countOf(x) + countOf(y)
    return probCount(rng, ask1(`the letter ${x} or the letter ${y}`), want, n, [F(2, n), fmul(F(countOf(x), n), F(countOf(y), n))], `${x} appears ${countOf(x)}, ${y} appears ${countOf(y)}: ${want} of ${n}.`, `${x} appears ${countOf(x)} time${countOf(x) === 1 ? '' : 's'}, ${y} appears ${countOf(y)} time${countOf(y) === 1 ? '' : 's'} in ${word}.`, `Different letters cannot be the same pick, so add: ${countOf(x)} + ${countOf(y)} = ${want} out of ${n}.`, pLine(want, n))
  }
  const tot = choose(n, 2)
  let fav = 0
  const bothV = form === 4
  eachSubset(n, 2, ([i, j]) => {
    const vi = isVowel(letters[i])
    const vj = isVowel(letters[j])
    if (bothV ? vi && vj : vi !== vj) fav++
  })
  const formula = bothV ? choose(v, 2) : v * c
  ensure(fav === formula, 'two letters: listing and formula disagree')
  need(fav > 0, 'impossible')
  const ask2 = (cnd: string) => `Two letters are chosen at random, without replacement, from the letters of the word ${word}. What is the probability that ${cnd}?`
  return probCount(rng, ask2(bothV ? 'both are vowels' : 'one is a vowel and the other a consonant'), fav, tot, [F(v * v, n * n), F(fav * 2, tot)], `${n} letters: ${v} vowels, ${c} consonants; ${n}C2 = ${tot} pairs.`, `${word}: ${v} vowels and ${c} consonants. Pairs of letters = ${cShort(n, 2)}.`, bothV ? `Both vowels: ${cShort(v, 2)}.` : `One of each: ${v} × ${c} = ${v * c} pairs.`, pLine(fav, tot))
}

// ---------------------------------------------------------------------------------------------------------- calendar and months

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function calendar(rng: Rng): Drafted {
  const form = rng.int(0, 7)
  if (form === 0 || form === 1) {
    const day = rng.pick(DAYS)
    const extraDays = form === 0 ? 1 : 2
    let fav = 0
    for (let start = 0; start < 7; start++) for (let x = 0; x < extraDays; x++) if ((start + x) % 7 === DAYS.indexOf(day)) fav++
    ensure(fav === extraDays, 'extra days listing disagrees')
    return probCount(rng, `What is the probability that a randomly chosen ${form === 0 ? 'non-leap' : 'leap'} year has 53 ${day}s?`, fav, 7, [F(1, 53), F(extraDays === 1 ? 2 : 1, 7)], `${form === 0 ? '365' : '366'} days = 52 weeks + ${extraDays} extra day${extraDays === 1 ? '' : 's'}; 53 ${day}s needs ${day} among the extra days.`, `${form === 0 ? 'A non-leap year has 365' : 'A leap year has 366'} days = 52 weeks + ${extraDays} extra day${extraDays === 1 ? '' : 's'}.`, `The year starts on any of the 7 weekdays with equal chance; ${extraDays === 1 ? 'the extra day is the weekday the year starts on' : 'the extra days are the start weekday and the next one'}, and ${day} must be ${extraDays === 1 ? 'it' : 'one of them'}.`, `Favourable starts = ${extraDays} out of 7, so P = ${fq(extraDays, 7)}.`)
  }
  const unit = form <= 5 ? { name: 'day of the week', k: 7, pl: 'days of the week' } : { name: 'month', k: 12, pl: 'months' }
  const K = unit.k
  const persons = form === 2 || form === 3 ? 2 : form === 4 || form === 5 ? 3 : form === 6 ? 2 : 3
  const tuples: number[][] = []
  const cur: number[] = []
  const rec = (i: number): void => {
    if (i === persons) {
      tuples.push([...cur])
      return
    }
    for (let v = 0; v < K; v++) {
      cur[i] = v
      rec(i + 1)
    }
  }
  rec(0)
  const tot = tuples.length
  const who = persons === 2 ? 'Two persons are' : 'Three persons are'
  const base = `${who} chosen at random.`
  const bornIn = form <= 5 ? `born on the same ${unit.name}` : `born in the same ${unit.name}`
  const allSame = tuples.filter((t) => new Set(t).size === 1).length
  const allDiff = tuples.filter((t) => new Set(t).size === persons).length
  if (form === 2 || form === 6) {
    ensure(allSame === K, 'same unit: listing disagrees')
    return probCount(rng, `${base} What is the probability that both were ${bornIn}?`, allSame, tot, [F(2, K), F(1, K * K)], `The second person must match the first: 1 chance in ${K}.`, `The first person can be born on any ${unit.name}.`, `The second must match it: 1 out of ${K} equally likely ${unit.pl}.`, `P = 1/${K}.`)
  }
  if (form === 3) {
    ensure(allDiff === K * (K - 1), 'different days: listing disagrees')
    return probCount(rng, `${base} What is the probability that they were born on different days of the week?`, allDiff, tot, [F(1, K), F(K - 2, K)], `P = 1 − P(same day) = 1 − 1/${K} = ${K - 1}/${K}.`, `Different = 1 − P(same). P(same) = 1/${K}.`, `P = 1 − 1/${K} = ${K - 1}/${K}.`)
  }
  if (form === 4 || form === 7) {
    ensure(allDiff === K * (K - 1) * (K - 2), 'all different: listing disagrees')
    const p = fmul(F(K - 1, K), F(K - 2, K))
    return probCount(rng, `${base} What is the probability that all three were born ${form === 4 ? 'on different days of the week' : 'in different months'}?`, allDiff, tot, [F(1, K * K), F(K - 1, K)], `The first can be any; the second must differ: ${K - 1}/${K}; the third must differ from both: ${K - 2}/${K}.`, `The first person: any ${unit.name}. The second differs from the first: ${K - 1}/${K}.`, `The third differs from both: ${K - 2}/${K}.`, `P = ${K - 1}/${K} × ${K - 2}/${K} = ${fs(p)}.`)
  }
  const atLeast2 = tot - allDiff
  ensure(atLeast2 === tuples.filter((t) => new Set(t).size < 3).length, 'at least two: listing disagrees')
  return probCount(rng, `${base} What is the probability that at least two of them were born on the same day of the week?`, atLeast2, tot, [F(allDiff, tot), F(1, K)], `P = 1 − P(all different) = 1 − ${fq(allDiff, tot)}.`, `"At least two the same" = 1 − P(all different).`, `P(all different) = ${K - 1}/${K} × ${K - 2}/${K} = ${fq(allDiff, tot)}.`, `P = 1 − ${fq(allDiff, tot)} = ${fq(atLeast2, tot)}.`)
}

export const PR_TEMPLATES: { name: string; gen: (rng: Rng, d: MockDifficulty) => Drafted }[] = [
  { name: 'pr2-coins', gen: coins },
  { name: 'pr2-twocards', gen: cardsMore },
  { name: 'pr2-dicesum', gen: diceSum },
  { name: 'pr2-independent', gen: independent },
  { name: 'pr2-union', gen: (r) => unionRule(r) },
  { name: 'pr2-twobags', gen: twoBags },
  { name: 'pr2-seqdraw', gen: seqDraw },
  { name: 'pr2-odds', gen: odds },
  { name: 'pr2-numberpick', gen: (r) => numberPick(r) },
  { name: 'pr2-wordpick', gen: wordPick },
  { name: 'pr2-calendar', gen: (r) => calendar(r) },
]

