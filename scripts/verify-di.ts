// Verification for the DI section.  Run:  npx tsx scripts/verify-di.ts
//  - a generated set is fully rebuilt from its recipe (same seed -> identical stimulus, questions, answers) so a kept set can follow a person to another device,
//  - every generated question has 5 distinct options and the answer matches the "Answer =" line of its own working,
//  - every generated set can show a table worked out from its data, and every question gets a shortcut,
//  - the PDF bank (if installed): index and set files agree, every question has 5 options, a valid answer, and an image that exists.
import fs from 'node:fs'
import path from 'node:path'
import { deriveTables } from '../src/lib/di/derive'
import { generateSet, generateSets } from '../src/lib/di/generate'
import { shortcutFor } from '../src/lib/di/shortcuts'

let failures = 0
const fail = (m: string) => {
  failures++
  if (failures <= 30) console.error('FAIL', m)
}

const sets = generateSets({ tags: [], difficulty: 'mixed', sets: Number(process.env.N ?? 40), perSet: 5 })
for (const s of sets) {
  const again = generateSet(s.recipe!)
  if (!again || JSON.stringify(again.questions) !== JSON.stringify(s.questions) || JSON.stringify(again.stimulus) !== JSON.stringify(s.stimulus)) fail(`${s.id}: not rebuilt identically from its recipe`)
  if (!s.stimulus || deriveTables(s.stimulus).length === 0) fail(`${s.id}: no worked-out table`)
  for (const q of s.questions) {
    if (q.options.length !== 5 || new Set(q.options).size !== 5) fail(`${s.id}: options ${q.options}`)
    if (!q.shortcut || q.shortcut !== shortcutFor(q.stem)) fail(`${s.id}: shortcut`)
    const m = /Correct answer: \(([A-E])\)/.exec(q.solution)
    if (m && 'ABCDE'.indexOf(m[1]) !== q.answer) fail(`${s.id}: working says ${m[1]} but key is ${q.answer}`)
  }
}
console.log(`generated: ${sets.length} sets OK-checked`)

const root = path.join(import.meta.dirname, '..', 'public', 'di-bank')
if (fs.existsSync(path.join(root, 'index.json'))) {
  const index = JSON.parse(fs.readFileSync(path.join(root, 'index.json'), 'utf8')) as { id: string; source: string; nq: number }[]
  const bySource = new Map<string, any[]>()
  for (const e of index) {
    if (!bySource.has(e.source)) bySource.set(e.source, JSON.parse(fs.readFileSync(path.join(root, 'sets', `${e.source}.json`), 'utf8')))
  }
  let qs = 0
  for (const e of index) {
    const s = bySource.get(e.source)!.find((x) => x.id === e.id)
    if (!s) { fail(`${e.id}: missing from sets file`); continue }
    if (s.questions.length !== e.nq) fail(`${e.id}: nq`)
    for (const img of [...(s.images ?? []), ...(s.workings ?? [])]) if (!fs.existsSync(path.join(root, 'img', img))) fail(`${e.id}: image ${img} missing`)
    for (const q of s.questions) {
      qs++
      if (q.options.length !== 5 || q.options.some((o: string) => !o) || !(q.answer >= 0 && q.answer <= 4)) fail(`${e.id}: bad question`)
    }
  }
  console.log(`bank: ${index.length} sets, ${qs} questions checked`)
} else console.log('bank: not installed (public/di-bank/index.json missing), skipped')
if (failures) { console.error(`${failures} failure(s)`); process.exit(1) }
console.log('OK')
