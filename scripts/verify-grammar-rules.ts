// Checks the grammar rules' practice sentences and topics. No network. Run: npx tsx scripts/verify-grammar-rules.ts
import assert from 'node:assert/strict'
import { withParts, type FreshSlot } from '../src/lib/freshSentencesApi'
import { buildRuleCheck, getMemory, partOf, RULES } from '../src/lib/grammarRules'

assert.equal(RULES.length, 120)
for (const r of RULES) {
  const own = [...r.pairs.flatMap((p) => [p.wrong, p.right]), ...r.correct]
  assert(own.length > 0 && buildRuleCheck(r, 3).length > 0, `rule ${r.id} has something to practise`)
  assert(getMemory(r.id), `rule ${r.id} has a trick`)
  for (const e of r.also?.examples ?? []) assert(!own.includes(e), `rule ${r.id}: side point practised`)
  if (!r.parts) continue
  // every sentence belongs to exactly one topic, and the topics add none
  const inParts = r.parts.flatMap((p) => [...p.pairs.flatMap((x) => [x.wrong, x.right]), ...p.correct])
  assert.deepEqual([...inParts].sort(), [...own].sort(), `rule ${r.id}: topics hold the rule's sentences`)
  assert.equal(new Set(inParts).size, inParts.length)
  for (const s of own) assert(partOf(r, s))
}

// the reported question: Rule 112 practising less/fewer, which is Rule 111
const elder = RULES.find((r) => r.id === 112)!
assert(!/fewer/i.test(JSON.stringify([elder.summary, elder.explanation, elder.pairs, elder.correct, elder.parts])))

const slots: FreshSlot[] = [...Array.from({ length: 5 }, () => ({ rule: elder, kind: 'broken' as const })), ...Array.from({ length: 6 }, () => ({ rule: elder, kind: 'illustrates' as const })), { rule: RULES[0], kind: 'broken' }]
const planned = withParts(slots)
assert.equal(new Set(planned.slice(0, 5).map((s) => s.part!.title)).size, 5, 'mistakes go round the topics that have one')
assert(planned.slice(0, 5).every((s) => s.part!.pairs.length > 0))
assert.equal(new Set(planned.slice(5, 11).map((s) => s.part!.title)).size, 6)
assert.equal(planned[11].part, undefined)
console.log('OK: grammar rules')
