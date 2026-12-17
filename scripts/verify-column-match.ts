// Checks the Match the Columns sets and the questions built from them: npm run verify:columns
//   add `-- --cross` to print every combination that is NOT keyed as right, to read through after adding a set
import assert from 'node:assert/strict'
import { COLUMN_SETS } from '../src/data/columnMatch'
import { ALL_COMBOS, buildColumnQuestion, comboText, NONE } from '../src/lib/columnMatch'

assert.equal(ALL_COMBOS.length, 33)
assert.equal(new Set(ALL_COMBOS.map(comboText)).size, 33)

const texts = new Set<string>()
const sizes: Record<string, number> = {}
let none = 0
let total = 0
for (const set of COLUMN_SETS) {
  const right = set.rows.filter((r) => r.matches)
  assert(right.length > 0, `set ${set.id}: at least one pair must match`)
  sizes[`${right.length} matching`] = (sizes[`${right.length} matching`] ?? 0) + 1
  for (const r of set.rows) {
    for (const t of [r.first, r.second]) {
      assert(!texts.has(t), `set ${set.id}: repeated "${t}"`)
      texts.add(t)
    }
    assert(/^[A-Z]/.test(r.first) && !/[.?!]$/.test(r.first), `set ${set.id}: "${r.first}"`)
    assert(/^[a-z]/.test(r.second) && /[.]$/.test(r.second), `set ${set.id}: "${r.second}"`)
    assert(r.why.endsWith('.'), `set ${set.id}: reason needs a full stop`)
  }

  for (let n = 0; n < 300; n++) {
    const q = buildColumnQuestion(set)
    const at = `set ${set.id}: ${q.options.join(' | ')}`
    assert.equal(q.options.length, 5, at)
    assert.equal(new Set(q.options).size, 5, at)
    assert.equal(q.options[4], NONE)
    const isRightPair = (pair: string) => {
      const first = q.first['ABC'.indexOf(pair[0])]
      const second = q.second['DEF'.indexOf(pair[2])]
      return set.rows.some((r) => r.matches && r.first === first && r.second === second)
    }
    const pairsOf = (o: string) => o.match(/[ABC]-[DEF]/g) ?? []
    const complete = q.options.map((o) => pairsOf(o).length === right.length && pairsOf(o).every(isRightPair))
    total++
    if (q.correctIndex === 4) {
      none++
      assert(q.options.slice(0, 4).every((o) => !pairsOf(o).every(isRightPair)), `${at}: an option is right although the key is "${NONE}"`)
    } else {
      assert.deepEqual(complete.slice(0, 4), q.options.slice(0, 4).map((_, i) => i === q.correctIndex), at)
    }
    const lengths = q.options.slice(0, 4).map((o) => pairsOf(o).length)
    assert(lengths.includes(3) && lengths.some((l) => l < 3), `${at}: needs full and partial options`)
    assert.equal(q.matched.length + q.unmatched.length, 3)
    for (const m of q.matched) assert(isRightPair(m.label), `${at}: solution ${m.label}`)
  }
}

console.log(`OK: ${COLUMN_SETS.length} sets, ${JSON.stringify(sizes)}, "${NONE}" in ${Math.round((none / total) * 100)}% of questions`)
if (process.argv.includes('--cross')) {
  for (const set of COLUMN_SETS) {
    console.log(`\nset ${set.id}`)
    set.rows.forEach((a, i) => set.rows.forEach((b, j) => (i !== j || !a.matches) && console.log(`  ${a.first} ${b.second}`)))
  }
}
