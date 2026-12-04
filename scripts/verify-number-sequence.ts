// Verification for the Number Sequence questions.  Run:  npx tsx scripts/verify-number-sequence.ts   (RUNS=n to change the number of rounds)
//
// Every answer is recomputed from the question TEXT with code that does not share anything with the generator: the change is read back and
// carried out on the printed row, kinds of number are judged by their own tests, and neighbours are looked at with three flag arrays.
import { createRng } from '../src/lib/mocks/rng'
import { generateSequenceSets, type SeqDifficulty, type SeqQType } from '../src/lib/numberSequence'

const RUNS = Number(process.env.RUNS ?? 240)
let failures = 0
let checked = 0
const fail = (msg: string) => {
  failures++
  if (failures <= 30) console.error('FAIL', msg)
}

const WORD: Record<string, number> = { third: 3, fourth: 4, fifth: 5 }
const prime = (v: number) => {
  if (v < 2) return false
  for (let d = 2; d < v; d++) if (v % d === 0) return false
  return true
}
const square = (v: number) => [1, 4, 9, 16, 25, 36, 49, 64, 81, 100].includes(v)

/** "even numbers less than 6", "odd numbers", "perfect squares", "multiples of 3", "numbers greater than 6" → a test */
function kind(phrase: string): ((v: number) => boolean) | null {
  const m = phrase.match(/^(even numbers?|odd numbers?|prime numbers?|numbers?|perfect squares?|multiples? of 3)(?: less than (\d+))?(?: greater than (\d+))?$/)
  if (!m) return null
  const base = m[1].replace(/s$/, '').replace('numbers', 'number').replace('squares', 'square').replace('multiples', 'multiple')
  const lt = m[2] === undefined ? Infinity : Number(m[2])
  const gt = m[3] === undefined ? -Infinity : Number(m[3])
  const test: Record<string, (v: number) => boolean> = {
    'even number': (v) => v % 2 === 0,
    'odd number': (v) => v % 2 !== 0,
    'prime number': prime,
    number: () => true,
    'perfect square': square,
    'multiple of 3': (v) => v % 3 === 0,
  }
  const t = test[base]
  return t ? (v) => t(v) && v < lt && v > gt : null
}

function change(row: number[], sentence: string): number[] | null {
  let m: RegExpMatchArray | null
  if ((m = sentence.match(/^(\d+) is (added to|subtracted from) all the (.+)$/))) {
    const t = kind(m[3])
    if (!t) return null
    return row.map((v) => (t(v) ? (m![2] === 'added to' ? v + Number(m![1]) : v - Number(m![1])) : v))
  }
  if ((m = sentence.match(/^every (third|fourth|fifth) digit starting from the (left|right) end of the series is dropped$/))) {
    const k = WORD[m[1]]
    const places = m[2] === 'left' ? row.map((_, i) => i + 1) : row.map((_, i) => row.length - i)
    return row.filter((_, i) => places[i] % k !== 0)
  }
  if ((m = sentence.match(/^all the numbers in the sequence are arranged in (ascending|descending) order from left to right$/))) return [...row].sort((a, b) => (m![1] === 'ascending' ? a - b : b - a))
  if (sentence === 'the sequence is written in the reverse order') return [...row].reverse()
  if ((m = sentence.match(/^all the (.+) are dropped from the sequence$/))) {
    const t = kind(m[1])
    return t ? row.filter((v) => !t(v)) : null
  }
  return null
}

function answer(row: number[], ask: string): string | null {
  let m: RegExpMatchArray | null
  const art = '(?:an|a)'
  if ((m = ask.match(new RegExp(`^how many (.+?) are immediately followed as well as preceded by ${art} (.+?) in the (?:new )?sequence$`)))) {
    const [cur, side] = [kind(m[1]), kind(m[2])]
    if (!cur || !side) return null
    const C = row.map(cur)
    const S = row.map(side)
    return String(row.filter((_, i) => C[i] && i > 0 && S[i - 1] && i < row.length - 1 && S[i + 1]).length)
  }
  if ((m = ask.match(new RegExp(`^how many (.+?) are immediately preceded by ${art} (.+?) and immediately followed by ${art} (.+?) in the (?:new )?sequence$`)))) {
    const [cur, before, after] = [kind(m[1]), kind(m[2]), kind(m[3])]
    if (!cur || !before || !after) return null
    return String(row.filter((v, i) => cur(v) && i > 0 && before(row[i - 1]) && i < row.length - 1 && after(row[i + 1])).length)
  }
  if ((m = ask.match(new RegExp(`^how many (.+?) are immediately preceded by ${art} (.+?) in the (?:new )?sequence$`)))) {
    const [cur, before] = [kind(m[1]), kind(m[2])]
    return cur && before ? String(row.filter((v, i) => cur(v) && i > 0 && before(row[i - 1])).length) : null
  }
  if ((m = ask.match(new RegExp(`^how many (.+?) are immediately followed by ${art} (.+?) in the (?:new )?sequence$`)))) {
    const [cur, after] = [kind(m[1]), kind(m[2])]
    return cur && after ? String(row.filter((v, i) => cur(v) && i < row.length - 1 && after(row[i + 1])).length) : null
  }
  if ((m = ask.match(/^how many numbers are (.+?) in the new series$/)) || (m = ask.match(/^how many numbers are (.+?) in the series$/))) {
    const t = kind(m[1])
    return t ? String(row.filter(t).length) : null
  }
  if ((m = ask.match(/^which number is (\d+)(?:st|nd|rd|th) from the (left|right) end of the (?:new )?sequence$/))) {
    const n = Number(m[1])
    const v = m[2] === 'left' ? row[n - 1] : row[row.length - n]
    return v === undefined ? null : String(v)
  }
  if ((m = ask.match(/^what is the sum of the (\d+)(?:st|nd|rd|th) number from the left end and the (\d+)(?:st|nd|rd|th) number from the right end of the (?:new )?sequence$/))) {
    const x = row[Number(m[1]) - 1]
    const y = row[row.length - Number(m[2])]
    return x === undefined || y === undefined ? null : String(x + y)
  }
  if ((m = ask.match(/^how many (.+?) are there between the first (\d+) and the last (\d+) in the (?:new )?sequence$/))) {
    const t = m[1] === 'numbers' ? () => true : kind(m[1])
    if (!t) return null
    const i = row.findIndex((v) => v === Number(m![2]))
    const j = row.length - 1 - [...row].reverse().findIndex((v) => v === Number(m![3]))
    if (i < 0 || j >= row.length || j <= i) return null
    return String(row.slice(i + 1, j).filter(t).length)
  }
  return null
}

function expected(row: number[], stem: string): { now: number[]; value: string | null } | null {
  const body = stem.replace(/\?$/, '')
  const m = body.match(/^If (.+?), then (how many .+|which number .+|what is .+)$/)
  const now = m ? change(row, m[1]) : row
  if (!now) return null
  const ask = (m ? m[2] : body).replace(/^How many/, 'how many').replace(/^Which/, 'which').replace(/^What/, 'what')
  return { now, value: answer(now, ask) }
}

const LEVELS: SeqDifficulty[] = ['easy', 'medium', 'hard', 'mixed']
const TYPES: SeqQType[] = ['mixed', 'count', 'position', 'between', 'modified']
const shapes = new Set<string>()
const kinds: Record<string, number> = {}
const slots = [0, 0, 0, 0, 0]

for (let r = 0; r < RUNS; r++) {
  const level = LEVELS[r % 4]
  const type = TYPES[(r >> 2) % 5]
  const [set] = generateSequenceSets(level, type, 5, createRng(2200 + r))
  const tag0 = `[${level}/${type}] ${set.row.join(' ')}`
  if (set.row.some((v) => v < 1 || v > 9)) fail(`${tag0}: a number outside 1-9`)
  if (set.built.length !== 5) fail(`${tag0}: ${set.built.length} questions`)
  const stems = new Set<string>()
  for (const b of set.built) {
    checked++
    const tag = `${tag0} :: ${b.stem}`
    if (stems.has(b.stem)) fail(`${tag}: the same question twice in a set`)
    stems.add(b.stem)
    shapes.add(b.stem.replace(/\d+(st|nd|rd|th)?/g, 'N'))
    kinds[b.spec.ask.t] = (kinds[b.spec.ask.t] ?? 0) + 1
    if (b.options.length !== 5 || new Set(b.options).size !== 5) fail(`${tag}: options ${b.options.join('|')}`)
    if (!b.explanation || !b.hint) fail(`${tag}: missing explanation/hint`)
    const e = expected(set.row, b.stem)
    if (!e || e.value === null) {
      fail(`${tag}: could not read the question`)
      continue
    }
    const want = e.value === '0' ? 'None' : e.value
    const given = b.options[b.answer]
    if (given !== want && !(b.spec.ask.t === 'nth' || b.spec.ask.t === 'sum') ) fail(`${tag}: game says ${given}, recount says ${want} (new row ${e.now.join(' ')})`)
    if ((b.spec.ask.t === 'nth' || b.spec.ask.t === 'sum') && given !== e.value) fail(`${tag}: game says ${given}, recount says ${e.value} (new row ${e.now.join(' ')})`)
    slots[b.answer]++
    if (e.now.length < 12 || e.now.some((v) => v < 1)) fail(`${tag}: the new row is ${e.now.join(' ')}`)
    if (b.options.filter((o) => o === given).length !== 1) fail(`${tag}: the answer is not in the options exactly once`)
    const nums = b.options.map((o) => (o === 'None' ? 0 : Number(o)))
    if (nums.some((v, i, a) => i > 0 && v <= a[i - 1])) fail(`${tag}: options not increasing (${b.options.join('|')})`)
  }
}

console.log(`${checked} questions checked over ${RUNS} sets; ${shapes.size} wordings; kinds ${JSON.stringify(kinds)}.`)
console.log(`where the right answer sits (1st..5th option): ${slots.join(' / ')}`)
// the right option must not give itself away by position: every slot is used and none holds more than 40%
if (slots.some((n) => n === 0 || n > checked * 0.4)) fail(`answer positions are lopsided: ${slots.join(' / ')}`)
if (failures) {
  console.error(`${failures} failure(s)`)
  process.exit(1)
}
console.log('OK')
