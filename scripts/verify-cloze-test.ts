// Checks the server's Cloze Test passage checks. No network. Run: npx tsx scripts/verify-cloze-test.ts
// (The hand-made "I, II, III" passages have their own script, verify-cloze-statement.ts.)
import assert from 'node:assert/strict'
// @ts-expect-error plain JS module without types
import { LETTERS } from '../api/_lib/englishCheck.js'
// @ts-expect-error plain JS module without types
import { BLANK_COUNT, cleanPassage, GENRES, keepChecked, MIN_BLANKS, passageJudgePrompt, passageProofPrompt, passageSentences, writePrompt } from '../api/_lib/clozeTest.js'
import { buildClozeTestQuestions } from '../src/lib/clozeTest'

const answers = ['relies', 'gradually', 'despite', 'harvest', 'reduce', 'reliable', 'expand', 'benefit']
const paragraph = `Dr. Rao studies a village that {{1}} on rain for most of its water. The wells there have {{2}} become deeper over the last twenty years. Families still grow millet {{3}} the poor soil, and they share tools at {{4}} time in autumn. New drip pipes {{5}} the water that each field needs. They give a {{6}} supply even in a dry month, so several farmers now plan to {{7}} their plots. Schools also {{8}} from the change because children no longer walk far to fetch water. The village council meets every month, checks the pipes and writes down what each family used. Its records show that the plan works.`
const draft = {
  topic: 'Village water',
  paragraph,
  blanks: answers.map((w, i) => ({ options: [w, `alpha${i}`, `bravo${i}`, `delta${i}`, `gamma${i}`], answer: 0, why: `"${w}" is the only word that suits this place.` })),
}
type Blank = { options: string[]; right: number[]; why: string }
type Passage = { topic: string; segments: string[]; blanks: Blank[] }
const clean = (change: object = {}): Passage | null => cleanPassage({ ...draft, ...change })
const withBlank = (i: number, change: object) => ({ blanks: draft.blanks.map((b, k) => (k === i ? { ...b, ...change } : b)) })

const work = clean()!
assert.equal(work.topic, 'Village water')
work.blanks.forEach((b, i) => assert.equal(b.options[b.right[0]], answers[i])) // the key moved with its word
for (const topic of ['Harvest season', 'Reliable water', 'Synonyms', 'Preposition usage']) assert.equal(clean({ topic })!.topic, 'Fill in the blanks', topic)

// drafts that cannot be used
assert.equal(clean({ paragraph: paragraph.replace('{{2}}', '{{3}}') }), null)
assert.equal(clean({ paragraph: 'Too short: {{1}} {{2}} {{3}} {{4}} {{5}} {{6}} {{7}} {{8}}' }), null)
assert.equal(clean({ blanks: draft.blanks.slice(1) }), null)
assert.equal(clean(withBlank(0, { answer: 5 })), null)
assert.equal(clean({ paragraph: paragraph.replace('the water that each', 'reduced water that each') }), null) // "reduce reduced"
assert.equal(clean({ blanks: draft.blanks.map((b) => ({ ...b, options: Array(5).fill(b.options[0]) })) }), null)
assert.equal(cleanPassage(null), null)
// one weak blank does not cost the passage
assert.equal(clean(withBlank(1, { why: "Wait, let me check that word again. It is not right." }))!.blanks[1].why, '')
assert.equal(clean(withBlank(1, { options: ['gradually', 'slow', 'slow', 'fast', 'soon'] }))!.blanks[1].why, '')

const lines = passageSentences(work)
assert.equal(lines.length, 8) // "Dr." does not end a sentence
assert(lines[0].startsWith('Dr. Rao studies a village that relies on rain'))
const judge = (p: Passage) => ({ answers: p.blanks.map((b, i) => ({ q: i + 1, options: b.options.map((_, k) => ({ o: LETTERS[k], v: b.right.includes(k) ? 'fits' : 'wrong' })) })) })
type Verdict = { n: string; ok?: boolean; sense?: boolean; rule?: boolean; alone?: boolean }
const proof = (): { sentences: Verdict[] } => ({ sentences: [...lines.map((_: string, i: number) => ({ n: `S${i + 1}`, ok: true, sense: true })), ...answers.map((_, i) => ({ n: String(i + 1), rule: true, alone: true }))] })
const full = paragraph.replace(/\{\{(\d+)\}\}/g, (_, n) => answers[Number(n) - 1])

/** The passage must read the same as the original with its answers in place, whatever blanks were dropped. */
function check(out: { topic: string; paragraph: string; blanks: { options: string[]; correctIndex: number; explanation: string }[] }, size: number) {
  assert.equal(out.blanks.length, size)
  assert.deepEqual([...out.paragraph.matchAll(/\{\{(\d+)\}\}/g)].map((m) => Number(m[1])), Array.from({ length: size }, (_, i) => i + 1))
  assert.equal(out.paragraph.replace(/\{\{(\d+)\}\}/g, (_, n) => out.blanks[Number(n) - 1].options[out.blanks[Number(n) - 1].correctIndex]), full)
  assert.equal(buildClozeTestQuestions([out], 30, 99).length, size)
}
for (let i = 0; i < 20; i++) for (const want of [6, 7]) check(keepChecked({ work, judged: judge(work), proofed: proof() }, want), want)

const fits = (b: Blank, v: string) => (o: { o: string; v: string }, k: number) => (b.right.includes(k) ? o : { ...o, v })
for (const change of ['fits', 'doubtful']) {
  // the second model accepts another word in three blanks: those are filled in
  const judged = judge(work)
  for (const i of [0, 3, 7]) judged.answers[i].options = judged.answers[i].options.map(fits(work.blanks[i], change))
  const out = keepChecked({ work, judged, proofed: proof() }, 7)
  check(out, 5)
  for (const w of ['relies', 'harvest', 'benefit']) assert(!out.blanks.some((b: { options: string[] }) => b.options.includes(w)))
}
for (const bad of [{ rule: false }, { alone: false }]) {
  const proofed = proof()
  Object.assign(proofed.sentences.find((s) => s.n === '2')!, bad)
  const out = keepChecked({ work, judged: judge(work), proofed }, 8)
  check(out, 7)
  assert(out.paragraph.includes('have gradually become'))
}
for (const bad of [{ ok: false }, { sense: false }, { ok: undefined }]) {
  // one mistake in the text costs the whole passage
  const proofed = proof()
  Object.assign(proofed.sentences[4], bad)
  assert.equal(keepChecked({ work, judged: judge(work), proofed }, 6), null)
}
{
  const judged = judge(work)
  judged.answers = judged.answers.slice(0, MIN_BLANKS - 1)
  assert.equal(keepChecked({ work, judged, proofed: proof() }, 6), null) // too few good blanks
}
const asked = passageJudgePrompt(work)
assert(asked.includes('a village that (1)_____ on rain') && !draft.blanks.some((b) => asked.includes(b.why)) && !asked.includes('that relies on'))
assert(!/undefined|\[object/.test(asked + passageProofPrompt(work)))
assert.deepEqual(BLANK_COUNT, { medium: 6, hard: 7 }) // src/lib/clozeTestApi.ts plans with the same numbers
for (const g of GENRES) for (const d of ['medium', 'hard']) assert(!/undefined|\[object/.test(writePrompt(g, d)))
console.log('OK: cloze test')
