// Para Jumble questions answered wrongly or not in time, kept so that they can be played again:
//   prepbuddy:para-jumble-missed:stats   paragraph id -> { at, topic, sentences (in the right order), explanation, timedOut }
import { isTextList, missedStore, textId, type MissedItem } from './missedStore'
import { buildParaJumbleQuestions, type ParaJumbleQuestion } from './paraJumble'
import type { ParaJumbleRawParagraph } from './paraJumbleApi'

export const MAX_MISSED_PARAGRAPHS = 100
/** The account sync refuses items over 1500 characters. */
const MAX_ITEM_CHARS = 1450

export interface MissedParagraph extends ParaJumbleRawParagraph, MissedItem {}

const store = missedStore<MissedParagraph>(
  'prepbuddy:para-jumble-missed:stats',
  MAX_MISSED_PARAGRAPHS,
  (m) => typeof m.topic === 'string' && typeof m.explanation === 'string' && isTextList(m.sentences, 5, 6),
)

export const missedParagraphs = store.list

/** The explanation, cut at a word when the whole question would be too long to sync. */
function fitted(q: ParaJumbleQuestion, timedOut: boolean): string {
  const size = JSON.stringify({ at: new Date().toISOString(), topic: q.topic, sentences: q.ordered, explanation: q.explanation, timedOut }).length
  if (size <= MAX_ITEM_CHARS) return q.explanation
  const room = q.explanation.length - (size - MAX_ITEM_CHARS) - 1
  return room < 60 ? '' : `${q.explanation.slice(0, room).replace(/\s+\S*$/, '')}…`
}

export function recordParagraphAnswer(q: ParaJumbleQuestion, correct: boolean, timedOut: boolean): void {
  store.record(textId(q.correctParagraph), correct ? null : { topic: q.topic, sentences: q.ordered, explanation: fitted(q, timedOut), timedOut })
}

/** The same paragraphs with their sentences and options mixed anew, so the letters cannot be remembered. */
export const replayParagraphs = (items: ParaJumbleRawParagraph[], timeLimitSec: number): ParaJumbleQuestion[] => buildParaJumbleQuestions(items, timeLimitSec)
