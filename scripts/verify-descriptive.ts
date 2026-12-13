// Checks the Descriptive Writing bank: unique ids, every type covered, précis passages present, and every model answer
// inside its word range (precis: also roughly one-third of its passage). Run: npm run verify:descriptive
import { DW_TASKS } from '../src/data/descriptive/tasks'
import { DW_TYPES, PYQS, PYQ_THEMES, typeInfo } from '../src/data/descriptive/pyq'
import { bodyWordCount, wordCount } from '../src/lib/descriptive'

let failures = 0
const fail = (msg: string) => {
  failures++
  console.error('✗ ' + msg)
}

const ids = new Set<string>()
for (const t of DW_TASKS) {
  if (ids.has(t.id)) fail(`duplicate id ${t.id}`)
  ids.add(t.id)
  const [min, max] = t.words ?? typeInfo(t.type).words
  const n = bodyWordCount(t.type, t.model)
  const ok = n >= min * 0.9 && n <= max * 1.1
  if (!ok) fail(`${t.id}: model has ${n} counted words, range ${min}-${max} (±10%)`)
  if (t.type === 'precis') {
    if (!t.passage) fail(`${t.id}: précis without passage`)
    else {
      const ratio = n / wordCount(t.passage)
      if (ratio < 0.25 || ratio > 0.42) fail(`${t.id}: précis is ${(ratio * 100).toFixed(0)}% of the passage`)
      console.log(`  ${t.id}: passage ${wordCount(t.passage)} words → précis ${n} (${(ratio * 100).toFixed(0)}%)`)
    }
  }
  if (t.points.length < 4) fail(`${t.id}: fewer than 4 checklist points`)
  if (/\b\d{9,}\b/.test(t.model)) fail(`${t.id}: model contains a long unmasked number`)
  if (ok) console.log(`✓ ${t.id.padEnd(32)} ${String(n).padStart(4)} words (${min}-${max})`)
}

for (const d of DW_TYPES) {
  const c = DW_TASKS.filter((t) => t.type === d.type).length
  if (c < 4) fail(`type ${d.type} has only ${c} tasks`)
}
const themeTotal = PYQ_THEMES.reduce((s, t) => s + t.count, 0)
if (themeTotal !== PYQS.length) fail(`theme counts add to ${themeTotal}, but there are ${PYQS.length} PYQs`)

console.log(`\n${DW_TASKS.length} tasks, ${PYQS.length} PYQs`)
if (failures) {
  console.error(`${failures} problem(s)`)
  process.exit(1)
}
console.log('All descriptive checks passed.')
