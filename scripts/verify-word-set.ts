// Verification for the Five Words game.  Run:  npx tsx scripts/verify-word-set.ts   (RUNS=n to change the number of rounds)
//
// Every answer is recomputed from the question TEXT, with code that shares nothing with the generator: the five words come from the set,
// each question is read back with a pattern, and the letters are moved about directly.  The one judgement that needs a dictionary
// (is the swapped string a word?) is checked from both sides: every string counted as a word is on the vetted list, and no string counted as
// "not a word" is a real word (checked against a separate list of real words that the game does not use, and printed for a human to scan).
import { FOUR_LETTER_WORDS } from '../src/data/fourLetterWords'
import { createRng } from '../src/lib/mocks/rng'
import { certifiedNonWord, generateWordSets, type WsDifficulty, type WsQType } from '../src/lib/wordSet'

const RUNS = Number(process.env.RUNS ?? 300)
let failures = 0
let checked = 0
const fail = (msg: string) => {
  failures++
  if (failures <= 30) console.error('FAIL', msg)
}

// ---------- the list itself ----------
const seen = new Set<string>()
for (const w of FOUR_LETTER_WORDS) {
  if (!/^[A-Z]{4}$/.test(w)) fail(`list: "${w}" is not four capital letters`)
  if (seen.has(w)) fail(`list: "${w}" twice`)
  seen.add(w)
}
for (const w of FOUR_LETTER_WORDS) if (certifiedNonWord(w)) fail(`list: the real word ${w} would be ruled out as a non-word`)

// real four-letter words that are NOT on the vetted list: none may be ruled out
const EXTRA_REAL = (
  'TZAR KILN HYMN LYNX TSAR SKIT SPIT SWIG TREK ARCS ELMS URNS ALMS ORBS EBBS ECHO ASKS OPTS AMPS IMPS INNS UNTO BUNK HUMP CHEW WHIP SYNC GYMS WALT TUSK DESK BUSK HUSK MUSK RUSK ' +
  'CRAB DRUM SNOB SLED SPUD STUN THAW TWIG WREN PLUM BLOT BRIM CLOD GNAT FRET GRUB TRAP TRAM TRIO SWAY SWAT SPAT SPED SPUN SNIP SNUB SMUG SMOG SLAB SLAP SLAT SLOT SLUG SKID ' +
  'SHIN SHIM SCAB SCAM SCAN SCAR SCOT CLAW CLOG CLOT BLOB BLOG BLUR BRAG BRAN BRAT BRED BREW CHAP CHEW CHIC CRAM CRIB DRAB DRAM DRUG FLAB FLAP FLED FLAX FLUB FLUX FOGS FRAY GLEE ' +
  'GLIB GLOB GLUM GNAW GRAN GRAY GRUM KNAP PLAT PLED PLOD PLOP PLOY PREP PRIM PROD PROM PROP PROW PUNK PUNT RAFT REEF RUBS SOBS SUBS TUBS TEMP TENS TINT TIPS UNIT WAFT WARP WART ' +
  'AUNTS ABBA ACHE ACNE ALTO AMEN ANKH ARCS ARID ARMY ARTY ASHY AURA AVID AWED AXLE BALM BARD BARS BASK BEEP BLED BLIP BOGS BOWS BRAY BUFF BUMP BUNG BUNT BURY BUST BUTT CALM CHUM ACME NEWT BAHT OHMS DHOW COBS WHOA ABLY ANKH'
)
  .split(' ')
  .filter((w) => /^[A-Z]{4}$/.test(w))
for (const w of EXTRA_REAL) if (certifiedNonWord(w)) fail(`rule: the real word ${w} would be ruled out as a non-word`)

// ---------- reading a question back ----------
const ORD: Record<string, number> = { first: 1, second: 2, third: 3, fourth: 4, fifth: 5, last: 1 }
const VOW = new Set(['A', 'E', 'I', 'O', 'U'])
const swapAt = (w: string, i: number, j: number) => w.slice(0, i) + w[j] + w.slice(i + 1, j) + w[i] + w.slice(j + 1)

function letterAt(words: string[], phrase: string): string | null {
  const m = phrase.match(/^the (first|second|third|fourth|last) letter(?: from the right end)? of the (first|second|third|fourth|fifth) word from the (left|right) end$/)
  if (!m) return null
  const word = m[3] === 'left' ? words[ORD[m[2]] - 1] : words[5 - ORD[m[2]]]
  const fromRight = /from the right end of|last letter/.test(phrase)
  return fromRight ? word[4 - ORD[m[1]]] : word[ORD[m[1]] - 1]
}

const pos = (c: string) => c.charCodeAt(0) - 64

function shifted(words: string[], clause: string): string[] | null {
  let v = 0
  let c = 0
  let m: RegExpMatchArray | null
  const d = (t: string) => (t === 'next' ? 1 : -1)
  if ((m = clause.match(/^each letter in each word is replaced by the (next|previous) letter$/))) v = c = d(m[1])
  else if ((m = clause.match(/^each vowel is replaced by the (next|previous) letter and each consonant is replaced by the (next|previous) letter$/))) [v, c] = [d(m[1]), d(m[2])]
  else if ((m = clause.match(/^each vowel is replaced by the (next|previous) letter$/))) v = d(m[1])
  else if ((m = clause.match(/^each consonant is replaced by the (next|previous) letter$/))) c = d(m[1])
  else return null
  return words.map((w) =>
    w
      .split('')
      .map((ch) => String.fromCharCode(ch.charCodeAt(0) + (VOW.has(ch) ? v : c)))
      .join(''),
  )
}

const dictionary = new Set(FOUR_LETTER_WORDS)
const nonWordsUsed = new Set<string>()

function expected(words: string[], stem: string): string | null {
  let m: RegExpMatchArray | null
  if ((m = stem.match(/^How many letters are there between (.+) and (.+), according to the English alphabetical series\?$/))) {
    const a = letterAt(words, m[1])
    const b = letterAt(words, m[2])
    return a && b ? String(Math.abs(pos(a) - pos(b)) - 1) : null
  }
  if ((m = stem.match(/^Which of the following letters lies exactly midway between (.+) and (.+), according to the English alphabetical series\?$/))) {
    const a = letterAt(words, m[1])
    const b = letterAt(words, m[2])
    if (!a || !b || (pos(a) + pos(b)) % 2) return null
    return String.fromCharCode(64 + (pos(a) + pos(b)) / 2)
  }
  if ((m = stem.match(/^If (.+) in the English alphabetical series, then (how many words will contain repeated letters in the newly formed words|how many vowels will there be in all the newly formed words together)\?$/))) {
    const out = shifted(words, m[1])
    if (!out || out.some((w) => /[^A-Z]/.test(w))) return null
    if (m[2].startsWith('how many words')) return String(out.filter((w) => new Set(w).size < w.length).length)
    return String(out.join('').split('').filter((ch) => VOW.has(ch)).length)
  }
  if ((m = stem.match(/^If the (first|second|third|fourth) letter is interchanged with the (first|second|third|fourth) letter in each of the given words, then (how many meaningful English words will be formed|how many of the newly formed words will have a vowel as the (first|second|third|fourth) letter)\?$/))) {
    const out = words.map((w) => swapAt(w, ORD[m![1]] - 1, ORD[m![2]] - 1))
    if (m[4]) return String(out.filter((w) => VOW.has(w[ORD[m![4]] - 1])).length)
    let n = 0
    for (const w of out) {
      if (dictionary.has(w)) n++
      else nonWordsUsed.add(w)
    }
    return String(n)
  }
  if ((m = stem.match(/^If the letters in each word are arranged according to (the English|the reverse English) alphabetical order, and the resulting words are then arranged in (dictionary|reverse dictionary) order from left to right, (how many words will retain their original positions|which word will be (first|second|third|fourth|fifth) from the (left|right) end)\?$/))) {
    const sorted = words.map((w) => {
      const a = w.split('').sort((x, y) => x.charCodeAt(0) - y.charCodeAt(0))
      return (m![1] === 'the English' ? a : a.reverse()).join('')
    })
    const ordered = sorted.slice().sort((x, y) => (x < y ? -1 : x > y ? 1 : 0))
    if (m[2] === 'reverse dictionary') ordered.reverse()
    if (new Set(sorted).size !== 5) return null
    if (m[3].startsWith('how many')) return String(sorted.filter((w, i) => ordered[i] === w).length)
    return m[5] === 'left' ? ordered[ORD[m[4]] - 1] : ordered[5 - ORD[m[4]]]
  }
  return null
}

const LEVELS: WsDifficulty[] = ['easy', 'medium', 'hard', 'mixed']
const TYPES: WsQType[] = ['mixed', 'position', 'replace', 'swap', 'sort']
const slots = [0, 0, 0, 0, 0]
const kinds: Record<string, number> = {}
const shapes = new Set<string>()

for (let r = 0; r < RUNS; r++) {
  const level = LEVELS[r % 4]
  const type = TYPES[(r >> 2) % 5]
  const [set] = generateWordSets(level, type, 5, createRng(9100 + r))
  const tag0 = `[${level}/${type}] ${set.words.join(' ')}`
  if (set.words.length !== 5 || new Set(set.words).size !== 5) fail(`${tag0}: not five different words`)
  for (const w of set.words) if (!dictionary.has(w)) fail(`${tag0}: ${w} is not on the list`)
  if (set.built.length !== 5) fail(`${tag0}: ${set.built.length} questions`)
  const stems = new Set<string>()
  for (const b of set.built) {
    checked++
    const tag = `${tag0} :: ${b.stem}`
    if (stems.has(b.stem)) fail(`${tag}: the same question twice in a set`)
    stems.add(b.stem)
    shapes.add(b.stem.replace(/\b(first|second|third|fourth|fifth|last)\b/g, 'N'))
    kinds[b.spec.k] = (kinds[b.spec.k] ?? 0) + 1
    if (b.options.length !== 5 || new Set(b.options).size !== 5) fail(`${tag}: options ${b.options.join('|')}`)
    if (!b.explanation || !b.hint) fail(`${tag}: missing explanation/hint`)
    const want = expected(set.words, b.stem)
    if (want === null) {
      fail(`${tag}: could not read the question (or it has no single answer)`)
      continue
    }
    const given = b.options[b.answer]
    const shown = given === 'None' ? '0' : given
    if (shown !== want) fail(`${tag}: game says ${given}, recount says ${want}`)
    slots[b.answer]++
    if (/^\d+$|^None$/.test(given)) {
      const nums = b.options.map((o) => (o === 'None' ? 0 : Number(o))).sort((x, y) => x - y)
      if (nums.some((v, i, a) => i > 0 && v !== a[i - 1] + 1)) fail(`${tag}: count options are not five consecutive numbers (${b.options.join('|')})`)
      if (nums[4] > 5 && b.spec.k !== 'gap' && b.spec.k !== 'shift') fail(`${tag}: an option above 5 (${b.options.join('|')})`)
    }
    if (b.spec.k === 'gap' && Number(want) < 2) fail(`${tag}: a gap smaller than 2`)
  }
}

// the strings counted as "not a word": none may be a real word
const real = new Set(EXTRA_REAL)
for (const w of nonWordsUsed) if (real.has(w)) fail(`a string counted as not a word is a real word: ${w}`)

console.log(`${checked} questions checked over ${RUNS} sets; ${shapes.size} wordings; families ${JSON.stringify(kinds)}.`)
console.log(`where the right answer sits (1st..5th option): ${slots.join(' / ')}`)
if (slots.some((n) => n === 0 || n > checked * 0.4)) fail(`answer positions are lopsided: ${slots.join(' / ')}`)
const sample = [...nonWordsUsed].sort()
console.log(`${sample.length} different strings were counted as "not a word" — scan them for any real word:\n${sample.join(' ')}`)
if (failures) {
  console.error(`${failures} failure(s)`)
  process.exit(1)
}
console.log('OK')
