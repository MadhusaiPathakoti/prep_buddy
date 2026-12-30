// Checks the server's Sentence Improvement question checks. No network. Run: npx tsx scripts/verify-sentence-improvement.ts
import assert from 'node:assert/strict'
// @ts-expect-error plain JS module without types
import { cleanWhy, echoes, safeTopic, versionsPrompt } from '../api/_lib/englishCheck.js'
// @ts-expect-error plain JS module without types
import { cleanQuestions, GENRES, keepChecked, proofPrompt, writePrompt } from '../api/_lib/sentenceImprovement.js'

const good = {
  topic: 'Vocational centres',
  before: 'The state government sent essential',
  target: 'equipments to local vocational centres',
  after: 'ahead of the new school term.',
  options: ['equipment to local vocational centres', 'equipments to locals vocational centres', 'equipment to locals vocational centres', 'equipments for local vocational centre'],
  answer: 0 as number | null,
  why: '"Equipment" is uncountable, so it has no plural form. Use "equipment", not "equipments".',
}
const clean = (q: object = {}) => cleanQuestions({ questions: [{ ...good, ...q }] })
assert.equal(clean().length, 1)

// the shape the game reads (src/lib/sentenceImprovementApi.ts)
for (let i = 0; i < 20; i++) {
  const [q] = clean({ topic: 'Rural training' })
  assert.deepEqual(q.out, { topic: 'Rural training', before: good.before, target: good.target, after: good.after, options: good.options, correctIndex: 0, explanation: good.why })
  // the judge sees all five wordings, and the key moved with the right one
  assert.deepEqual([...q.options].sort(), [...good.options, good.target].sort())
  assert.deepEqual(q.right.map((k: number) => q.options[k]), [good.options[0]])
  assert.equal(q.complete, 'The state government sent essential equipment to local vocational centres ahead of the new school term.')
}

// bad drafts
for (const bad of [
  { answer: 4 },
  { answer: undefined },
  { options: good.options.slice(1) },
  { options: [good.options[0], good.options[0].toUpperCase(), good.options[1], good.options[2]] },
  { options: [good.target, ...good.options.slice(1)] },
  { target: '' },
  { why: 'Wrong.' },
  { why: "Wait, let's look closer. The intended error is the plural noun here." },
  { why: 'The noun is uncountable, so option B is the right one here.' },
  { why: 'The noun is uncountable, so the second option is right here.' },
  { why: 'x'.repeat(500) },
])
  assert.equal(clean(bad).length, 0, JSON.stringify(bad))
assert.equal(cleanQuestions({ questions: [good, good] }).length, 1)
assert.equal(cleanQuestions(null).length, 0)
assert(cleanWhy('"Adapt" means to change, so it fails to fit this sentence.'))

// the second model must agree on every option
type Checked = { options: string[]; versions: string[]; right: number[] }
/** The judge's reply when it agrees with the key, apart from `change`. The prompt gives the number of each version. */
const verdicts = (q: Checked, change: Record<number, string> = {}, work = [q]) => ({
  answers: work.flatMap((w) =>
    w.versions.map((s, k) => ({ n: versionsPrompt(work).split('\n').findIndex((l: string) => l.endsWith(`. ${s}`)), v: (w === q ? change[k] : undefined) ?? (w.right.includes(k) ? 'fits' : 'wrong') })),
  ),
})
const passed = { sentences: [{ n: 1, ok: true, sense: true, rule: true, alone: true }] }
const [q] = clean()
const kept = (judged: object, proofed: object = passed) => keepChecked({ work: [q], judged, proofed }).length
const [right, other] = [q.right[0], (q.right[0] + 1) % 5]
assert.equal(kept(verdicts(q)), 1)
assert.equal(kept(verdicts(q, { [other]: 'fits' })), 0) // another option also fits
for (const v of ['doubtful', 'misspelt']) assert.equal(kept(verdicts(q, { [other]: v })), 0)
assert.equal(kept(verdicts(q, { [right]: 'wrong', [other]: 'fits' })), 0) // a different answer
assert.equal(kept({ answers: [] }), 0)
assert.equal(kept({ answers: verdicts(q).answers.slice(1) }), 0) // an option was not judged
for (const s of [{ ok: false }, { sense: false }, { rule: false }, { alone: false }, { alone: undefined }]) assert.equal(kept(verdicts(q), { sentences: [{ ...passed.sentences[0], ...s }] }), 0, JSON.stringify(s))

// "No correction required": the original is the only wording that fits
{
  const fine = { target: good.options[0], options: [good.target, ...good.options.slice(1)], answer: null }
  const [n] = clean(fine)
  assert.equal(n.out.correctIndex, null)
  assert.equal(n.options[n.right[0]], fine.target)
  assert.equal(keepChecked({ work: [n], judged: verdicts(n), proofed: passed }).length, 1)
  // verdicts go to the right question when there are several
  const [m] = clean({ before: 'Last year the state government sent essential' })
  const both = { sentences: [passed.sentences[0], { ...passed.sentences[0], n: 2 }] }
  assert.deepEqual(keepChecked({ work: [m, n], judged: verdicts(n, {}, [m, n]), proofed: both }), [m, n])
  assert.deepEqual(keepChecked({ work: [m, n], judged: verdicts(n, { [n.right[0]]: 'doubtful' }, [m, n]), proofed: both }), [m])
  // a correct sentence with an invented mistake: the judge says that the original fits too
  const target = q.options.indexOf(good.target)
  assert.equal(kept(verdicts(q, { [target]: 'fits' })), 0)
}

// the judge must not see the key
const prompt = versionsPrompt([q])
assert(!prompt.includes(good.why) && prompt.includes('sent essential equipments to local vocational centres ahead of'))

// the topic is shown before the answer
for (const topic of ['Uncountable nouns', 'Subject-verb agreement', 'Word order', 'Phrasal verbs', 'Equipment supply', '']) assert.equal(clean({ topic })[0].out.topic, 'Improve the sentence', topic)
assert.equal(clean()[0].out.topic, 'Improve the sentence') // "centres" is not in every option
assert.equal(clean({ topic: 'State government' })[0].out.topic, 'State government')
assert.equal(safeTopic('Vocational schools', [good.options], 'x'), 'Vocational schools') // in every option, so it tells nothing
assert(echoes('oxygen is released as a', 'byproduct', 'product of this') && !echoes('oxygen is released as a', 'byproduct', 'of this'))

assert(!/undefined|\[object/.test(proofPrompt([q])))
for (const g of GENRES) for (const d of ['medium', 'hard']) assert(!/undefined|\[object/.test(writePrompt(g, d, 8)))
console.log('OK: sentence improvement')
