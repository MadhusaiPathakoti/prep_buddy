// Phrase Rearrangement questions answered wrongly or not in time, kept so that they can be played again:
//   prepbuddy:phrase-missed:stats   sentence id -> { at, topic, parts, difficulty, timedOut }
import { isTextList, missedStore, textId, type MissedItem } from './missedStore'
import { buildPhraseRearrangementQuestions, type PhraseRearrangementQuestion } from './phraseRearrangement'
import type { PhraseDifficulty, PhraseSentenceSeed } from './phraseRearrangementApi'

export const MAX_MISSED = 150

export interface MissedPhrase extends PhraseSentenceSeed, MissedItem {
  difficulty: PhraseDifficulty
}

const store = missedStore<MissedPhrase>('prepbuddy:phrase-missed:stats', MAX_MISSED, (m) => typeof m.topic === 'string' && isTextList(m.parts, 5))

export const missedPhrases = store.list

export function recordPhraseAnswer(q: PhraseRearrangementQuestion, correct: boolean, timedOut: boolean): void {
  store.record(textId(q.parts.join(' ')), correct ? null : { topic: q.topic, parts: q.parts, difficulty: q.difficulty, timedOut })
}

/** The same sentences with their parts and options mixed anew, so the letters cannot be remembered. */
export function replayPhrases(items: Pick<MissedPhrase, 'topic' | 'parts' | 'difficulty'>[], timeLimitSec: number): PhraseRearrangementQuestion[] {
  return items.flatMap((m) => buildPhraseRearrangementQuestions([m], timeLimitSec, m.difficulty))
}
