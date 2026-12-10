// Verification for the Element Finder game.  Run:  npx tsx scripts/verify-element-finder.ts   (RUNS=n to change the number of runs)
//
// Every answer is re-derived a second way: the question TEXT is parsed back and the element is found by counting one at a time
// (no index arithmetic shared with the generator). Also checks the row, the four options and the explanations.
import { createRng } from '../src/lib/mocks/rng'
import { generateFinderSets, type FinderDifficulty, type FinderType } from '../src/lib/elementFinder'

const RUNS = Number(process.env.RUNS ?? 500)
let failures = 0
let checked = 0
const fail = (msg: string) => {
  failures++
  if (failures <= 30) console.error('FAIL', msg)
}

const VOWELS = new Set(['A', 'E', 'I', 'O', 'U'])
const kind = (ch: string): string[] => {
  if (/[A-Z]/.test(ch)) return ['alphabet', VOWELS.has(ch) ? 'vowel' : 'consonant']
  if (/[0-9]/.test(ch)) return ['number', Number(ch) % 2 ? 'odd number' : 'even number']
  return ['symbol']
}
const is = (ch: string, noun: string) => noun === 'element' || kind(ch).includes(noun)

const ORD = (s: string) => Number(s.replace(/(st|nd|rd|th)$/, ''))
const NOUN = '(element|alphabet|vowel|consonant|number|even number|odd number|symbol)'
const ANCHOR = `(?:the (\\d+(?:st|nd|rd|th)) ${NOUN} from the (left|right) end|'([^ ])')`

/** Resolve "the 3rd symbol from the right end" / a bare element against a row, counting by hand. */
function resolve(row: string[], m: RegExpMatchArray, at: number): number {
  if (m[at + 3]) return row.indexOf(m[at + 3])
  const n = ORD(m[at])
  const noun = m[at + 1]
  const fromLeft = m[at + 2] === 'left'
  let seen = 0
  const walk = fromLeft ? row.map((_, i) => i) : row.map((_, i) => row.length - 1 - i)
  for (const i of walk) if (is(row[i], noun) && ++seen === n) return i
  return -1
}

function rowFor(series: string[], stem: string): string[] {
  if (stem.startsWith('If the series is reversed')) return series.slice().reverse()
  const d = stem.match(/^If all the (.+?) are dropped/)
  if (d) {
    const noun = d[1].replace(/s$/, '')
    return series.filter((ch) => !is(ch, noun))
  }
  return series
}

function expected(series: string[], stem: string): string | null {
  const row = rowFor(series, stem)
  const body = stem.replace(/^If [^,]*(?:\([^)]*\))?[^,]*, /, '').replace(/^[a-z]/, (c) => c.toUpperCase())
  let m = body.match(new RegExp(`^Which element is ${ANCHOR}\\?$`))
  if (m) return row[resolve(row, m, 1)] ?? null
  m = body.match(new RegExp(`^Which element is the (\\d+(?:st|nd|rd|th)) to the (left|right) of ${ANCHOR}\\?$`))
  if (m) {
    const base = resolve(row, m, 3)
    const j = ORD(m[1])
    const idx = m[2] === 'left' ? base - j : base + j
    return base < 0 || idx < 0 || idx >= row.length ? null : row[idx]
  }
  return null
}

const LEVELS: FinderDifficulty[] = ['easy', 'medium', 'hard', 'mixed']
const TYPES: FinderType[] = ['mixed', 'ends', 'kind', 'named', 'modified']
const shapes = new Set<string>()
const views = new Set<string>()
let sameKindOptions = 0
let sameKindChecked = 0

for (let r = 0; r < RUNS; r++) {
  const difficulty = LEVELS[r % 4]
  const type = TYPES[(r >> 2) % TYPES.length]
  const sets = generateFinderSets(difficulty, type, 10, createRng(5000 + r))
  for (const set of sets) {
    const s = set.series
    const tag = `[${difficulty}/${type}] ${s.join(' ')}`
    if (new Set(s).size !== s.length) fail(`${tag}: repeated element`)
    if (s.some((c) => c === '0' || c === '1' || c === 'O')) fail(`${tag}: confusable character`)
    if (set.questions.length !== 5) fail(`${tag}: ${set.questions.length} questions`)
    const stems = new Set<string>()
    set.questions.forEach((q, i) => {
      checked++
      shapes.add(q.stem.replace(/\d+(st|nd|rd|th)/g, 'N').replace(/ [^ ]( |\?)/g, ' X$1'))
      views.add(q.stem.startsWith('If the series is reversed') ? 'reversed' : q.stem.startsWith('If all the') ? 'drop' : 'plain')
      if (stems.has(q.stem)) fail(`${tag}: duplicate stem "${q.stem}"`)
      stems.add(q.stem)
      if (q.options.length !== 4 || new Set(q.options).size !== 4) fail(`${tag} Q${i + 1} "${q.stem}": options ${q.options.join('|')}`)
      if (!q.options.every((o) => s.includes(o))) fail(`${tag} Q${i + 1} "${q.stem}": an option is not in the row`)
      if (!/^Which element is /.test(q.stem.replace(/^If [^,]*, /, '').replace(/^[a-z]/, (c) => c.toUpperCase()))) fail(`${tag} Q${i + 1}: not an element question: ${q.stem}`)
      const want = expected(s, q.stem)
      if (want === null) fail(`${tag} Q${i + 1} "${q.stem}": verifier could not read or resolve the question`)
      else if (q.options[q.answer] !== want) fail(`${tag} Q${i + 1} "${q.stem}": game says ${q.options[q.answer]}, recount says ${want}`)
      // "Which element is the 2nd number from the left end?" must not hand over the answer by being the only digit
      if (/^(If [^,]*, )?[Ww]hich element is the \d+(st|nd|rd|th) (alphabet|vowel|consonant|number|even number|odd number|symbol) from/.test(q.stem)) {
        sameKindChecked++
        const k = (ch: string) => (/[A-Z]/.test(ch) ? 'L' : /[0-9]/.test(ch) ? 'D' : 'S')
        if (q.options.every((o) => k(o) === k(q.options[q.answer]))) sameKindOptions++
        else fail(`${tag} Q${i + 1} "${q.stem}": options of different kinds give the answer away: ${q.options.join(' ')}`)
      }
      if (!set.explanations[i] || !set.hints[i]) fail(`${tag} Q${i + 1}: missing explanation/hint`)
    })
  }
}

if (views.size !== 3) fail(`only saw views: ${[...views].join(',')}`)
console.log(`${checked} questions checked over ${RUNS} runs; ${shapes.size} wordings; views ${[...views].join('/')}; ${sameKindChecked} "Nth kind" questions kept same-kind options (${sameKindOptions}).`)
if (failures) {
  console.error(`${failures} failure(s)`)
  process.exit(1)
}
console.log('OK')
