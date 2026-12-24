import type { Pair, Question } from '../../data/englishSubject/types'

export const NO_ERROR = 'No error'
export const NO_IMPROVEMENT = 'No improvement needed'

/** A question ready to show: its options in display order and which of them is right. */
export interface Prepared {
  q: Question
  topicId: string
  options: string[]
  answer: number
}

export function shuffle<T>(items: readonly T[]): T[] {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Sentence parts, "Only I / Both ..." lists and the closing "No ..." option keep their place; other options are shuffled. */
export function prepare(q: Question, topicId: string): Prepared {
  if (q.kind === 'error') return { q, topicId, options: [...q.parts, NO_ERROR], answer: q.answer }
  if (q.kind === 'choose' && q.fixed) return { q, topicId, options: q.options, answer: q.answer }
  const order = shuffle(q.options.map((_, i) => i))
  const options = order.map((i) => q.options[i])
  if (q.kind === 'improve') return { q, topicId, options: [...options, NO_IMPROVEMENT], answer: q.answer === 4 ? 4 : order.indexOf(q.answer) }
  return { q, topicId, options, answer: order.indexOf(q.answer) }
}

/** For each word of the two sentences: is it one that changed? (longest common run of words, ignoring nothing) */
export function diffWords([wrong, right]: Pair): { wrong: { word: string; changed: boolean }[]; right: { word: string; changed: boolean }[] } {
  const a = wrong.split(' ')
  const b = right.split(' ')
  const len = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0))
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) len[i][j] = a[i] === b[j] ? len[i + 1][j + 1] + 1 : Math.max(len[i + 1][j], len[i][j + 1])
  const outA = a.map((word) => ({ word, changed: true }))
  const outB = b.map((word) => ({ word, changed: true }))
  let i = 0
  let j = 0
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      outA[i++].changed = false
      outB[j++].changed = false
    } else if (len[i + 1][j] >= len[i][j + 1]) i++
    else j++
  }
  return { wrong: outA, right: outB }
}
