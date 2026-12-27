// Checks the server's Error Detection question checks. No network. Run: npx tsx scripts/verify-error-detection.ts
import assert from 'node:assert/strict'
// @ts-expect-error plain JS module without types
import { keepAgreed } from '../api/_lib/englishLearn.js'
// @ts-expect-error plain JS module without types
import { cleanQuestions, GENRES, keepProofread, proofPrompt, writePrompt } from '../api/_lib/errorDetection.js'

const parts = ['Commuters travelling on the metropolitan transit network', 'must ensure they validates their smart cards', 'before leaving the station', 'to avoid paying a penalty fare.']
const good = { topic: 'City transport', parts, answer: 1, fix: 'must ensure they validate their smart cards', why: '"They" is plural, so it takes "validate", not "validates".' }
const count = (q: object) => cleanQuestions({ questions: [{ ...good, ...q }] }).length
assert.equal(count({}), 1)
// the explanation of the question a player reported
assert.equal(count({ why: "The standard error here is a participle; actually, looking closer, let's substitute a clear error. Wait, let's correct the explanation to fit." }), 0)
// a second reported question: a correct sentence marked wrong in part (a), with the AI's draft as its explanation
const planners = ['Urban planners must prioritize', 'green infrastructure initiatives', 'to mitigate the worst effects', 'of rapid climate change.']
assert.equal(count({ parts: planners, answer: 0, fix: planners[0], why: "Wait, let's look closer. Let me use an actual error for part 3 to be sure. Let's adjust this one." }), 0)
{
  // even with a tidy explanation and an invented repair, the checker's "no error" removes it
  const [p] = cleanQuestions({ questions: [{ ...good, parts: planners, answer: 0, fix: 'Urban planner must prioritize', why: 'The subject should be singular here, so use planner.' }] })
  assert.equal(keepAgreed([p], { answers: [{ q: 1, answer: 4, clear: true }] }).length, 0)
}
for (const bad of [{ fix: '' }, { fix: parts[1] }, { fix: `${parts[1]}.` }, { answer: 5 }, { answer: null }, { parts: parts.slice(1) }, { why: 'Wrong.' }, { why: 'x'.repeat(400) }]) assert.equal(count(bad), 0, JSON.stringify(bad))
assert.equal(count({ answer: 4, fix: '' }), 1)
assert.equal(count({ parts: ['The particles', 'behaves strangely when', 'observed closely', 'by scientists.'], fix: 'behave strangely when' }), 0) // too short
assert.equal(cleanQuestions({ questions: [good, good] }).length, 1)
// the topic is shown before the answer
for (const topic of ['Preposition usage', 'Subject-verb agreement', 'Verb tense']) assert.equal(cleanQuestions({ questions: [{ ...good, topic }] })[0].topic, 'Spot the error')
assert.equal(cleanQuestions({ questions: [good] })[0].topic, 'City transport')
const [q] = cleanQuestions({ questions: [good] })
assert(q.why.endsWith('Correct sentence: "Commuters travelling on the metropolitan transit network must ensure they validate their smart cards before leaving the station to avoid paying a penalty fare."'))
const agrees = (a: object) => keepAgreed([q], { answers: [{ q: 1, answer: 1, clear: true, fix: good.fix, ...a }] }).length
assert.equal(agrees({}), 1)
for (const other of [{ answer: 3 }, { answer: 4 }, { clear: false }, { fix: 'must make sure they validate their smart cards' }]) assert.equal(agrees(other), 0, JSON.stringify(other))
assert(proofPrompt([q]).includes(`1. ${q.right}`) && !proofPrompt([q]).includes(parts[1]))
assert.equal(keepProofread([q], { sentences: [{ n: 1, ok: true, sense: true, rule: true }] }).length, 1)
for (const s of [[], [{ n: 1, ok: false, sense: true, rule: true }], [{ n: 1, ok: true, sense: false, rule: true }], [{ n: 1, ok: true, sense: true }], [{ n: 2, ok: true, sense: true, rule: true }]]) assert.equal(keepProofread([q], { sentences: s }).length, 0)
for (const g of GENRES) for (const d of ['medium', 'hard']) assert(!/undefined/.test(writePrompt(g, d, 7)))
console.log('OK: error detection')
