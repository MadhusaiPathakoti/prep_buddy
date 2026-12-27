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

/* AI-written sets: the server's checks (no network) and the browser's store */
{
  // @ts-expect-error plain JS module without types
  const ai = await import('../api/_lib/columnMatch.js')
  const raw = { rows: COLUMN_SETS[0].rows }
  const change = (row: object) => ({ rows: [{ ...raw.rows[0], ...row }, raw.rows[1], raw.rows[2]] })
  assert(ai.cleanSets({ sets: COLUMN_SETS.slice(0, 24) }).length >= 22, 'nearly all built-in sets pass the format check (a few explain "Column II", which AI sets may not)')
  assert.equal(ai.cleanSets({ sets: COLUMN_SETS.slice(32) }).length, 0, 'a row that fits nothing needs its corrected sentence')
  const faulty = { first: 'Each of the essays', second: 'were checked twice before noon.', rightFirst: 'Each of the essays', rightSecond: 'was checked twice before noon.', matches: false, why: 'Each of takes a singular verb.' }
  assert.equal(ai.cleanSets({ sets: [change(faulty)] }).length, 0, 'both halves must differ from the corrected ones')
  const withFix = ai.cleanSets({ sets: [change({ ...faulty, first: 'Each of the essay' })] })
  assert.equal(withFix.length, 1)
  const proof = ai.joinedSentences(withFix)
  assert.equal(proof.length, 12)
  assert.equal(proof.filter((s: { right: boolean }) => s.right).map((s: { text: string }) => s.text).includes('Each of the essays was checked twice before noon.'), true)
  assert.equal(ai.finish(withFix[0])[0].why, 'Each of takes a singular verb. Correct: "Each of the essays was checked twice before noon."')
  assert(!('fix' in ai.finish(withFix[0])[0]))
  assert.equal(ai.cleanSets({ sets: [raw, raw] }).length, 1, 'a repeated set is dropped')
  assert.equal(ai.cleanSets({ sets: [change({ first: 'The end...' })] })[0][0].first, 'The end')
  for (const bad of [{ first: '' }, { second: 'Starts big.' }, { matches: 'yes' }, { why: 'See column two here.' }, { first: raw.rows[1].first }, { second: '<b>x</b> y.' }]) assert.equal(ai.cleanSets({ sets: [change(bad)] }).length, 0, JSON.stringify(bad))
  assert.equal(ai.cleanSets(null).length, 0)

  const sets = COLUMN_SETS.slice(20, 26).map((s) => s.rows)
  const sentences: { set: number; text: string; right: boolean }[] = ai.joinedSentences(sets)
  const numbers = (test: (s: (typeof sentences)[number]) => boolean) => sentences.flatMap((s, i) => (test(s) ? [i + 1] : []))
  assert.equal(sentences.length, 54)
  assert.equal(sentences.filter((s) => s.right).length, sets.flat().filter((r) => r.matches).length)
  const intended = numbers((s) => s.right)
  assert.deepEqual(ai.agreedSets(6, sentences, { good: intended, doubtful: [] }), [0, 1, 2, 3, 4, 5])
  const extra = sentences.findIndex((s) => !s.right && s.set === 2) + 1
  assert.deepEqual(ai.agreedSets(6, sentences, { good: [...intended, extra] }), [0, 1, 3, 4, 5], 'a second right pair spoils a set')
  assert.deepEqual(ai.agreedSets(6, sentences, { good: intended, doubtful: [extra] }), [0, 1, 3, 4, 5], 'so does a doubtful one')
  const missed = intended.find((n) => sentences[n - 1].set === 4)
  assert.deepEqual(ai.agreedSets(6, sentences, { good: intended.filter((n) => n !== missed) }), [0, 1, 2, 3, 5], 'and a refused key')
  assert(!ai.judgePrompt(sentences).includes('matches') && !/undefined/.test(ai.writePrompt()), 'prompts')

  const memory = new Map<string, string>()
  Object.assign(globalThis, { localStorage: { getItem: (k: string) => memory.get(k) ?? null, setItem: (k: string, v: string) => void memory.set(k, v) } })
  const store = await import('../src/lib/columnMatchAi')
  const { collectionForKey, parseCollection } = await import('../src/lib/sync/collections')
  const make = (n: number) => ({ id: `ai-${n.toString(16).padStart(12, '0')}`, rows: COLUMN_SETS[n % 36].rows })
  memory.set('prepbuddy:column-match:stats', JSON.stringify({ '3': { at: 'x' }, [make(0).id]: { at: 'x' } }))
  for (let i = 0; i <= store.MAX_SAVED; i++) store.saveAiSets([make(i)], new Date(2026, 0, 1, 0, i).toISOString())
  assert.equal(store.savedAiSets().length, store.MAX_SAVED)
  assert.equal(store.savedAiSets()[0].id, make(store.MAX_SAVED).id, 'newest first')
  assert.deepEqual(Object.keys(JSON.parse(memory.get('prepbuddy:column-match:stats')!)), ['3'], 'results of dropped sets are removed')
  const key = 'prepbuddy:column-match-ai:stats'
  const entries = parseCollection(collectionForKey(key)!, memory.get(key)!)!
  assert.equal(entries.size, store.MAX_SAVED, 'the sets are synced')
  assert([...entries.values()].every((e) => JSON.stringify(e.value).length <= 1500), 'a set is too big for the sync')
  buildColumnQuestion(store.savedAiSets()[0])
  console.log('OK: AI sets')
}
