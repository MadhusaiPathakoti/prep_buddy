// Checks the bundled statement-style cloze passages and the options built from them.
//   npm run verify:cloze              (add `-- --print` to read every passage with its blanks filled)
import assert from 'node:assert/strict'
import { CLOZE_STATEMENT_PASSAGES } from '../src/data/clozeStatements'
import { orderPassages, toRawBlank } from '../src/lib/clozeStatement'
import { buildClozeTestQuestions, tokenizePassage } from '../src/lib/clozeTest'

const tally: Record<string, number> = {}
const ids = new Set<string>()
for (const p of CLOZE_STATEMENT_PASSAGES) {
  assert(!ids.has(p.id), `duplicate id ${p.id}`)
  ids.add(p.id)
  const markers = [...p.paragraph.matchAll(/\{\{(\d+)\}\}/g)].map((m) => Number(m[1]))
  assert.deepEqual(markers, p.blanks.map((_, i) => i + 1), `${p.id}: blanks must be {{1}}..{{n}} in order`)
  assert.equal(p.blanks.length, 6, `${p.id}: 6 blanks`)

  p.blanks.forEach((b, i) => {
    const at = `${p.id} blank ${i + 1}`
    assert.equal(new Set(b.words.map((w) => w.text.toLowerCase())).size, 3, `${at}: 3 different words`)
    for (const text of [b.fill, b.needs, b.grammar]) assert(text.trim(), `${at}: empty text`)
    for (const w of b.words) {
      assert.match(w.why, w.fits ? /; fits because,? / : /; does not fit because /, `${at}: the reason for "${w.text}" contradicts its key`)
      assert(w.why.endsWith('.'), `${at}: "${w.text}" reason must end with a full stop`)
    }
    const fitting = b.words.filter((w) => w.fits).map((w) => w.text)
    if (fitting.length) assert(fitting.includes(b.fill), `${at}: "${b.fill}" is not one of the words that fit`)
    else assert(!b.words.some((w) => w.text === b.fill), `${at}: the fill is listed as a wrong word`)

    for (let n = 0; n < 50; n++) {
      const raw = toRawBlank(b)
      assert.equal(new Set(raw.options).size, 5, `${at}: 5 different options`)
      const key = raw.options[raw.correctIndex]
      const named = key.startsWith('None') ? [] : [...(key.match(/\bI{1,3}\b/g) ?? [])]
      assert.deepEqual(named, b.words.flatMap((w, j) => (w.fits ? ['I'.repeat(j + 1)] : [])), `${at}: key "${key}"`)
      if (n === 0) tally[key] = (tally[key] ?? 0) + 1
    }
  })

  const questions = buildClozeTestQuestions([{ topic: p.topic, paragraph: p.paragraph, blanks: p.blanks.map((b) => toRawBlank(b)) }], 45, 6)
  assert.equal(questions.length, 6)
  const answered = tokenizePassage(questions[5]).filter((t) => t.kind === 'blank' && t.state === 'answered')
  assert.deepEqual(answered.map((t) => t.text), p.blanks.slice(0, 5).map((b) => b.fill), `${p.id}: answered blanks show the word, not the option`)
}

const seen = CLOZE_STATEMENT_PASSAGES.slice(0, 4).map((p) => p.id)
assert.deepEqual(orderPassages(CLOZE_STATEMENT_PASSAGES, seen).map((p) => p.id).slice(-4), seen, 'played passages come last, oldest first')

console.log(`OK: ${CLOZE_STATEMENT_PASSAGES.length} passages, ${CLOZE_STATEMENT_PASSAGES.length * 6} questions`)
console.log(tally)
if (process.argv.includes('--print')) {
  for (const p of CLOZE_STATEMENT_PASSAGES) {
    console.log(`\n${p.topic}\n${p.paragraph.replace(/\{\{(\d+)\}\}/g, (_, n) => `[${p.blanks[Number(n) - 1].fill}]`)}`)
  }
}
