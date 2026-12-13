// The typing curriculum: finger placement row by row, then capitals, numbers, letter combinations, words and sentences.
// Each lesson builds a fresh practice text every time it is played.
import { COMMON_WORDS, LONG_WORDS, SENTENCES_LONG, SENTENCES_SHORT, pick, shuffle, wordsUsing } from './content'

export type TypingMode = 'strict' | 'free'

export interface Lesson {
  id: string
  stage: string
  title: string
  blurb: string
  /** Keys this lesson introduces (shown on the card and highlighted on the keyboard). */
  newKeys?: string
  targetWpm: number
  /** strict: a wrong key does not move on (learn the right finger). free: errors stay, Backspace allowed (like a real test). */
  mode: TypingMode
  build: () => string
}

export interface Stage {
  id: string
  title: string
  blurb: string
}

export const STAGES: Stage[] = [
  { id: 'home', title: '1 · Home row', blurb: 'Rest your fingers on A S D F and J K L ; — feel the bumps on F and J. Every key is reached from here.' },
  { id: 'top', title: '2 · Top row', blurb: 'Reach up from the home row and come straight back. The fingers move, the hands stay.' },
  { id: 'bottom', title: '3 · Bottom row', blurb: 'Curl down for the bottom row. Keep the wrists still and let the fingers do the travel.' },
  { id: 'shift', title: '4 · Capitals & punctuation', blurb: 'Hold Shift with the little finger of the opposite hand, and add the punctuation marks.' },
  { id: 'numbers', title: '5 · Number row', blurb: 'The longest reach. Go up from the home row with the same finger that owns the column.' },
  { id: 'combos', title: '6 · Letter combinations', blurb: 'The pairs and triples that make up most English text. Fluent combos are where speed comes from.' },
  { id: 'words', title: '7 · Word practice', blurb: 'Type whole words as one movement, not letter by letter.' },
  { id: 'sentences', title: '8 · Sentence practice', blurb: 'Real sentences with capitals, punctuation and numbers. Errors stay on screen and Backspace works, as in a typing test.' },
]

const rnd = (n: number) => Math.floor(Math.random() * n)

/** Random letter groups like "fjf jjf", drawn from `from`, each containing at least one of `must`. */
function groups(from: string, count: number, minLen: number, maxLen: number, must = from): string[] {
  const out: string[] = []
  for (let i = 0; i < count; i++) {
    const len = minLen + rnd(maxLen - minLen + 1)
    let g = ''
    for (let j = 0; j < len; j++) g += from[rnd(from.length)]
    if (![...g].some((c) => must.includes(c))) g = g.slice(0, -1) + must[rnd(must.length)]
    out.push(g)
  }
  return out
}

/** A key lesson: drill the new keys, mix them with the keys already learnt, then real words that use only learnt keys. */
function keyLessonText(newKeys: string, allowed: string): string {
  const parts: string[] = []
  for (const k of newKeys) parts.push(k.repeat(3), k.repeat(3))
  parts.push(...groups(newKeys, 8, 2, 4))
  parts.push(...groups(allowed, 10, 3, 5, newKeys))
  const words = wordsUsing(allowed)
  const withNew = words.filter((w) => [...newKeys].some((k) => w.includes(k)))
  const pool = withNew.length >= 4 ? withNew : words
  if (pool.length >= 3) for (let i = 0; i < 14; i++) parts.push(pick(pool))
  else parts.push(...groups(allowed, 8, 3, 5, newKeys))
  return parts.join(' ')
}

const LETTER_STAGES: { stage: string; steps: string[] }[] = [
  { stage: 'home', steps: ['fj', 'dk', 'sl', 'a;', 'gh'] },
  { stage: 'top', steps: ['ei', 'ru', 'ty', 'wo', 'qp'] },
  { stage: 'bottom', steps: ['vm', 'c,', 'x.', 'z/', 'bn'] },
]

const KEY_TARGET: Record<string, number> = { home: 12, top: 15, bottom: 18 }

function letterLessons(): Lesson[] {
  const out: Lesson[] = []
  let allowed = ''
  for (const { stage, steps } of LETTER_STAGES) {
    const stageStart = allowed
    for (const keys of steps) {
      allowed += keys
      const a = allowed
      const display = [...keys].map((k) => k.toUpperCase()).join(' ')
      out.push({
        id: `${stage}-${keys.replace(/[;,./]/g, (c) => ({ ';': 'semi', ',': 'comma', '.': 'dot', '/': 'slash' })[c]!)}`,
        stage,
        title: `Keys ${display}`,
        blurb: `New keys: ${display}. Then mixed with everything learnt so far.`,
        newKeys: keys,
        targetWpm: KEY_TARGET[stage],
        mode: 'strict',
        build: () => keyLessonText(keys, a),
      })
    }
    const rowKeys = allowed.slice(stageStart.length)
    const a = allowed
    out.push({
      id: `${stage}-review`,
      stage,
      title: 'Row review',
      blurb: 'Every key of this row and the rows before it, as letter groups and words.',
      newKeys: rowKeys,
      targetWpm: KEY_TARGET[stage] + 3,
      mode: 'strict',
      build: () => [...groups(rowKeys, 10, 3, 5), ...shuffle(wordsUsing(a)).slice(0, 24)].join(' '),
    })
  }
  return out
}

const cap = (w: string) => w[0].toUpperCase() + w.slice(1)
const words = (n: number, pool: readonly string[] = COMMON_WORDS) => Array.from({ length: n }, () => pick(pool))

const PUNCT_WRAP: ((w: string) => string)[] = [
  (w) => `${w},`, (w) => `${w}.`, (w) => `${w};`, (w) => `${w}:`, (w) => `${w}?`, (w) => `${w}!`, (w) => `'${w}'`, (w) => `"${w}"`, (w) => `${w}-`, (w) => `(${w})`,
]

function numberGroups(digits: string, count: number): string {
  return groups(digits, count, 2, 4).join(' ')
}

const BIGRAMS = ['th', 'he', 'in', 'er', 'an', 're', 'on', 'at', 'en', 'nd', 'ti', 'es', 'or', 'te', 'of', 'ed', 'is', 'it', 'al', 'ar', 'st', 'to', 'nt', 'ng']
const TRIGRAMS = ['the', 'and', 'ing', 'ion', 'ent', 'tio', 'for', 'her', 'ter', 'hat', 'tha', 'ere', 'ate', 'his', 'con', 'res', 'ver', 'all', 'ons', 'nce']
const ALTERNATING = ['also', 'both', 'city', 'down', 'form', 'hand', 'held', 'land', 'make', 'name', 'paid', 'risk', 'sign', 'such', 'they', 'turn', 'visit', 'when', 'work', 'world', 'their', 'right', 'eight', 'social', 'problem', 'element', 'chairman']
const SAME_FINGER = ['ed', 'de', 'ce', 'ec', 'un', 'nu', 'my', 'ym', 'ju', 'hy', 'ki', 'lo', 'ol', 'sw', 'ws', 'fr', 'rf', 'gr', 'br', 'tr']
const DOUBLES = ['ll', 'ee', 'ss', 'oo', 'tt', 'ff', 'pp', 'rr', 'mm', 'nn', 'cc', 'dd']

function comboText(units: string[], reps: number): string {
  const parts: string[] = []
  for (const u of shuffle(units).slice(0, 10)) {
    for (let i = 0; i < reps; i++) parts.push(u)
    const ws = COMMON_WORDS.filter((w) => w.includes(u))
    if (ws.length) parts.push(pick(ws), pick(ws))
  }
  return parts.join(' ')
}

const OTHER_LESSONS: Lesson[] = [
  {
    id: 'shift-caps', stage: 'shift', title: 'Capital letters', blurb: 'Left-hand letters use Right Shift; right-hand letters use Left Shift.', newKeys: '⇧',
    targetWpm: 18, mode: 'strict', build: () => words(30).map((w, i) => (i % 2 === 0 ? cap(w) : w)).join(' '),
  },
  {
    id: 'shift-punct', stage: 'shift', title: 'Punctuation', blurb: 'Comma, full stop, semicolon, colon, quotes, question and exclamation marks, hyphen and brackets.', newKeys: ",.;:'\"?!-()",
    targetWpm: 18, mode: 'strict', build: () => words(28).map((w) => (Math.random() < 0.6 ? pick(PUNCT_WRAP)(w) : w)).join(' '),
  },
  {
    id: 'shift-mixed', stage: 'shift', title: 'Short sentences', blurb: 'Capitals and punctuation inside simple sentences.', targetWpm: 20, mode: 'strict',
    build: () => shuffle(SENTENCES_SHORT).slice(0, 5).join(' '),
  },
  { id: 'num-left', stage: 'numbers', title: 'Numbers 1 – 5', blurb: 'Left hand: 1 little, 2 ring, 3 middle, 4 and 5 index.', newKeys: '12345', targetWpm: 12, mode: 'strict', build: () => numberGroups('12345', 24) },
  { id: 'num-right', stage: 'numbers', title: 'Numbers 6 – 0', blurb: 'Right hand: 6 and 7 index, 8 middle, 9 ring, 0 little.', newKeys: '67890', targetWpm: 12, mode: 'strict', build: () => numberGroups('67890', 24) },
  {
    id: 'num-mixed', stage: 'numbers', title: 'Numbers in text', blurb: 'All ten digits, then amounts, dates and counts inside words.', newKeys: '0-9', targetWpm: 15, mode: 'strict',
    build: () => {
      const parts = [numberGroups('1234567890', 10)]
      for (let i = 0; i < 8; i++) parts.push(`${pick(COMMON_WORDS)} ${1 + rnd(999)}`, `${1 + rnd(28)}/${1 + rnd(12)}/20${10 + rnd(20)}`)
      return parts.join(' ')
    },
  },
  { id: 'combo-bigrams', stage: 'combos', title: 'Common pairs', blurb: 'th he in er an re on at … the most frequent letter pairs in English.', targetWpm: 22, mode: 'strict', build: () => comboText(BIGRAMS, 3) },
  { id: 'combo-trigrams', stage: 'combos', title: 'Common triples', blurb: 'the and ing ion ent … type each as one roll of the fingers.', targetWpm: 22, mode: 'strict', build: () => comboText(TRIGRAMS, 3) },
  { id: 'combo-alternate', stage: 'combos', title: 'Hand alternation', blurb: 'Words that swap hands on almost every letter — the fastest words to type.', targetWpm: 25, mode: 'strict', build: () => words(30, ALTERNATING).join(' ') },
  { id: 'combo-samefinger', stage: 'combos', title: 'Same-finger reaches', blurb: 'ed un my ki … one finger types both letters; the slowest moves to master.', targetWpm: 20, mode: 'strict', build: () => comboText(SAME_FINGER, 3) },
  { id: 'combo-doubles', stage: 'combos', title: 'Double letters', blurb: 'll ee ss oo tt … a quick double tap with the same finger.', targetWpm: 22, mode: 'strict', build: () => comboText(DOUBLES, 2) },
  { id: 'words-100', stage: 'words', title: 'Top 100 words', blurb: 'The hundred most used words make up about half of everything you will type.', targetWpm: 25, mode: 'strict', build: () => words(40, COMMON_WORDS.slice(0, 100)).join(' ') },
  { id: 'words-300', stage: 'words', title: 'Top 300 words', blurb: 'A wider set of everyday words.', targetWpm: 28, mode: 'strict', build: () => words(40, COMMON_WORDS.slice(0, 300)).join(' ') },
  { id: 'words-long', stage: 'words', title: 'Long words', blurb: 'Seven letters and more: keep a steady rhythm through the whole word.', targetWpm: 25, mode: 'strict', build: () => words(22, LONG_WORDS).join(' ') },
  { id: 'words-mixed', stage: 'words', title: 'Mixed words', blurb: 'Short, long and capitalised words together.', targetWpm: 28, mode: 'strict', build: () => words(36, [...COMMON_WORDS, ...LONG_WORDS]).map((w) => (Math.random() < 0.2 ? cap(w) : w)).join(' ') },
  { id: 'sent-short', stage: 'sentences', title: 'Short sentences', blurb: 'Simple sentences, Backspace allowed.', targetWpm: 28, mode: 'free', build: () => shuffle(SENTENCES_SHORT).slice(0, 7).join(' ') },
  { id: 'sent-long', stage: 'sentences', title: 'Long sentences', blurb: 'Longer sentences with commas, quotes and numbers.', targetWpm: 30, mode: 'free', build: () => shuffle(SENTENCES_LONG).slice(0, 5).join(' ') },
  { id: 'sent-paragraph', stage: 'sentences', title: 'Paragraph', blurb: 'A full paragraph, like a typing test passage.', targetWpm: 32, mode: 'free', build: () => shuffle(SENTENCES_LONG).slice(0, 9).join(' ') },
]

export const LESSONS: Lesson[] = [...letterLessons(), ...OTHER_LESSONS]

export const lessonById = (id: string) => LESSONS.find((l) => l.id === id)

export function nextLesson(id: string): Lesson | undefined {
  const i = LESSONS.findIndex((l) => l.id === id)
  return i >= 0 ? LESSONS[i + 1] : undefined
}

// ---- Timed drills ----

export type DrillContent = 'words' | 'sentences' | 'numbers' | 'hard'

export const DRILL_CONTENT: { id: DrillContent; label: string; hint: string }[] = [
  { id: 'words', label: 'Common words', hint: 'Lowercase, top 300' },
  { id: 'sentences', label: 'Sentences', hint: 'Capitals & punctuation' },
  { id: 'hard', label: 'Long words', hint: 'Long & capitalised' },
  { id: 'numbers', label: 'Numbers & symbols', hint: 'Amounts, dates, %' },
]

export const DRILL_SECONDS = [30, 60, 120, 300] as const

/** Enough text that nobody runs out before the clock does (about 200 WPM for the duration). */
export function buildDrill(content: DrillContent, seconds: number): string {
  const chars = Math.max(400, Math.ceil((seconds / 60) * 200 * 5))
  let text = ''
  let last = ''
  while (text.length < chars) {
    let chunk: string
    if (content === 'sentences') chunk = pick([...SENTENCES_SHORT, ...SENTENCES_LONG])
    else if (content === 'hard') chunk = Math.random() < 0.3 ? cap(pick(LONG_WORDS)) : pick(LONG_WORDS)
    else if (content === 'numbers') {
      const r = rnd(5)
      chunk = r === 0 ? `Rs ${(100 + rnd(99900)).toLocaleString('en-IN')}` : r === 1 ? `${1 + rnd(99)}%` : r === 2 ? `${1 + rnd(28)}/${1 + rnd(12)}/20${10 + rnd(20)}` : r === 3 ? `#${100 + rnd(900)}` : pick(COMMON_WORDS)
    } else chunk = pick(COMMON_WORDS.slice(0, 300))
    if (chunk === last) continue
    last = chunk
    text += (text ? ' ' : '') + chunk
  }
  return text
}
