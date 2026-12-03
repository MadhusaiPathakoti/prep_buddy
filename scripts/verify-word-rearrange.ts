// Verification for the Word Rearrangement game.  Run:  npx tsx scripts/verify-word-rearrange.ts   (RUNS=n to change the number of rounds)
//
// Each answer is recomputed from the question TEXT with a different method from the generator: the rearrangement sentence is read back
// and carried out literally (swapping letters place by place, slicing blocks), and neighbour questions are counted on a string of
// V / C with look-behind / look-ahead patterns. The step-by-step frames are checked against the same recount.
import { createRng } from '../src/lib/mocks/rng'
import { generateWordQuestions, type WordDifficulty, type WordQType } from '../src/lib/wordRearrange'

const RUNS = Number(process.env.RUNS ?? 300)
let failures = 0
let checked = 0
const fail = (msg: string) => {
  failures++
  if (failures <= 30) console.error('FAIL', msg)
}

function carryOut(word: string, sentence: string): string | null {
  const w = word.split('')
  const n = w.length
  let m: RegExpMatchArray | null
  if (sentence.startsWith('the first letter is interchanged with the last letter, the second letter is interchanged with the second last letter and so on')) {
    for (let i = 0; i < Math.floor(n / 2); i++) [w[i], w[n - 1 - i]] = [w[n - 1 - i], w[i]]
    return w.join('')
  }
  if (sentence.startsWith('the first and second letters are interchanged, the third and fourth letters are interchanged and so on')) {
    const odd = sentence.endsWith('while the last letter stays where it is')
    if (odd !== (n % 2 === 1)) return null
    for (let i = 0; i + 1 < n; i += 2) [w[i], w[i + 1]] = [w[i + 1], w[i]]
    return w.join('')
  }
  if ((m = sentence.match(/^the first (\d+) letters and the last (\d+) letters are interchanged as two blocks(, the middle letter staying where it is)?$/))) {
    const k = Number(m[1])
    if (k !== Number(m[2]) || 2 * k + (m[3] ? 1 : 0) !== n) return null
    return word.slice(n - k) + word.slice(k, n - k) + word.slice(0, k)
  }
  if (sentence === 'the letters are arranged in alphabetical order (A to Z) within the word') return w.sort((a, b) => a.localeCompare(b)).join('')
  if (sentence === 'the letters are arranged in reverse alphabetical order (Z to A) within the word') return w.sort((a, b) => b.localeCompare(a)).join('')
  if ((m = sentence.match(/^the last (\d+) letters are moved to the front, keeping their order$/))) return word.slice(n - Number(m[1])) + word.slice(0, n - Number(m[1]))
  return null
}

const kind = (s: string) => (s === 'vowel' ? 'V' : 'C')

function expected(stem: string): { text: string; answer: string } | null {
  const m = stem.match(/^In the word '([A-Z]+)', if (.+), then (.+)\?$/)
  if (!m) return null
  const word = m[1]
  if (word.includes('Y')) return null
  let text = word
  for (const part of m[2].split(', and then ')) {
    const next = carryOut(text, part)
    if (next === null) return null
    text = next
  }
  const ask = m[3]
  let q: RegExpMatchArray | null
  if ((q = ask.match(/^which letter will be (\d+)(?:st|nd|rd|th) from the (left|right) end of the new word$/))) {
    const n = Number(q[1])
    return { text, answer: q[2] === 'left' ? text[n - 1] : text[text.length - n] }
  }
  if (ask === 'how many letters will remain at the same position as in the original word') return { text, answer: String(text.split('').filter((c, i) => c === word[i]).length) }
  const cls = text.replace(/[A-Z]/g, (c) => ('AEIOU'.includes(c) ? 'V' : 'C'))
  if ((q = ask.match(/^how many (consonant|vowel)s will be immediately (preceded|followed) by (?:another |a )(consonant|vowel)$/))) {
    const [t, o] = [kind(q[1]), kind(q[3])]
    return { text, answer: String([...cls.matchAll(new RegExp(q[2] === 'preceded' ? `(?<=${o})${t}` : `${t}(?=${o})`, 'g'))].length) }
  }
  if ((q = ask.match(/^how many (consonant|vowel)s will be immediately preceded by (?:another |a )(consonant|vowel) and immediately followed by (?:another |a )(consonant|vowel)$/))) {
    return { text, answer: String([...cls.matchAll(new RegExp(`(?<=${kind(q[2])})${kind(q[1])}(?=${kind(q[3])})`, 'g'))].length) }
  }
  return null
}

const LEVELS: WordDifficulty[] = ['easy', 'medium', 'hard', 'mixed']
const TYPES: WordQType[] = ['mixed', 'adj', 'nth', 'same']
const shapes = new Set<string>()
const kinds = { adj: 0, nth: 0, same: 0 }

for (let r = 0; r < RUNS; r++) {
  const level = LEVELS[r % 4]
  const type = TYPES[(r >> 2) % 4]
  const qs = generateWordQuestions(level, type, 8, createRng(6100 + r))
  const words = new Set<string>()
  for (const q of qs) {
    checked++
    const tag = `[${level}/${type}] ${q.stem}`
    kinds[q.spec.ask.t]++
    shapes.add(q.stem.replace(/'[A-Z]+'/, 'W').replace(/\d+/g, 'N'))
    if (words.has(q.spec.word)) fail(`${tag}: word repeated within a session`)
    words.add(q.spec.word)
    if (q.options.length !== 5 || new Set(q.options).size !== 5) fail(`${tag}: options ${q.options.join('|')}`)
    if (!q.explanation || !q.hint) fail(`${tag}: missing explanation/hint`)
    const want = expected(q.stem)
    if (!want) {
      fail(`${tag}: could not read the question`)
      continue
    }
    if (q.options[q.answer] !== want.answer) fail(`${tag}: game says ${q.options[q.answer]}, recount says ${want.answer} (new word ${want.text})`)
    if (q.options.filter((o) => o === want.answer).length !== 1) fail(`${tag}: the answer ${want.answer} is not in the options exactly once`)
    if (q.spec.ask.t === 'nth') {
      if (q.options.join('') !== q.options.slice().sort().join('')) fail(`${tag}: letter options not alphabetical`)
    } else if (q.options.some((o, i, a) => i > 0 && Number(o) <= Number(a[i - 1]))) fail(`${tag}: count options not increasing`)

    // the picture: every frame is a real arrangement, the swaps are real swaps, and the last rearranging frame spells the new word
    const letters = q.explain.letters
    if (letters.join('') !== q.spec.word) fail(`${tag}: frame letters differ from the word`)
    const re = q.explain.frames.filter((f) => f.phase === 'rearrange')
    const an = q.explain.frames.filter((f) => f.phase === 'answer')
    for (const f of q.explain.frames) if ([...f.order].sort((a, b) => a - b).join() !== letters.map((_, i) => i).join()) fail(`${tag}: a frame is not an arrangement of the letters`)
    if (re[0].order.join() !== letters.map((_, i) => i).join()) fail(`${tag}: the first frame is not the original word`)
    if (re[re.length - 1].order.map((i) => letters[i]).join('') !== want.text) fail(`${tag}: the last rearranging frame spells ${re[re.length - 1].order.map((i) => letters[i]).join('')}, not ${want.text}`)
    if (an.some((f) => f.order.map((i) => letters[i]).join('') !== want.text)) fail(`${tag}: an answer frame does not show the new word`)
    // a step that names two letters trading places changes exactly two places
    re.slice(1).forEach((f, k) => {
      const prev = re[k].order
      const changed = f.order.filter((id, i) => prev[i] !== id).length
      if (/trade places\.|swap/.test(f.caption) && f.caption.includes('↔') && changed !== 2) fail(`${tag}: "${f.caption}" changes ${changed} places`)
    })
    // neighbour questions: the final frame has exactly the letters that count in green
    if (q.spec.ask.t === 'adj') {
      const last = an[an.length - 1]
      if (String(last.yes?.length ?? 0) !== want.answer) fail(`${tag}: ${last.yes?.length} green letters, answer ${want.answer}`)
      const target = q.spec.ask.target
      const targets = want.text.split('').filter((c) => ('AEIOU'.includes(c) ? 'vowel' : 'consonant') === target).length
      if ((last.yes?.length ?? 0) + (last.no?.length ?? 0) !== targets) fail(`${tag}: ${targets} letters are looked at but ${(last.yes?.length ?? 0) + (last.no?.length ?? 0)} are marked`)
    }
    if (q.spec.ask.t === 'same') {
      const last = an[an.length - 1]
      if (String(last.yes?.length ?? 0) !== want.answer) fail(`${tag}: ${last.yes?.length} marked as same, answer ${want.answer}`)
    }
  }
}

console.log(`${checked} questions checked over ${RUNS} rounds; ${shapes.size} wordings; ${kinds.adj} neighbour, ${kinds.nth} letter, ${kinds.same} same-place.`)
if (failures) {
  console.error(`${failures} failure(s)`)
  process.exit(1)
}
console.log('OK')
