// Word Sequence game: four marked words of a sentence are jumbled; choose the sequence (such as DCBA) that repairs it.
import { SEQUENCE_SENTENCES, type SequenceSentence } from '../data/wordSequence'
import { createStatsStore, type EntryStat } from './bankStudy'
import { shuffle } from './comboOptions'

export const SEQUENCE_KEY = 'word-sequence'
export const sequenceStats = createStatsStore(SEQUENCE_KEY)
export const NO_CHANGE = 'No rearrangement required'
const LETTERS = ['A', 'B', 'C', 'D']
/** How often the sentence is shown already correct. */
const NO_CHANGE_RATE = 1 / 7

function permutations(items: number[]): number[][] {
  if (items.length <= 1) return [items]
  return items.flatMap((x, i) => permutations([...items.slice(0, i), ...items.slice(i + 1)]).map((rest) => [x, ...rest]))
}
/** Every order except the untouched one. */
const ORDERS = permutations([0, 1, 2, 3]).filter((p) => p.some((x, i) => x !== i))
const label = (order: readonly number[]) => order.map((i) => LETTERS[i]).join('')

export interface SequenceQuestion {
  id: string
  /** Text around the four places: always five pieces. */
  pieces: string[]
  /** The words as printed at (A), (B), (C), (D). */
  shown: string[]
  /** For each place, the right word, the letter it is printed at, and the reason. */
  answer: { word: string; letter: string; why: string }[]
  options: string[]
  correctIndex: number
}

export function parseSentence(text: string): { pieces: string[]; words: string[] } {
  const parts = text.split(/\[([^\]]+)\]/)
  return { pieces: parts.filter((_, i) => i % 2 === 0), words: parts.filter((_, i) => i % 2 === 1) }
}

export function buildSequenceQuestion(sentence: SequenceSentence, random: () => number = Math.random): SequenceQuestion {
  const { pieces, words } = parseSentence(sentence.text)
  const untouched = random() < NO_CHANGE_RATE
  // order[place] = the printed position that holds the right word for that place. Every word is moved, as in the exam.
  const moved = ORDERS.filter((p) => p.every((x, i) => x !== i))
  const order = untouched ? [0, 1, 2, 3] : moved[Math.floor(random() * moved.length)]
  const shown: string[] = []
  order.forEach((from, place) => {
    shown[from] = words[place]
  })

  // Two wrong options begin with the right letter, so that placing only the first word is not enough.
  const wrong = shuffle(ORDERS.filter((p) => label(p) !== label(order)), random)
  const sameStart = wrong.filter((p) => p[0] === order[0])
  const close = untouched ? [] : sameStart.slice(0, 2)
  const others = wrong.filter((p) => !close.includes(p)).slice(0, (untouched ? 4 : 3) - close.length)
  const sequences = shuffle([...(untouched ? [] : [order]), ...close, ...others], random).map(label)
  const options = [...sequences, NO_CHANGE]
  return {
    id: sentence.id,
    pieces,
    shown,
    answer: words.map((word, place) => ({ word, letter: LETTERS[order[place]], why: sentence.why[place] })),
    options,
    correctIndex: untouched ? 4 : options.indexOf(label(order)),
  }
}

export type SequenceSource = 'all' | 'missed'

export function sequencePool(source: SequenceSource, stats: Record<string, EntryStat>): SequenceSentence[] {
  return source === 'missed' ? SEQUENCE_SENTENCES.filter((s) => stats[s.id]?.last === 'wrong') : SEQUENCE_SENTENCES
}

/** Sentences never played come first, then the ones missed last time, then the ones played longest ago. */
export function pickSequenceSentences(source: SequenceSource, stats: Record<string, EntryStat>, count: number, random: () => number = Math.random): SequenceSentence[] {
  const rank = (s: SequenceSentence) => (!stats[s.id] ? 0 : stats[s.id].last === 'wrong' ? 1 : 2)
  const at = (s: SequenceSentence) => Date.parse(stats[s.id]?.at ?? '') || 0
  const ordered = shuffle(sequencePool(source, stats), random).sort((a, b) => rank(a) - rank(b) || at(a) - at(b))
  return shuffle(ordered.slice(0, count), random)
}
