import { FOUR_LETTER_WORDS } from '../data/fourLetterWords'
import type { MCQQuestion } from './generators'
import { createRng, randomSeed, type Rng } from './mocks/rng'

/**
 * Five Words (SBI / IBPS Prelims style): five four-letter words, then five questions on them.
 *
 *   CLIP  GOES  PLAN  GRAD  LORE
 *   "How many letters are there between the fourth letter of the second word from the left end and the third letter of the
 *    second word from the right end, according to the English alphabetical series?"
 *   "If each vowel is replaced by the next letter and each consonant by the previous letter, how many words contain repeated letters?"
 *   "If the first letter is interchanged with the third letter in each word, how many meaningful English words are formed?"
 *   "If the letters of each word are arranged alphabetically and the words then arranged in dictionary order, how many keep their place?"
 *
 * Every answer is computed from an explicit spec (see `Spec`), never typed in.
 *
 * "Meaningful English word" is the only judgement that needs a dictionary. A swapped string counts as meaningful only when it is on
 * the vetted list (src/data/fourLetterWords.ts). It counts as NOT a word only when it is certain to be one: it breaks a spelling rule that
 * no ordinary English word breaks (see `certifiedNonWord`). A swapped string that is neither is "unknown", and a set is never built on it,
 * so no answer ever depends on a guess. `scripts/verify-word-set.ts` re-derives every answer from the question text.
 */

export type WsDifficulty = 'easy' | 'medium' | 'hard' | 'mixed'
export type WsQType = 'mixed' | 'position' | 'replace' | 'swap' | 'sort'
type Level = 'easy' | 'medium' | 'hard'

const VOWELS = 'AEIOU'
export const isVowel = (c: string) => VOWELS.includes(c)
export const letterNo = (c: string) => c.charCodeAt(0) - 64
const letterOf = (n: number) => String.fromCharCode(64 + n)

const ORD = ['', 'first', 'second', 'third', 'fourth', 'fifth']
function nth(n: number): string {
  const m100 = n % 100
  if (m100 >= 11 && m100 <= 13) return `${n}th`
  return `${n}${({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th'}`
}

// ---------- is it a word? ----------

const WORD_SET = new Set(FOUR_LETTER_WORDS)
const set = (s: string) => new Set(s.split(' '))

// Pairs of consonants that sit next to each other in ordinary English words (generous on purpose: a pair that is not listed is a pair
// that no everyday word contains). Y counts as neither a vowel nor a consonant here, so it never rules a string out.
const MEDIAL_PAIRS = set(
  'BB BD BG BJ BL BM BR BS BT CC CH CK CL CQ CR CS CT CZ DD DG DH DJ DL DM DN DR DS DV DW FF FL FR FS FT GG GH GL GM GN GR GS HN KF KH KK KL KN KR KS ' +
    'LB LC LD LF LG LK LL LM LN LP LS LT LV LW MB MF MM MN MP MS NB NC ND NF NG NH NJ NK NM NN NP NQ NR NS NT NV NW NX PH PL PP PR PS PT ' +
    'RB RC RD RF RG RH RK RL RM RN RP RR RS RT RV RW SB SC SF SH SK SL SM SN SP SQ SR ST SW SZ TB TC TF TH TL TM TN TP TR TS TT TW TZ VR ' +
    'SS CN XL BW CM HM HT WT WH WL WN WR WS XC XP XT ZL ZZ',
)
const ONSET = set('TZ DH BL BR CH CL CR CZ DR DW FL FR GH GL GN GR KH KN KR MN PH PL PN PR PS PT RH SC SH SK SL SM SN SP SQ ST SW SZ TH TR TS TW WH WR ZH')
const CODA = set(
  'BB BS BT SC GN NX WK CH CK CS CT DD DS FF FS FT GG GH GS LB LC LD LF LK LL LM LN LP LS LT LV MB MM MN MP MS NC ND NG NK NN NS NT PH PP PS PT RB RC RD RF RG RK RL RM RN ' +
    'RP RR RS RT RV SH SK SM SP SS ST TH TS TT TZ WL WN WS XT ZZ KS KH HT WT HM',
)
// a pair allowed at the start or the end of a word is allowed in the middle too
const MEDIAL = new Set([...MEDIAL_PAIRS, ...ONSET, ...CODA])
const ONSET3 = set('SCR SPL SPR STR SHR THR CHR SCH SKR')
const CODA3 = set('NCH TCH RCH LCH NTH RTH LTH NKH')

const isCons = (c: string) => !isVowel(c) && c !== 'Y'

/** True only when the string breaks a spelling rule that no ordinary four-letter English word breaks. */
export function certifiedNonWord(s: string): boolean {
  for (let i = 0; i < s.length - 1; i++) if (isCons(s[i]) && isCons(s[i + 1]) && !MEDIAL.has(s[i] + s[i + 1])) return true
  if (isCons(s[0]) && isCons(s[1]) && !ONSET.has(s.slice(0, 2))) return true
  if (isCons(s[0]) && isCons(s[1]) && isCons(s[2]) && !ONSET3.has(s.slice(0, 3))) return true
  if (isCons(s[2]) && isCons(s[3]) && !CODA.has(s.slice(2))) return true
  if (isCons(s[1]) && isCons(s[2]) && isCons(s[3]) && !((s[3] === 'S' && CODA.has(s.slice(1, 3))) || CODA3.has(s.slice(1)))) return true
  return false
}

export type WordStatus = 'word' | 'non' | 'unknown'
export const statusOf = (s: string): WordStatus => (WORD_SET.has(s) ? 'word' : certifiedNonWord(s) ? 'non' : 'unknown')

// ---------- the engine ----------

/** A letter named through its word: "the 3rd letter of the 2nd word from the right end". Word numbers 1-5, letter numbers 1-4. */
export interface LetterRef {
  w: number
  wFrom: 'L' | 'R'
  l: number
  lFrom: 'L' | 'R'
}

export type SortAsk = { t: 'fixed' } | { t: 'which'; n: number; from: 'L' | 'R' }
export type SwapAsk = { t: 'meaning' } | { t: 'vowelAt'; pos: number }

export type Spec =
  | { k: 'gap'; a: LetterRef; b: LetterRef }
  | { k: 'mid'; a: LetterRef; b: LetterRef }
  | { k: 'shift'; vowel: number; cons: number; ask: 'repeat' | 'vowels' }
  | { k: 'swap'; i: number; j: number; ask: SwapAsk }
  | { k: 'sort'; letters: 'asc' | 'desc'; words: 'asc' | 'desc'; ask: SortAsk }

export function cellOf(words: string[], r: LetterRef): { wi: number; li: number; ch: string } {
  const wi = r.wFrom === 'L' ? r.w - 1 : words.length - r.w
  const li = r.lFrom === 'L' ? r.l - 1 : words[wi].length - r.l
  return { wi, li, ch: words[wi][li] }
}

export function shiftWord(w: string, vowel: number, cons: number): string | null {
  let out = ''
  for (const ch of w) {
    const code = ch.charCodeAt(0) + (isVowel(ch) ? vowel : cons)
    if (code < 65 || code > 90) return null
    out += String.fromCharCode(code)
  }
  return out
}

export function swapWord(w: string, i: number, j: number): string {
  const a = w.split('')
  ;[a[i], a[j]] = [a[j], a[i]]
  return a.join('')
}

export const hasRepeat = (w: string) => new Set(w.split('')).size < w.length

export function sortLetters(w: string, dir: 'asc' | 'desc'): string {
  const a = w.split('').sort()
  return (dir === 'asc' ? a : a.reverse()).join('')
}

/** The sorted words, then those words in dictionary order: [after letters sorted, after words ordered]. */
export function sortSteps(words: string[], s: Extract<Spec, { k: 'sort' }>): { sorted: string[]; ordered: string[] } {
  const sorted = words.map((w) => sortLetters(w, s.letters))
  const ordered = sorted.slice().sort()
  if (s.words === 'desc') ordered.reverse()
  return { sorted, ordered }
}

export const fixedPlaces = (sorted: string[], ordered: string[]): number[] => sorted.map((w, i) => (ordered[i] === w ? i : -1)).filter((i) => i >= 0)

// ---------- wording ----------

function refText(r: LetterRef): string {
  const letter = r.lFrom === 'L' ? `the ${ORD[r.l]} letter` : r.l === 1 ? 'the last letter' : `the ${ORD[r.l]} letter from the right end`
  return `${letter} of the ${ORD[r.w]} word from the ${r.wFrom === 'L' ? 'left' : 'right'} end`
}

const dirText = (d: number) => (d > 0 ? 'next' : 'previous')

function shiftText(vowel: number, cons: number): string {
  if (vowel && cons && vowel === cons) return `each letter in each word is replaced by the ${dirText(vowel)} letter`
  if (vowel && cons) return `each vowel is replaced by the ${dirText(vowel)} letter and each consonant is replaced by the ${dirText(cons)} letter`
  if (vowel) return `each vowel is replaced by the ${dirText(vowel)} letter`
  return `each consonant is replaced by the ${dirText(cons)} letter`
}

export function stemOf(s: Spec): string {
  switch (s.k) {
    case 'gap':
      return `How many letters are there between ${refText(s.a)} and ${refText(s.b)}, according to the English alphabetical series?`
    case 'mid':
      return `Which of the following letters lies exactly midway between ${refText(s.a)} and ${refText(s.b)}, according to the English alphabetical series?`
    case 'shift':
      return `If ${shiftText(s.vowel, s.cons)} in the English alphabetical series, then ${
        s.ask === 'repeat' ? 'how many words will contain repeated letters in the newly formed words?' : 'how many vowels will there be in all the newly formed words together?'
      }`
    case 'swap':
      return `If the ${ORD[s.i + 1]} letter is interchanged with the ${ORD[s.j + 1]} letter in each of the given words, then ${
        s.ask.t === 'meaning' ? 'how many meaningful English words will be formed?' : `how many of the newly formed words will have a vowel as the ${ORD[s.ask.pos]} letter?`
      }`
    case 'sort': {
      const letters = s.letters === 'asc' ? 'the English alphabetical order' : 'the reverse English alphabetical order'
      const order = s.words === 'asc' ? 'dictionary order' : 'reverse dictionary order'
      const head = `If the letters in each word are arranged according to ${letters}, and the resulting words are then arranged in ${order} from left to right,`
      return s.ask.t === 'fixed' ? `${head} how many words will retain their original positions?` : `${head} which word will be ${ORD[s.ask.n]} from the ${s.ask.from === 'L' ? 'left' : 'right'} end?`
    }
  }
}

// ---------- building one question ----------

export interface Built {
  spec: Spec
  stem: string
  options: string[]
  answer: number
  hint: string
  explanation: string
}

/** five consecutive counts (0 reads "None") in random order, never beyond `max`: sorted, a small answer would always sit in the first slots */
function countOptions(rng: Rng, correct: number, max: number): { options: string[]; answer: number } {
  const lo0 = Math.max(0, correct - 4)
  const hi0 = Math.min(correct, Math.max(0, max - 4))
  const lo = rng.int(lo0, Math.max(lo0, hi0))
  const nums = [0, 1, 2, 3, 4].map((k) => lo + k)
  const options = rng.shuffle(nums).map((v) => (v === 0 ? 'None' : String(v)))
  return { options, answer: options.indexOf(correct === 0 ? 'None' : String(correct)) }
}

function textOptions(rng: Rng, correct: string, others: string[]): { options: string[]; answer: number } {
  const options = rng.shuffle([correct, ...others])
  return { options, answer: options.indexOf(correct) }
}

const joinWords = (words: string[]) => words.join('  ')

function describe(words: string[], r: LetterRef): { text: string; n: number; ch: string } {
  const { wi, ch } = cellOf(words, r)
  const letter = r.lFrom === 'L' ? `${ORD[r.l]} letter` : r.l === 1 ? 'last letter' : `${ORD[r.l]} letter from the right end`
  return { text: `In ${words[wi]} (the ${ORD[r.w]} word from the ${r.wFrom === 'L' ? 'left' : 'right'} end) the ${letter} is ${ch}, the ${nth(letterNo(ch))} letter of the alphabet.`, n: letterNo(ch), ch }
}

export function answerOf(words: string[], s: Spec): number | string | null {
  switch (s.k) {
    case 'gap': {
      const a = letterNo(cellOf(words, s.a).ch)
      const b = letterNo(cellOf(words, s.b).ch)
      return Math.abs(a - b) - 1
    }
    case 'mid': {
      const a = letterNo(cellOf(words, s.a).ch)
      const b = letterNo(cellOf(words, s.b).ch)
      return (a + b) % 2 === 0 ? letterOf((a + b) / 2) : null
    }
    case 'shift': {
      const out = words.map((w) => shiftWord(w, s.vowel, s.cons))
      if (out.some((w) => w === null)) return null
      return s.ask === 'repeat' ? out.filter((w) => hasRepeat(w as string)).length : out.reduce((n, w) => n + (w as string).split('').filter(isVowel).length, 0)
    }
    case 'swap': {
      const out = words.map((w) => swapWord(w, s.i, s.j))
      if (s.ask.t === 'vowelAt') return out.filter((w) => isVowel(w[(s.ask as { pos: number }).pos - 1])).length
      const st = out.map(statusOf)
      return st.includes('unknown') ? null : st.filter((x) => x === 'word').length
    }
    case 'sort': {
      const { sorted, ordered } = sortSteps(words, s)
      if (new Set(sorted).size !== sorted.length) return null
      return s.ask.t === 'fixed' ? fixedPlaces(sorted, ordered).length : ordered[s.ask.from === 'L' ? s.ask.n - 1 : ordered.length - s.ask.n]
    }
  }
}

/** a count is accepted as an answer: "None" only now and then, and never all five words */
function countOk(rng: Rng, n: number, lo: number, hi: number, zero = 0.1): boolean {
  if (n === 0) return rng.chance(zero)
  return n >= lo && n <= hi
}

function build(rng: Rng, words: string[], s: Spec): Built | null {
  const ans = answerOf(words, s)
  if (ans === null) return null
  const stem = stemOf(s)
  const head = `Words: ${joinWords(words)}`
  if (s.k === 'gap') {
    const a = describe(words, s.a)
    const b = describe(words, s.b)
    const cA = cellOf(words, s.a)
    const cB = cellOf(words, s.b)
    if (cA.wi === cB.wi) return null
    const gap = ans as number
    if (gap < 2 || a.n === b.n) return null
    const o = countOptions(rng, gap, 24)
    return {
      spec: s,
      stem,
      ...o,
      hint: 'Turn each letter into its place in the alphabet (A = 1 … Z = 26); the letters between them are the difference minus 1.',
      explanation: `${head}\n${a.text}\n${b.text}\nLetters between them: ${Math.max(a.n, b.n)} − ${Math.min(a.n, b.n)} − 1 = ${gap}.`,
    }
  }
  if (s.k === 'mid') {
    const a = describe(words, s.a)
    const b = describe(words, s.b)
    const cA = cellOf(words, s.a)
    const cB = cellOf(words, s.b)
    if (cA.wi === cB.wi) return null
    if (Math.abs(a.n - b.n) < 4) return null
    const m = letterNo(ans as string)
    const near: string[] = []
    for (let d = -5; d <= 5; d++) if (d !== 0 && m + d >= 1 && m + d <= 26) near.push(letterOf(m + d))
    const o = textOptions(rng, ans as string, rng.sample(near, 4))
    return {
      spec: s,
      stem,
      ...o,
      hint: 'Add the two alphabet places and halve: the letter exactly in the middle sits at (first + second) ÷ 2.',
      explanation: `${head}\n${a.text}\n${b.text}\nMidway: (${a.n} + ${b.n}) ÷ 2 = ${m}, the ${nth(m)} letter, which is ${ans}.`,
    }
  }
  if (s.k === 'shift') {
    const out = words.map((w) => shiftWord(w, s.vowel, s.cons) as string)
    const n = ans as number
    const uniform = s.vowel !== 0 && s.vowel === s.cons
    if (s.ask === 'repeat' ? !countOk(rng, n, 1, 4, uniform ? 0 : 0.12) : !countOk(rng, n, 1, 12)) return null
    const o = countOptions(rng, n, s.ask === 'repeat' ? 5 : 20)
    const lines = words.map((w, i) => {
      if (s.ask === 'repeat') {
        const dup = [...new Set(out[i].split('').filter((c, k, a) => a.indexOf(c) !== k))]
        return `${w} → ${out[i]}${dup.length ? `  (${dup.join(', ')} repeated)` : '  (no repeated letter)'}`
      }
      const v = out[i].split('').filter(isVowel).length
      return `${w} → ${out[i]}  (${v} ${v === 1 ? 'vowel' : 'vowels'})`
    })
    return {
      spec: s,
      stem,
      ...o,
      hint: 'Write every new word out first (watch which letters are vowels), then check each one.',
      explanation: `${head}\n${lines.join('\n')}\n${s.ask === 'repeat' ? `Words with a repeated letter: ${n === 0 ? 'None (0)' : n}.` : `Vowels in all the new words: ${n}.`}`,
    }
  }
  if (s.k === 'swap') {
    const out = words.map((w) => swapWord(w, s.i, s.j))
    if (words.some((w) => w[s.i] === w[s.j])) return null
    const n = ans as number
    if (!countOk(rng, n, 1, 4, s.ask.t === 'meaning' ? 0.1 : 0.05)) return null
    const o = countOptions(rng, n, 5)
    const lines = words.map((w, i) =>
      s.ask.t === 'meaning'
        ? `${w} → ${out[i]}  (${statusOf(out[i]) === 'word' ? 'a meaningful word' : 'not a word'})`
        : `${w} → ${out[i]}  (${ORD[(s.ask as { pos: number }).pos]} letter ${out[i][(s.ask as { pos: number }).pos - 1]}: ${isVowel(out[i][(s.ask as { pos: number }).pos - 1]) ? 'vowel' : 'consonant'})`,
    )
    return {
      spec: s,
      stem,
      ...o,
      hint: 'Swap the two places in every word and write the new words out; then judge each one.',
      explanation: `${head}\n${lines.join('\n')}\n${s.ask.t === 'meaning' ? `Meaningful words formed: ${n === 0 ? 'None (0)' : n}.` : `Words with a vowel there: ${n === 0 ? 'None (0)' : n}.`}`,
    }
  }
  // sort
  const { sorted, ordered } = sortSteps(words, s)
  const letters = s.letters === 'asc' ? 'alphabetical order' : 'reverse alphabetical order'
  const lines = [`Letters of each word in ${letters}: ${words.map((w, i) => `${w} → ${sorted[i]}`).join(',  ')}`, `The new words in ${s.words === 'asc' ? 'dictionary order' : 'reverse dictionary order'}: ${joinWords(ordered)}`]
  if (s.ask.t === 'fixed') {
    const keep = fixedPlaces(sorted, ordered)
    if (!countOk(rng, keep.length, 1, 3, 0.12)) return null
    const o = countOptions(rng, keep.length, 5)
    lines.push(
      sorted.map((w, i) => `place ${i + 1}: ${w} → ${ordered[i]}${ordered[i] === w ? '  (same)' : ''}`).join('\n'),
      `Words that keep their place: ${keep.length === 0 ? 'None (0)' : keep.length}.`,
    )
    return { spec: s, stem, ...o, hint: 'Sort the letters inside every word first, then put those new words in order and compare each place with where the word stood.', explanation: `${head}\n${lines.join('\n')}` }
  }
  const o = textOptions(rng, ans as string, ordered.filter((w) => w !== ans))
  lines.push(`The ${ORD[s.ask.n]} from the ${s.ask.from === 'L' ? 'left' : 'right'} end is ${ans}.`)
  return { spec: s, stem, ...o, hint: 'Sort the letters inside every word, arrange the new words, then count to the place asked.', explanation: `${head}\n${lines.join('\n')}` }
}

// ---------- choosing what to ask ----------

const SWAP_PAIRS: [number, number][] = [
  [0, 2],
  [1, 3],
  [0, 1],
  [1, 2],
  [2, 3],
  [0, 3],
]
const SHIFTS: [number, number][] = [
  [1, -1],
  [-1, 1],
  [1, 1],
  [-1, -1],
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
]

function letterRef(rng: Rng, level: Level): LetterRef {
  const fromRight = level === 'easy' ? 0 : level === 'medium' ? 0.25 : 0.45
  return { w: rng.int(1, 5), wFrom: rng.pick(['L', 'R'] as const), l: rng.int(1, 4), lFrom: rng.chance(fromRight) ? 'R' : 'L' }
}

type Family = 'gap' | 'mid' | 'shift' | 'swap' | 'sort'

function makeSpec(rng: Rng, level: Level, f: Family, swapKind: 'meaning' | 'other'): Spec {
  switch (f) {
    case 'gap':
      return { k: 'gap', a: letterRef(rng, level), b: letterRef(rng, level) }
    case 'mid':
      return { k: 'mid', a: letterRef(rng, level), b: letterRef(rng, level) }
    case 'shift': {
      const shapes = level === 'easy' ? SHIFTS.slice(0, 6) : level === 'medium' ? SHIFTS.slice(0, 4) : SHIFTS
      const [vowel, cons] = rng.pick(shapes)
      return { k: 'shift', vowel, cons, ask: level === 'easy' || rng.chance(0.6) ? 'repeat' : 'vowels' }
    }
    case 'swap': {
      const [i, j] = rng.pick(level === 'easy' ? SWAP_PAIRS.slice(0, 2) : SWAP_PAIRS)
      return { k: 'swap', i, j, ask: swapKind === 'meaning' ? { t: 'meaning' } : { t: 'vowelAt', pos: rng.int(1, 4) } }
    }
    case 'sort': {
      const hard = level === 'hard'
      const ask: SortAsk = rng.chance(level === 'easy' ? 0.35 : 0.5) ? { t: 'fixed' } : { t: 'which', n: rng.int(1, 5), from: rng.pick(['L', 'R'] as const) }
      return { k: 'sort', letters: level !== 'easy' && rng.chance(hard ? 0.5 : 0.3) ? 'desc' : 'asc', words: level !== 'easy' && rng.chance(hard ? 0.5 : 0.3) ? 'desc' : 'asc', ask }
    }
  }
}

/** The five questions of a set: (family, whether a swap asks for meaningful words). */
function plan(rng: Rng, type: WsQType): { f: Family; swapKind: 'meaning' | 'other' }[] {
  const q = (f: Family, swapKind: 'meaning' | 'other' = 'meaning') => ({ f, swapKind })
  switch (type) {
    case 'mixed':
      return rng.shuffle([q('gap'), q('mid'), q('shift'), q('swap'), q('sort')])
    case 'position':
      return rng.shuffle([q('gap'), q('mid'), q('gap'), q('mid'), rng.pick([q('gap'), q('mid')])])
    case 'replace':
      return Array.from({ length: 5 }, () => q('shift'))
    case 'swap':
      return [q('swap'), q('swap'), q('swap', 'other'), q('swap', 'other'), q('swap', 'other')]
    case 'sort':
      return Array.from({ length: 5 }, () => q('sort'))
  }
}

export interface WordSetQuestions {
  words: string[]
  built: Built[]
}

function buildSet(rng: Rng, level: Level, type: WsQType, size: number): WordSetQuestions {
  for (let outer = 0; outer < 400; outer++) {
    const specs: Spec[] = []
    const stems = new Set<string>()
    for (const p of plan(rng, type).slice(0, size)) {
      for (let t = 0; t < 80; t++) {
        const sp = makeSpec(rng, level, p.f, p.swapKind)
        if (!stems.has(stemOf(sp))) {
          stems.add(stemOf(sp))
          specs.push(sp)
          break
        }
      }
    }
    if (specs.length !== Math.min(size, 5)) continue
    // words that every question of the set can be asked about
    const pool = FOUR_LETTER_WORDS.filter((w) =>
      specs.every((s) => {
        if (s.k === 'shift') return shiftWord(w, s.vowel, s.cons) !== null
        if (s.k === 'swap') return w[s.i] !== w[s.j] && (s.ask.t !== 'meaning' || statusOf(swapWord(w, s.i, s.j)) !== 'unknown')
        return true
      }),
    )
    if (pool.length < 12) continue
    // words that turn into a meaningful word for some swap in the set: they have to be sought out, or every answer would be None
    const meaning = specs.filter((s): s is Extract<Spec, { k: 'swap' }> => s.k === 'swap' && s.ask.t === 'meaning')
    const lucky = pool.filter((w) => meaning.some((s) => statusOf(swapWord(w, s.i, s.j)) === 'word'))
    for (let tries = 0; tries < 500; tries++) {
      const k = meaning.length && lucky.length ? rng.pick([0, 1, 1, 1, 2, 2]) : 0
      const chosen = new Set<string>(rng.sample(lucky, Math.min(k, lucky.length)))
      for (const w of rng.shuffle(pool)) if (chosen.size < 5) chosen.add(w)
      const words = rng.shuffle([...chosen])
      const built: Built[] = []
      for (const s of specs) {
        const b = build(rng, words, s)
        if (!b) break
        built.push(b)
      }
      if (built.length === specs.length) return { words, built }
    }
  }
  throw new Error('word set: generation failed')
}

const SET_SIZE = 5

/** Sets of five questions, each on its own five words. Also the entry point for the verifier. */
export function generateWordSets(difficulty: WsDifficulty, type: WsQType, count: number, rng: Rng = createRng(randomSeed())): WordSetQuestions[] {
  const sets: WordSetQuestions[] = []
  for (let made = 0; made < count; made += SET_SIZE) {
    const level: Level = difficulty === 'mixed' ? (['easy', 'medium', 'hard'] as Level[])[sets.length % 3] : difficulty
    sets.push(buildSet(rng, level, type, Math.min(SET_SIZE, count - made)))
  }
  return sets
}

export function generateWordSetQuestions(difficulty: WsDifficulty, type: WsQType, count: number): MCQQuestion[] {
  const run = randomSeed().toString(36)
  const out: MCQQuestion[] = []
  generateWordSets(difficulty, type, count).forEach((set, si) => {
    set.built.forEach((b, qi) => {
      out.push({
        id: `wordset-${run}-${si}-${qi}`,
        instruction: `Five words · question ${qi + 1} of ${set.built.length}`,
        context: set.words.join(' '),
        contextBig: true,
        term: b.stem,
        termSmall: true,
        correctMeaning: b.options[b.answer],
        options: b.options,
        hint: b.hint,
        explanation: b.explanation,
        noPronounce: true,
      })
    })
  })
  return out
}

/** the spelling rules behind `certifiedNonWord`, exported so the verifier and tooling can list what can rule a string out */
export const SPELLING_RULES = { MEDIAL, ONSET, CODA, ONSET3, CODA3 }
