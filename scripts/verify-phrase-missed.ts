// Checks the list of missed Phrase Rearrangement questions. No network. Run: npx tsx scripts/verify-phrase-missed.ts
import assert from 'node:assert/strict'
import { MAX_MISSED, missedPhrases, recordPhraseAnswer, replayPhrases } from '../src/lib/phraseMissed'
import { buildPhraseRearrangementQuestions, sentenceFromOption } from '../src/lib/phraseRearrangement'
import { collectionForKey, parseCollection } from '../src/lib/sync/collections'

const memory = new Map<string, string>()
Object.assign(globalThis, { localStorage: { getItem: (k: string) => memory.get(k) ?? null, setItem: (k: string, v: string) => void memory.set(k, v) } })
const KEY = 'prepbuddy:phrase-missed:stats'
const seed = (n: number) => ({ topic: 'Test', parts: [`Sentence ${n}`, 'is cut', 'into five', 'short parts', 'for this check.'] })
const [a, b, c] = buildPhraseRearrangementQuestions([seed(1), seed(2), seed(3)], 30, 'hard')

recordPhraseAnswer(a, false, false)
recordPhraseAnswer(b, false, true)
recordPhraseAnswer(c, true, false)
assert.deepEqual(missedPhrases().map((m) => m.timedOut).sort(), [false, true], 'wrong and timed-out questions are saved, right ones are not')
recordPhraseAnswer(a, false, true)
assert.equal(missedPhrases().length, 2, 'the same sentence is saved once')

for (let i = 0; i < 200; i++) {
  const again = replayPhrases(missedPhrases(), 45)
  assert.equal(again.length, 2)
  for (const q of again) {
    assert.equal(q.timeLimitSec, 45)
    assert.equal(q.difficulty, 'hard')
    assert(q.options.includes(q.correctOption) && new Set(q.options).size === 5)
    assert.equal(sentenceFromOption(q, q.correctOption), q.correctSentence)
  }
}
recordPhraseAnswer(replayPhrases(missedPhrases().filter((m) => m.parts[0] === 'Sentence 1'), 45)[0], true, false)
assert.deepEqual(missedPhrases().map((m) => m.parts[0]), ['Sentence 2'], 'a right answer in a replay clears the question')

for (const q of buildPhraseRearrangementQuestions(Array.from({ length: MAX_MISSED + 20 }, (_, i) => seed(i + 10)), 30)) recordPhraseAnswer(q, false, false)
assert.equal(missedPhrases().length, MAX_MISSED, 'ids are different and the list is limited')
const entries = parseCollection(collectionForKey(KEY)!, memory.get(KEY)!)!
assert.equal(entries.size, MAX_MISSED, 'the list is synced')
memory.set(KEY, '{"x":{"at":1},"y":null}')
assert.deepEqual(missedPhrases(), [], 'damaged data is ignored')
console.log('OK: missed phrases')
