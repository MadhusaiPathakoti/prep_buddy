// Verification for the "Which word can be formed using only the letters of …" questions of the Meaningful Words game.
// Run:  npx tsx scripts/verify-within-words.ts   (RUNS=n for more rounds)
//
// Each question is read back from its TEXT: the long word, then the five options. A word can be formed when, letter by letter, it needs no more
// copies than the long word has — checked here by deleting the option's letters one at a time from the long word (a different method from the
// game's letter counting). Exactly one option may pass, and it must be the game's answer; every option must be a real word on the list; the
// harder levels must make the wrong options close misses.
import { WITHIN_WORDS } from '../src/data/withinWords'
import { createRng } from '../src/lib/mocks/rng'
import { generateWordFormQuestions, type WordFormDifficulty } from '../src/lib/meaningfulWords'

const RUNS = Number(process.env.RUNS ?? 150)
let failures = 0
let checked = 0
const fail = (msg: string) => {
  failures++
  if (failures <= 30) console.error('FAIL', msg)
}

/** letters of `word` that cannot be taken out of `source` (deleting one copy at a time) */
function missing(word: string, source: string): number {
  const left = source.split('')
  let lacking = 0
  for (const c of word) {
    const i = left.indexOf(c)
    if (i < 0) lacking++
    else left.splice(i, 1)
  }
  return lacking
}

// the exam question that started this
{
  const opts = ['CELIBATES', 'CELIBATICS', 'SEATBACK', 'KICKBACK', 'BACKLIST']
  const ok = opts.filter((o) => missing(o, 'BACKTICKLES') === 0)
  if (ok.join() !== 'BACKLIST') fail(`exam question: ${ok.join()} can be formed, expected only BACKLIST`)
}

const listed = new Set(WITHIN_WORDS)
for (const w of WITHIN_WORDS) if (!/^[A-Z]{5,10}$/.test(w)) fail(`list: "${w}" is not 5-10 capital letters`)

const LEVELS: WordFormDifficulty[] = ['easy', 'medium', 'hard', 'mixed']
for (let run = 0; run < RUNS; run++) {
  const level = LEVELS[run % 4]
  const qs = generateWordFormQuestions(level, 'within', 10, createRng(5500 + run))
  const seen = new Set<string>()
  if (qs.length !== 10) fail(`[${level}] ${qs.length} questions`)
  for (const q of qs) {
    checked++
    const tag = `[${level}] ${q.stem}`
    const m = q.stem.match(/^Which of the following words can be formed using only the letters of the word ([A-Z]+)\?$/)
    if (!m) {
      fail(`${tag}: cannot read the question`)
      continue
    }
    const source = m[1]
    if (q.kind !== 'within') fail(`${tag}: wrong kind ${q.kind}`)
    if (!listed.has(source)) fail(`${tag}: ${source} is not a listed word`)
    if (seen.has(source + q.options[q.answer])) fail(`${tag}: repeated in one session`)
    seen.add(source + q.options[q.answer])
    if (q.options.length !== 5 || new Set(q.options).size !== 5) fail(`${tag}: options ${q.options.join('|')}`)
    if (q.options.some((o) => !listed.has(o) || o === source)) fail(`${tag}: an option is not a real listed word (or is the word itself): ${q.options.join('|')}`)
    const ok = q.options.filter((o) => missing(o, source) === 0)
    if (ok.length !== 1 || ok[0] !== q.options[q.answer]) fail(`${tag}: ${ok.length} option(s) can be formed (${ok.join(', ')}); game says ${q.options[q.answer]}`)
    const short = q.options.filter((o) => o !== q.options[q.answer]).map((o) => missing(o, source))
    if (level === 'hard' && short.some((s) => s !== 1)) fail(`${tag}: hard level has a wrong option that is not exactly one letter short: ${short.join()}`)
    if (level === 'medium' && short.some((s) => s > 2)) fail(`${tag}: medium level has a wrong option more than two letters short: ${short.join()}`)
    const lens = q.options.map((o) => o.length)
    if (Math.max(...lens) - Math.min(...lens) > 2) fail(`${tag}: option lengths differ too much: ${lens.join()}`)
    if (!q.explanation.includes(`${q.options[q.answer]} uses only those letters`) || !q.hint) fail(`${tag}: missing explanation / hint`)
    for (const o of q.options) if (o !== q.options[q.answer] && !q.explanation.includes(`${o} needs`)) fail(`${tag}: no reason is given for ${o}`)
  }
}

console.log(`${checked} questions checked over ${RUNS} sessions; ${WITHIN_WORDS.length} words in the list.`)
if (failures) {
  console.error(`${failures} failure(s)`)
  process.exit(1)
}
console.log('OK')
