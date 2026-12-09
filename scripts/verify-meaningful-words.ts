// Verification for the Meaningful Words game.  Run:  npx tsx scripts/verify-meaningful-words.ts   (RUNS=n to change the number of rounds)
//
// 1. The word list: every line is a set of anagrams (the same letters), all words are upper-case letters, and no word and no set of letters
//    appears twice, so a word can never be counted in two different questions' lists.
// 2. Every question is recomputed from its TEXT: the letters are read back, EVERY permutation of them is tried against the word list, and the
//    number of words (or the one option that uses exactly those letters) must be the game's answer. The step-by-step groups must hold exactly
//    the different arrangements of the letters, split by first letter, with the same words marked.
import { ANAGRAM_FAMILIES } from '../src/data/anagramFamilies'
import { createRng } from '../src/lib/mocks/rng'
import { generateWordFormQuestions, type WordFormDifficulty, type WordFormType } from '../src/lib/meaningfulWords'

const RUNS = Number(process.env.RUNS ?? 200)
let failures = 0
let checked = 0
const fail = (msg: string) => {
  failures++
  if (failures <= 30) console.error('FAIL', msg)
}

// ---- 1. the list
const allWords = new Set<string>()
const keys = new Set<string>()
for (const line of ANAGRAM_FAMILIES) {
  const words = line.split(' ')
  const key = words[0].split('').sort().join('')
  if (words.length < 2) fail(`"${line}": a set needs at least two words`)
  for (const w of words) {
    if (!/^[A-Z]{3,6}$/.test(w)) fail(`"${w}" is not 3-6 capital letters`)
    if (w.split('').sort().join('') !== key) fail(`"${w}" is not an anagram of ${words[0]}`)
    if (allWords.has(w)) fail(`"${w}" is listed twice`)
    allWords.add(w)
  }
  if (new Set(words).size !== words.length) fail(`"${line}" repeats a word`)
  if (keys.has(key)) fail(`the letters ${key} are listed in two sets`)
  keys.add(key)
}

// ---- 2. the questions
function permutations(s: string[]): string[] {
  if (s.length <= 1) return [s.join('')]
  const out: string[] = []
  s.forEach((c, i) => {
    for (const p of permutations([...s.slice(0, i), ...s.slice(i + 1)])) out.push(c + p)
  })
  return out
}

function readLetters(text: string): string[] | null {
  const m = text.match(/the letters ([A-Z](?:, [A-Z])*(?: and [A-Z])?)/)
  if (!m) return null
  return m[1].split(/, | and /)
}

const LEVELS: WordFormDifficulty[] = ['easy', 'medium', 'hard', 'mixed']
const TYPES: WordFormType[] = ['mixed', 'count', 'which']
const kinds = { count: 0, which: 0, pick: 0, within: 0 }

for (let r = 0; r < RUNS; r++) {
  const level = LEVELS[r % 4]
  const type = TYPES[(r >> 2) % 3]
  const qs = generateWordFormQuestions(level, type, 10, createRng(4400 + r))
  const seen = new Set<string>()
  for (const q of qs) {
    checked++
    kinds[q.kind]++
    if (q.kind === 'pick' || q.kind === 'within') continue // the "letters of a word" questions are checked by scripts/verify-pick-letters.ts
    const tag = `[${level}/${type}] ${q.stem}`
    const letters = readLetters(q.stem)
    if (!letters) {
      fail(`${tag}: cannot read the letters`)
      continue
    }
    const key = `${q.kind}:${letters.slice().sort().join('')}`
    if (seen.has(key)) fail(`${tag}: the same letters were asked twice in one session`)
    seen.add(key)
    if (q.options.length !== 5 || new Set(q.options).size !== 5) fail(`${tag}: options ${q.options.join('|')}`)
    const meaningful = [...new Set(permutations(letters))].filter((p) => allWords.has(p)).sort()

    if (q.kind === 'count') {
      if (String(meaningful.length) !== q.options[q.answer]) fail(`${tag}: game says ${q.options[q.answer]}, trying every arrangement gives ${meaningful.length} (${meaningful.join(', ')})`)
      if (q.options.some((o, i, a) => i > 0 && Number(o) <= Number(a[i - 1]))) fail(`${tag}: count options not increasing`)
    } else {
      // exactly one option uses exactly the given letters and is a word
      const fits = q.options.filter((o) => o.split('').sort().join('') === letters.slice().sort().join(''))
      if (fits.length !== 1 || fits[0] !== q.options[q.answer]) fail(`${tag}: ${fits.length} options use exactly those letters (${fits.join(', ')}); game says ${q.options[q.answer]}`)
      if (!meaningful.includes(q.options[q.answer])) fail(`${tag}: the right option is not a word on the list`)
      if (q.options.some((o) => !allWords.has(o))) fail(`${tag}: an option is not a word on the list`)
    }

    // the step-by-step groups
    const ex = q.explain as NonNullable<typeof q.explain>
    const all = [...new Set(permutations(letters))].sort()
    if (ex.total !== all.length) fail(`${tag}: ${ex.total} arrangements shown, ${all.length} exist`)
    const flat = ex.groups.flatMap((g) => g.arrangements).sort()
    if (flat.join() !== all.join()) fail(`${tag}: the groups do not hold exactly the arrangements`)
    for (const g of ex.groups) {
      if (g.arrangements.some((a) => a[0] !== g.first)) fail(`${tag}: group ${g.first} holds an arrangement starting with another letter`)
      if (g.words.join() !== g.arrangements.filter((a) => allWords.has(a)).join()) fail(`${tag}: group ${g.first} marks the wrong words`)
    }
    if (ex.words.join() !== meaningful.join()) fail(`${tag}: the words listed (${ex.words.join(', ')}) differ from ${meaningful.join(', ')}`)
  }
}

console.log(`${ANAGRAM_FAMILIES.length} sets / ${allWords.size} words in the list; ${checked} questions checked over ${RUNS} rounds (${kinds.count} count, ${kinds.which} which-word, ${kinds.pick} letters-of-a-word, checked separately).`)
if (failures) {
  console.error(`${failures} failure(s)`)
  process.exit(1)
}
console.log('OK')
