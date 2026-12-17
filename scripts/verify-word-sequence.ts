// Checks the Word Sequence sentences and the questions built from them: npm run verify:sequence
import assert from 'node:assert/strict'
import { SEQUENCE_SENTENCES } from '../src/data/wordSequence'
import type { EntryStat } from '../src/lib/bankStudy'
import { pickLeastPlayed, playPool } from '../src/lib/leastPlayed'
import { buildSequenceQuestion, NO_CHANGE, parseSentence } from '../src/lib/wordSequence'

const texts = new Set<string>()
const keys: Record<string, number> = {}
const levels: Record<string, { sentences: number; shortest: number; longest: number }> = {}
for (const s of SEQUENCE_SENTENCES) {
  const at = `sentence ${s.id}`
  const { pieces, words } = parseSentence(s.text)
  const plain = s.text.replace(/[[\]]/g, '')
  assert(!texts.has(plain), `${at}: repeated`)
  texts.add(plain)
  assert.equal(words.length, 4, `${at}: needs 4 marked words`)
  assert.equal(new Set(words).size, 4, `${at}: marked words must differ`)
  assert(pieces[0].trim(), `${at}: the first word must not be marked`)
  assert(/^[A-Z]/.test(plain) && plain.endsWith('.') && !/ {2}/.test(plain), `${at}: punctuation`)
  for (const w of words) {
    assert.match(w, /^[a-z-]+$/, `${at}: "${w}"`)
    assert.equal(plain.toLowerCase().match(new RegExp(`\\b${w}\\b`, 'g'))?.length, 1, `${at}: "${w}" also appears unmarked`)
  }
  assert(s.why.every((w) => w.endsWith('.')), `${at}: every reason ends with a full stop`)

  const length = plain.split(' ').length
  const level = (levels[s.level] ??= { sentences: 0, shortest: length, longest: length })
  level.sentences++
  level.shortest = Math.min(level.shortest, length)
  level.longest = Math.max(level.longest, length)

  for (let n = 0; n < 200; n++) {
    const q = buildSequenceQuestion(s)
    assert.equal(q.options.length, 5)
    assert.equal(new Set(q.options).size, 5, `${at}: options repeat`)
    assert(!q.options.includes('ABCD'), `${at}: ABCD is the same as "${NO_CHANGE}"`)
    assert.equal(q.options[4], NO_CHANGE)
    const key = q.options[q.correctIndex]
    const starts = q.options.slice(0, 4).map((o) => o[0])
    if (s.level === 'hard') assert.equal(new Set(starts).size, 1, `${at}: hard options must begin with the same letter`)
    if (s.level === 'easy' && key !== NO_CHANGE) assert.equal(starts.filter((l) => l === key[0]).length, 1, `${at}: easy options`)
    // Applying the keyed sequence to the printed words must give back the original sentence; no other option may.
    const apply = (seq: string) => (seq === NO_CHANGE ? q.shown : [...seq].map((l) => q.shown['ABCD'.indexOf(l)])).join()
    assert.deepEqual(q.options.map((o) => apply(o) === words.join()), q.options.map((_, i) => i === q.correctIndex), `${at}: key ${key}`)
    q.answer.forEach((a, i) => assert(a.word === words[i] && q.shown['ABCD'.indexOf(a.letter)] === a.word, `${at}: solution letters`))
    keys[key] = (keys[key] ?? 0) + 1
  }
}

const now = new Date().toISOString()
const stat = (last: 'right' | 'wrong'): EntryStat => ({ right: 0, wrong: 0, last, at: now })
const stats = Object.fromEntries(SEQUENCE_SENTENCES.slice(2).map((s, i) => [s.id, stat(i === 0 ? 'wrong' : 'right')]))
const ids = (list: readonly { id: string }[]) => list.map((s) => Number(s.id)).sort((a, b) => a - b)
assert.deepEqual(ids(pickLeastPlayed(SEQUENCE_SENTENCES, 'all', stats, 3)), [1, 2, 3], 'new sentences, then missed ones')
assert.deepEqual(ids(playPool(SEQUENCE_SENTENCES, 'missed', stats)), [3])

console.log(`OK: ${SEQUENCE_SENTENCES.length} sentences`)
console.log(levels)
console.log(keys)
