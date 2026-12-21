// Questions for the My Words games, built from the player's own words. Wrong options come from the player's other words of
// the same kind where possible (so they are words they know, which makes the choice a real test), padded from the Word
// Usage list when the pool is small.
import { USAGE_WORDS } from '../../data/wordUsage'
import { tooSimilar } from '../bankStudy'
import type { MyWord, WordKind } from './pool'

export type QuestionType = 'meaning' | 'reverse' | 'fill' | 'synonym' | 'antonym' | 'hindi'

export interface MyQuestion {
  id: string
  word: MyWord
  type: QuestionType
  /** What is shown: the word, the meaning, the Hindi, or the sentence with a blank. */
  prompt: string
  /** For fill questions: the sentence around the blank. */
  blank?: Blanked
  options: string[]
  answer: string
}

export const ASK: Record<QuestionType, string> = {
  meaning: 'What does this mean?',
  reverse: 'Which one has this meaning?',
  fill: 'Which one fits the blank?',
  synonym: 'Pick the word closest in meaning to',
  antonym: 'Pick the word opposite in meaning to',
  hindi: 'Which English word means',
}

export function shuffle<T>(items: readonly T[]): T[] {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const pick = <T,>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)]

// ─── Blanks ──────────────────────────────────────────────────────────────────

export interface Blanked {
  before: string
  /** The word as the sentence has it (it may be inflected: "abated" for "abate"). */
  surface: string
  after: string
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** "abate" -> "abat", so "abated", "abates" and "abating" match too. */
function stem(w: string): string {
  const lower = w.toLowerCase()
  if (lower.length <= 4) return lower
  return lower.replace(/(ies|es|ed|ing|e|y|s)$/, '') || lower
}

// past forms of the verbs idioms and phrasal verbs start with most ("broke the ice", "gave up")
const IRREGULAR: Record<string, string[]> = Object.fromEntries(
  (
    'be:is,are,am,was,were,been,being have:has,had,having do:does,did,done go:goes,went,gone come:came break:broke,broken give:gave,given ' +
    'take:took,taken get:got,gotten run:ran bring:brought keep:kept make:made hold:held fall:fell,fallen see:saw,seen throw:threw,thrown ' +
    'beat:beaten bear:bore,borne blow:blew,blown catch:caught draw:drew,drawn drive:drove,driven eat:ate,eaten feel:felt fight:fought ' +
    'find:found fly:flew,flown hang:hung lay:laid lead:led leave:left lie:lay,lain lose:lost meet:met pay:paid ride:rode,ridden ring:rang,rung ' +
    'rise:rose,risen say:said sell:sold send:sent shake:shook,shaken shoot:shot sink:sank,sunk sit:sat speak:spoke,spoken stand:stood ' +
    'stick:stuck strike:struck swear:swore,sworn tear:tore,torn tell:told think:thought wear:wore,worn win:won write:wrote,written ' +
    'buy:bought teach:taught spend:spent build:built bite:bit,bitten hide:hid,hidden steal:stole,stolen grow:grew,grown know:knew,known ' +
    'swim:swam,swum sing:sang,sung begin:began,begun choose:chose,chosen forget:forgot,forgotten freeze:froze,frozen wake:woke,woken'
  )
    .split(' ')
    .map((e) => {
      const [base, forms] = e.split(':')
      return [base, forms.split(',')]
    }),
)

/**
 * Finds the word (or every word of an idiom / phrasal verb, the first one possibly inflected: "broke the ice") in the sentence.
 * Null when it is not there, so no question is made from a sentence that does not actually use the word.
 */
export function blankOut(sentence: string, word: string): Blanked | null {
  const parts = word
    .trim()
    .replace(/\(.*?\)/g, ' ')
    .split(/\s+/)
    .filter((p) => /[A-Za-z]/.test(p))
    .map((p) => p.replace(/[^A-Za-z'-]/g, ''))
  if (parts.length === 0 || parts.length > 8) return null
  const tries = [
    parts.map(escape).join('[\\s-]+'),
    [`(?:${[`${escape(stem(parts[0]))}[a-z]*`, ...(IRREGULAR[parts[0].toLowerCase()] ?? [])].join('|')})`, ...parts.slice(1).map(escape)].join('[\\s-]+'),
    // "someone"/"something" in a dictionary form stands for any words
    parts.map((p) => (/^(one|someone|something|sb|sth|one's|someone's)$/i.test(p) ? "[A-Za-z']+(?:\\s[A-Za-z']+)?" : escape(p))).join('[\\s-]+'),
  ]
  for (const t of tries) {
    const m = new RegExp(`(^|[^A-Za-z])(${t})(?![A-Za-z])`, 'i').exec(sentence)
    if (m) {
      const start = m.index + m[1].length
      return { before: sentence.slice(0, start), surface: m[2], after: sentence.slice(start + m[2].length) }
    }
  }
  return null
}

/** The first example sentence of the word that really contains it, blanked. */
export function fillFor(word: MyWord): Blanked | null {
  for (const s of shuffle(word.examples)) {
    const b = blankOut(s, word.word)
    if (b && b.before.trim() + b.after.trim() !== '') return b
  }
  return null
}

// ─── Options ─────────────────────────────────────────────────────────────────

const PAD_WORDS = USAGE_WORDS.map((w) => ({ word: w.word, meaning: w.meaning }))

/** Three wrong options for `answer`, preferring the player's own words of the same kind. */
function distractors(answer: string, pool: readonly MyWord[], self: MyWord, valueOf: (w: { word: string; meaning: string }) => string, avoid: readonly string[] = []): string[] {
  const sameKind = (k: WordKind) => shuffle(pool.filter((w) => w.key !== self.key && w.kind === k))
  const otherKind = shuffle(pool.filter((w) => w.key !== self.key && w.kind !== self.kind))
  const candidates = [...sameKind(self.kind), ...(self.kind === 'word' ? shuffle(PAD_WORDS) : []), ...otherKind, ...shuffle(PAD_WORDS)]
  const out: string[] = []
  for (const c of candidates) {
    const v = valueOf(c).trim()
    if (!v || tooSimilar(v, answer) || out.some((o) => tooSimilar(o, v)) || avoid.some((a) => tooSimilar(a, v)) || v.toLowerCase() === self.word.toLowerCase()) continue
    out.push(v)
    if (out.length === 3) break
  }
  return out
}

/** The types a word can be asked as. */
export function typesFor(word: MyWord): QuestionType[] {
  const types: QuestionType[] = ['meaning', 'reverse']
  if (fillFor(word)) types.push('fill')
  if (word.synonyms.length > 0) types.push('synonym')
  if (word.antonyms.length > 0) types.push('antonym')
  if (word.hindi) types.push('hindi')
  return types
}

let counter = 0

export function buildQuestion(word: MyWord, type: QuestionType, pool: readonly MyWord[]): MyQuestion | null {
  const id = `q${++counter}-${word.key}`
  const make = (prompt: string, answer: string, wrong: string[], blank?: Blanked): MyQuestion | null =>
    wrong.length < 1 ? null : { id, word, type, prompt, answer, options: shuffle([answer, ...wrong]), blank }

  switch (type) {
    case 'meaning':
      return make(word.word, word.meaning, distractors(word.meaning, pool, word, (w) => w.meaning))
    case 'reverse':
      return make(word.meaning, word.word, distractors(word.word, pool, word, (w) => w.word))
    case 'hindi':
      return word.hindi ? make(word.hindi, word.word, distractors(word.word, pool, word, (w) => w.word)) : null
    case 'fill': {
      const blank = fillFor(word)
      if (!blank) return null
      return make(`${blank.before}_____${blank.after}`, word.word, distractors(word.word, pool, word, (w) => w.word), blank)
    }
    case 'synonym':
    case 'antonym': {
      const list = type === 'synonym' ? word.synonyms : word.antonyms
      const opposite = type === 'synonym' ? word.antonyms : word.synonyms
      if (list.length === 0) return null
      const answer = pick(list)
      // a word from the other list is a fair trap: it is certainly wrong
      const trap = opposite.length > 0 ? [pick(opposite)] : []
      const others = pool.filter((w) => w.key !== word.key).flatMap((w) => [w.word, ...w.synonyms])
      const wrong: string[] = [...trap]
      for (const o of shuffle([...others, ...PAD_WORDS.map((p) => p.word)])) {
        if (wrong.length >= 3) break
        if ([...list, word.word, ...wrong].some((x) => tooSimilar(x, o))) continue
        wrong.push(o)
      }
      return make(word.word, answer, wrong)
    }
  }
}

/** One question per word, each of a type the word supports, varied across the set. */
export function buildMixedQuestions(words: readonly MyWord[], pool: readonly MyWord[]): MyQuestion[] {
  const out: MyQuestion[] = []
  let last: QuestionType | null = null
  for (const w of words) {
    const types = shuffle(typesFor(w))
    // a random type the word supports, not the same as the last question's where there is a choice
    const ordered = [...types.filter((t) => t !== last), ...types]
    for (const t of ordered) {
      const q = buildQuestion(w, t, pool)
      if (q) {
        out.push(q)
        last = t
        break
      }
    }
  }
  return out
}
