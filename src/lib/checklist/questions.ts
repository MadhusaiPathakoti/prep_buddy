import { tooSimilar } from '../bankStudy'
import { shuffle, type MCQQuestion } from '../generators'
import type { Checklist, ChecklistItem, ItemKind, VocabItem, WordNote } from './types'

/** What a game asks about. `paper` is the checklist's own questions, word for word. */
export type Topic = 'all' | 'paper' | 'synonyms' | 'antonyms' | ItemKind

export const TOPICS: { id: Topic; label: string; text: string }[] = [
  { id: 'all', label: 'Everything', text: 'A mix of every kind of question below.' },
  { id: 'paper', label: 'Checklist questions', text: 'The same questions as in the PDF.' },
  { id: 'synonyms', label: 'Synonyms', text: 'Pick the word that means the same.' },
  { id: 'antonyms', label: 'Antonyms', text: 'Pick the opposite.' },
  { id: 'vocab', label: 'Vocabulary', text: 'Words and meanings, including each synonym and antonym.' },
  { id: 'idiom', label: 'Idioms & phrases', text: 'What each one means, and which one fits a meaning.' },
  { id: 'phrasal', label: 'Phrasal verbs', text: 'What each one means, and which one fits a meaning.' },
  { id: 'oneword', label: 'One-word substitutes', text: 'One word for a description, and what every option means.' },
]

const WRONG_OPTIONS = 3
const NONE = 'None of these'

export function itemKey(item: Pick<ChecklistItem, 'kind' | 'term'>): string {
  return `${item.kind}:${item.term.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 36)}`
}

/** An item together with the day it came from. */
interface Source {
  date: string
  key: string
  item: ChecklistItem
}

/** A question knows which item it tests, so a game's result can be filed under the right day. */
export interface ChecklistQuestion extends MCQQuestion {
  date: string
  itemKey: string
}

const lower = (s: string) => s.toLowerCase()

function notesOf(item: ChecklistItem): WordNote[] {
  const head = { word: item.term, meaning: item.meaning }
  if (item.kind === 'vocab') return [head, ...item.synonyms, ...item.antonyms]
  if (item.kind === 'oneword') return [head, ...item.others]
  return [head]
}

/** Every word of an item. Two vocabulary items sharing one (burgeoning, dwindling ...) are about the same idea. */
const wordsOf = (item: ChecklistItem) => new Set(notesOf(item).map((n) => lower(n.word)))

function related(a: ChecklistItem, b: ChecklistItem): boolean {
  if (a === b) return true
  const words = wordsOf(b)
  return [...wordsOf(a)].some((w) => words.has(w))
}

/** Adds wrong options to `start` from `candidates` (in the order given), skipping any that could also be defended as right. */
function wrongOptions(correct: string, start: string[], candidates: string[]): string[] {
  const out: string[] = []
  for (const option of [...start, ...candidates]) {
    if (out.length >= WRONG_OPTIONS) break
    if (tooSimilar(option, correct) || out.some((o) => tooSimilar(o, option))) continue
    out.push(option)
  }
  return out
}

const letters = (s: string) => `Starts with "${s.charAt(0).toUpperCase()}" and has ${s.replace(/[^a-z]/gi, '').length} letters.`
const isWord = (s: string) => /^[A-Za-z-]+$/.test(s)

function explain(item: ChecklistItem): string {
  const lines = [`${item.term}: ${item.meaning}`]
  if (item.kind === 'vocab') {
    if (item.synonyms.length) lines.push(`Synonyms: ${item.synonyms.map((s) => s.word).join(', ')}`)
    if (item.antonyms.length) lines.push(`Antonyms: ${item.antonyms.map((s) => s.word).join(', ')}`)
  }
  return lines.join('\n')
}

type Draft = Omit<MCQQuestion, 'id' | 'options'> & { wrong: string[] }

/** The question as the checklist printed it. */
function paperQuestion(item: ChecklistItem): (Draft & { fixedOptions: string[] }) | null {
  if (item.options.length < 2) return null
  const base = { correctMeaning: item.answer || NONE, wrong: [], fixedOptions: [...item.options, NONE], explanation: explain(item) }
  if (item.kind === 'vocab') return { ...base, instruction: `Choose the ${item.asks}`, term: item.term, hint: `Meaning: ${item.meaning}` }
  if (!item.sentence) return null
  if (item.kind === 'oneword') return { ...base, instruction: `One word for: ${item.meaning.replace(/\.$/, '')}`, term: item.sentence, termSmall: true, noPronounce: true, hint: item.answer ? letters(item.answer) : 'None of the words fits.' }
  return { ...base, instruction: `What does "${item.term}" mean here?`, term: item.sentence, termSmall: true, noPronounce: true, hint: 'Picture what is going on in the sentence, then try each meaning in its place.' }
}

/** word -> meaning */
function meaningQuestion(note: WordNote, item: ChecklistItem, pool: Source[]): Draft {
  // the same item's words only help when they are clearly different: the opposite, or another one-word option
  const own = item.kind === 'oneword' ? notesOf(item).filter((n) => n !== note && n.word !== note.word) : item.kind === 'vocab' ? oppositeSide(item, note) : []
  const others = shuffle(pool.filter((s) => s.item.kind === item.kind && !related(s.item, item)).flatMap((s) => notesOf(s.item)))
  const printed = item.kind === 'idiom' || item.kind === 'phrasal' ? item.options.filter((o) => o !== item.answer) : []
  const correct = printed.length && item.answer ? item.answer : note.meaning // the printed options are worded alike, so none stands out
  return {
    instruction: 'What does it mean?',
    term: note.word,
    noPronounce: !isWord(note.word),
    correctMeaning: correct,
    wrong: wrongOptions(correct, shuffle(printed), [...shuffle(own), ...others].map((n) => n.meaning)),
    hint: item.kind !== 'vocab' && item.sentence && note.word === item.term ? item.sentence : `The meaning starts "${correct.split(' ').slice(0, 2).join(' ')} …"`,
    explanation: note.word === item.term ? explain(item) : `${note.word}: ${note.meaning}\n${item.term}: ${item.meaning}`,
  }
}

function oppositeSide(item: VocabItem, note: WordNote): WordNote[] {
  return item.antonyms.some((a) => a.word === note.word) ? [{ word: item.term, meaning: item.meaning }] : item.antonyms
}

/** meaning -> word */
function wordQuestion(item: ChecklistItem, pool: Source[]): Draft {
  const own = item.kind === 'oneword' ? item.others.map((n) => n.word) : item.kind === 'vocab' ? item.antonyms.map((n) => n.word) : []
  const unrelated = pool.filter((s) => !related(s.item, item))
  const same = shuffle(unrelated.filter((s) => s.item.kind === item.kind).map((s) => s.item.term))
  // a single day has only three idioms, so the other phrases of the day fill the list
  const phrases = item.kind === 'idiom' || item.kind === 'phrasal' ? shuffle(unrelated.filter((s) => s.item.kind === 'idiom' || s.item.kind === 'phrasal').map((s) => s.item.term)) : []
  return {
    instruction: item.kind === 'idiom' ? 'Which idiom means this?' : item.kind === 'phrasal' ? 'Which phrasal verb means this?' : item.kind === 'oneword' ? 'One word for this' : 'Which word means this?',
    term: item.meaning,
    termSmall: true,
    noPronounce: true,
    correctMeaning: item.term,
    wrong: wrongOptions(item.term, shuffle(own), [...same, ...phrases]),
    hint: letters(item.term),
    explanation: explain(item),
  }
}

function pairQuestion(item: VocabItem, type: 'synonym' | 'antonym', term: string, correct: string, pool: Source[]): Draft {
  const trap = type === 'synonym' ? item.antonyms.map((a) => a.word) : shuffle(item.synonyms.map((s) => s.word))
  const others = shuffle(pool.filter((s) => s.item.kind === 'vocab' && !related(s.item, item)).flatMap((s) => notesOf(s.item).map((n) => n.word)))
  return {
    instruction: type === 'synonym' ? 'Choose the synonym' : 'Choose the antonym',
    term,
    noPronounce: !isWord(term),
    correctMeaning: correct,
    wrong: wrongOptions(correct, trap, others),
    hint: letters(correct),
    explanation: explain(item),
  }
}

/** Every question an item can give for a topic, as [type, build]. The type keeps the ids of one item's questions apart. */
function builders(source: Source, topic: Topic, pool: Source[]): [string, () => (Draft & { fixedOptions?: string[] }) | null][] {
  const { item } = source
  if (topic === 'paper') return [['paper', () => paperQuestion(item)]]
  const out: [string, () => (Draft & { fixedOptions?: string[] }) | null][] = []
  if (item.kind === 'vocab') {
    if (topic === 'all' || topic === 'synonyms') item.synonyms.forEach((s, i) => out.push([`syn${i}`, () => pairQuestion(item, 'synonym', item.term, s.word, pool)]))
    if (topic === 'all' || topic === 'antonyms')
      item.antonyms.forEach((a, i) => {
        out.push([`ant${i}`, () => pairQuestion(item, 'antonym', item.term, a.word, pool)])
        // the other way round: the traps are then words from other items, as the item's own synonyms are all right answers
        out.push([`anti${i}`, () => ({ ...pairQuestion(item, 'antonym', a.word, item.term, pool), wrong: wrongOptions(item.term, [], shuffle(pool.filter((s) => s.item.kind === 'vocab' && !related(s.item, item)).flatMap((s) => notesOf(s.item).map((n) => n.word)))) })])
      })
  }
  if (topic === 'all' || topic === item.kind) {
    notesOf(item).forEach((n, i) => out.push([`mean${i}`, () => meaningQuestion(n, item, pool)]))
    out.push(['word', () => wordQuestion(item, pool)])
    if (item.kind === 'idiom' || item.kind === 'phrasal' || item.kind === 'oneword') out.push(['paper', () => paperQuestion(item)])
  }
  return out
}

/** Which topics these checklists have anything for. */
export function availableTopics(checklists: Checklist[]): Set<Topic> {
  const items = checklists.flatMap((c) => c.items)
  const out = new Set<Topic>()
  if (items.length) out.add('all')
  if (items.some((i) => paperQuestion(i))) out.add('paper')
  for (const item of items) {
    out.add(item.kind)
    if (item.kind === 'vocab' && item.synonyms.length) out.add('synonyms')
    if (item.kind === 'vocab' && item.antonyms.length) out.add('antonyms')
  }
  return out
}

export interface GameOptions {
  topic: Topic
  /** Most questions to ask. */
  count: number
  /** Only ask about these items ("<date>|<item key>"), e.g. the ones missed before. */
  only?: Set<string>
}

/**
 * A fresh, shuffled set of questions. Every item comes up once before any comes up twice, and wrong options are drawn from
 * the same checklists, so each game is different.
 */
export function buildGame(checklists: Checklist[], { topic, count, only }: GameOptions): ChecklistQuestion[] {
  const pool: Source[] = checklists.flatMap((c) => c.items.map((item) => ({ date: c.date, key: itemKey(item), item })))
  const queues = shuffle(pool.filter((s) => !only || only.has(`${s.date}|${s.key}`))).map((source) => ({ source, left: shuffle(builders(source, topic, pool)) }))
  const out: ChecklistQuestion[] = []
  while (out.length < count && queues.some((q) => q.left.length)) {
    for (const { source, left } of queues) {
      if (out.length >= count) break
      const next = left.pop()
      const built = next?.[1]()
      if (!next || !built || (!built.fixedOptions && built.wrong.length < 2)) continue
      const { wrong, fixedOptions, ...question } = built
      out.push({ ...question, id: `${source.date}|${source.key}|${next[0]}`, date: source.date, itemKey: source.key, options: fixedOptions ?? shuffle([question.correctMeaning, ...wrong]) })
    }
  }
  return out
}
