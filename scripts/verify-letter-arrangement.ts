// Verification for the Letter Arrangement game.  Run:  npx tsx scripts/verify-letter-arrangement.ts   (RUNS=n to change the number of runs)
//
// Every answer is re-derived a second way: the question TEXT is parsed back and the new word is built letter by letter
// (counting letters for the sort rules, position arithmetic for the swaps), not by the generator's code.
import { createRng } from '../src/lib/mocks/rng'
import { generateArrangementQuestions, type ArrDifficulty, type ArrType } from '../src/lib/letterArrangement'

const RUNS = Number(process.env.RUNS ?? 300)
let failures = 0
let checked = 0
const fail = (msg: string) => {
  failures++
  if (failures <= 30) console.error('FAIL', msg)
}

function expected(stem: string): string | null {
  const m = stem.match(/^In the word '([A-Z]+)', if (.+), what will be the new word\?$/)
  if (!m) return null
  const word = m[1]
  const rule = m[2]
  const n = word.length
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  if (rule === 'the letters are arranged in reverse alphabetical order (Z to A) within the word' || rule === 'the letters are arranged in alphabetical order (A to Z) within the word') {
    const order = rule.includes('reverse') ? A.split('').reverse() : A.split('')
    let out = ''
    for (const c of order) out += c.repeat(word.split(c).length - 1) // every copy of this letter, then the next letter
    return out
  }
  if (rule === 'the first and second letters are interchanged, the third and fourth letters are interchanged and so on') {
    let out = ''
    for (let i = 0; i < n; i++) out += i % 2 === 0 ? (i + 1 < n ? word[i + 1] : word[i]) : word[i - 1]
    return out
  }
  if (rule === 'the first letter is interchanged with the last letter, the second letter is interchanged with the second last letter and so on') {
    let out = ''
    for (let i = 0; i < n; i++) out += word[n - 1 - i]
    return out
  }
  return null
}

const LEVELS: ArrDifficulty[] = ['easy', 'medium', 'hard', 'mixed']
const TYPES: ArrType[] = ['mixed', 'sort', 'pairs', 'ends']
const rules = new Set<string>()
const lengths = new Set<number>()
let odd = 0

for (let r = 0; r < RUNS; r++) {
  const difficulty = LEVELS[r % 4]
  const type = TYPES[(r >> 2) % TYPES.length]
  const qs = generateArrangementQuestions(difficulty, type, 12, createRng(7000 + r))
  const words = new Set<string>()
  for (const q of qs) {
    checked++
    const tag = `[${difficulty}/${type}] ${q.word}`
    rules.add(q.rule)
    lengths.add(q.word.length)
    if (q.word.length % 2) odd++
    if (words.has(q.word)) fail(`${tag}: word repeated in one session`)
    words.add(q.word)
    if (!/^[A-Z]{5,12}$/.test(q.word) || !/^[A-Z]+$/.test(q.answer)) fail(`${tag}: bad word or answer`)
    if (q.answer.length !== q.word.length) fail(`${tag}: answer length ${q.answer.length}`)
    if ([...q.answer].sort().join('') !== [...q.word].sort().join('')) fail(`${tag}: answer ${q.answer} is not made of the same letters`)
    if (q.answer === q.word) fail(`${tag}: the rule changes nothing`)
    if (type !== 'mixed' && !q.rule.toLowerCase().startsWith(type)) fail(`${tag}: rule ${q.rule} for type ${type}`)
    if (!q.stem.includes(q.ruleText)) fail(`${tag}: stem does not state the rule`)
    const want = expected(q.stem)
    if (want === null) fail(`${tag}: could not read the question: ${q.stem}`)
    else if (q.answer !== want) fail(`${tag} (${q.ruleText}): game says ${q.answer}, recount says ${want}`)
    if (!q.hint || !q.explanation.includes(q.answer)) fail(`${tag}: missing hint, or explanation does not reach the answer`)
  }
}

if (rules.size !== 4) fail(`only saw rules: ${[...rules].join(',')}`)
if (!odd) fail('no odd-length words seen')
console.log(`${checked} questions checked over ${RUNS} runs; rules ${[...rules].join('/')}; word lengths ${[...lengths].sort((a, b) => a - b).join(',')}; ${odd} odd-length.`)
if (failures) {
  console.error(`${failures} failure(s)`)
  process.exit(1)
}
console.log('OK')
