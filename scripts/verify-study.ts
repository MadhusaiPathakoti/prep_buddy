/**
 * Checks the Study Center content: structure, links into the app, and the arithmetic in the generated Math parts.
 * Run: npm run verify:study
 */
import { readFileSync } from 'node:fs'
import { ALL_MATH_DOCS } from '../src/study/math'
import { ALL_REASONING_DOCS } from '../src/study/reasoning'
import { VEDIC_TRICKS } from '../src/study/math/parts/vedic'
import { PRIMITIVE_TRIPLETS } from '../src/study/math/parts/pythagorean'
import type { StudyDoc } from '../src/study/types'

let failures = 0
const fail = (msg: string) => {
  failures++
  console.error('FAIL  ' + msg)
}

// ---- routes the app really has (so every "practise this" link lands somewhere) ----
const appSrc = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8')
const routes = [...appSrc.matchAll(/path="([^"]+)"/g)].map((m) => m[1]).filter((p) => p.startsWith('/'))
const routeRes = routes.map((r) => new RegExp('^' + r.replace(/:[^/]+/g, '[^/]+') + '$'))
const routeExists = (to: string) => routeRes.some((re) => re.test(to))

function checkDoc(kind: string, d: StudyDoc) {
  const tag = `${kind}/${d.id}`
  if (!d.title || !d.summary) fail(`${tag}: missing title or summary`)
  if (d.blocks.length < 4) fail(`${tag}: only ${d.blocks.length} blocks`)
  if (!d.blocks.some((b) => b.t === 'examples')) fail(`${tag}: no worked examples`)
  if (!d.practice || d.practice.length === 0) fail(`${tag}: no practice links`)
  for (const p of d.practice ?? []) if (!routeExists(p.to)) fail(`${tag}: practice link ${p.to} is not a route`)
  for (const b of d.blocks) {
    if (b.t === 'table') {
      for (const [i, row] of b.rows.entries()) if (row.length !== b.head.length) fail(`${tag}: table "${b.title ?? ''}" row ${i} has ${row.length} cells, header has ${b.head.length}`)
    }
    if (b.t === 'examples') for (const e of b.items) if (!e.q || !e.a) fail(`${tag}: example with empty question or answer`)
    if (b.t === 'formulas') for (const r of b.rows) if (!r.name || !r.formula) fail(`${tag}: formula row with empty name or formula`)
    const text = JSON.stringify(b)
    if (/�/.test(text)) fail(`${tag}: contains a replacement character`)
    if ((text.match(/\*\*/g) ?? []).length % 2 !== 0) fail(`${tag}: unbalanced ** in a ${b.t} block`)
  }
}

for (const [kind, docs] of [['math', ALL_MATH_DOCS], ['reasoning', ALL_REASONING_DOCS]] as const) {
  const ids = new Set<string>()
  for (const d of docs) {
    if (ids.has(d.id)) fail(`${kind}: duplicate id ${d.id}`)
    ids.add(d.id)
    checkDoc(kind, d)
  }
}

// every Reasoning game has a guide, and the guide's play link points at the game
const reasoningSrc = readFileSync(new URL('../src/pages/Reasoning.tsx', import.meta.url), 'utf8')
const gameIds = [...reasoningSrc.matchAll(/^\s+id: '([^']+)',$/gm)].map((m) => m[1])
for (const id of gameIds) if (!ALL_REASONING_DOCS.some((d) => d.id === id)) fail(`reasoning: game ${id} has no study guide`)
for (const d of ALL_REASONING_DOCS) {
  if (!gameIds.includes(d.id)) fail(`reasoning: guide ${d.id} matches no game`)
  if (!d.practice?.some((p) => p.to === `/reasoning/${d.id}`)) fail(`reasoning/${d.id}: no link to its own game`)
}

// ---- Vedic examples: every question is a plain expression, check it ----
function evalExpr(q: string): number | null {
  let m = q.match(/^(\d+)²$/)
  if (m) return Number(m[1]) ** 2
  m = q.match(/^(\d+) ([×÷+−]) (\d+)$/)
  if (!m) return null
  const a = Number(m[1])
  const b = Number(m[3])
  return m[2] === '×' ? a * b : m[2] === '÷' ? a / b : m[2] === '+' ? a + b : a - b
}
let vedicChecked = 0
for (const t of VEDIC_TRICKS) {
  for (const e of t.examples) {
    const v = evalExpr(e.q)
    if (v === null) {
      fail(`vedic ${t.id}: cannot parse "${e.q}"`)
      continue
    }
    vedicChecked++
    if (String(v) !== e.a) fail(`vedic ${t.id}: ${e.q} = ${v}, page says ${e.a}`)
  }
}

// ---- triplets ----
for (const [a, b, c] of PRIMITIVE_TRIPLETS) if (a * a + b * b !== c * c) fail(`triplet (${a}, ${b}, ${c}) is not a triplet`)
if (PRIMITIVE_TRIPLETS.length !== 16) fail(`expected 16 primitive triplets with c <= 100, got ${PRIMITIVE_TRIPLETS.length}`)

console.log(
  `${ALL_MATH_DOCS.length} math chapters, ${ALL_REASONING_DOCS.length} reasoning guides, ${vedicChecked} Vedic examples and ${PRIMITIVE_TRIPLETS.length} triplets checked, ${failures} failure${failures === 1 ? '' : 's'}`,
)
process.exit(failures ? 1 : 0)
