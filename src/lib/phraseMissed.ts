// Phrase Rearrangement questions answered wrongly or not in time, kept so that they can be played again. A right answer takes
// the question off the list. The sentences are AI-written for each session, so the sentence itself has to be saved:
//   prepbuddy:phrase-missed:stats   sentence id -> { at, topic, parts, difficulty, timedOut }   (":stats" keys are synced by lib/sync)
import { buildPhraseRearrangementQuestions, type PhraseRearrangementQuestion } from './phraseRearrangement'
import type { PhraseDifficulty, PhraseSentenceSeed } from './phraseRearrangementApi'

const KEY = 'prepbuddy:phrase-missed:stats'
export const MAX_MISSED = 150

export interface MissedPhrase extends PhraseSentenceSeed {
  /** ISO time it was last missed. */
  at: string
  difficulty: PhraseDifficulty
  timedOut: boolean
}

/** The same sentence always gets the same id. */
function sentenceId(parts: string[]): string {
  let a = 5381
  let b = 52711
  for (const ch of parts.join(' ')) {
    const c = ch.codePointAt(0)!
    a = (Math.imul(a, 33) ^ c) >>> 0
    b = (Math.imul(b, 31) + c) >>> 0
  }
  return `p-${a.toString(36)}-${b.toString(36)}`
}

function read(): Record<string, MissedPhrase> {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    if (!data || typeof data !== 'object' || Array.isArray(data)) return {}
    return Object.fromEntries(
      Object.entries(data as Record<string, MissedPhrase>).filter(([, m]) => typeof m?.at === 'string' && typeof m.topic === 'string' && Array.isArray(m.parts) && m.parts.length === 5 && m.parts.every((p) => typeof p === 'string')),
    )
  } catch {
    return {}
  }
}

/** Longest ago first, so that a long list is worked through in turn. */
export const missedPhrases = (): MissedPhrase[] => Object.values(read()).sort((x, y) => x.at.localeCompare(y.at))

/** Called after every answer: a miss is saved, a right answer clears it. */
export function recordPhraseAnswer(q: PhraseRearrangementQuestion, correct: boolean, timedOut: boolean): void {
  const all = read()
  const id = sentenceId(q.parts)
  if (correct) {
    if (!all[id]) return
    delete all[id]
  } else {
    all[id] = { at: new Date().toISOString(), topic: q.topic, parts: q.parts, difficulty: q.difficulty, timedOut }
  }
  const kept = Object.entries(all)
    .sort(([, x], [, y]) => y.at.localeCompare(x.at))
    .slice(0, MAX_MISSED)
  try {
    localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(kept)))
  } catch {
    // storage unavailable or full: the question can still be replayed from the result screen
  }
}

/** The same sentences with their parts and options mixed anew, so the letters cannot be remembered. */
export function replayPhrases(items: Pick<MissedPhrase, 'topic' | 'parts' | 'difficulty'>[], timeLimitSec: number): PhraseRearrangementQuestion[] {
  return items.flatMap((m) => buildPhraseRearrangementQuestions([m], timeLimitSec, m.difficulty))
}
