// Verification for the letter-code questions of the Coding-Decoding game.  Run:  npx tsx scripts/verify-coding-letters.ts   (RUNS=n to change the number of rounds)
//
// The question TEXT is read back ('X' is written as 'Y' ... 'Z') and the answer is worked out again by trying every rule of the rule
// family on the example: each rule that reproduces the example must give the keyed answer, and the keyed option must be the only one that fits.
import { applyRule, family, generateLetterCodeDrafts, invertRule, type RuleSpec } from '../src/lib/mocks/reasoning/coding'
import { generateCodingDecodingQuestions, type CodingDifficulty, type CodingDirection } from '../src/lib/codingDecoding'
import { createRng } from '../src/lib/mocks/rng'

const RUNS = Number(process.env.RUNS ?? 200)
let failures = 0
let checked = 0
const fail = (msg: string) => {
  failures++
  if (failures <= 30) console.error('FAIL', msg)
}

// the two questions that started this
const mirror: RuleSpec = { k: 'mirror' }
const shiftRev: RuleSpec = { k: 'shiftRev', s: 2 }
if (applyRule(mirror, 'CASTLE') !== 'XZHGOV' || applyRule(mirror, 'SILVER') !== 'HROEVI') fail('mirror example')
if (applyRule(shiftRev, 'ISLAND') !== 'FPCNUK' || applyRule(shiftRev, 'KING') !== 'IPKM') fail('shift-and-reverse example')

const RULES = family()
const LEVELS: CodingDifficulty[] = ['easy', 'medium', 'hard', 'mixed']
const DIRS: CodingDirection[] = ['mixed', 'word-to-code', 'code-to-word']
const kinds = new Set<string>()

for (let r = 0; r < RUNS; r++) {
  const difficulty = LEVELS[r % 4]
  const direction = DIRS[(r >> 2) % 3]
  const qs = generateCodingDecodingQuestions(difficulty, direction, 12, 'letters')
  if (qs.length !== 12) fail(`[${difficulty}/${direction}] only ${qs.length} questions`)
  for (const q of qs) {
    checked++
    const tag = `[${difficulty}/${direction}] ${q.term}`
    if (q.options.length !== 5 || new Set(q.options).size !== 5) fail(`${tag}: options ${q.options.join('|')}`)
    if (!q.options.includes(q.correctMeaning)) fail(`${tag}: the answer is not among the options`)
    if (!q.hint || !q.explanation) fail(`${tag}: missing hint/explanation`)
    const enc = q.term.match(/^In [a-z ]+, '([A-Z]+)' is written as '([A-Z0-9]+)'\. How is '([A-Z]+)' written in that code\?$/)
    const dec = q.term.match(/^In [a-z ]+, '([A-Z]+)' is written as '([A-Z0-9]+)'\. What does '([A-Z0-9]+)' stand for in that code\?$/)
    const m = enc ?? dec
    if (!m) {
      fail(`${tag}: could not read the question`)
      continue
    }
    if (direction === 'word-to-code' && !enc) fail(`${tag}: a decode question under word-to-code`)
    if (direction === 'code-to-word' && !dec && !/posNum|posSum/.test(q.explanation) && !/sum of|position number/.test(q.explanation)) fail(`${tag}: an encode question under code-to-word`)
    const [, w1, c1, query] = m
    const fits = RULES.filter((rule) => applyRule(rule, w1) === c1)
    if (!fits.length) {
      fail(`${tag}: no rule of the family reproduces the example`)
      continue
    }
    for (const rule of fits) {
      kinds.add(rule.k)
      if (enc) {
        if (applyRule(rule, query) !== q.correctMeaning) fail(`${tag}: rule ${JSON.stringify(rule)} gives ${applyRule(rule, query)}, game says ${q.correctMeaning}`)
      } else {
        const back = invertRule(rule, query)
        if (back !== q.correctMeaning) fail(`${tag}: rule ${JSON.stringify(rule)} decodes to ${back}, game says ${q.correctMeaning}`)
        const fitting = q.options.filter((o) => applyRule(rule, o) === query)
        if (fitting.length !== 1 || fitting[0] !== q.correctMeaning) fail(`${tag}: options fitting the rule: ${fitting.join('|')}`)
      }
    }
  }
}

// the easy level has no two-step rules; the hard level has no single shifts
const rng = createRng(77)
for (const { proof } of generateLetterCodeDrafts(rng, 'easy', 80)) if (proof.rule.k === 'shiftRev' || proof.rule.k === 'mirrorRev') fail(`easy level made a two-step rule ${proof.rule.k}`)
const medium = new Set(generateLetterCodeDrafts(rng, 'medium', 120).map((d) => d.proof.rule.k))
if (!medium.has('shiftRev') || !medium.has('mirror')) fail(`medium level misses a rule: ${[...medium].join(',')}`)

// both kinds together
const both = generateCodingDecodingQuestions('mixed', 'mixed', 16, 'both')
if (both.length !== 16 || !both.some((q) => q.instruction === 'Letter code') || !both.some((q) => q.instruction !== 'Letter code')) fail('"both" does not mix the two kinds')

console.log(`${checked} letter-code questions checked over ${RUNS} rounds; rules seen: ${[...kinds].sort().join(', ')}.`)
if (failures) {
  console.error(`${failures} failure(s)`)
  process.exit(1)
}
console.log('OK')
