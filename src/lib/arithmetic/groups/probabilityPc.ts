// Permutation & Combination templates. Each builds its answer by the formula, checks it a second way (listing every case), and
// carries the quick mental method that matches its wording.
import type { Rng } from '../../mocks/rng'
import type { MockDifficulty } from '../../mocks/types'
import { choose, ensure, fact, need, nq } from '../../mocks/quant/util'
import type { Drafted } from '../boats'
import { TOPIC, arr, arrFull, cShort, countsOf, distinctPerms, downProd, downText, eachOrdered, eachSubset, factText, isVowel, perms, withSc, without, type Counts } from './probabilityKit'

// ------------------------------------------------------------------------------------------------------- nCr and nPr values

function pascalRow(n: number): number[] {
  let row = [1]
  for (let i = 0; i < n; i++) {
    const next = [1]
    for (let j = 1; j < row.length; j++) next.push(row[j - 1] + row[j])
    next.push(1)
    row = next
  }
  return row
}

function nprncr(rng: Rng, d: MockDifficulty): Drafted {
  const form = rng.int(0, 5)
  const hi = d === 'hard' ? 16 : 13
  if (form === 0) {
    const n = rng.int(7, hi)
    const r = rng.int(3, n - 2)
    const v = choose(n, r)
    ensure(pascalRow(n)[r] === v, 'nCr: Pascal triangle disagrees')
    const s = Math.min(r, n - r)
    return withSc(nq(rng, TOPIC, `What is the value of ${n}C${r}?`, v, [perms(n, r), choose(n, r - 1), choose(n, r + 1), v + n], `${n}C${r} = ${n}!/(${r}! × ${n - r}!) = ${v}.`), v, `Symmetry: ${n}C${r} = ${n}C${n - r}, so use the smaller side, ${s}.`, cShort(n, r))
  }
  if (form === 1) {
    const n = rng.int(6, 12)
    const r = rng.int(2, 4)
    let cnt = 0
    eachOrdered(n, r, () => cnt++)
    const v = downProd(n, r)
    ensure(cnt === v, 'nPr: listing disagrees')
    return withSc(nq(rng, TOPIC, `What is the value of ${n}P${r}?`, v, [choose(n, r), n * r, downProd(n, r + 1), downProd(n, r - 1)], `${n}P${r} = ${n}!/${n - r}! = ${downText(n, r)} = ${v}.`), v, `nPr = r factors starting from n and going down.`, `${n}P${r} = ${downText(n, r)} = ${v}.`)
  }
  if (form === 2) {
    const n = rng.int(6, 11)
    const r = rng.int(2, n - 2)
    const v = choose(n, r)
    ensure(pascalRow(n)[r] === v, 'n!/(r!(n-r)!): Pascal triangle disagrees')
    return withSc(nq(rng, TOPIC, `What is the value of ${n}! ÷ (${r}! × ${n - r}!)?`, v, [perms(n, r), v + n, choose(n, r - 1), fact(n) / fact(r)], `${n}!/(${r}! × ${n - r}!) = ${n}C${r} = ${v}.`), v, `n!/(r! × (n − r)!) is exactly nCr, here ${n}C${r}.`, cShort(n, r))
  }
  if (form === 3) {
    const n = rng.int(6, 22)
    const X = (n * (n - 1)) / 2
    ensure(choose(n, 2) === X, 'nC2 mismatch')
    let found = 0
    for (let k = 2; k < 60; k++) if (k * (k - 1) === 2 * X) found = k
    ensure(found === n, 'nC2 inverse mismatch')
    return withSc(nq(rng, TOPIC, `If nC2 = ${X}, what is the value of n?`, n, [n - 1, n + 1, X / 2, n + 2], `nC2 = n(n − 1)/2 = ${X} ⇒ n(n − 1) = ${2 * X} = ${n} × ${n - 1}, so n = ${n}.`), found, `nC2 = n(n − 1)/2 = ${X}, so n(n − 1) = ${2 * X}.`, `Look for two consecutive numbers with product ${2 * X}: ${found} × ${found - 1}. So n = ${found}.`)
  }
  if (form === 4) {
    const a = rng.int(2, 11)
    const b = rng.int(2, 11)
    need(a !== b, 'same r')
    const hits: number[] = []
    for (let n = Math.max(a, b); n <= 30; n++) if (choose(n, a) === choose(n, b)) hits.push(n)
    ensure(hits.length === 1 && hits[0] === a + b, 'nCa = nCb: search disagrees')
    return withSc(nq(rng, TOPIC, `If nC${a} = nC${b}, what is the value of n?`, a + b, [Math.abs(a - b), a * b, a + b + 1, a + b - 1], `nCa = nCb with a ≠ b means a + b = n, so n = ${a} + ${b} = ${a + b}.`), a + b, `nC${a} = nC${b} with ${a} ≠ ${b} means the two lower numbers add up to n (symmetry: nCr = nC(n − r)).`, `n = ${a} + ${b} = ${a + b}.`)
  }
  const n = rng.int(6, 12)
  const a = rng.int(2, n - 3)
  const v = choose(n, a) + choose(n, a + 1)
  ensure(pascalRow(n + 1)[a + 1] === v, "Pascal's rule mismatch")
  return withSc(nq(rng, TOPIC, `What is the value of ${n}C${a} + ${n}C${a + 1}?`, v, [choose(n, a) * 2, choose(n + 1, a), choose(n, a + 2), v + n], `${n}C${a} + ${n}C${a + 1} = ${choose(n, a)} + ${choose(n, a + 1)} = ${v}.`), v, `Pascal's rule: nCr + nC(r + 1) = (n + 1)C(r + 1).`, `So the sum is ${n + 1}C${a + 1}.`, cShort(n + 1, a + 1))
}

// ----------------------------------------------------------------------------------------------- the multiplication principle

function principle(rng: Rng): Drafted {
  const form = rng.int(0, 7)
  if (form === 0) {
    const a = rng.int(3, 7)
    const b = rng.int(3, 7)
    const c = rng.int(2, 6)
    let cnt = 0
    for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) for (let k = 0; k < c; k++) cnt++
    return withSc(nq(rng, TOPIC, `A man has ${a} shirts, ${b} trousers and ${c} pairs of shoes. In how many different ways can he dress?`, cnt, [a + b + c, a * b, cnt + a, cnt - c], `Each choice is independent: ${a} × ${b} × ${c} = ${cnt}.`), a * b * c, `Independent choices multiply (AND = ×).`, `Ways = ${a} × ${b} × ${c} = ${a * b * c}.`)
  }
  if (form === 1) {
    const n = rng.int(5, 16)
    let cnt = 0
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) cnt++
    ensure(cnt === (n * (n - 1)) / 2, 'matches mismatch')
    return withSc(nq(rng, TOPIC, `In a tournament ${n} teams play each other exactly once. How many matches are played?`, cnt, [n * (n - 1), n * n, cnt + n, cnt - n], `Each match is a pair of teams: ${n}C2 = ${n} × ${n - 1}/2 = ${cnt}.`), (n * (n - 1)) / 2, `A match is a pair of teams, order does not matter: ${n}C2.`, `${n} × ${n - 1}/2 = ${n * (n - 1)}/2 = ${(n * (n - 1)) / 2}.`)
  }
  if (form === 2) {
    const n = rng.int(5, 14)
    let cnt = 0
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) cnt++
    ensure(cnt === n * (n - 1), 'home-away mismatch')
    return withSc(nq(rng, TOPIC, `In a league ${n} teams each play every other team twice, once at home and once away. How many matches are played in all?`, cnt, [(n * (n - 1)) / 2, n * n, cnt + n, cnt - n], `Twice the single-round count: 2 × ${n}C2 = ${n} × ${n - 1} = ${cnt}.`), n * (n - 1), `Home and away makes the order matter: n(n − 1), or twice nC2.`, `${n} × ${n - 1} = ${n * (n - 1)}.`)
  }
  if (form === 3) {
    const n = rng.int(6, 14)
    const v = perms(n, 3)
    let cnt = 0
    eachOrdered(n, 3, () => cnt++)
    ensure(cnt === v, 'posts mismatch')
    return withSc(nq(rng, TOPIC, `In how many ways can a president, a vice-president and a secretary be chosen from ${n} members of a club if no member can hold more than one post?`, v, [choose(n, 3), n * 3, n ** 3, v + n], `Posts are different, so order matters: ${n}P3 = ${downText(n, 3)} = ${v}.`), downProd(n, 3), `Different posts means order matters: ${n} choices for the first post, then ${n - 1}, then ${n - 2}.`, `Ways = ${downText(n, 3)} = ${downProd(n, 3)}.`)
  }
  if (form === 4) {
    const n = rng.int(4, 8)
    const k = rng.int(3, 4)
    let cnt = 0
    const rec = (depth: number): void => {
      if (depth === k) {
        cnt++
        return
      }
      for (let i = 0; i < n; i++) rec(depth + 1)
    }
    rec(0)
    ensure(cnt === n ** k, 'prizes: listing disagrees')
    return withSc(nq(rng, TOPIC, `In how many ways can ${k} different prizes be given to ${n} students if a student may receive any number of prizes?`, cnt, [perms(n, k), k ** n, n * k, cnt - n], `Each prize can go to any of the ${n} students: ${n}^${k} = ${cnt}.`), n ** k, `Each prize independently has ${n} choices of student.`, `Ways = ${Array(k).fill(n).join(' × ')} = ${n ** k}.`)
  }
  if (form === 5) {
    const a = rng.int(4, 9)
    let cnt = 0
    for (let i = 0; i < a; i++) for (let j = 0; j < a; j++) if (i !== j) cnt++
    return withSc(nq(rng, TOPIC, `A traveller can go from city A to city B by ${a} different routes. In how many ways can he go from A to B and return by a different route?`, cnt, [a * a, 2 * a, cnt + a, cnt - a], `Going: ${a} routes; returning: ${a - 1} routes (not the same one). ${a} × ${a - 1} = ${cnt}.`), a * (a - 1), `Going: ${a} choices. Returning must avoid the route already used: ${a - 1} choices.`, `Ways = ${a} × ${a - 1} = ${a * (a - 1)}.`)
  }
  if (form === 6) {
    const n = rng.int(5, 8)
    return withSc(nq(rng, TOPIC, `In how many ways can ${n} different books be arranged in a row on a shelf?`, fact(n), [fact(n - 1), fact(n) / 2, n * n, fact(n) + n], `${n} books in a row: ${n}! = ${fact(n)}.`), fact(n), `All ${n} books in a row: ${n} choices for the first place, then ${n - 1}, and so on.`, `Ways = ${n}! = ${factText(n)} = ${fact(n)}.`)
  }
  const n = rng.int(5, 7)
  let cnt = 0
  eachOrdered(n, n, (p) => {
    if (Math.abs(p.indexOf(0) - p.indexOf(1)) !== 1) cnt++
  })
  const together = 2 * fact(n - 1)
  ensure(cnt === fact(n) - together, 'not together: listing disagrees')
  return withSc(nq(rng, TOPIC, `In how many ways can ${n} persons be arranged in a row if two particular persons must not sit together?`, cnt, [together, fact(n), cnt + n, fact(n) - fact(n - 1)], `Total ${fact(n)} − together ${together} = ${cnt}.`), cnt, `"Not together" = total − together.`, `Total = ${n}! = ${fact(n)}; together = 2 × ${n - 1}! = ${together}.`, `Answer = ${fact(n)} − ${together} = ${cnt}.`)
}

// ----------------------------------------------------------------------------------------- letters with repeats, rank in a list

const REPEAT_WORDS = ['BANANA', 'LETTER', 'SUCCESS', 'BALLOON', 'COMMITTEE', 'GOOGLE', 'COFFEE', 'PEPPER', 'MAMMAL', 'TOMATO', 'PARALLEL', 'ATTITUDE', 'EXCELLENT', 'FOLLOW', 'SHALL']
const RANK_WORDS = ['BANANA', 'LETTER', 'GOOGLE', 'COFFEE', 'PEPPER', 'MAMMAL', 'TOMATO', 'SHALL', 'FOLLOW', 'BOOKS']

function lettersRepeat(rng: Rng, d: MockDifficulty): Drafted {
  const form = rng.int(0, d === 'hard' ? 4 : 3)
  const word = rng.pick(form === 4 ? RANK_WORDS : REPEAT_WORDS)
  const n = word.length
  const m = countsOf(word)
  const all = distinctPerms(word)
  ensure(all.length === arr(m), 'repeated letters: listing and formula disagree')
  const reps = Object.entries(m).filter(([, c]) => c > 1)
  const repText = reps.map(([l, c]) => `${l} appears ${c} times`).join(', ')
  if (form === 0) {
    return withSc(nq(rng, TOPIC, `In how many ways can all the letters of the word ${word} be arranged in a line?`, all.length, [fact(n), all.length / 2, fact(n - 1), all.length + n], `${arrFull(m)}.`), arr(m), `${word}: ${n} letters; ${repText}.`, `Arrangements = ${arrFull(m)}.`)
  }
  if (form === 1) {
    const pairs = reps.filter(([, c]) => c === 2).map(([l]) => l)
    need(pairs.length > 0, 'no letter that appears exactly twice')
    const L = rng.pick(pairs)
    const cnt = all.filter((s) => s.includes(L + L)).length
    const glued: Counts = { ...m, [L]: 0, [`[${L}${L}]`]: 1 }
    ensure(arr(glued) === cnt, 'two together: listing and formula disagree')
    return withSc(nq(rng, TOPIC, `In how many ways can the letters of the word ${word} be arranged so that the two ${L}'s are always together?`, cnt, [all.length, cnt * 2, arr(without(m, L, L)), fact(n - 1)], `Glue the two ${L}'s into one letter: ${arrFull(glued)}.`), arr(glued), `Glue the two ${L}'s into one block: it is now a single letter, so ${n - 1} letters.`, `Arrangements = ${arrFull(glued)}.`)
  }
  if (form === 2) {
    const letters = Object.keys(m)
    const L = rng.pick(letters)
    const cnt = all.filter((s) => s[0] === L).length
    ensure(arr(without(m, L)) === cnt, 'begins with: listing and formula disagree')
    need(cnt !== all.length, 'single letter word')
    return withSc(nq(rng, TOPIC, `How many different arrangements of the letters of the word ${word} begin with the letter ${L}?`, cnt, [all.length, all.length / letters.length, arr(without(m, L, L)), cnt + n], `Fix ${L} in the first place and arrange the other ${n - 1} letters: ${arrFull(without(m, L))}.`), arr(without(m, L)), `Fix ${L} at the front; arrange the remaining ${n - 1} letters (${L} now appears ${m[L] - 1} time${m[L] - 1 === 1 ? '' : 's'}).`, `Arrangements = ${arrFull(without(m, L))}.`)
  }
  if (form === 3) {
    const twice = reps.map(([l]) => l)
    need(twice.length > 0, 'no repeated letter')
    const L = rng.pick(twice)
    const cnt = all.filter((s) => s[0] === L && s[n - 1] === L).length
    ensure(arr(without(m, L, L)) === cnt, 'same first and last: listing and formula disagree')
    return withSc(nq(rng, TOPIC, `In how many ways can the letters of the word ${word} be arranged so that the first and the last letter are both ${L}?`, cnt, [all.length, arr(without(m, L)), cnt * 2, cnt + n], `Put ${L} at both ends and arrange the other ${n - 2} letters: ${arrFull(without(m, L, L))}.`), arr(without(m, L, L)), `${L} at both ends uses two of its ${m[L]} copies; ${n - 2} letters are left to arrange.`, `Arrangements = ${arrFull(without(m, L, L))}.`)
  }
  // rank of the word in dictionary order
  const sorted = [...word].sort().join('')
  need(sorted !== word, 'word is already first')
  const rank = all.indexOf(word) + 1 // `all` is in alphabetical order
  ensure(rank > 1 && all[rank - 1] === word, 'rank: listing disagrees')
  const left: Counts = { ...m }
  const lines: string[] = [`Letters in alphabetical order: ${sorted.split('').join(', ')}. Count the words that come before ${word}, place by place.`]
  let before = 0
  for (let i = 0; i < n; i++) {
    const ch = word[i]
    const smaller = Object.keys(left).filter((k) => left[k] > 0 && k < ch).sort()
    if (smaller.length) {
      const parts = smaller.map((k) => ({ k, v: arr(without(left, k)), t: arrFull(without(left, k)) }))
      before += parts.reduce((a, p) => a + p.v, 0)
      lines.push(`Place ${i + 1} is ${ch}: smaller letters ${parts.map((p) => `${p.k} (${p.t})`).join(', ')} give ${parts.reduce((a, p) => a + p.v, 0)} word${parts.reduce((a, p) => a + p.v, 0) === 1 ? '' : 's'}.`)
    }
    left[ch] -= 1
  }
  lines.push(`Rank = ${before} + 1 = ${before + 1}.`)
  ensure(before + 1 === rank, 'rank: place-by-place count disagrees with listing')
  return withSc(nq(rng, TOPIC, `If all the distinct arrangements of the letters of the word ${word} are listed in alphabetical order, what is the rank of ${word} itself?`, rank, [rank - 1, rank + 1, all.length - rank + 1, before], `Words before ${word}: ${before}, so its rank is ${before} + 1 = ${rank}.`), before + 1, ...lines)
}

// ---------------------------------------------------------------------------------------- vowels together, apart, in places

const DISTINCT_WORDS = ['GARDEN', 'ORANGE', 'POLICE', 'CASTLE', 'MARKET', 'PLANET', 'FOREIGN', 'PICTURE', 'CHAPTER', 'MACHINE', 'MONSTER', 'TRIANGLE', 'QUESTION', 'DAUGHTER', 'BRIGHT', 'FRIEND', 'LAUGHTER']

function vowelsTogether(rng: Rng): Drafted {
  const word = rng.pick(DISTINCT_WORDS)
  const n = word.length
  ensure(new Set(word).size === n, 'vowel words must have distinct letters')
  const v = [...word].filter(isVowel).length
  const c = n - v
  const all = distinctPerms(word)
  const form = rng.int(0, 4)
  const vowelIdx = (s: string): number[] => [...s].map((ch, i) => (isVowel(ch) ? i : -1)).filter((i) => i >= 0)
  if (form === 0 || form === 1) {
    const together = fact(c + 1) * fact(v)
    const cnt = all.filter((s) => {
      const p = vowelIdx(s)
      return p[p.length - 1] - p[0] === v - 1
    }).length
    ensure(cnt === together, 'vowels together: listing and formula disagree')
    need(v >= 2, 'one vowel')
    if (form === 0) {
      return withSc(nq(rng, TOPIC, `In how many ways can the letters of the word ${word} be arranged so that all the vowels come together?`, together, [fact(n), fact(c + 1), fact(n) - together, together * 2], `Tie the ${v} vowels into one block: ${c + 1} units give ${c + 1}! = ${fact(c + 1)}; the vowels can rearrange in ${v}! = ${fact(v)}; total ${together}.`), together, `Tie the ${v} vowels into one block: ${c} consonants + 1 block = ${c + 1} units.`, `Units: ${c + 1}! = ${fact(c + 1)}. Vowels inside the block: ${v}! = ${fact(v)}.`, `Answer = ${fact(c + 1)} × ${fact(v)} = ${together}.`)
    }
    return withSc(nq(rng, TOPIC, `In how many ways can the letters of the word ${word} be arranged so that the vowels never come together?`, fact(n) - together, [together, fact(n), fact(c) * fact(v), fact(n) - together + fact(v)], `Total ${n}! = ${fact(n)} minus arrangements with the vowels together ${together} = ${fact(n) - together}.`), fact(n) - together, `"Never together" = total − together.`, `Total = ${n}! = ${fact(n)}. Together = ${c + 1}! × ${v}! = ${fact(c + 1)} × ${fact(v)} = ${together}.`, `Answer = ${fact(n)} − ${together} = ${fact(n) - together}.`)
  }
  if (form === 2) {
    const odd = Math.ceil(n / 2)
    need(v <= odd, 'too many vowels for the odd places')
    const cnt = all.filter((s) => vowelIdx(s).every((i) => i % 2 === 0)).length
    const formula = perms(odd, v) * fact(c)
    ensure(cnt === formula, 'vowels in odd places: listing and formula disagree')
    return withSc(nq(rng, TOPIC, `In how many ways can the letters of the word ${word} be arranged so that all the vowels occupy odd places?`, cnt, [fact(n), fact(v) * fact(c), perms(odd, v), cnt + fact(c)], `${odd} odd places: vowels in ${odd}P${v} = ${perms(odd, v)} ways; consonants in ${c}! = ${fact(c)}; total ${cnt}.`), formula, `The word has ${n} places, of which ${odd} are odd. The ${v} vowels must sit in odd places.`, `Vowels: ${odd}P${v} = ${downText(odd, v)} = ${perms(odd, v)}. Consonants fill the rest: ${c}! = ${fact(c)}.`, `Answer = ${perms(odd, v)} × ${fact(c)} = ${formula}.`)
  }
  if (form === 3) {
    const cnt = all.filter((s) => isVowel(s[0]) && !isVowel(s[n - 1])).length
    const formula = v * c * fact(n - 2)
    ensure(cnt === formula, 'vowel first, consonant last: listing and formula disagree')
    need(cnt > 0, 'impossible')
    return withSc(nq(rng, TOPIC, `In how many ways can the letters of the word ${word} be arranged so that each arrangement begins with a vowel and ends with a consonant?`, cnt, [fact(n), v * c * fact(n - 1), cnt / 2, cnt + fact(n - 2)], `First place: ${v} vowels; last place: ${c} consonants; the other ${n - 2} letters in ${n - 2}! = ${fact(n - 2)} ways.`), formula, `First place ${v} ways (vowel), last place ${c} ways (consonant).`, `The other ${n - 2} letters fill the middle: ${n - 2}! = ${fact(n - 2)}.`, `Answer = ${v} × ${c} × ${fact(n - 2)} = ${formula}.`)
  }
  need(Math.abs(c - v) <= 1, 'cannot alternate')
  const cnt = all.filter((s) => [...s].every((ch, i) => i === 0 || isVowel(ch) !== isVowel(s[i - 1]))).length
  const formula = (c === v ? 2 : 1) * fact(c) * fact(v)
  ensure(cnt === formula, 'alternating: listing and formula disagree')
  return withSc(
    nq(rng, TOPIC, `In how many ways can the letters of the word ${word} be arranged so that vowels and consonants alternate?`, cnt, [fact(n), fact(c) * fact(v), cnt / 2, cnt + fact(v)], `Vowels in ${v}! and consonants in ${c}! ways${c === v ? ', and either kind can start (× 2)' : `, with the ${c > v ? 'consonants' : 'vowels'} in the first and last places`}: ${cnt}.`),
    formula,
    c === v ? `${v} vowels and ${c} consonants: they alternate starting with either kind, so × 2.` : `${Math.max(c, v)} of one kind and ${Math.min(c, v)} of the other: the larger kind must take both end places, so only one pattern.`,
    `Vowels ${v}! = ${fact(v)}, consonants ${c}! = ${fact(c)}${c === v ? ', patterns 2' : ''}.`,
    `Answer = ${c === v ? '2 × ' : ''}${fact(c)} × ${fact(v)} = ${formula}.`,
  )
}

// ------------------------------------------------------------------------------------------------------------ circular tables

const circMemo = new Map<string, number>()
/** Seatings of persons 0..n-1 round a table counted up to rotation (and reflection when `flip`) that pass `test`. */
function circularCount(key: string, n: number, flip: boolean, test: (seat: number[]) => boolean): number {
  const hit = circMemo.get(key)
  if (hit !== undefined) return hit
  const seen = new Set<string>()
  let cnt = 0
  eachOrdered(n, n, (p) => {
    const i = p.indexOf(0)
    const rot = [...p.slice(i), ...p.slice(0, i)]
    let id = rot.join('')
    if (flip) {
      const mirror = [rot[0], ...rot.slice(1).reverse()].join('')
      if (mirror < id) id = mirror
    }
    if (seen.has(id)) return
    seen.add(id)
    if (test(rot)) cnt++
  })
  circMemo.set(key, cnt)
  return cnt
}

function circular(rng: Rng): Drafted {
  const form = rng.int(0, 4)
  if (form === 0) {
    const n = rng.int(5, 8)
    const cnt = circularCount(`all${n}`, n, false, () => true)
    ensure(cnt === fact(n - 1), 'circular: listing and formula disagree')
    return withSc(nq(rng, TOPIC, `In how many ways can ${n} persons be seated around a circular table?`, cnt, [fact(n), fact(n - 2), fact(n - 1) / 2, cnt + n], `Fix one person to remove rotations: (${n} − 1)! = ${fact(n - 1)}.`), fact(n - 1), `Round a table, rotations are the same: fix one person and arrange the other ${n - 1}.`, `Ways = (${n} − 1)! = ${n - 1}! = ${factText(n - 1)} = ${fact(n - 1)}.`)
  }
  if (form === 1) {
    const n = rng.int(5, 8)
    const cnt = circularCount(`bead${n}`, n, true, () => true)
    ensure(cnt === fact(n - 1) / 2, 'necklace: listing and formula disagree')
    return withSc(nq(rng, TOPIC, `How many different necklaces can be made using ${n} beads of different colours?`, cnt, [fact(n - 1), fact(n), fact(n - 2), cnt + n], `A necklace can be turned over, so clockwise and anticlockwise are the same: (${n} − 1)!/2 = ${fact(n - 1)}/2 = ${cnt}.`), fact(n - 1) / 2, `A necklace is circular (fix one bead: ${n - 1}!) and can be flipped over, which halves the count.`, `Necklaces = ${n - 1}!/2 = ${fact(n - 1)}/2 = ${fact(n - 1) / 2}.`)
  }
  if (form === 2) {
    const n = rng.int(3, 4)
    const cnt = circularCount(`alt${n}`, 2 * n, false, (s) => s.every((x, i) => x < n !== s[(i + 1) % (2 * n)] < n))
    ensure(cnt === fact(n - 1) * fact(n), 'alternate circular: listing and formula disagree')
    return withSc(nq(rng, TOPIC, `In how many ways can ${n} men and ${n} women be seated around a circular table so that no two men sit next to each other?`, cnt, [fact(n) * fact(n), fact(2 * n - 1), 2 * fact(n - 1) * fact(n), fact(n - 1) * fact(n - 1)], `Seat the men first: (${n} − 1)! = ${fact(n - 1)}. The women then take the ${n} gaps: ${n}! = ${fact(n)}. Total ${cnt}.`), fact(n - 1) * fact(n), `Seat the ${n} men round the table first: (${n} − 1)! = ${fact(n - 1)}.`, `The ${n} gaps between them are for the women: ${n}! = ${fact(n)}.`, `Answer = ${fact(n - 1)} × ${fact(n)} = ${fact(n - 1) * fact(n)}.`)
  }
  if (form === 3) {
    const n = rng.int(5, 8)
    const cnt = circularCount(`apart${n}`, n, false, (s) => {
      const j = s.indexOf(1)
      return j !== 1 && j !== n - 1
    })
    ensure(cnt === fact(n - 1) - 2 * fact(n - 2), 'circular apart: listing and formula disagree')
    return withSc(nq(rng, TOPIC, `In how many ways can ${n} persons be seated around a circular table so that two particular persons do not sit next to each other?`, cnt, [2 * fact(n - 2), fact(n - 1), fact(n - 1) - fact(n - 2), cnt + n], `Total (${n} − 1)! = ${fact(n - 1)} minus together 2 × (${n} − 2)! = ${2 * fact(n - 2)} gives ${cnt}.`), fact(n - 1) - 2 * fact(n - 2), `"Not adjacent" = total − adjacent.`, `Total = ${n - 1}! = ${fact(n - 1)}. Adjacent = 2 × ${n - 2}! = ${2 * fact(n - 2)}.`, `Answer = ${fact(n - 1)} − ${2 * fact(n - 2)} = ${fact(n - 1) - 2 * fact(n - 2)}.`)
  }
  const n = rng.int(6, 8)
  const cnt = circularCount(`three${n}`, n, false, (s) => {
    const pos = [s.indexOf(0), s.indexOf(1), s.indexOf(2)]
    return pos.some((st) => [0, 1, 2].every((o) => pos.includes((st + o) % n)))
  })
  ensure(cnt === 6 * fact(n - 3), 'three together round a table: listing and formula disagree')
  return withSc(nq(rng, TOPIC, `In how many ways can ${n} persons be seated around a circular table so that three particular persons always sit together?`, cnt, [fact(n - 1), 6 * fact(n - 2), fact(n - 3), cnt / 2], `Treat the three as one block: ${n - 2} units round a table, (${n - 2} − 1)! = ${fact(n - 3)}; the three can arrange in 3! = 6 ways. Total ${cnt}.`), 6 * fact(n - 3), `Make the three persons one block: ${n - 3} others + 1 block = ${n - 2} units round the table.`, `Circular arrangements of the units: (${n - 2} − 1)! = ${fact(n - 3)}.`, `Inside the block: 3! = 6. Answer = 6 × ${fact(n - 3)} = ${6 * fact(n - 3)}.`)
}

// ------------------------------------------------------------------------------------------------ teams with men and women

const wm = (j: number) => `${j} ${j === 1 ? 'woman' : 'women'}`

function committeeMW(rng: Rng, d: MockDifficulty): Drafted {
  for (let tries = 0; tries < 100; tries++) {
    const m = rng.int(3, d === 'hard' ? 9 : 7)
    const w = rng.int(3, d === 'hard' ? 8 : 6)
    const n = m + w
    const k = rng.int(3, Math.min(5, n - 2))
    const form = rng.int(0, 5)
    // person 0 is the particular man, person m the particular woman
    const test: ((men: number, women: number, idx: number[]) => boolean)[] = []
    let cnt = 0
    let cond = ''
    let value = 0
    let lines: string[] = []
    const stem = (c: string) => `From ${m} men and ${w} women a team of ${k} is to be chosen. In how many ways can this be done if ${c}?`
    const total = choose(n, k)
    const term = (j: number) => ({ j, a: choose(w, j), b: choose(m, k - j), v: choose(w, j) * choose(m, k - j) })
    if (form === 0) {
      const x = rng.int(1, 2)
      need(x < k, 'x too big')
      cond =`the team has at most ${x === 1 ? '1 woman' : `${x} women`}`
      test.push((_a, women) => women <= x)
      const ts = Array.from({ length: x + 1 }, (_, j) => term(j))
      value = ts.reduce((a, t) => a + t.v, 0)
      lines = [`At most ${x} ${x === 1 ? 'woman' : 'women'} means 0 up to ${x}; the rest are men. Add the cases.`, `${ts.map((t) => `${wm(t.j)}: ${w}C${t.j} × ${m}C${k - t.j} = ${t.a} × ${t.b} = ${t.v}`).join('; ')}.`, `Answer = ${ts.map((t) => t.v).join(' + ')} = ${value}.`]
    } else if (form === 1) {
      const x = rng.int(1, k - 1)
      cond = `the team has exactly ${x === 1 ? '1 woman' : `${x} women`}`
      test.push((_a, women) => women === x)
      const t = term(x)
      value = t.v
      lines = [`Exactly ${x} woman means the other ${k - x} are men: choose each group and multiply.`, `Women: ${cShort(w, x)}.`, `Men: ${cShort(m, k - x)}.`, `Answer = ${t.a} × ${t.b} = ${t.v}.`]
    } else if (form === 2) {
      cond = 'the team has at least 2 men'
      test.push((men) => men >= 2)
      const zeroM = choose(w, k)
      const oneM = m * choose(w, k - 1)
      value = total - zeroM - oneM
      lines = [`At least 2 men = total − (no man) − (exactly 1 man).`, `Total = ${cShort(n, k)}.`, `No man = ${cShort(w, k)}; exactly 1 man = ${m} × ${cShort(w, k - 1)} = ${oneM}.`, `Answer = ${total} − ${zeroM} − ${oneM} = ${value}.`]
    } else if (form === 3) {
      cond = 'a particular man and a particular woman are both in the team'
      test.push((_a, _b, idx) => idx.includes(0) && idx.includes(m))
      value = choose(n - 2, k - 2)
      lines = [`Those two are in already: choose the other ${k - 2} from the remaining ${n - 2} people.`, `Answer = ${cShort(n - 2, k - 2)}.`]
    } else if (form === 4) {
      cond = 'a particular man and a particular woman are not both in the team'
      test.push((_a, _b, idx) => !(idx.includes(0) && idx.includes(m)))
      const both = choose(n - 2, k - 2)
      value = total - both
      lines = [`"Not both" = total − (both in).`, `Total = ${cShort(n, k)}.`, `Both in: the other ${k - 2} come from ${n - 2}: ${cShort(n - 2, k - 2)}.`, `Answer = ${total} − ${both} = ${value}.`]
    } else {
      need(k % 2 === 1, 'majority needs an odd team')
      const need2 = (k + 1) / 2
      cond = 'the women are in a majority in the team'
      test.push((_a, women) => women >= need2)
      const ts = Array.from({ length: k - need2 + 1 }, (_, i) => term(need2 + i))
      value = ts.reduce((a, t) => a + t.v, 0)
      lines = [`A team of ${k} has a woman majority when it has ${need2} or more women.`, `${ts.map((t) => `${wm(t.j)}: ${t.a} × ${t.b} = ${t.v}`).join('; ')}.`, `Answer = ${ts.map((t) => t.v).join(' + ')} = ${value}.`]
    }
    eachSubset(n, k, (idx) => {
      const men = idx.filter((i) => i < m).length
      if (test[0](men, k - men, idx)) cnt++
    })
    ensure(cnt === value, 'team: listing and formula disagree')
    if (cnt < 2) continue
    return withSc(nq(rng, TOPIC, stem(cond), cnt, [total, cnt + choose(m, 2), cnt - 5 > 0 ? cnt - 5 : cnt + 7, choose(n - 2, k - 2)], `Total teams without a condition = ${n}C${k} = ${total}.\nWith the condition: ${lines.join(' ')}`), value, ...lines)
  }
  throw new Error('committeeMW could not build a question')
}

// ------------------------------------------------------------------------------------------ selecting players, groups

function teams(rng: Rng, d: MockDifficulty): Drafted {
  const form = rng.int(0, d === 'hard' ? 4 : 3)
  if (form === 0) {
    const n = rng.int(13, 15)
    const b = rng.int(4, 6)
    const x = rng.int(2, 4)
    const size = 11
    need(size - b <= n - b, 'enough others')
    let cnt = 0
    eachSubset(n, size, (idx) => {
      if (idx.filter((i) => i < b).length >= x) cnt++
    })
    const direct: { j: number; v: number }[] = []
    for (let j = x; j <= b; j++) direct.push({ j, v: choose(b, j) * choose(n - b, size - j) })
    const less: { j: number; v: number }[] = []
    for (let j = 0; j < x; j++) less.push({ j, v: choose(b, j) * choose(n - b, size - j) })
    const total = choose(n, size)
    const viaDirect = direct.reduce((a, t) => a + t.v, 0)
    const viaComp = total - less.reduce((a, t) => a + t.v, 0)
    ensure(viaDirect === cnt && viaComp === cnt, 'bowlers: listing and formulas disagree')
    need(cnt > 1, 'too few')
    const useComp = less.length <= direct.length
    const lines = useComp
      ? [`"At least ${x}" is quicker as total − fewer than ${x} bowlers.`, `Total = ${cShort(n, size)}.`, `${less.map((t) => `${t.j} ${t.j === 1 ? 'bowler' : 'bowlers'}: ${b}C${t.j} × ${n - b}C${size - t.j} = ${choose(b, t.j)} × ${choose(n - b, size - t.j)} = ${t.v}`).join('; ')}.`, `Answer = ${total} − ${less.map((t) => t.v).join(' − ')} = ${viaComp}.`]
      : [`Add the cases ${x} to ${b} bowlers; the rest are non-bowlers.`, `${direct.map((t) => `${t.j} ${t.j === 1 ? 'bowler' : 'bowlers'}: ${b}C${t.j} × ${n - b}C${size - t.j} = ${choose(b, t.j)} × ${choose(n - b, size - t.j)} = ${t.v}`).join('; ')}.`, `Answer = ${direct.map((t) => t.v).join(' + ')} = ${viaDirect}.`]
    return withSc(nq(rng, TOPIC, `A cricket team of 11 is to be chosen from ${n} players, of whom ${b} are bowlers. In how many ways can the team be chosen so that it has at least ${x} bowlers?`, cnt, [total, cnt - 1, cnt + b, viaDirect - direct[0].v], `Total ${n}C11 = ${total}.\n${lines.slice(1).join(' ')}`), cnt, ...lines)
  }
  if (form === 1) {
    const n = rng.int(7, 12)
    const k = rng.int(3, 5)
    let cnt = 0
    eachSubset(n, k, (idx) => {
      if (!(idx.includes(0) && idx.includes(1))) cnt++
    })
    const both = choose(n - 2, k - 2)
    ensure(cnt === choose(n, k) - both, 'two never together: listing and formula disagree')
    return withSc(nq(rng, TOPIC, `In how many ways can a team of ${k} be chosen from ${n} persons so that two particular persons are never both in the team?`, cnt, [choose(n, k), both, choose(n - 2, k), cnt + n], `Total ${n}C${k} = ${choose(n, k)} minus the teams containing both = ${n - 2}C${k - 2} = ${both}.`), cnt, `"Never both" = total − teams that contain both.`, `Total = ${cShort(n, k)}.`, `Both in: the other ${k - 2} from ${n - 2}: ${cShort(n - 2, k - 2)}. Answer = ${choose(n, k)} − ${both} = ${cnt}.`)
  }
  if (form === 2) {
    const r = rng.int(3, 7)
    const b = rng.int(3, 7)
    const k = rng.int(3, Math.min(5, r + b - 1))
    let cnt = 0
    eachSubset(r + b, k, (idx) => {
      const reds = idx.filter((i) => i < r).length
      if (reds >= 1 && reds < k) cnt++
    })
    const formula = choose(r + b, k) - choose(r, k) - choose(b, k)
    ensure(cnt === formula, 'both colours: listing and formula disagree')
    need(cnt > 1, 'too few')
    return withSc(nq(rng, TOPIC, `A box holds ${r} red and ${b} blue pens. In how many ways can ${k} pens be chosen so that at least one pen of each colour is included?`, cnt, [choose(r + b, k), r * b, formula + r, choose(r, k) + choose(b, k)], `Total ${choose(r + b, k)} minus all red ${choose(r, k)} minus all blue ${choose(b, k)} = ${cnt}.`), formula, `"At least one of each colour" = total − all red − all blue.`, `Total = ${cShort(r + b, k)}.`, `All red = ${cShort(r, k)}; all blue = ${cShort(b, k)}. Answer = ${choose(r + b, k)} − ${choose(r, k)} − ${choose(b, k)} = ${formula}.`)
  }
  if (form === 3) {
    const n = rng.int(8, 12)
    const k = rng.int(3, 5)
    let cnt = 0
    eachSubset(n, k, () => {
      cnt += k
    })
    ensure(cnt === n * choose(n - 1, k - 1), 'captain: listing and formula disagree')
    return withSc(nq(rng, TOPIC, `In how many ways can a team of ${k} players be chosen from ${n} players, with one member of the team named captain?`, cnt, [choose(n, k), perms(n, k), choose(n, k) + k, n * choose(n, k - 1)], `Choose the team ${n}C${k} = ${choose(n, k)} and then the captain in ${k} ways: ${choose(n, k) * k}.`), choose(n, k) * k, `Pick the team first, then the captain from its ${k} members.`, `${cShort(n, k)}.`, `Answer = ${choose(n, k)} × ${k} = ${choose(n, k) * k}.`)
  }
  // dividing into equal groups
  const options: [number, number][] = [[6, 2], [6, 3], [8, 2], [8, 4], [9, 3], [10, 2]]
  const [n, g] = rng.pick(options)
  const s = n / g
  let labelled = 0
  const assign: number[] = []
  const rec = (i: number): void => {
    if (i === n) {
      const sizes = new Array(g).fill(0)
      for (const x of assign) sizes[x]++
      if (sizes.every((z) => z === s)) labelled++
      return
    }
    for (let x = 0; x < g; x++) {
      assign.push(x)
      rec(i + 1)
      assign.pop()
    }
  }
  rec(0)
  const unlabelled = labelled / fact(g)
  const formula = fact(n) / (fact(s) ** g * fact(g))
  ensure(Number.isInteger(unlabelled) && unlabelled === formula, 'equal groups: listing and formula disagree')
  const sizeWord = g === 2 ? `two groups of ${s}` : `${g} groups of ${s} each`
  return withSc(nq(rng, TOPIC, `In how many ways can ${n} students be divided equally into ${sizeWord}, if the groups are not named or ordered?`, unlabelled, [labelled, unlabelled * 2, unlabelled + n, fact(n) / fact(s)], `Named groups: ${n}!/(${s}!)^${g} = ${labelled}. The ${g} groups are alike, so divide by ${g}! = ${fact(g)}: ${unlabelled}.`), formula, `If the groups were named: ${n}!/(${Array(g).fill(`${s}!`).join(' × ')}) = ${labelled}.`, `Unnamed groups can be swapped round, so divide by ${g}! = ${fact(g)}.`, `Answer = ${labelled}/${fact(g)} = ${unlabelled}.`)
}

// -------------------------------------------------------------------------------------------------- forming numbers from digits

function numbers(rng: Rng): Drafted {
  const form = rng.int(0, 4)
  if (form === 2) {
    const n = rng.int(5, 7)
    const k = rng.int(3, 4)
    const dd = rng.int(2, n - 1)
    const X = dd * 10 ** (k - 1)
    const pool = Array.from({ length: n }, (_, i) => i + 1)
    let cnt = 0
    eachOrdered(n, k, (p) => {
      const val = p.reduce((a, i) => a * 10 + pool[i], 0)
      if (val > X) cnt++
    })
    const formula = (n - dd + 1) * perms(n - 1, k - 1)
    ensure(cnt === formula, 'greater than: listing and formula disagree')
    return withSc(nq(rng, TOPIC, `How many ${k}-digit numbers greater than ${X} can be formed using the digits ${pool.join(', ')} without repeating any digit?`, cnt, [perms(n, k), (n - dd) * perms(n - 1, k - 1), cnt + n, perms(n - 1, k - 1)], `The first digit must be ${dd} or more: ${n - dd + 1} choices; the other ${k - 1} places: ${n - 1}P${k - 1}. Total ${cnt}.`), formula, `A ${k}-digit number above ${X} needs a first digit of ${dd} or more: ${pool.filter((x) => x >= dd).join(', ')}, so ${n - dd + 1} choices.`, `The other ${k - 1} places from the remaining ${n - 1} digits: ${downText(n - 1, k - 1)} = ${perms(n - 1, k - 1)}.`, `Answer = ${n - dd + 1} × ${perms(n - 1, k - 1)} = ${formula}.`)
  }
  const n = rng.int(6, 8)
  const pool = Array.from({ length: n }, (_, i) => i)
  const k = rng.int(3, 4)
  const list = pool.join(', ')
  const lead = n - 1
  if (form === 0) {
    let cnt = 0
    eachOrdered(n, k, (p) => {
      if (p[0] !== 0) cnt++
    })
    const formula = lead * perms(n - 1, k - 1)
    ensure(cnt === formula, 'zero cannot lead: listing and formula disagree')
    return withSc(nq(rng, TOPIC, `How many ${k}-digit numbers can be formed using the digits ${list}, if no digit may be repeated?`, cnt, [perms(n, k), perms(n, k) - perms(n - 1, k - 1) + n, cnt + perms(n - 1, k - 1), n * perms(n - 1, k - 1)], `First digit cannot be 0: ${lead} choices; other places ${n - 1}P${k - 1} = ${perms(n - 1, k - 1)}. Total ${cnt}.`), formula, `0 cannot be the first digit: ${lead} choices there.`, `The other ${k - 1} places from the remaining ${n - 1} digits (0 is allowed now): ${downText(n - 1, k - 1)} = ${perms(n - 1, k - 1)}.`, `Answer = ${lead} × ${perms(n - 1, k - 1)} = ${formula}.`)
  }
  if (form === 1) {
    let cnt = 0
    eachOrdered(n, k, (p) => {
      if (p[0] !== 0 && p[k - 1] % 2 === 0) cnt++
    })
    const evens = pool.filter((x) => x > 0 && x % 2 === 0).length
    const endZero = perms(n - 1, k - 1)
    const endEven = evens * (n - 2) * perms(n - 2, k - 2)
    ensure(cnt === endZero + endEven, 'even numbers with 0: listing and formula disagree')
    return withSc(nq(rng, TOPIC, `How many even ${k}-digit numbers can be formed using the digits ${list}, if no digit may be repeated?`, cnt, [perms(n, k) / 2, evens * lead * perms(n - 2, k - 2), cnt + endZero, endEven], `Units digit 0: ${n - 1}P${k - 1} = ${endZero}. Units digit non-zero even (${evens} choices): first digit ${n - 2} ways, middle ${n - 2}P${k - 2} = ${perms(n - 2, k - 2)}: ${endEven}. Total ${cnt}.`), endZero + endEven, `Split by the units digit, because 0 cannot lead. Units digit 0: the other ${k - 1} places from ${n - 1} digits: ${downText(n - 1, k - 1)} = ${endZero}.`, `Units digit a non-zero even (${evens} choices): first place ${n - 2} ways (not 0, not the units digit), middle ${k - 2} places ${downText(n - 2, k - 2)} = ${perms(n - 2, k - 2)}.`, `That case = ${evens} × ${n - 2} × ${perms(n - 2, k - 2)} = ${endEven}.`, `Answer = ${endZero} + ${endEven} = ${endZero + endEven}.`)
  }
  // repetition allowed
  const kk = 3
  const even = form === 4
  let cnt = 0
  for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) for (let c = 0; c < n; c++) if (a !== 0 && (!even || c % 2 === 0)) cnt++
  const evens = pool.filter((x) => x % 2 === 0).length
  const formula = even ? lead * n * evens : lead * n * n
  ensure(cnt === formula, 'with repetition: listing and formula disagree')
  return withSc(nq(rng, TOPIC, `How many${even ? ' even' : ''} ${kk}-digit numbers can be formed using the digits ${list}, if digits may be repeated?`, cnt, [n ** kk, even ? lead * n * n : lead * n * evens, cnt + n, perms(n, kk)], `First place ${lead} (not 0), middle ${n}, units ${even ? `${evens} (even digits)` : n}: ${cnt}.`), formula, `With repetition every place is independent. First place: ${lead} choices (not 0).`, `Middle place: ${n} choices; units place: ${even ? `${evens} choices (even digits ${pool.filter((x) => x % 2 === 0).join(', ')})` : `${n} choices`}.`, `Answer = ${lead} × ${n} × ${even ? evens : n} = ${formula}.`)
}

// ---------------------------------------------------------------------------------------------------------- points and shapes

function geometry(rng: Rng, d: MockDifficulty): Drafted {
  const form = rng.int(0, d === 'hard' ? 7 : 5)
  if (form === 0) {
    const n = rng.int(6, 14)
    let cnt = 0
    eachSubset(n, 3, () => cnt++)
    ensure(cnt === choose(n, 3), 'triangles: listing and formula disagree')
    return withSc(nq(rng, TOPIC, `How many triangles can be formed by joining ${n} points in a plane, no three of which are in a straight line?`, cnt, [choose(n, 2), perms(n, 3), cnt + n, choose(n, 4)], `Any 3 points make a triangle: ${n}C3 = ${cnt}.`), choose(n, 3), `Any 3 of the points give a triangle (none are collinear): ${n}C3.`, cShort(n, 3))
  }
  if (form === 1 || form === 2) {
    const n = rng.int(8, 14)
    const c = rng.int(4, 6)
    if (form === 1) {
      let cnt = 0
      eachSubset(n, 3, (idx) => {
        if (!idx.every((i) => i < c)) cnt++
      })
      const formula = choose(n, 3) - choose(c, 3)
      ensure(cnt === formula, 'triangles with collinear points: listing and formula disagree')
      return withSc(nq(rng, TOPIC, `${n} points are marked in a plane. ${c} of them lie on one straight line and no other three are collinear. How many triangles can be formed with these points as vertices?`, cnt, [choose(n, 3), cnt + choose(c, 3), choose(n, 3) - c, choose(n - c, 3)], `${n}C3 = ${choose(n, 3)}, minus ${c}C3 = ${choose(c, 3)} useless triples (all on the line) = ${cnt}.`), formula, `All triples = ${cShort(n, 3)}.`, `Three points on the line give no triangle: ${cShort(c, 3)}.`, `Answer = ${choose(n, 3)} − ${choose(c, 3)} = ${formula}.`)
    }
    const keys = new Set<string>()
    eachSubset(n, 2, ([i, j]) => keys.add(i < c && j < c ? 'line' : `${i}-${j}`))
    const formula = choose(n, 2) - choose(c, 2) + 1
    ensure(keys.size === formula, 'lines: listing and formula disagree')
    return withSc(nq(rng, TOPIC, `${n} points are marked in a plane. ${c} of them lie on one straight line and no other three are collinear. How many different straight lines can be drawn through pairs of these points?`, keys.size, [choose(n, 2), choose(n, 2) - choose(c, 2), choose(n, 2) - choose(c, 2) + 2, formula + c], `Pairs ${n}C2 = ${choose(n, 2)}; the ${c}C2 = ${choose(c, 2)} pairs on the common line make only 1 line: ${choose(n, 2)} − ${choose(c, 2)} + 1 = ${formula}.`), formula, `Every pair of points gives a line: ${cShort(n, 2)}.`, `But the ${c} collinear points make just 1 line, not ${cShort(c, 2).split(' = ').pop()}: subtract ${choose(c, 2)}, add 1.`, `Lines = ${choose(n, 2)} − ${choose(c, 2)} + 1 = ${formula}.`)
  }
  if (form === 3) {
    const n = rng.int(6, 16)
    const D = (n * (n - 3)) / 2
    let found = 0
    for (let s = 3; s < 40; s++) if ((s * (s - 3)) / 2 === D) found = s
    ensure(found === n, 'diagonals inverse mismatch')
    return withSc(nq(rng, TOPIC, `A polygon has ${D} diagonals. How many sides does it have?`, n, [n + 1, n - 1, D / 2, n + 2], `n(n − 3)/2 = ${D} ⇒ n(n − 3) = ${2 * D} = ${n} × ${n - 3}, so n = ${n}.`), found, `Diagonals = n(n − 3)/2, so n(n − 3) = 2 × ${D} = ${2 * D}.`, `Two numbers 3 apart with product ${2 * D}: ${found} and ${found - 3}. So n = ${found}.`)
  }
  if (form === 4) {
    const m = rng.int(3, 8)
    const n = rng.int(3, 8)
    let cnt = 0
    for (let x1 = 0; x1 <= m; x1++) for (let x2 = x1 + 1; x2 <= m; x2++) for (let y1 = 0; y1 <= n; y1++) for (let y2 = y1 + 1; y2 <= n; y2++) cnt++
    ensure(cnt === choose(m + 1, 2) * choose(n + 1, 2), 'rectangles: listing and formula disagree')
    return withSc(nq(rng, TOPIC, `How many rectangles of all sizes can be found on a board of ${m} × ${n} squares?`, cnt, [m * n, choose(m, 2) * choose(n, 2), (m * (m + 1) * n * (n + 1)) / 2, cnt + m], `A rectangle is fixed by 2 of the ${m + 1} vertical lines and 2 of the ${n + 1} horizontal lines: ${m + 1}C2 × ${n + 1}C2 = ${choose(m + 1, 2)} × ${choose(n + 1, 2)} = ${cnt}.`), choose(m + 1, 2) * choose(n + 1, 2), `The board has ${m + 1} vertical and ${n + 1} horizontal lines. A rectangle = 2 vertical lines + 2 horizontal lines.`, `${m + 1}C2 = ${choose(m + 1, 2)}; ${n + 1}C2 = ${choose(n + 1, 2)}.`, `Rectangles = ${choose(m + 1, 2)} × ${choose(n + 1, 2)} = ${choose(m + 1, 2) * choose(n + 1, 2)}.`)
  }
  if (form === 5) {
    const n = rng.int(3, 9)
    let cnt = 0
    for (let s = 1; s <= n; s++) for (let x = 0; x + s <= n; x++) for (let y = 0; y + s <= n; y++) cnt++
    const formula = (n * (n + 1) * (2 * n + 1)) / 6
    ensure(cnt === formula, 'squares: listing and formula disagree')
    return withSc(nq(rng, TOPIC, `How many squares of all sizes can be found on a ${n} × ${n} board of squares?`, cnt, [n * n, choose(n + 1, 2) ** 2, cnt + n, formula - n], `Squares of side s fit in (${n} − s + 1)² places: ${Array.from({ length: n }, (_, i) => `${n - i}²`).join(' + ')} = ${cnt}.`), formula, `Squares of side s fit (${n} − s + 1)² ways, so add 1² + 2² + … + ${n}².`, `Sum of squares = n(n + 1)(2n + 1)/6 = ${n} × ${n + 1} × ${2 * n + 1}/6 = ${formula}.`)
  }
  const n = rng.int(8, 12)
  const adj = (a: number, b: number) => (b - a + n) % n === 1 || (a - b + n) % n === 1
  let none = 0
  let one = 0
  eachSubset(n, 3, ([a, b, c]) => {
    const sides = [adj(a, b), adj(b, c), adj(a, c)].filter(Boolean).length
    if (sides === 0) none++
    else if (sides === 1) one++
  })
  if (form === 6) {
    const formula = choose(n, 3) - n * (n - 4) - n
    ensure(none === formula, 'no common side: listing and formula disagree')
    return withSc(nq(rng, TOPIC, `How many triangles can be formed by joining vertices of a polygon with ${n} sides so that none of the sides of the triangle is a side of the polygon?`, none, [choose(n, 3), n * (n - 4), choose(n, 3) - n * (n - 4), none + n], `Total ${choose(n, 3)} minus exactly-one-side-common ${n * (n - 4)} minus two-sides-common ${n} = ${none}.`), formula, `Total triangles = ${cShort(n, 3)}.`, `Two sides common: ${n} (one at each vertex). Exactly one side common: ${n} sides × ${n - 4} third vertices = ${n * (n - 4)}.`, `None = ${choose(n, 3)} − ${n * (n - 4)} − ${n} = ${formula}.`)
  }
  ensure(one === n * (n - 4), 'one common side: listing and formula disagree')
  return withSc(nq(rng, TOPIC, `How many triangles can be formed by joining vertices of a polygon with ${n} sides so that exactly one side of the triangle is a side of the polygon?`, one, [choose(n, 3) - n, n * (n - 3), n * (n - 5), one + n], `Choose the common side in ${n} ways; the third vertex must avoid that side's two ends and their two neighbours: ${n - 4} ways. ${n} × ${n - 4} = ${one}.`), n * (n - 4), `Pick the polygon side that the triangle shares: ${n} ways.`, `The third vertex cannot be the 2 ends of that side or the 2 neighbours (they would add a second side): ${n} − 4 = ${n - 4} choices.`, `Answer = ${n} × ${n - 4} = ${n * (n - 4)}.`)
}

export const PC_TEMPLATES: { name: string; gen: (rng: Rng, d: MockDifficulty) => Drafted }[] = [
  { name: 'pc2-nprncr', gen: nprncr },
  { name: 'pc2-principle', gen: (r) => principle(r) },
  { name: 'pc2-lettersrep', gen: lettersRepeat },
  { name: 'pc2-vowels', gen: (r) => vowelsTogether(r) },
  { name: 'pc2-circular', gen: (r) => circular(r) },
  { name: 'pc2-committee', gen: committeeMW },
  { name: 'pc2-teams', gen: teams },
  { name: 'pc2-numbers', gen: (r) => numbers(r) },
  { name: 'pc2-geometry', gen: geometry },
]
