// Verification for the "Letters of a word" questions of the Meaningful Words game.  Run:  npx tsx scripts/verify-pick-letters.ts   (RUNS=n for more rounds)
//
// Each question is read back from its TEXT (the word in quotes, the places, which letter is asked for), the letters at those places are taken
// again, and EVERY arrangement of them is tried against the app's word lists:
//   Y  — at least two arrangements are words on the lists;
//   X  — no arrangement is a word anywhere in the app (the four-letter list, the anagram sets, the synonym/antonym bank, the vocabulary bank);
//   one word — the only arrangement that is a word is the single word the game names, and the answer is its Nth letter.
import { ANAGRAM_FAMILIES } from '../src/data/anagramFamilies'
import { FOUR_LETTER_WORDS } from '../src/data/fourLetterWords'
import { PICK_SINGLE_WORDS } from '../src/data/pickSingleWords'
import { PICK_SOURCES } from '../src/data/pickLetterSources'
import { VOCAB_BANK } from '../src/data/vocabulary'
import { WORD_BANK } from '../src/data/wordBank'
import { createRng } from '../src/lib/mocks/rng'
import { generateWordFormQuestions, type WordFormDifficulty } from '../src/lib/meaningfulWords'

const RUNS = Number(process.env.RUNS ?? 120)
let failures = 0
let checked = 0
const fail = (msg: string) => {
  failures++
  if (failures <= 30) console.error('FAIL', msg)
}

const listed = new Set<string>([...FOUR_LETTER_WORDS, ...ANAGRAM_FAMILIES.flatMap((l) => l.split(' '))]) // words the game counts
const everywhere = new Set<string>(listed) // every word anywhere in the app
for (const e of WORD_BANK) if (/^[A-Za-z]+$/.test(e.word)) everywhere.add(e.word.toUpperCase())
for (const e of VOCAB_BANK) if (/^[A-Za-z]+$/.test(e.term)) everywhere.add(e.term.toUpperCase())
const sortKey = (w: string) => w.split('').sort().join('')

function permutations(s: string[]): string[] {
  if (s.length <= 1) return [s.join('')]
  const out: string[] = []
  s.forEach((c, i) => {
    if (s.indexOf(c) !== i) return
    for (const p of permutations([...s.slice(0, i), ...s.slice(i + 1)])) out.push(c + p)
  })
  return out
}

// ---- the short list of one-word letter sets
for (const w of PICK_SINGLE_WORDS) {
  if (!/^[A-Z]{4}$/.test(w)) fail(`single list: "${w}" is not four capital letters`)
  const others = permutations(w.split('')).filter((p) => p !== w && everywhere.has(p))
  if (others.length) fail(`single list: ${w} can be rearranged into ${others.join(', ')}`)
  if (!listed.has(w) && !everywhere.has(w)) {
    // a word the game itself does not list is fine, but it must at least be an ordinary word of the four-letter list
    fail(`single list: ${w} is not in the four-letter word list`)
  }
}
if (new Set(PICK_SINGLE_WORDS.map(sortKey)).size !== PICK_SINGLE_WORDS.length) fail('single list: two words share the same letters')
for (const s of PICK_SOURCES) if (!/^[A-Z]{6,9}$/.test(s)) fail(`source "${s}" is not 6-9 capital letters`)

// ---- the questions
const ORD: Record<string, number> = { '1st': 1, '2nd': 2, '3rd': 3, '4th': 4, '5th': 5, '6th': 6, '7th': 7, '8th': 8, '9th': 9 }
const NTH: Record<string, number> = { first: 1, second: 2, third: 3, fourth: 4, fifth: 5 }
const LEVELS: WordFormDifficulty[] = ['easy', 'medium', 'hard', 'mixed']
const tally = { X: 0, Y: 0, letter: 0 }

for (let run = 0; run < RUNS; run++) {
  const level = LEVELS[run % 4]
  const qs = generateWordFormQuestions(level, 'pick', 12, createRng(9100 + run)).filter((q) => q.kind === 'pick')
  if (qs.length !== 12) fail(`[${level}] only ${qs.length} questions`)
  const seen = new Set<string>()
  for (const q of qs) {
    checked++
    const tag = `[${level}] ${q.stem}`
    const m = q.stem.match(/^If it is possible to make a meaningful English word with the (.+) letters of the word “([A-Z]+)”, which of the following will be the (\w+) letter of that word\? If no such word can be made choose X as the answer and if more than one such word can be made choose Y as the answer\.$/)
    if (!m) {
      fail(`${tag}: cannot read the question`)
      continue
    }
    const places = m[1].split(/, | and /).map((p) => ORD[p])
    const source = m[2]
    const n = NTH[m[3]]
    if (places.some((p) => !p || p > source.length) || places.some((p, i) => i > 0 && p <= places[i - 1])) fail(`${tag}: bad places ${m[1]}`)
    if (!PICK_SOURCES.includes(source)) fail(`${tag}: ${source} is not a source word`)
    if (seen.has(m[1] + source)) fail(`${tag}: asked twice in one session`)
    seen.add(m[1] + source)
    if (!n || n > places.length) fail(`${tag}: asks for the ${m[3]} letter of a ${places.length}-letter word`)
    const letters = places.map((p) => source[p - 1])
    const arrangements = [...new Set(permutations(letters))]
    const real = arrangements.filter((p) => listed.has(p))
    const anywhere = arrangements.filter((p) => everywhere.has(p))

    const opts = q.options
    if (opts.length !== 5 || new Set(opts).size !== 5 || opts[3] !== 'X' || opts[4] !== 'Y') fail(`${tag}: options ${opts.join('|')}`)
    const letterOpts = opts.slice(0, 3)
    if (letterOpts.some((o) => !/^[A-Z]$/.test(o) || o === 'X' || o === 'Y') || letterOpts.join('') !== letterOpts.slice().sort().join('')) fail(`${tag}: letter options ${letterOpts.join('|')}`)
    const answer = q.options[q.answer]

    let want: string
    if (real.length >= 2) {
      want = 'Y'
      tally.Y++
    } else if (anywhere.length === 0 && !/[AEIOUY]/.test(letters.join(''))) {
      want = 'X'
      tally.X++
    } else {
      // exactly one word: the one the game names, and nothing else anywhere in the app
      const one = PICK_SINGLE_WORDS.find((w) => sortKey(w) === sortKey(letters.join('')))
      if (!one) {
        fail(`${tag}: letters ${letters.join('')} give ${real.length} listed word(s) and are not on the one-word list`)
        continue
      }
      if (anywhere.some((w) => w !== one)) fail(`${tag}: ${one} is not the only word: ${anywhere.join(', ')}`)
      want = one[n - 1]
      tally.letter++
      if (!letterOpts.includes(want)) fail(`${tag}: the answer ${want} is not among the options`)
    }
    if (answer !== want) fail(`${tag}: game says ${answer}, recount says ${want} (letters ${letters.join('')}: ${real.join(', ') || 'no listed word'})`)
    if (!q.explanation.includes(source) || !q.hint) fail(`${tag}: missing explanation / hint`)
  }
}

console.log(`${checked} questions checked over ${RUNS} sessions; answers: ${tally.letter} a letter, ${tally.Y} Y, ${tally.X} X.`)
if (!tally.X || !tally.Y || !tally.letter) fail('one of the three kinds of answer was never made')
if (failures) {
  console.error(`${failures} failure(s)`)
  process.exit(1)
}
console.log('OK')
