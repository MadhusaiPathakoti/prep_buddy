// Checks the list of missed Para Jumble questions. No network. Run: npx tsx scripts/verify-para-jumble-missed.ts
import assert from 'node:assert/strict'
import { buildParaJumbleQuestions, paragraphFromOption } from '../src/lib/paraJumble'
import { MAX_MISSED_PARAGRAPHS, missedParagraphs, recordParagraphAnswer, replayParagraphs } from '../src/lib/paraJumbleMissed'
import { collectionForKey, parseCollection } from '../src/lib/sync/collections'

const memory = new Map<string, string>()
Object.assign(globalThis, { localStorage: { getItem: (k: string) => memory.get(k) ?? null, setItem: (k: string, v: string) => void memory.set(k, v) } })
const KEY = 'prepbuddy:para-jumble-missed:stats'
const raw = (n: number, size = 5, explanation = 'It opens with the topic.') => ({ topic: 'Test', sentences: Array.from({ length: size }, (_, i) => `Paragraph ${n} has sentence ${i + 1}.`), explanation })
const [a, b, c] = buildParaJumbleQuestions([raw(1), raw(2, 6), raw(3)], 30)

recordParagraphAnswer(a, false, false)
recordParagraphAnswer(b, false, true)
recordParagraphAnswer(c, true, false)
recordParagraphAnswer(a, false, false)
assert.deepEqual(missedParagraphs().map((m) => [m.sentences.length, m.timedOut]).sort(), [[5, false], [6, true]], 'misses are saved once, right answers are not')

for (let i = 0; i < 200; i++) {
  for (const q of replayParagraphs(missedParagraphs(), 45)) {
    assert.equal(q.timeLimitSec, 45)
    assert(q.options.includes(q.correctOption) && new Set(q.options).size === 5)
    assert.equal(paragraphFromOption(q, q.correctOption), q.correctParagraph)
    assert.equal(q.explanation, 'It opens with the topic.')
  }
}
recordParagraphAnswer(replayParagraphs(missedParagraphs().filter((m) => m.sentences.length === 5), 45)[0], true, false)
assert.deepEqual(missedParagraphs().map((m) => m.sentences.length), [6], 'a right answer in a replay clears the question')

// long questions are shortened to what the sync accepts, and still clear after the replay
for (const [length, words] of [[150, 110], [225, 110]]) {
  const long = { topic: 'Long', sentences: Array.from({ length: 6 }, (_, i) => `${i} `.padEnd(length, 'word ')), explanation: 'reason '.repeat(words).trim() }
  recordParagraphAnswer(buildParaJumbleQuestions([long], 30)[0], false, false)
  const saved = missedParagraphs().find((m) => m.topic === 'Long')!
  assert(JSON.stringify(saved).length <= 1500 && saved.explanation.length < long.explanation.length, `${JSON.stringify(saved).length}`)
  recordParagraphAnswer(replayParagraphs([saved], 30)[0], true, false)
  assert(!missedParagraphs().some((m) => m.topic === 'Long'))
}

for (const q of buildParaJumbleQuestions(Array.from({ length: MAX_MISSED_PARAGRAPHS + 20 }, (_, i) => raw(i + 10)), 30)) recordParagraphAnswer(q, false, false)
assert.equal(missedParagraphs().length, MAX_MISSED_PARAGRAPHS)
assert.equal(parseCollection(collectionForKey(KEY)!, memory.get(KEY)!)!.size, MAX_MISSED_PARAGRAPHS, 'the list is synced')
memory.set(KEY, '{"x":{"at":1},"y":null,"z":{"at":"2026","topic":"t","sentences":["a"],"explanation":""}}')
assert.deepEqual(missedParagraphs(), [], 'damaged data is ignored')
console.log('OK: missed paragraphs')
