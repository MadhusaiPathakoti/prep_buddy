// Verification for the Digit Positions game.  Run:  npx tsx scripts/verify-digit-positions.ts   (RUNS=n to change the number of rounds)
//
// Each answer is recomputed from the question TEXT, by brute force: the sentence is parsed back, the rearranged number is built
// digit by digit, and numbers are formed by trying EVERY ordering of the chosen digits (the generator uses sorting rules instead).
import { createRng } from '../src/lib/mocks/rng'
import { generatePositionQuestions, type PositionDifficulty, type PositionQType } from '../src/lib/digitPositions'

const RUNS = Number(process.env.RUNS ?? 400)
let failures = 0
let checked = 0
const fail = (msg: string) => {
  failures++
  if (failures <= 30) console.error('FAIL', msg)
}

const ORD = (s: string) => Number(s.replace(/(st|nd|rd|th)$/, ''))
const WORD: Record<string, number> = { two: 2, three: 3, four: 4, five: 5 }

function permutations(d: number[]): number[][] {
  if (d.length <= 1) return [d]
  return d.flatMap((x, i) => permutations([...d.slice(0, i), ...d.slice(i + 1)]).map((p) => [x, ...p]))
}

/** every k-digit number (no leading zero) that can be made from the digits, each distinct value once, in increasing order */
const allNumbers = (d: number[]): number[] =>
  [...new Set(permutations(d).filter((p) => p[0] !== 0).map((p) => Number(p.join(''))))].sort((a, b) => a - b)

function expected(stem: string): string | null {
  const m = stem.match(/^If (.+), then (.+)\?$/)
  if (!m) return null
  const sc = m[1].match(/^the digits (?:of the number '(\d+)' are arranged in (ascending|descending) order within the number|at the (odd|even) positions of the number '(\d+)' are arranged among themselves in (ascending|descending) order, while the other digits stay where they are)$/)
  if (!sc) return null
  const digits = (sc[1] ?? sc[4]).split('').map(Number)
  const order = sc[2] ?? sc[5]
  const scope = sc[3] ?? 'all'
  if (new Set(digits).size !== digits.length) return null
  // the new number, built one place at a time
  const now = digits.slice()
  const idx = digits.map((_, i) => i).filter((i) => scope === 'all' || (scope === 'odd' ? i % 2 === 0 : i % 2 === 1))
  const vals = idx.map((i) => digits[i])
  const asc = order === 'ascending'
  for (const [k, i] of idx.entries()) {
    // k-th smallest (or largest) of the digits being arranged
    const rank = vals.slice().sort((a, b) => (asc ? a - b : b - a))
    now[i] = rank[k]
  }
  const ask = m[2]
  let q: RegExpMatchArray | null
  if ((q = ask.match(/^how many digits remain at the same position as in the original number$/))) return String(digits.filter((d, i) => d === now[i]).length)
  if ((q = ask.match(/^what is the sum of the digits that remain at the same position as in the original number$/))) return String(digits.reduce((s, d, i) => s + (d === now[i] ? d : 0), 0))
  q = ask.match(/^(?:which of the following is the (smallest|largest|second smallest|second largest)|what is the difference between the largest and the smallest) (\w+)-digit numbers? that can be formed using the digits at the (.+) position from the (left|right) end$/)
  if (!q) return null
  const k = WORD[q[2]]
  const positions = q[3].split(/,\s*(?:and\s+)?|\s+and\s+/).map(ORD)
  if (positions.length !== k || new Set(positions).size !== k || positions.some((p) => p < 1 || p > now.length)) return null
  const places = positions.map((p) => (q![4] === 'left' ? p - 1 : now.length - p))
  const chosen = places.map((i) => now[i])
  if (chosen.includes(0)) return 'ZERO' // such questions are never produced
  const nums = allNumbers(chosen)
  if (q[1] === undefined) return String(nums[nums.length - 1] - nums[0])
  const want = q[1]
  return String(want === 'smallest' ? nums[0] : want === 'largest' ? nums[nums.length - 1] : want === 'second smallest' ? nums[1] : nums[nums.length - 2])
}

const LEVELS: PositionDifficulty[] = ['easy', 'medium', 'hard', 'mixed']
const TYPES: PositionQType[] = ['mixed', 'form', 'same']
const shapes = new Set<string>()
const kinds = new Map<string, number>()

for (let r = 0; r < RUNS; r++) {
  const level = LEVELS[r % 4]
  const type = TYPES[(r >> 2) % 3]
  const qs = generatePositionQuestions(level, type, 12, createRng(8100 + r))
  const numbers = new Set<string>()
  for (const q of qs) {
    checked++
    const tag = `[${level}/${type}] ${q.stem}`
    const num = q.spec.digits.join('')
    if (numbers.has(num)) fail(`${tag}: number repeated within a session`)
    numbers.add(num)
    shapes.add(q.stem.replace(/'\d+'/, 'N').replace(/(\d+)(st|nd|rd|th)(?:,| and)?/g, 'P').replace(/\b(four|three|two)\b/, 'k'))
    kinds.set(q.spec.ask.t === 'form' ? q.spec.ask.kind : `same ${q.spec.ask.what}`, (kinds.get(q.spec.ask.t === 'form' ? q.spec.ask.kind : `same ${q.spec.ask.what}`) ?? 0) + 1)
    if (q.options.length !== 5 || new Set(q.options).size !== 5) fail(`${tag}: options ${q.options.join('|')}`)
    if (q.options.some((o, i, a) => i > 0 && Number(o) <= Number(a[i - 1]))) fail(`${tag}: options not increasing ${q.options.join('|')}`)
    if (!q.explanation || !q.hint) fail(`${tag}: missing explanation/hint`)
    const want = expected(q.stem)
    if (want === null) fail(`${tag}: could not read the question`)
    else if (q.options[q.answer] !== want) fail(`${tag}: game says ${q.options[q.answer]}, brute force says ${want}`)
    // every wrong option must really be wrong (the options are distinct and only one equals the answer)
    if (q.options.filter((o) => o === want).length !== 1) fail(`${tag}: the right answer ${want} is not among the options exactly once (${q.options.join('|')})`)
    // numbers formed must have the right number of digits
    if (q.spec.ask.t === 'form' && q.spec.ask.kind !== 'difference' && q.options.some((o) => o.length !== (q.spec.ask as { k: number }).k)) fail(`${tag}: an option has the wrong number of digits (${q.options.join('|')})`)
  }
}

console.log(`${checked} questions checked over ${RUNS} rounds; ${shapes.size} wordings; kinds: ${[...kinds].map(([k, v]) => `${k} ${v}`).join(', ')}.`)
if (failures) {
  console.error(`${failures} failure(s)`)
  process.exit(1)
}
console.log('OK')
