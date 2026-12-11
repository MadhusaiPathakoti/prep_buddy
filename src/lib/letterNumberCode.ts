import type { MCQQuestion } from './generators'
import { createRng, randomSeed, type Rng } from './mocks/rng'

// ---------------------------------------------------------------------------------------------
// Letter + number codes (Coding-Decoding, "Letter + number" kind)
//
//   "Farmers produce fresh vegetables" is written as "V16 I6 X41 H5"
//
// Every word has a code of one letter and one number, built by a hidden rule: the LETTER comes from one
// letter of the word (first, last, second-last ...) -- as it is, moved along, or replaced by its opposite
// (A<->Z) -- and the NUMBER is a sum or a count taken from the word (the vowels' alphabet positions, the
// consonants', the letter count ...). The codes of a sentence may be shown scrambled, so the solver matches
// them to the words and finds the rule, then codes / decodes new words.
//
// Each set is checked against the whole rule family: the shown sentences must pin down the answer, i.e. every
// rule that reproduces the sentences gives the same code for the asked word, and no wrong option fits.
// ---------------------------------------------------------------------------------------------

export type NumCodeDifficulty = 'easy' | 'medium' | 'hard' | 'mixed'
export type NumCodeDirection = 'word-to-code' | 'code-to-word' | 'mixed'

type Level = Exclude<NumCodeDifficulty, 'mixed'>
type Src = 'first' | 'second' | 'last' | 'secondLast' | 'thirdLast'
type Tr = 'opp' | 'id' | '+1' | '+2' | '-1' | '-2'
type Num = 'vowelSum' | 'consonantSum' | 'allSum' | 'firstLast' | 'length' | 'vowelCount' | 'vowelSumY'

export interface CodeRule {
  src: Src
  tr: Tr
  num: Num
}

const SRCS: Src[] = ['first', 'second', 'last', 'secondLast', 'thirdLast']
const TRS: Tr[] = ['opp', 'id', '+1', '+2', '-1', '-2']
// 'vowelSumY' (y counted as a vowel) is never used to build a set; it is in the family so that a word with a y is only asked
// when the sentences show whether y counts.
const NUMS: Num[] = ['vowelSum', 'consonantSum', 'allSum', 'firstLast', 'length', 'vowelCount', 'vowelSumY']

/** Every rule a set could be built from. Used to check that the shown sentences leave no doubt. */
const FAMILY: CodeRule[] = SRCS.flatMap((src) => TRS.flatMap((tr) => NUMS.map((num) => ({ src, tr, num }))))

interface Pool {
  src: Src[]
  tr: Tr[]
  num: Num[]
}

const POOLS: Record<Level, Pool> = {
  easy: { src: ['last', 'first', 'secondLast'], tr: ['opp', 'id'], num: ['vowelSum', 'vowelSum', 'length', 'vowelCount'] },
  medium: {
    src: ['first', 'second', 'last', 'secondLast', 'secondLast'],
    tr: ['opp', 'opp', 'id', '+1', '-1'],
    num: ['vowelSum', 'vowelSum', 'vowelSum', 'consonantSum', 'firstLast', 'length', 'vowelCount'],
  },
  hard: { src: SRCS, tr: TRS, num: ['vowelSum', 'vowelSum', 'consonantSum', 'allSum', 'firstLast', 'length', 'vowelCount'] },
}

interface Shape {
  sentences: number
  questions: number
  /** Codes shown in the same order as the words (easy) or scrambled. */
  scrambled: boolean
}

const SHAPES: Record<Level, Shape> = {
  easy: { sentences: 3, questions: 4, scrambled: false },
  medium: { sentences: 4, questions: 4, scrambled: true },
  hard: { sentences: 4, questions: 5, scrambled: true },
}

// ---------------------------------------------------------------------------------------------
// Vocabulary
// ---------------------------------------------------------------------------------------------

const SENTENCES = [
  'farmers produce fresh vegetables',
  'teachers inspire students',
  'bright children enjoy playing outdoors',
  'ancient temples attract tourists',
  'doctors treat sick patients',
  'engineers design modern bridges',
  'birds build small nests',
  'workers repair broken roads',
  'artists paint colourful pictures',
  'gardeners water green plants',
  'sailors cross stormy oceans',
  'bakers prepare fresh bread',
  'writers publish popular novels',
  'hunters chase wild animals',
  'pilots fly large aircraft',
  'children love sweet chocolate',
  'travellers explore distant countries',
  'soldiers protect border villages',
  'musicians perform beautiful songs',
  'nurses help elderly people',
  'students solve difficult puzzles',
  'explorers discover hidden treasures',
  'scientists conduct careful experiments',
  'mothers cook tasty dinners',
  'players practise daily exercises',
  'merchants sell imported goods',
  'climbers reach snowy peaks',
  'judges deliver fair verdicts',
  'dancers entertain eager audiences',
  'miners dig deep tunnels',
  'fishermen catch silver fish',
  'villagers celebrate colourful festivals',
  'designers create stylish furniture',
  'chefs cook spicy dishes',
  'painters decorate old houses',
  'lawyers argue important cases',
  'readers borrow interesting books',
  'cyclists race along narrow roads',
  'shopkeepers arrange fresh fruits',
].map((s) => s.split(' '))

const EXTRA_WORDS = [
  'shipments', 'unanimous', 'reliable', 'transport', 'customers', 'elegant', 'harvest', 'mountain', 'network', 'capital', 'passenger',
  'delicate', 'generous', 'festival', 'gigantic', 'journey', 'knowledge', 'language', 'medicine', 'natural', 'opinion', 'peaceful',
  'quality', 'railway', 'season', 'tradition', 'umbrella', 'valuable', 'weather', 'wonderful', 'yesterday', 'adventure', 'balance',
  'cabinet', 'diamond', 'effort', 'forest', 'garment', 'holiday', 'imagine', 'jewellery', 'kingdom', 'lantern', 'machine', 'neighbour',
  'package', 'quiet', 'respect', 'station', 'teacher', 'uniform', 'village', 'window', 'younger', 'airport', 'blanket', 'cottage',
  'dolphin', 'economy', 'factory', 'granite', 'harbour', 'island', 'kitchen', 'library', 'monument', 'orchard', 'pattern', 'silence',
  'trouble', 'universe', 'volcano', 'whisper', 'pioneer', 'accident', 'beautiful', 'creative', 'discipline', 'educated', 'friendly',
  'graceful', 'humble', 'important', 'joyful', 'keyboard', 'lecture', 'magnetic', 'notebook', 'operate', 'popular', 'question',
  'regular', 'scholar', 'thunder', 'unusual', 'vibrant', 'welcome', 'excellent', 'yielding', 'zealous', 'campus', 'dynamic', 'engineer',
  'fortune', 'garden', 'history', 'inspire', 'justice', 'literate', 'musical', 'organic', 'protect', 'rainbow', 'sunrise', 'triumph',
]

/** Every word that can be asked about: no two-letter words, every word has a vowel (y counts as a consonant). */
const WORD_POOL = [...new Set([...SENTENCES.flat(), ...EXTRA_WORDS])].filter((w) => w.length >= 5 && /[aeiou]/.test(w))

// ---------------------------------------------------------------------------------------------
// The rule
// ---------------------------------------------------------------------------------------------

const pos = (c: string) => c.charCodeAt(0) - 96
const letterAt = (p: number) => String.fromCharCode(((((p - 1) % 26) + 26) % 26) + 97)
const isVowel = (c: string) => 'aeiou'.includes(c)
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)

function srcLetter(word: string, src: Src): string {
  switch (src) {
    case 'first':
      return word[0]
    case 'second':
      return word[1]
    case 'last':
      return word[word.length - 1]
    case 'secondLast':
      return word[word.length - 2]
    case 'thirdLast':
      return word[word.length - 3]
  }
}

function letterOf(word: string, rule: CodeRule): string {
  const p = pos(srcLetter(word, rule.src))
  switch (rule.tr) {
    case 'opp':
      return letterAt(27 - p)
    case 'id':
      return letterAt(p)
    default:
      return letterAt(p + Number(rule.tr))
  }
}

function numberOf(word: string, num: Num): number {
  const letters = [...word]
  switch (num) {
    case 'vowelSum':
      return sum(letters.filter(isVowel).map(pos))
    case 'vowelSumY':
      return sum(letters.filter((c) => isVowel(c) || c === 'y').map(pos))
    case 'consonantSum':
      return sum(letters.filter((c) => !isVowel(c)).map(pos))
    case 'allSum':
      return sum(letters.map(pos))
    case 'firstLast':
      return pos(word[0]) + pos(word[word.length - 1])
    case 'length':
      return word.length
    case 'vowelCount':
      return letters.filter(isVowel).length
  }
}

const codeOf = (rule: CodeRule, word: string): string => `${letterOf(word, rule).toUpperCase()}${numberOf(word, rule.num)}`

const SRC_NAME: Record<Src, string> = {
  first: 'first letter',
  second: 'second letter',
  last: 'last letter',
  secondLast: 'second-last letter',
  thirdLast: 'third-last letter',
}

function trPhrase(rule: CodeRule): string {
  const s = SRC_NAME[rule.src]
  if (rule.tr === 'opp') return `the opposite letter (A↔Z, B↔Y ...) of the ${s}`
  if (rule.tr === 'id') return `the ${s} itself`
  const k = Math.abs(Number(rule.tr))
  return `the ${s} moved ${k} place${k === 1 ? '' : 's'} ${rule.tr[0] === '+' ? 'forward' : 'backward'}`
}

const NUM_PHRASE: Record<Num, string> = {
  vowelSum: 'the sum of the alphabet positions of the vowels (A, E, I, O, U)',
  consonantSum: 'the sum of the alphabet positions of the consonants',
  allSum: 'the sum of the alphabet positions of all the letters',
  firstLast: 'the sum of the positions of the first and the last letters',
  length: 'the number of letters',
  vowelCount: 'the number of vowels',
  vowelSumY: 'the sum of the alphabet positions of the vowels (A, E, I, O, U, Y)',
}

const ruleText = (rule: CodeRule) => `Letter = ${trPhrase(rule)}. Number = ${NUM_PHRASE[rule.num]}.`

const up = (w: string) => w.toUpperCase()
const withValues = (cs: string[]) => `${cs.map((c) => `${up(c)} (${pos(c)})`).join(' + ')} = ${sum(cs.map(pos))}`

/** One word's code, worked out in words, for the review. */
function workOut(word: string, rule: CodeRule): string {
  const p = pos(srcLetter(word, rule.src))
  const sl = up(srcLetter(word, rule.src))
  const letterWork =
    rule.tr === 'opp'
      ? `${SRC_NAME[rule.src]} ${sl} (${p}) → opposite ${up(letterOf(word, rule))}`
      : rule.tr === 'id'
        ? `${SRC_NAME[rule.src]} ${sl}`
        : `${SRC_NAME[rule.src]} ${sl} → ${up(letterOf(word, rule))}`
  const letters = [...word]
  const vowels = letters.filter(isVowel)
  const consonants = letters.filter((c) => !isVowel(c))
  let numberWork: string
  switch (rule.num) {
    case 'vowelSum':
      numberWork = `vowels ${withValues(vowels)}`
      break
    case 'vowelSumY':
      numberWork = `vowels ${withValues(letters.filter((c) => isVowel(c) || c === 'y'))}`
      break
    case 'consonantSum':
      numberWork = `consonants ${withValues(consonants)}`
      break
    case 'allSum':
      numberWork = `all letters ${withValues(letters)}`
      break
    case 'firstLast':
      numberWork = `first ${up(word[0])} (${pos(word[0])}) + last ${up(word[word.length - 1])} (${pos(word[word.length - 1])}) = ${numberOf(word, 'firstLast')}`
      break
    case 'length':
      numberWork = `${word.length} letters`
      break
    case 'vowelCount':
      numberWork = `${vowels.length} vowels (${vowels.map(up).join(', ')})`
      break
  }
  return `${up(word)}: ${letterWork}; ${numberWork} → ${codeOf(rule, word)}`
}

// ---------------------------------------------------------------------------------------------
// Sets
// ---------------------------------------------------------------------------------------------

interface Sentence {
  words: string[]
  /** codes in the order of the words */
  codes: string[]
  /** codes in the order shown */
  shown: string[]
}

/** Rules of the family that reproduce every shown sentence (as a multiset of codes when scrambled, in order otherwise). */
function consistentRules(sentences: Sentence[], scrambled: boolean): CodeRule[] {
  return FAMILY.filter((rule) =>
    sentences.every((s) => {
      const made = s.words.map((w) => codeOf(rule, w))
      return scrambled ? [...made].sort().join(' ') === [...s.shown].sort().join(' ') : made.join(' ') === s.shown.join(' ')
    }),
  )
}

const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1)

/** Codes that look right but are not: right letter / wrong number, wrong letter / right number, both a little off. */
function wrongCodes(word: string, rule: CodeRule, rng: Rng): string[] {
  const correct = codeOf(rule, word)
  const L = letterOf(word, rule).toUpperCase()
  const N = numberOf(word, rule.num)
  const right = (letter: string, n: number) => (n > 0 ? `${letter}${n}` : null)

  const numberSlips = new Set<number>()
  for (const n of NUMS) if (n !== rule.num) numberSlips.add(numberOf(word, n))
  const vowels = [...word].filter(isVowel)
  if (rule.num === 'vowelSum') {
    for (const v of vowels) numberSlips.add(N - pos(v)) // one vowel left out
    if (word.includes('y')) numberSlips.add(N + 25) // y counted as a vowel
    numberSlips.add(N + pos(vowels[0] ?? 'a')) // a vowel counted twice
  }
  for (const d of [1, -1, 2, -2, 10, -10]) numberSlips.add(N + d)
  const letterSlips = new Set<string>()
  for (const src of SRCS) if (src !== rule.src) letterSlips.add(letterOf(word, { ...rule, src }).toUpperCase())
  for (const tr of TRS) if (tr !== rule.tr) letterSlips.add(letterOf(word, { ...rule, tr }).toUpperCase())
  for (const d of [1, -1]) letterSlips.add(letterAt(pos(L.toLowerCase()) + d).toUpperCase())

  const A = [...numberSlips].map((n) => right(L, n))
  const B = [...letterSlips].map((l) => right(l, N))
  const Cs: (string | null)[] = []
  for (const l of letterSlips) for (const n of rng.sample([...numberSlips], 3)) Cs.push(right(l, n))

  const clean = (xs: (string | null)[]) => rng.shuffle(xs.filter((x): x is string => !!x && x !== correct))
  const [a, b, c] = [clean(A), clean(B), clean(Cs)]
  const out: string[] = []
  const take = (xs: string[], n: number) => {
    for (const x of xs) {
      if (n === 0) break
      if (!out.includes(x)) {
        out.push(x)
        n--
      }
    }
  }
  take(a, 2)
  take(b, 2)
  take(c, 1)
  take([...a, ...b, ...c], 8)
  return out
}

type QKind = 'code' | 'phrase' | 'word'

function kindsFor(direction: NumCodeDirection, count: number, rng: Rng): QKind[] {
  const base: Record<NumCodeDirection, QKind[]> = {
    'word-to-code': ['code', 'code', 'phrase', 'code', 'phrase'],
    'code-to-word': ['word', 'word', 'word', 'word', 'word'],
    mixed: ['code', 'word', 'phrase', 'word', 'code'],
  }
  return rng.shuffle(base[direction]).slice(0, count)
}

const HINT =
  'First pair each word with its code (the numbers are the easiest clue), then ask what the letter and the number depend on: one letter of the word (first, last, second-last ...), its vowels or consonants, or its length. Test your rule on every word before using it.'

function buildSet(level: Level, direction: NumCodeDirection, setNumber: number, rng: Rng, run: string): MCQQuestion[] | null {
  const shape = SHAPES[level]
  const pool = POOLS[level]
  for (let attempt = 0; attempt < 300; attempt++) {
    const rule: CodeRule = { src: rng.pick(pool.src), tr: rng.pick(pool.tr), num: rng.pick(pool.num) }
    const picked = rng.sample(SENTENCES, shape.sentences)
    const sentences: Sentence[] = picked.map((words) => {
      const codes = words.map((w) => codeOf(rule, w))
      return { words, codes, shown: shape.scrambled ? rng.shuffle(codes) : codes }
    })
    // Within a sentence the numbers must differ, so a scrambled code can always be matched to its word.
    if (sentences.some((s) => new Set(s.codes.map((c) => c.slice(1))).size !== s.codes.length)) continue
    // The same word must not code differently in two sentences, and the shown words must not repeat a query word.
    const shownWords = new Set(sentences.flatMap((s) => s.words))
    const consistent = consistentRules(sentences, shape.scrambled)
    if (!consistent.length) continue

    // A word is askable when every rule that fits the sentences gives it the same code.
    const askable = (w: string) => consistent.every((r) => codeOf(r, w) === codeOf(rule, w))
    const candidates = rng.shuffle(WORD_POOL.filter((w) => !shownWords.has(w) && askable(w)))
    if (candidates.length < shape.questions * 3) continue

    const kinds = kindsFor(direction, shape.questions, rng)
    const used = new Set<string>()
    const next = () => {
      const w = candidates.find((x) => !used.has(x))
      if (w) used.add(w)
      return w
    }
    const context = [
      'In a certain code language:',
      ...sentences.map((s, i) => `${i + 1}. '${cap(s.words.join(' '))}' is written as '${s.shown.join(' ')}'`),
    ].join('\n')
    const example = [...shownWords].sort((a, b) => a.length - b.length)[0]
    const base = `${ruleText(rule)}\nCheck on the sentences: ${workOut(example, rule)}.`

    const out: MCQQuestion[] = []
    for (const kind of kinds) {
      let q: MCQQuestion | null = null
      if (kind === 'code') {
        const w = next()
        if (!w) break
        const correct = codeOf(rule, w)
        const wrong = wrongCodes(w, rule, rng)
        if (wrong.length < 4) continue
        q = {
          id: `numcode-${run}-${setNumber}-${out.length}`,
          instruction: `Letter + number code · set ${setNumber}`,
          context,
          term: `What is the code for '${cap(w)}' in this code language?`,
          correctMeaning: correct,
          options: rng.shuffle([correct, ...wrong.slice(0, 4)]),
          hint: HINT,
          explanation: `${base}\n${workOut(w, rule)}.\nSo '${cap(w)}' is written as ${correct}.`,
        }
      } else if (kind === 'phrase') {
        const w1 = next()
        const w2 = next()
        if (!w1 || !w2) break
        const [c1, c2] = [codeOf(rule, w1), codeOf(rule, w2)]
        const [x, y] = [wrongCodes(w1, rule, rng), wrongCodes(w2, rule, rng)]
        if (x.length < 3 || y.length < 3) continue
        const wrong = [...new Set([`${x[0]} ${c2}`, `${c1} ${y[0]}`, `${x[1]} ${c2}`, `${c1} ${y[1]}`, `${x[2]} ${y[2]}`, `${x[0]} ${y[0]}`])]
        const correct = `${c1} ${c2}`
        if (wrong.length < 4) continue
        q = {
          id: `numcode-${run}-${setNumber}-${out.length}`,
          instruction: `Letter + number code · set ${setNumber}`,
          context,
          term: `What is the code for '${cap(w1)} ${cap(w2)}' in this code language?`,
          correctMeaning: correct,
          options: rng.shuffle([correct, ...wrong.slice(0, 4)]),
          hint: HINT,
          explanation: `${base}\n${workOut(w1, rule)}.\n${workOut(w2, rule)}.\nSo '${cap(w1)} ${cap(w2)}' is written as ${correct} (in the order of the words).`,
        }
      } else {
        const w = next()
        if (!w) break
        const target = codeOf(rule, w)
        const fits = (x: string) => consistent.some((r) => codeOf(r, x) === target)
        const others = candidates.filter((x) => x !== w && !used.has(x) && !fits(x))
        // Two words that share the letter or the number with the code are the tempting ones.
        const sameLetter = others.filter((x) => codeOf(rule, x)[0] === target[0])
        const sameNumber = others.filter((x) => codeOf(rule, x).slice(1) === target.slice(1))
        const pickedWords: string[] = []
        for (const x of [...sameLetter.slice(0, 2), ...sameNumber.slice(0, 2), ...others]) {
          if (pickedWords.length === 4) break
          if (!pickedWords.includes(x)) pickedWords.push(x)
        }
        if (pickedWords.length < 4) continue
        pickedWords.forEach((x) => used.add(x))
        q = {
          id: `numcode-${run}-${setNumber}-${out.length}`,
          instruction: `Letter + number code · set ${setNumber}`,
          context,
          term: `Which of the following words represents the code '${target}'?`,
          correctMeaning: cap(w),
          options: rng.shuffle([w, ...pickedWords]).map(cap),
          hint: HINT,
          explanation: `${base}\n${workOut(w, rule)}.\nSo '${target}' stands for '${cap(w)}'. The other words give ${pickedWords
            .slice(0, 2)
            .map((x) => `${cap(x)} = ${codeOf(rule, x)}`)
            .join(', ')} ...`,
        }
      }
      if (q) out.push(q)
    }
    if (out.length === shape.questions) return out
  }
  return null
}

export function generateLetterNumberQuestions(difficulty: NumCodeDifficulty, direction: NumCodeDirection, count: number, rng: Rng = createRng(randomSeed())): MCQQuestion[] {
  const run = randomSeed().toString(36)
  const out: MCQQuestion[] = []
  let setNumber = 1
  for (let guard = 0; out.length < count && guard < count * 4; guard++) {
    const level: Level = difficulty === 'mixed' ? rng.pick(['easy', 'medium', 'hard'] as const) : difficulty
    const set = buildSet(level, direction, setNumber, rng, run)
    if (!set) continue
    out.push(...set)
    setNumber += 1
  }
  return out.slice(0, count)
}
