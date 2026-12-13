import type { MCQQuestion } from '../generators'
import { answerLine, buildOptions, numericDistractors } from '../mocks/options'
import { createRng, randomSeed, type Rng } from '../mocks/rng'
import { choose, fact } from '../mocks/quant/util'

/**
 * Permutation & Combination cases (SBI PO Prelims and Mains). Every question is counted twice: once by the textbook formula
 * (shown as the solution) and once by listing every arrangement or selection by brute force. A case whose two counts differ
 * is thrown away, so the key never depends on the formula being right.
 */

export type PncLevel = 'pre' | 'mains'
export type PncChoice = PncLevel | 'mixed'

export interface PncCase {
  kind: string
  stem: string
  /** The count by formula. */
  answer: number
  /** The count by listing every case. */
  brute: number
  steps: string[]
  /** Values a common mistake produces. */
  wrong: number[]
  hint: string
}

// ------------------------------------------------------------------ brute-force helpers

function* combos<T>(arr: readonly T[], k: number, start = 0, acc: T[] = []): Generator<T[]> {
  if (acc.length === k) {
    yield acc.slice()
    return
  }
  for (let i = start; i <= arr.length - (k - acc.length); i++) {
    acc.push(arr[i])
    yield* combos(arr, k, i + 1, acc)
    acc.pop()
  }
}

/** Every distinct ordering of a multiset (letters with repeats are not double-counted). */
function* multisetPerms(items: readonly string[]): Generator<string[]> {
  const counts = new Map<string, number>()
  for (const x of items) counts.set(x, (counts.get(x) ?? 0) + 1)
  const keys = [...counts.keys()].sort()
  const out: string[] = []
  function* rec(): Generator<string[]> {
    if (out.length === items.length) {
      yield out.slice()
      return
    }
    for (const k of keys) {
      const c = counts.get(k)!
      if (!c) continue
      counts.set(k, c - 1)
      out.push(k)
      yield* rec()
      out.pop()
      counts.set(k, c)
    }
  }
  yield* rec()
}

/** Ordered selections of k distinct items. */
function* kPerms<T>(arr: readonly T[], k: number, used: boolean[] = arr.map(() => false), acc: T[] = []): Generator<T[]> {
  if (acc.length === k) {
    yield acc.slice()
    return
  }
  for (let i = 0; i < arr.length; i++) {
    if (used[i]) continue
    used[i] = true
    acc.push(arr[i])
    yield* kPerms(arr, k, used, acc)
    acc.pop()
    used[i] = false
  }
}

const count = <T>(g: Iterable<T>, ok: (x: T) => boolean = () => true): number => {
  let n = 0
  for (const x of g) if (ok(x)) n++
  return n
}
const P = (n: number, r: number) => (r > n ? 0 : fact(n) / fact(n - r))
const C = choose
const fmt = (n: number) => n.toLocaleString('en-IN')

// ------------------------------------------------------------------ words

const WORDS = ['ARTICLE', 'PENCIL', 'ORANGE', 'DAUGHTER', 'LEADING', 'BANKING', 'OFFICER', 'MANAGER', 'BALLOON', 'CAPITAL', 'DEPOSIT', 'INTEREST', 'FINANCE', 'MARKET', 'CREDIT', 'BUDGET', 'SAVINGS', 'CHEQUE', 'LOANS', 'EQUITY']
const VOWELS = new Set('AEIOU')
const isV = (ch: string) => VOWELS.has(ch)

function repsOf(letters: string[]): { text: string; div: number } {
  const m = new Map<string, number>()
  for (const l of letters) m.set(l, (m.get(l) ?? 0) + 1)
  const reps = [...m.entries()].filter(([, c]) => c > 1)
  return { text: reps.map(([l, c]) => `${l} ×${c}`).join(', '), div: reps.reduce((a, [, c]) => a * fact(c), 1) }
}
const divText = (r: { div: number; text: string }) => (r.div > 1 ? ` ÷ ${r.div} (repeated: ${r.text})` : '')

function wordTotal(rng: Rng): PncCase {
  const w = rng.pick(WORDS)
  const L = [...w]
  const r = repsOf(L)
  const ans = fact(L.length) / r.div
  return {
    kind: 'word-total',
    stem: `In how many different ways can the letters of the word "${w}" be arranged?`,
    answer: ans,
    brute: count(multisetPerms(L)),
    steps: [`The word has ${L.length} letters${r.div > 1 ? `, with repeats ${r.text}` : ', all different'}.`, `Ways = ${L.length}!${divText(r)} = ${fmt(ans)}`],
    wrong: [fact(L.length), fact(L.length - 1), ans / 2, ans * 2],
    hint: 'n! divided by the factorial of each repeated letter count.',
  }
}

function wordVowelsTogether(rng: Rng, never: boolean): PncCase {
  const w = rng.pick(WORDS.filter((x) => [...x].filter(isV).length >= 2 && [...x].filter((c) => !isV(c)).length >= 2))
  const L = [...w]
  const vs = L.filter(isV)
  const cs = L.filter((c) => !isV(c))
  const rv = repsOf(vs)
  const rc = repsOf(cs)
  const together = (fact(cs.length + 1) / rc.div) * (fact(vs.length) / rv.div)
  const total = fact(L.length) / repsOf(L).div
  const ans = never ? total - together : together
  const allTogether = (p: string[]) => {
    const idx = p.map((c, i) => (isV(c) ? i : -1)).filter((i) => i >= 0)
    return idx[idx.length - 1] - idx[0] === idx.length - 1
  }
  const steps = [
    `Vowels: ${vs.join(', ')} (${vs.length}); consonants: ${cs.join(', ')} (${cs.length}).`,
    `Tie the vowels into one block: ${cs.length} consonants + 1 block = ${cs.length + 1} units → ${cs.length + 1}!${divText(rc)} = ${fmt(fact(cs.length + 1) / rc.div)} ways.`,
    `Inside the block the vowels can be arranged in ${vs.length}!${divText(rv)} = ${fmt(fact(vs.length) / rv.div)} ways.`,
    `Vowels together = ${fmt(fact(cs.length + 1) / rc.div)} × ${fmt(fact(vs.length) / rv.div)} = ${fmt(together)}`,
  ]
  if (never) steps.push(`All arrangements = ${L.length}!${divText(repsOf(L))} = ${fmt(total)}`, `Vowels never all together = ${fmt(total)} − ${fmt(together)} = ${fmt(ans)}`)
  return {
    kind: never ? 'word-vowels-never' : 'word-vowels-together',
    stem: `In how many different ways can the letters of the word "${w}" be arranged so that the vowels ${never ? 'never come together' : 'always come together'}?`,
    answer: ans,
    brute: count(multisetPerms(L), (p) => (never ? !allTogether(p) : allTogether(p))),
    steps,
    wrong: never ? [together, total, total - fact(cs.length + 1) / rc.div, fact(L.length) - together] : [fact(cs.length + 1) / rc.div, fact(cs.length + 1) * fact(vs.length), total - together, together * 2],
    hint: never ? 'Never together = all arrangements − vowels together.' : 'Treat the vowels as one letter, then multiply by the ways to arrange them inside.',
  }
}

function wordNoTwoVowels(rng: Rng): PncCase {
  const w = rng.pick(WORDS.filter((x) => {
    const v = [...x].filter(isV).length
    const c = x.length - v
    return v >= 2 && v <= c + 1
  }))
  const L = [...w]
  const vs = L.filter(isV)
  const cs = L.filter((c) => !isV(c))
  const rv = repsOf(vs)
  const rc = repsOf(cs)
  const consW = fact(cs.length) / rc.div
  const gaps = cs.length + 1
  const ans = consW * C(gaps, vs.length) * (fact(vs.length) / rv.div)
  return {
    kind: 'word-no-two-vowels',
    stem: `In how many ways can the letters of the word "${w}" be arranged so that no two vowels are next to each other?`,
    answer: ans,
    brute: count(multisetPerms(L), (p) => p.every((c, i) => !(i > 0 && isV(c) && isV(p[i - 1])))),
    steps: [
      `Consonants ${cs.join(', ')} first: ${cs.length}!${divText(rc)} = ${fmt(consW)} ways.`,
      `They leave ${gaps} gaps (including both ends). Choose ${vs.length} gaps for the vowels: C(${gaps}, ${vs.length}) = ${C(gaps, vs.length)}.`,
      `Arrange the vowels ${vs.join(', ')} in those gaps: ${vs.length}!${divText(rv)} = ${fmt(fact(vs.length) / rv.div)}.`,
      `Total = ${fmt(consW)} × ${C(gaps, vs.length)} × ${fmt(fact(vs.length) / rv.div)} = ${fmt(ans)}`,
    ],
    wrong: [consW * P(gaps, vs.length), consW * C(gaps, vs.length), fact(L.length) / repsOf(L).div - ans, consW * C(gaps - 2, vs.length) * (fact(vs.length) / rv.div)],
    hint: 'Gap method: place the consonants, then drop the vowels into the gaps between them.',
  }
}

function wordOddPlaces(rng: Rng): PncCase {
  const w = rng.pick(WORDS.filter((x) => {
    const v = [...x].filter(isV).length
    return v >= 2 && v <= Math.ceil(x.length / 2)
  }))
  const L = [...w]
  const vs = L.filter(isV)
  const cs = L.filter((c) => !isV(c))
  const odd = Math.ceil(L.length / 2)
  const rv = repsOf(vs)
  const rc = repsOf(cs)
  const ans = C(odd, vs.length) * (fact(vs.length) / rv.div) * (fact(cs.length) / rc.div)
  return {
    kind: 'word-odd-places',
    stem: `In how many ways can the letters of the word "${w}" be arranged so that the vowels occupy only the odd positions?`,
    answer: ans,
    brute: count(multisetPerms(L), (p) => p.every((c, i) => !isV(c) || i % 2 === 0)),
    steps: [
      `${L.length} positions, of which ${odd} are odd (1st, 3rd, …).`,
      `Choose ${vs.length} odd positions for the ${vs.length} vowels: C(${odd}, ${vs.length}) = ${C(odd, vs.length)}; arrange the vowels in them: ${vs.length}!${divText(rv)} = ${fact(vs.length) / rv.div}.`,
      `The ${cs.length} consonants fill the remaining places: ${cs.length}!${divText(rc)} = ${fmt(fact(cs.length) / rc.div)}.`,
      `Total = ${C(odd, vs.length)} × ${fact(vs.length) / rv.div} × ${fmt(fact(cs.length) / rc.div)} = ${fmt(ans)}`,
    ],
    wrong: [P(odd, vs.length) * fact(cs.length), C(odd, vs.length) * fact(cs.length) / rc.div, C(odd, vs.length) * fact(vs.length) * fact(cs.length), ans * 2],
    hint: 'Choose the odd places for the vowels, arrange them there, then arrange the consonants in what is left.',
  }
}

// ------------------------------------------------------------------ committees and selections

function committee(rng: Rng, level: PncLevel): PncCase {
  const m = rng.int(4, 8)
  const w = rng.int(3, 6)
  const k = rng.int(3, Math.min(6, m + w - 2))
  const people = [...Array(m).keys()].map((i) => `M${i}`).concat([...Array(w).keys()].map((i) => `W${i}`))
  const women = (s: string[]) => s.filter((p) => p[0] === 'W').length
  const mode = level === 'pre' ? rng.pick(['exact', 'least'] as const) : rng.pick(['least-not', 'include', 'most'] as const)
  const ctx = rng.pick([
    ['committee', 'men', 'women'],
    ['team', 'officers', 'clerks'],
    ['panel', 'boys', 'girls'],
  ])
  const [team, mn, wn] = ctx
  const head = `A ${team} of ${k} is to be formed from ${m} ${mn} and ${w} ${wn}.`
  if (mode === 'exact') {
    const j = rng.int(1, Math.min(w, k - 1))
    if (k - j > m) return committee(rng, level)
    const ans = C(w, j) * C(m, k - j)
    return {
      kind: 'committee-exact',
      stem: `${head} In how many ways can it be done if exactly ${j} ${j === 1 ? wn.replace(/s$/, '') : wn} ${j === 1 ? 'is' : 'are'} included?`,
      answer: ans,
      brute: count(combos(people, k), (s) => women(s) === j),
      steps: [`Choose ${j} of the ${w} ${wn}: C(${w}, ${j}) = ${C(w, j)}.`, `Choose the other ${k - j} from the ${m} ${mn}: C(${m}, ${k - j}) = ${C(m, k - j)}.`, `Ways = ${C(w, j)} × ${C(m, k - j)} = ${fmt(ans)}`],
      wrong: [C(w, j) + C(m, k - j), P(w, j) * P(m, k - j), C(m + w, k), C(w, j) * C(m + w - j, k - j)],
      hint: 'Exactly j from one group: C(group, j) × C(other group, the rest).',
    }
  }
  if (mode === 'least' || mode === 'most') {
    const j = rng.int(1, Math.min(w, k) - (mode === 'most' ? 0 : 0))
    const terms: [number, number][] = []
    for (let i = 0; i <= Math.min(w, k); i++) if ((mode === 'least' ? i >= j : i <= j) && k - i <= m) terms.push([i, k - i])
    const ans = terms.reduce((s, [i, r]) => s + C(w, i) * C(m, r), 0)
    if (terms.length < 2) return committee(rng, level)
    return {
      kind: `committee-${mode}`,
      stem: `${head} In how many ways can it be done if at ${mode === 'least' ? 'least' : 'most'} ${j} ${j === 1 ? wn.replace(/s$/, '') : wn} ${j === 1 ? 'is' : 'are'} included?`,
      answer: ans,
      brute: count(combos(people, k), (s) => (mode === 'least' ? women(s) >= j : women(s) <= j)),
      steps: [
        `List the cases by the number of ${wn}:`,
        ...terms.map(([i, r]) => `${i} ${wn} + ${r} ${mn}: C(${w}, ${i}) × C(${m}, ${r}) = ${C(w, i)} × ${C(m, r)} = ${fmt(C(w, i) * C(m, r))}`),
        `Total = ${terms.map(([i, r]) => fmt(C(w, i) * C(m, r))).join(' + ')} = ${fmt(ans)}`,
      ],
      wrong: [C(w, terms[0][0]) * C(m, terms[0][1]), C(m + w, k), C(w, j) * C(m + w - j, k - j), ans - C(w, terms[terms.length - 1][0]) * C(m, terms[terms.length - 1][1])],
      hint: mode === 'least' ? '"At least" = add the cases j, j+1, … (or total − the cases below j).' : '"At most" = add the cases 0, 1, …, j.',
    }
  }
  if (mode === 'least-not') {
    // at least one woman, and two particular men refuse to serve together
    const ans1 = C(m + w, k) - C(m, k)
    const both = C(m + w - 2, k - 2) - C(m - 2, k - 2)
    const ans = ans1 - both
    return {
      kind: 'committee-least-not',
      stem: `${head} At least one of the ${wn} must be included, and two particular ${mn}, A and B, refuse to be in the ${team} together. In how many ways can the ${team} be formed?`,
      answer: ans,
      brute: count(combos(people, k), (s) => women(s) >= 1 && !(s.includes('M0') && s.includes('M1'))),
      steps: [
        `With at least one of the ${wn}: all selections − selections with no ${wn} = C(${m + w}, ${k}) − C(${m}, ${k}) = ${C(m + w, k)} − ${C(m, k)} = ${fmt(ans1)}.`,
        `Of these, the ones with both A and B: pick ${k - 2} more from the other ${m + w - 2}, with at least one of the ${wn} = C(${m + w - 2}, ${k - 2}) − C(${m - 2}, ${k - 2}) = ${C(m + w - 2, k - 2)} − ${C(m - 2, k - 2)} = ${fmt(both)}.`,
        `Ways = ${fmt(ans1)} − ${fmt(both)} = ${fmt(ans)}`,
      ],
      wrong: [ans1, C(m + w, k) - C(m + w - 2, k - 2), ans1 - C(m + w - 2, k - 2), C(m + w, k) - both],
      hint: 'Count the "at least one" selections, then subtract those that contain both of the quarrelling pair (still with at least one from the group).',
    }
  }
  // include: a particular woman must be in, a particular man must be out; then a leader is chosen from the team
  const ans = C(m + w - 2, k - 1) * k
  return {
    kind: 'committee-include',
    stem: `${head} A particular ${wn.replace(/s$/, '')}, P, must be included and a particular ${mn.replace(/s$/, '')}, Q, must be left out. A leader is then chosen from the ${k} selected. In how many ways can the ${team} with its leader be formed?`,
    answer: ans,
    brute: count(combos(people, k), (s) => s.includes('W0') && !s.includes('M0')) * k,
    steps: [
      `P is already in and Q is out, so choose the other ${k - 1} from the remaining ${m + w - 2}: C(${m + w - 2}, ${k - 1}) = ${C(m + w - 2, k - 1)}.`,
      `Any of the ${k} members can be the leader: × ${k}.`,
      `Ways = ${C(m + w - 2, k - 1)} × ${k} = ${fmt(ans)}`,
    ],
    wrong: [C(m + w - 2, k - 1), C(m + w - 1, k - 1) * k, C(m + w - 2, k) * k, C(m + w - 2, k - 1) * (k - 1)],
    hint: 'Fix the "must" people first, choose the rest from those left, then multiply by the choices of leader.',
  }
}

function balls(rng: Rng, level: PncLevel): PncCase {
  const r = rng.int(2, 6)
  const g = rng.int(2, 5)
  const b = rng.int(2, 5)
  const T = r + g + b
  const items = [...Array(r).fill('R'), ...Array(g).fill('G'), ...Array(b).fill('B')].map((c, i) => `${c}${i}`)
  const cnt = (s: string[], c: string) => s.filter((x) => x[0] === c).length
  const head = `A box contains ${r} red, ${g} green and ${b} blue balls (all different).`
  const mode = level === 'pre' ? rng.pick(['atleast-blue', 'exact-red'] as const) : rng.pick(['each-colour', 'atmost-green'] as const)
  if (mode === 'atleast-blue') {
    const k = rng.int(2, 4)
    const ans = C(T, k) - C(T - b, k)
    return {
      kind: 'balls-atleast',
      stem: `${head} In how many ways can ${k} balls be drawn so that at least one of them is blue?`,
      answer: ans,
      brute: count(combos(items, k), (s) => cnt(s, 'B') >= 1),
      steps: [`All selections: C(${T}, ${k}) = ${C(T, k)}.`, `Selections with no blue ball: C(${T - b}, ${k}) = ${C(T - b, k)}.`, `At least one blue = ${C(T, k)} − ${C(T - b, k)} = ${fmt(ans)}`],
      wrong: [C(T, k), b * C(T - 1, k - 1), C(T - b, k), b * C(T - b, k - 1)],
      hint: 'At least one = total − none.',
    }
  }
  if (mode === 'exact-red') {
    const k = rng.int(3, 4)
    const j = rng.int(1, Math.min(r, k - 1))
    const ans = C(r, j) * C(T - r, k - j)
    return {
      kind: 'balls-exact',
      stem: `${head} In how many ways can ${k} balls be drawn so that exactly ${j} of them ${j === 1 ? 'is' : 'are'} red?`,
      answer: ans,
      brute: count(combos(items, k), (s) => cnt(s, 'R') === j),
      steps: [`Choose ${j} red from ${r}: C(${r}, ${j}) = ${C(r, j)}.`, `Choose the other ${k - j} from the ${T - r} non-red: C(${T - r}, ${k - j}) = ${C(T - r, k - j)}.`, `Ways = ${C(r, j)} × ${C(T - r, k - j)} = ${fmt(ans)}`],
      wrong: [C(r, j) + C(T - r, k - j), C(r, j) * C(T - j, k - j), C(T, k), P(r, j) * C(T - r, k - j)],
      hint: 'Exactly j red: C(red, j) × C(not red, k − j).',
    }
  }
  if (mode === 'each-colour') {
    const k = 4
    // one colour appears twice, the others once
    const ans = C(r, 2) * g * b + r * C(g, 2) * b + r * g * C(b, 2)
    return {
      kind: 'balls-each',
      stem: `${head} In how many ways can 4 balls be drawn so that there is at least one ball of each colour?`,
      answer: ans,
      brute: count(combos(items, k), (s) => cnt(s, 'R') >= 1 && cnt(s, 'G') >= 1 && cnt(s, 'B') >= 1),
      steps: [
        'With 4 balls and all 3 colours, exactly one colour appears twice.',
        `2 red + 1 green + 1 blue = C(${r}, 2) × ${g} × ${b} = ${C(r, 2) * g * b}`,
        `1 red + 2 green + 1 blue = ${r} × C(${g}, 2) × ${b} = ${r * C(g, 2) * b}`,
        `1 red + 1 green + 2 blue = ${r} × ${g} × C(${b}, 2) = ${r * g * C(b, 2)}`,
        `Total = ${fmt(ans)}`,
      ],
      wrong: [r * g * b * (T - 3), r * g * b, C(T, 4) - C(r + g, 4), C(r, 2) * g * b * 3],
      hint: 'Split into cases by which colour is doubled. Never do "one of each × any one more" — it counts every selection twice.',
    }
  }
  const k = rng.int(3, 4)
  const terms = [0, 1].map((i) => C(g, i) * C(T - g, k - i))
  const ans = terms[0] + terms[1]
  return {
    kind: 'balls-atmost',
    stem: `${head} In how many ways can ${k} balls be drawn so that at most one of them is green?`,
    answer: ans,
    brute: count(combos(items, k), (s) => cnt(s, 'G') <= 1),
    steps: [`No green: C(${T - g}, ${k}) = ${terms[0]}.`, `Exactly one green: C(${g}, 1) × C(${T - g}, ${k - 1}) = ${terms[1]}.`, `Total = ${terms[0]} + ${terms[1]} = ${fmt(ans)}`],
    wrong: [terms[1], terms[0], C(T, k) - terms[0], C(T, k) - C(g, 2) * C(T - g, k - 2)],
    hint: 'At most one = none + exactly one.',
  }
}

// ------------------------------------------------------------------ numbers from digits

function digits(rng: Rng, level: PncLevel): PncCase {
  const pool = rng.pick([
    [0, 1, 2, 3, 4, 5],
    [1, 2, 3, 4, 5, 6],
    [0, 2, 3, 5, 7, 8],
    [0, 1, 3, 5, 6, 7, 9],
    [1, 2, 4, 5, 7, 8],
    [0, 1, 2, 4, 5, 6, 8],
  ])
  const D = pool
  const n = D.length
  const k = rng.int(3, 4)
  const hasZero = D.includes(0)
  const list = `${D.slice(0, -1).join(', ')} and ${D[n - 1]}`
  const head = `How many ${k}-digit numbers can be formed using the digits ${list}, without repeating any digit,`
  const valid = (p: number[]) => p[0] !== 0
  const mode = level === 'pre' ? rng.pick(['any', 'even', 'five'] as const) : rng.pick(['even', 'five', 'greater'] as const)
  if (mode === 'any') {
    const ans = hasZero ? (n - 1) * P(n - 1, k - 1) : P(n, k)
    return {
      kind: 'digits-any',
      stem: `${head.replace(/,$/, '')}?`,
      answer: ans,
      brute: count(kPerms(D, k), valid),
      steps: hasZero
        ? [`The first digit cannot be 0: ${n - 1} choices.`, `The remaining ${k - 1} places from the other ${n - 1} digits: P(${n - 1}, ${k - 1}) = ${P(n - 1, k - 1)}.`, `Total = ${n - 1} × ${P(n - 1, k - 1)} = ${fmt(ans)}`]
        : [`All digits are non-zero: P(${n}, ${k}) = ${fmt(ans)}`],
      wrong: [P(n, k), n ** k, C(n, k), hasZero ? P(n, k) - P(n - 2, k - 2) : P(n, k) / 2],
      hint: 'Fill the first place first (it cannot be 0), then the rest.',
    }
  }
  if (mode === 'even' || mode === 'five') {
    const ends = D.filter((d) => (mode === 'even' ? d % 2 === 0 : d % 5 === 0))
    if (ends.length === 0) return digits(rng, level)
    const steps: string[] = [`The last digit must be ${ends.join(' or ')}.`]
    let ans = 0
    for (const e of ends) {
      const rest = D.filter((d) => d !== e)
      const firstChoices = rest.filter((d) => d !== 0).length
      const ways = firstChoices * P(rest.length - 1, k - 2)
      steps.push(`Last digit ${e}: first digit from ${firstChoices} (not 0${e === 0 ? '' : ', not ' + e}), middle ${k - 2} from the other ${rest.length - 1}: ${firstChoices} × P(${rest.length - 1}, ${k - 2}) = ${ways}`)
      ans += ways
    }
    steps.push(`Total = ${fmt(ans)}`)
    return {
      kind: `digits-${mode}`,
      stem: `${head} if the number must be ${mode === 'even' ? 'even' : 'divisible by 5'}?`,
      answer: ans,
      brute: count(kPerms(D, k), (p) => valid(p) && (mode === 'even' ? p[k - 1] % 2 === 0 : p[k - 1] % 5 === 0)),
      steps,
      wrong: [ends.length * P(n - 1, k - 1), ends.length * (n - 1) * P(n - 2, k - 2), Math.round(P(n, k) / 2), ans + P(n - 2, k - 2)],
      hint: 'Fix the last digit case by case — the case where it is 0 is different, because then 0 is no longer a worry for the first place.',
    }
  }
  // greater than a threshold (Mains)
  const lead = D.filter((d) => d !== 0)
  const t = lead[Math.floor(lead.length / 2)]
  const N = t * 10 ** (k - 1)
  const above = D.filter((d) => d > t)
  // every number starting with t is above N (N itself would need a repeated 0), so that whole case counts
  const startT = P(n - 1, k - 1)
  const ansF = above.length * P(n - 1, k - 1) + startT
  return {
    kind: 'digits-greater',
    stem: `${head} if the number must be greater than ${N}?`,
    answer: ansF,
    brute: count(kPerms(D, k), (p) => valid(p) && Number(p.join('')) > N),
    steps: [
      `First digit greater than ${t} (${above.join(', ')}): ${above.length} × P(${n - 1}, ${k - 1}) = ${above.length * P(n - 1, k - 1)}`,
      `First digit ${t}: the rest from the other ${n - 1} digits, P(${n - 1}, ${k - 1}) = ${startT} — every one of these is above ${N}, because ${N} itself repeats 0.`,
      `Total = ${above.length * P(n - 1, k - 1)} + ${startT} = ${fmt(ansF)}`,
    ],
    wrong: [above.length * P(n - 1, k - 1), (above.length + 1) * P(n, k - 1), ansF - 1, (above.length + 1) * (n - 1) ** (k - 1)],
    hint: 'Split by the first digit: anything bigger than the leading digit of the limit counts fully; then handle numbers starting with that digit.',
  }
}

// ------------------------------------------------------------------ seating

function seating(rng: Rng, level: PncLevel): PncCase {
  const mode = level === 'pre' ? rng.pick(['row-together', 'circle', 'circle-together'] as const) : rng.pick(['row-apart', 'alternate', 'no-two-women', 'circle-apart'] as const)
  if (mode === 'alternate' || mode === 'no-two-women') {
    const m = rng.int(3, 5)
    const w = mode === 'alternate' ? m - rng.int(0, 1) : rng.int(2, Math.min(4, m + 1))
    const people = [...Array(m).keys()].map((i) => `M${i}`).concat([...Array(w).keys()].map((i) => `W${i}`))
    const isW = (s: string) => s[0] === 'W'
    if (mode === 'alternate') {
      const ans = (m === w ? 2 : 1) * fact(m) * fact(w)
      return {
        kind: 'row-alternate',
        stem: `In how many ways can ${m} men and ${w} women sit in a row so that men and women sit alternately?`,
        answer: ans,
        brute: count(kPerms(people, m + w), (p) => p.every((x, i) => i === 0 || isW(x) !== isW(p[i - 1]))),
        steps:
          m === w
            ? [`Patterns: M W M W … or W M W M … (2 ways).`, `Men in their places: ${m}! = ${fact(m)}; women: ${w}! = ${fact(w)}.`, `Total = 2 × ${fact(m)} × ${fact(w)} = ${fmt(ans)}`]
            : [`With one more man, the row must start and end with a man: only M W M … M.`, `Men: ${m}! = ${fact(m)}; women: ${w}! = ${fact(w)}.`, `Total = ${fact(m)} × ${fact(w)} = ${fmt(ans)}`],
        wrong: [m === w ? fact(m) * fact(w) : 2 * fact(m) * fact(w), fact(m + w), fact(m) + fact(w), fact(m) * fact(w + 1)],
        hint: 'Fix the M/W pattern first, then arrange the men and the women in their own places.',
      }
    }
    const ans = fact(m) * P(m + 1, w)
    return {
      kind: 'row-no-two-women',
      stem: `In how many ways can ${m} men and ${w} women stand in a row so that no two women stand together?`,
      answer: ans,
      brute: count(kPerms(people, m + w), (p) => p.every((x, i) => !(i > 0 && isW(x) && isW(p[i - 1])))),
      steps: [`Arrange the men first: ${m}! = ${fact(m)}.`, `That leaves ${m + 1} gaps; place the ${w} women in different gaps: P(${m + 1}, ${w}) = ${P(m + 1, w)}.`, `Total = ${fact(m)} × ${P(m + 1, w)} = ${fmt(ans)}`],
      wrong: [fact(m) * C(m + 1, w), fact(m + w) - fact(m + 1) * fact(w), fact(m) * P(m - 1, w), fact(m) * fact(w)],
      hint: 'Gap method: men first, then the women go into separate gaps.',
    }
  }
  const n = rng.int(5, 7)
  const ppl = [...Array(n).keys()]
  const adjRow = (p: number[]) => Math.abs(p.indexOf(0) - p.indexOf(1)) === 1
  if (mode === 'row-together' || mode === 'row-apart') {
    const tog = 2 * fact(n - 1)
    const ans = mode === 'row-together' ? tog : fact(n) - tog
    return {
      kind: mode,
      stem: `In how many ways can ${n} persons sit in a row so that two particular persons, A and B, ${mode === 'row-together' ? 'always sit together' : 'never sit together'}?`,
      answer: ans,
      brute: count(kPerms(ppl, n), (p) => (mode === 'row-together' ? adjRow(p) : !adjRow(p))),
      steps:
        mode === 'row-together'
          ? [`Tie A and B together: ${n - 1} units → ${n - 1}! = ${fact(n - 1)}.`, `A and B can swap: × 2.`, `Total = ${fmt(ans)}`]
          : [`All arrangements: ${n}! = ${fact(n)}.`, `A and B together: 2 × ${n - 1}! = ${tog}.`, `Never together = ${fact(n)} − ${tog} = ${fmt(ans)}`],
      wrong: mode === 'row-together' ? [fact(n - 1), fact(n), 2 * fact(n - 2), fact(n) - 2 * fact(n - 1)] : [fact(n) - fact(n - 1), tog, fact(n) - 2 * fact(n - 2), fact(n - 1)],
      hint: mode === 'row-together' ? 'Treat the pair as one person, then × 2 for their order.' : 'Never together = all − together.',
    }
  }
  // circular: fix seat of person 0 (rotations are the same arrangement)
  const circ = (ok: (p: number[]) => boolean) => count(kPerms(ppl.slice(1), n - 1), (rest) => ok([0, ...rest]))
  const adjC = (p: number[]) => {
    const d = Math.abs(p.indexOf(0) - p.indexOf(1))
    return d === 1 || d === n - 1
  }
  if (mode === 'circle') {
    const ans = fact(n - 1)
    return {
      kind: 'circle',
      stem: `In how many ways can ${n} persons sit around a circular table?`,
      answer: ans,
      brute: circ(() => true),
      steps: [`In a circle, rotations are the same arrangement, so fix one person and arrange the rest: (${n} − 1)! = ${fmt(ans)}`],
      wrong: [fact(n), fact(n - 1) / 2, fact(n - 2), n * fact(n - 2) * 2],
      hint: 'Around a table: (n − 1)!',
    }
  }
  const tog = 2 * fact(n - 2)
  const ans = mode === 'circle-together' ? tog : fact(n - 1) - tog
  return {
    kind: mode,
    stem: `In how many ways can ${n} persons sit around a circular table so that two particular persons, A and B, ${mode === 'circle-together' ? 'always sit next to each other' : 'never sit next to each other'}?`,
    answer: ans,
    brute: circ((p) => (mode === 'circle-together' ? adjC(p) : !adjC(p))),
    steps:
      mode === 'circle-together'
        ? [`Tie A and B together: ${n - 1} units around the table → (${n - 1} − 1)! = ${fact(n - 2)}.`, `A and B can swap: × 2.`, `Total = ${fmt(ans)}`]
        : [`All circular arrangements: (${n} − 1)! = ${fact(n - 1)}.`, `A and B together: 2 × (${n - 2})! = ${tog}.`, `Never together = ${fact(n - 1)} − ${tog} = ${fmt(ans)}`],
    wrong: mode === 'circle-together' ? [fact(n - 2), 2 * fact(n - 1), fact(n - 1), 2 * fact(n - 3)] : [fact(n - 1) - fact(n - 2), fact(n) - 2 * fact(n - 1), tog, fact(n - 1) - 2 * fact(n - 3)],
    hint: 'Around a table, (n − 1)! — and the tied pair becomes one unit.',
  }
}

// ------------------------------------------------------------------ assembly

const PRE_MAKERS: ((rng: Rng) => PncCase)[] = [
  wordTotal,
  (r) => wordVowelsTogether(r, false),
  (r) => committee(r, 'pre'),
  (r) => balls(r, 'pre'),
  (r) => digits(r, 'pre'),
  (r) => seating(r, 'pre'),
]
const MAINS_MAKERS: ((rng: Rng) => PncCase)[] = [
  (r) => wordVowelsTogether(r, true),
  wordNoTwoVowels,
  wordOddPlaces,
  (r) => committee(r, 'mains'),
  (r) => balls(r, 'mains'),
  (r) => digits(r, 'mains'),
  (r) => seating(r, 'mains'),
]

/** One case at a level, with both counts; the caller drops any where they disagree. */
export function makeCase(rng: Rng, level: PncLevel): PncCase {
  return rng.pick(level === 'pre' ? PRE_MAKERS : MAINS_MAKERS)(rng)
}

let uid = 0

function toMcq(rng: Rng, c: PncCase, level: PncLevel): MCQQuestion {
  const correct = fmt(c.answer)
  const wrong = [...c.wrong.filter((x) => Number.isInteger(x) && x > 0 && x !== c.answer).map(fmt), ...numericDistractors(rng, c.answer, { count: 6 }).map((s) => fmt(Number(s)))]
  const built = buildOptions(rng, correct, wrong, { sort: 'asc', noneProb: 0.1 })
  const display = built.options
  const correctText = display[built.answer]
  return {
    id: `pnc-${level}-${++uid}-${c.kind}`,
    instruction: `Permutation & Combination · ${level === 'pre' ? 'Pre' : 'Mains'}`,
    term: c.stem,
    termSmall: true,
    noPronounce: true,
    correctMeaning: correctText,
    options: display,
    hint: c.hint,
    explanation: `${c.steps.join('\n')}\n${answerLine(built, correct)}`,
  }
}

export function generatePncCases(level: PncChoice, n: number, seed = randomSeed()): MCQQuestion[] {
  const rng = createRng(seed)
  const out: MCQQuestion[] = []
  const seen = new Set<string>()
  for (let i = 0; out.length < n && i < n * 10; i++) {
    const lvl: PncLevel = level === 'mixed' ? (rng.chance(0.5) ? 'pre' : 'mains') : level
    const c = makeCase(rng, lvl)
    if (c.answer !== c.brute || seen.has(c.stem)) continue
    seen.add(c.stem)
    out.push(toMcq(rng, c, lvl))
  }
  return out
}
