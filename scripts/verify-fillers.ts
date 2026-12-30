// Checks the server's Fillers question checks. No network. Run: npx tsx scripts/verify-fillers.ts
import assert from 'node:assert/strict'
// @ts-expect-error plain JS module without types
import { judgePrompt, LETTERS } from '../api/_lib/englishCheck.js'
// @ts-expect-error plain JS module without types
import { cleanQuestions, GENRES, keepChecked, proofPrompt, writePrompt } from '../api/_lib/fillers.js'

interface Checked {
  topic: string
  text: string
  options: string[]
  right: number[]
  complete: { text: string; good: boolean }[]
}
const single = { topic: 'Mountain climbing', sentence: 'The guide prepared his gear to __ the steep snowy slope.', options: ['scale', 'climb', 'escalate'], right: [0, 1], sample: '', why: '"Scale" and "climb" go with a slope. "Escalate" means to increase.' }
const double = { topic: 'Early aviation', sentence: 'Her flights had a lasting _____ on aviation, and she _____ many challenges.', options: [['impact', 'overcame'], ['affect', 'overcame'], ['impact', 'overcome']], right: [0], sample: [], why: 'A noun and a past verb are needed here.' }
const none = { ...single, options: ['escalate', 'ascend to', 'climbing'], right: [], sample: 'climb' }
const clean = (q: object, type = 'single'): Checked[] => cleanQuestions({ questions: [q] }, type)

for (let i = 0; i < 20; i++) {
  const [q] = clean(single)
  assert.equal(q.topic, 'Fill in the blank') // "climbing" would give "climb" away
  assert.equal(q.text, 'The guide prepared his gear to _____ the steep snowy slope.')
  assert.deepEqual(q.right.map((k) => q.options[k]).sort(), ['climb', 'scale'])
  assert.deepEqual(q.complete.filter((c) => c.good).map((c) => c.text), ['The guide prepared his gear to scale the steep snowy slope.', 'The guide prepared his gear to climb the steep snowy slope.'])
  const [d] = clean(double, 'double')
  assert.equal(d.options[d.right[0]], 'impact / overcame')
  assert.equal(d.complete[0].text, 'Her flights had a lasting impact on aviation, and she overcame many challenges.')
}
assert.equal(clean({ ...single, topic: 'Winter sports' })[0].topic, 'Winter sports')
for (const topic of ['Preposition usage', 'Vocabulary', 'Word collocations']) assert.equal(clean({ ...single, topic })[0].topic, 'Fill in the blank', topic)
assert.equal(clean(none)[0].complete.filter((c) => c.good).length, 1) // the sentence is sound with the sample in it

for (const bad of [
  { sentence: 'There is no blank here at all.' },
  { sentence: 'Two _____ blanks _____ here.' },
  { sentence: '_____ is at the start of this sentence.' },
  { options: ['scale', 'climb'] },
  { options: ['scale', 'Scale', 'escalate'] },
  { options: ['scale', '', 'escalate'] },
  { right: [3] },
  { right: [0, 0] },
  { right: null },
  { right: [] }, // no sample
  { why: "Hmm, let me check this again. Actually both words could be right." },
])
  assert.equal(clean({ ...single, ...bad }).length, 0, JSON.stringify(bad))
assert.equal(clean(single, 'double').length, 0)
assert.equal(clean(double).length, 0)
assert.equal(cleanQuestions({ questions: [single, single] }, 'single').length, 1)

/** Answers of a judge and a proofreader who agree with the key. The proof prompt gives the number of each completed sentence. */
const numberOf = (work: Checked[], s: string) => Number(proofPrompt(work).match(new RegExp(`^(\\d+)\\. ${s.replace(/[.?]/g, '\\$&')}$`, 'm'))?.[1])
const judge = (work: Checked[]) => ({ answers: work.map((q, i) => ({ q: i + 1, options: q.options.map((_, k) => ({ o: LETTERS[k], v: q.right.includes(k) ? 'fits' : 'wrong' })) })) })
const proof = (work: Checked[]) => ({ sentences: work.flatMap((q) => q.complete.map((c) => ({ n: numberOf(work, c.text), ok: c.good, sense: true }))) })
const other = { ...single, sentence: 'The team tried to _____ the highest peak of the range.' }
const work = [...clean(single), ...clean(other), ...clean(none).map((q) => ({ ...q, complete: q.complete.map((c) => ({ ...c, text: `Later, ${c.text}` })) })), ...clean(double, 'double')]
assert.equal(keepChecked({ work, judged: judge(work), proofed: proof(work) }).length, 4)
for (const v of ['doubtful', 'misspelt', 'fits', 'wrong']) {
  // one changed verdict on the first question removes only that question
  const judged = judge(work)
  const k = v === 'wrong' ? work[0].right[0] : [0, 1, 2].find((i) => !work[0].right.includes(i))!
  judged.answers[0].options[k].v = v
  assert.deepEqual(keepChecked({ work, judged, proofed: proof(work) }), work.slice(1), v)
}
for (const [i, c] of work[1].complete.entries()) {
  // the proofreader finds a mistake in a right sentence, or none in a wrong one
  const proofed = proof(work)
  proofed.sentences.find((s) => s.n === numberOf(work, c.text))!.ok = !c.good
  assert.deepEqual(keepChecked({ work, judged: judge(work), proofed }), [work[0], work[2], work[3]], String(i))
}
assert.equal(keepChecked({ work, judged: judge(work), proofed: { sentences: [{ n: 1, ok: true, sense: true }] } }).length, 0)
assert(!judgePrompt(work).includes(single.why))

for (const g of GENRES) for (const d of ['medium', 'hard']) for (const t of ['single', 'double']) assert(!/undefined|\[object/.test(writePrompt(g, d, 9, t)))
console.log('OK: fillers')
