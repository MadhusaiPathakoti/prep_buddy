// Checks the Word Usage bank, its options and the choice of words: npm run verify:usage
import assert from 'node:assert/strict'
import { USAGE_WORDS } from '../src/data/wordUsage'
import type { EntryStat } from '../src/lib/bankStudy'
import { collectionForKey, keyForCollection } from '../src/lib/sync/collections'
import { buildUsageQuestion, pickUsageWords, usageConclusion, usagePool, USAGE_KEY, type UsageMarks } from '../src/lib/wordUsage'

const tally: Record<string, number> = {}
const ids = new Set<string>()
const sentences = new Set<string>()
for (const w of USAGE_WORDS) {
  assert.match(w.id, /^[a-z-]+$/, `${w.word}: id`)
  assert(!ids.has(w.id), `${w.word}: listed twice`)
  ids.add(w.id)
  assert(['noun', 'verb', 'adjective', 'adverb'].includes(w.pos), `${w.word}: part of speech "${w.pos}"`)
  assert.equal(w.synonyms.length, 3, `${w.word}: 3 synonyms`)
  const stem = w.word.toLowerCase().slice(0, w.word.length > 4 ? -1 : undefined)
  for (const s of w.sentences) {
    assert(s.text.toLowerCase().includes(stem), `${w.word}: not used in "${s.text}"`)
    assert(/[.?!"]$/.test(s.text) && s.why.endsWith('.'), `${w.word}: full stop missing`)
    assert(!sentences.has(s.text), `${w.word}: repeated sentence`)
    sentences.add(s.text)
  }
  const right = w.sentences.flatMap((s, i) => (s.ok ? ['abc'[i]] : []))
  for (let i = 0; i < 50; i++) {
    const q = buildUsageQuestion(w)
    assert.equal(new Set(q.options).size, 5, `${w.word}: 5 different options`)
    const key = q.options[q.correctIndex]
    assert.deepEqual(key.startsWith('None') ? [] : key.match(/\b[abc]\b/g), right, `${w.word}: key "${key}"`)
    if (i === 0) tally[key] = (tally[key] ?? 0) + 1
  }
  assert.deepEqual([...usageConclusion(w).matchAll(/\(([abc])\)/g)].map((m) => m[1]), right, `${w.word}: conclusion`)
}

// choosing words
const [a, b, c, d] = USAGE_WORDS.map((w) => w.id)
const now = new Date().toISOString()
const old = new Date(Date.now() - 10 * 86400000).toISOString()
const stat = (last: 'right' | 'wrong', at: string): EntryStat => ({ right: 1, wrong: 1, last, at })
const marks: UsageMarks = {
  learned: { [a]: now, [b]: now, [c]: now },
  favorites: new Map([[a, now], [d, old]]),
  stats: { [a]: stat('right', now), [b]: stat('right', old), [c]: stat('wrong', now) },
}
const idsOf = (list: { id: string }[]) => list.map((w) => w.id).sort()
assert.deepEqual(idsOf(usagePool('learned', marks)), [a, b, c].sort())
assert.deepEqual(idsOf(usagePool('favourites', marks)), [a, d].sort())
assert.deepEqual(idsOf(usagePool('favourites', { ...marks, recency: 3 })), [a])
assert.deepEqual(idsOf(usagePool('missed', marks)), [c])
assert.equal(usagePool('new', marks).length, USAGE_WORDS.length - 3)
assert.deepEqual(idsOf(pickUsageWords('learned', marks, 1)), [c], 'a missed word is revised first')
assert.deepEqual(idsOf(pickUsageWords('learned', marks, 2)), [b, c].sort(), 'then the one seen longest ago')

for (const key of [`prepbuddy:favorites:${USAGE_KEY}`, `prepbuddy:${USAGE_KEY}:learn`, `prepbuddy:${USAGE_KEY}:stats`, `prepbuddy:${USAGE_KEY}:history`]) {
  assert.equal(keyForCollection(collectionForKey(key) ?? ''), key, `${key} must sync`)
}

console.log(`OK: ${USAGE_WORDS.length} words, ${sentences.size} sentences`)
console.log(tally)
