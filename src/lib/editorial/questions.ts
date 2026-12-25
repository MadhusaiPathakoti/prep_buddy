import { tooSimilar } from '../bankStudy'
import { shuffle, type MCQQuestion } from '../generators'
import { ED_LABEL, type EditorialDay, type EdKind, type EdImages } from './types'

/** Each day's loaded pictures: date -> picture id -> data URL. */
export type DayPictures = Record<string, EdImages>

/** What a game asks about. */
export type EdTopic = 'all' | 'picture' | 'meaning' | 'synonyms' | 'antonyms' | 'blank'

export const ED_TOPICS: { id: EdTopic; label: string; text: string }[] = [
  { id: 'all', label: 'Everything', text: 'A mix of every kind of question below.' },
  { id: 'picture', label: 'Picture match', text: 'Name the word, idiom or phrase a card’s picture shows.' },
  { id: 'meaning', label: 'Meanings', text: 'What each card means, and which one fits a meaning.' },
  { id: 'synonyms', label: 'Synonyms', text: 'Pick the word that means the same.' },
  { id: 'antonyms', label: 'Antonyms', text: 'Pick the opposite.' },
  { id: 'blank', label: 'Fill the blank', text: 'Put the right word back into its example sentence.' },
]

const WRONG_OPTIONS = 3

/** One card of one day, in a single shape for every kind. */
export interface EdCard {
  date: string
  key: string
  kind: EdKind
  term: string
  meaning: string
  example: string
  synonyms: string[]
  antonyms: string[]
  img: string
}

export interface EdQuestion extends MCQQuestion {
  date: string
  itemKey: string
}

export function cardKey(kind: EdKind, term: string): string {
  return `${kind}:${term.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 36)}`
}

export function cardsOf(day: EditorialDay): EdCard[] {
  const vocab = day.vocab.map((v) => ({ kind: 'vocab' as const, term: v.word, meaning: v.meaning, example: v.example, synonyms: v.synonyms, antonyms: v.antonyms, img: v.img }))
  const phrases = (['oneword', 'phrasal', 'idiom'] as const).flatMap((kind) => day[kind].map((p) => ({ kind, term: p.term, meaning: p.meaning, example: p.example, synonyms: [], antonyms: [], img: p.img })))
  return [...vocab, ...phrases].map((c) => ({ ...c, date: day.date, key: cardKey(c.kind, c.term) }))
}

/** Adds wrong options from `candidates` (in the order given), skipping any that could also be defended as right. */
function wrongOptions(correct: string, candidates: string[]): string[] {
  const out: string[] = []
  for (const option of candidates) {
    if (out.length >= WRONG_OPTIONS) break
    if (tooSimilar(option, correct) || out.some((o) => tooSimilar(o, option))) continue
    out.push(option)
  }
  return out
}

const letters = (s: string) => `Starts with "${s.charAt(0).toUpperCase()}" and has ${s.replace(/[^a-z]/gi, '').length} letters.`
const isWord = (s: string) => /^[A-Za-z-]+$/.test(s)

function explain(card: EdCard): string {
  const lines = [`${card.term}: ${card.meaning}`]
  if (card.synonyms.length) lines.push(`Synonyms: ${card.synonyms.join(', ')}`)
  if (card.antonyms.length) lines.push(`Antonyms: ${card.antonyms.join(', ')}`)
  if (card.example) lines.push(`Example: ${card.example}`)
  return lines.join('\n')
}

/** Every word a card stands for: two cards that share one are about the same idea, so neither is a wrong option for the other. */
const wordsOf = (c: EdCard) => new Set([c.term, ...c.synonyms, ...c.antonyms].map((w) => w.toLowerCase()))
function related(a: EdCard, b: EdCard): boolean {
  if (a === b) return true
  const w = wordsOf(b)
  return [...wordsOf(a)].some((x) => w.has(x))
}

const COMMON = new Set(['about', 'after', 'another', 'because', 'being', 'between', 'from', 'having', 'into', 'more', 'someone', 'something', 'that', 'their', 'thing', 'things', 'this', 'using', 'very', 'way', 'ways', 'when', 'which', 'while', 'with', 'without', 'person', 'people', 'particular', 'especially'])
const gistCache = new Map<string, Set<string>>()
/** The main words of a meaning, cut to their stems. */
function gist(meaning: string): Set<string> {
  let g = gistCache.get(meaning)
  if (!g) gistCache.set(meaning, (g = new Set((meaning.toLowerCase().match(/[a-z]{4,}/g) ?? []).filter((w) => !COMMON.has(w)).map((w) => w.slice(0, 5)))))
  return g
}
/** How many main words two meanings share. */
export function sharedGist(a: string, b: string): number {
  const gb = [...gist(b)]
  let shared = 0
  for (const w of gist(a)) if (gb.some((x) => x.startsWith(w) || w.startsWith(x))) shared++ // "harm" and "harmf(ul)"
  return shared
}
/** Two meanings close enough ("causes harm" / "produces harmful results") that either word could be defended as the answer. */
export const closeInMeaning = (a: string, b: string) => sharedGist(a, b) >= 2
/** Shuffled, with the cards that nearly mean the same as `card` at the end, so they are wrong options only when nothing else is left. */
function clearFirst(card: EdCard, others: EdCard[]): EdCard[] {
  const near = new Set(others.filter((c) => closeInMeaning(c.meaning, card.meaning)))
  const mixed = shuffle(others)
  return [...mixed.filter((c) => !near.has(c)), ...mixed.filter((c) => near.has(c))]
}

/** Terms to offer as wrong options: the same kind first, then any other card. */
function otherTerms(card: EdCard, pool: EdCard[]): string[] {
  const others = pool.filter((c) => !related(c, card))
  return [...clearFirst(card, others.filter((c) => c.kind === card.kind)), ...clearFirst(card, others.filter((c) => c.kind !== card.kind))].map((c) => c.term)
}

const ASK_TERM: Record<EdKind, string> = {
  vocab: 'Which word means this?',
  oneword: 'One word for this',
  phrasal: 'Which phrasal verb means this?',
  idiom: 'Which idiom or phrase means this?',
}

/** The example with the card's word(s) taken out, or '' when the sentence does not use them recognisably. */
export function blankOut(card: EdCard): string {
  if (!card.example) return ''
  // the word exactly as the card has it, else in another form
  const exact = new RegExp(`(?<![\\p{L}-])${card.term.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+')}(?![\\p{L}-])`, 'giu')
  if (exact.test(card.example)) return card.example.replace(exact, '_____')
  const words = card.term.trim().split(/\s+/)
  if (words.length === 1) {
    // "bifurcate" also matches "bifurcates", "decimate" matches "decimated"
    const w = words[0]
    const stem = w.length > 6 ? w.slice(0, w.length - 2) : w
    const re = new RegExp(`\\b${stem.replace(/[^A-Za-z]/g, '')}[a-z]*\\b`, 'i')
    return re.test(card.example) ? card.example.replace(re, '_____') : ''
  }
  const re = new RegExp(`\\b${words.map((w) => w.replace(/[^A-Za-z']/g, '')).join('\\s+')}\\b`, 'i')
  return re.test(card.example) ? card.example.replace(re, '_____') : ''
}

type Draft = Omit<MCQQuestion, 'id' | 'options'> & { wrong: string[] }

function builders(card: EdCard, topic: EdTopic, pool: EdCard[], pictures: DayPictures): [string, () => Draft | null][] {
  const out: [string, () => Draft | null][] = []
  const want = (t: EdTopic) => topic === 'all' || topic === t
  const label = ED_LABEL[card.kind]

  const picture = card.img ? pictures[card.date]?.[card.img] : undefined
  if (want('picture') && picture)
    out.push([
      'pic',
      () => ({
        instruction: label,
        image: picture,
        term: 'Which one does this picture show?',
        termSmall: true,
        noPronounce: true,
        correctMeaning: card.term,
        wrong: wrongOptions(card.term, otherTerms(card, pool)),
        hint: card.meaning,
        explanation: explain(card),
      }),
    ])

  if (want('meaning')) {
    out.push([
      'mean',
      () => ({
        instruction: 'What does it mean?',
        term: card.term,
        noPronounce: !isWord(card.term),
        correctMeaning: card.meaning,
        wrong: wrongOptions(card.meaning, [
          ...clearFirst(card, pool.filter((c) => c.kind === card.kind && !related(c, card))),
          ...clearFirst(card, pool.filter((c) => c.kind !== card.kind && !related(c, card))),
        ].map((c) => c.meaning)),
        hint: card.example || `The meaning starts "${card.meaning.split(' ').slice(0, 2).join(' ')} …"`,
        explanation: explain(card),
      }),
    ])
    out.push([
      'word',
      () => ({
        instruction: ASK_TERM[card.kind],
        term: card.meaning,
        termSmall: true,
        noPronounce: true,
        correctMeaning: card.term,
        wrong: wrongOptions(card.term, otherTerms(card, pool)),
        hint: letters(card.term),
        explanation: explain(card),
      }),
    ])
  }

  if (card.kind === 'vocab') {
    const otherWords = () => shuffle(pool.filter((c) => c.kind === 'vocab' && !related(c, card)).flatMap((c) => [c.term, ...c.synonyms, ...c.antonyms]))
    if (want('synonyms'))
      card.synonyms.forEach((s, i) =>
        out.push([`syn${i}`, () => ({ instruction: 'Choose the synonym', term: card.term, correctMeaning: s, wrong: wrongOptions(s, [...shuffle(card.antonyms).slice(0, 1), ...otherWords()]), hint: letters(s), explanation: explain(card) })]),
      )
    if (want('antonyms'))
      card.antonyms.forEach((a, i) =>
        out.push([`ant${i}`, () => ({ instruction: 'Choose the antonym', term: card.term, correctMeaning: a, wrong: wrongOptions(a, [...shuffle(card.synonyms).slice(0, 1), ...otherWords()]), hint: letters(a), explanation: explain(card) })]),
      )
  }

  if (want('blank')) {
    const sentence = blankOut(card)
    if (sentence)
      out.push([
        'blank',
        () => ({
          instruction: 'Fill in the blank',
          term: sentence,
          termSmall: true,
          noPronounce: true,
          correctMeaning: card.term,
          wrong: wrongOptions(card.term, otherTerms(card, pool)),
          hint: card.meaning,
          explanation: explain(card),
        }),
      ])
  }
  return out
}

/** Stands for a picture that is not loaded yet, so a game can be put together first and only its own pictures fetched. */
const PENDING = 'pending:'

/** Every picture the cards point at, as not loaded yet, except the ones in `without` ("<date>|<id>"). */
export function pendingPictures(days: EditorialDay[], without: Set<string> = new Set()): DayPictures {
  const out: DayPictures = {}
  for (const c of days.flatMap(cardsOf)) {
    if (!c.img || without.has(`${c.date}|${c.img}`)) continue
    ;(out[c.date] ??= {})[c.img] = `${PENDING}${c.date}|${c.img}`
  }
  return out
}

/** Builds a game and loads just the pictures its questions show. A question whose picture cannot be loaded is replaced. */
export async function buildGameWithPictures(days: EditorialDay[], options: EdGameOptions, load: (want: Record<string, string[]>) => Promise<DayPictures>): Promise<EdQuestion[]> {
  const failed = new Set<string>()
  for (let attempt = 1; ; attempt++) {
    const questions = buildGame(days, pendingPictures(days, failed), options)
    const want: Record<string, string[]> = {}
    const idOf = (q: EdQuestion) => (q.image?.startsWith(PENDING) ? q.image.slice(PENDING.length).split('|') : null)
    for (const q of questions) {
      const at = idOf(q)
      if (at) (want[at[0]] ??= []).push(at[1])
    }
    if (!Object.keys(want).length) return questions
    const loaded = await load(want)
    const before = failed.size
    const ready = questions.flatMap((q) => {
      const at = idOf(q)
      if (!at) return [q]
      const image = loaded[at[0]]?.[at[1]]
      if (image) return [{ ...q, image }]
      failed.add(at.join('|'))
      return []
    })
    if (failed.size === before || attempt === 2) return ready
  }
}

/** Which topics these days have anything for (`pictures`: the pictures that are loaded). */
export function availableTopics(days: EditorialDay[], pictures: DayPictures, kinds?: EdKind[]): Set<EdTopic> {
  const pool = days.flatMap(cardsOf)
  const out = new Set<EdTopic>()
  for (const t of ED_TOPICS) if (pool.some((c) => (!kinds || kinds.includes(c.kind)) && builders(c, t.id, pool, pictures).length > 0)) out.add(t.id)
  return out
}

export interface EdGameOptions {
  topic: EdTopic
  count: number
  /** Only ask about these cards ("<date>|<card key>"), e.g. the ones missed before. */
  only?: Set<string>
  /** Only ask about cards of these kinds (a bank's game); the other cards still give wrong options. */
  kinds?: EdKind[]
}

/** A fresh, shuffled set of questions: every card comes up once before any comes up twice. */
export function buildGame(days: EditorialDay[], pictures: DayPictures, { topic, count, only, kinds }: EdGameOptions): EdQuestion[] {
  const pool = days.flatMap(cardsOf)
  const queues = shuffle(pool.filter((c) => (!only || only.has(`${c.date}|${c.key}`)) && (!kinds || kinds.includes(c.kind)))).map((card) => ({ card, left: shuffle(builders(card, topic, pool, pictures)) }))
  const out: EdQuestion[] = []
  while (out.length < count && queues.some((q) => q.left.length)) {
    for (const { card, left } of queues) {
      if (out.length >= count) break
      const next = left.pop()
      const built = next?.[1]()
      if (!next || !built || built.wrong.length < 2) continue
      const { wrong, ...question } = built
      out.push({ ...question, id: `${card.date}|${card.key}|${next[0]}`, date: card.date, itemKey: card.key, options: shuffle([question.correctMeaning, ...wrong]) })
    }
  }
  return out
}
