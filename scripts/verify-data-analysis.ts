// Verification for the Maths > Data Analysis section.  Run:  npx tsx scripts/verify-data-analysis.ts
//  - Data Sufficiency: every statement holds for the hidden true values, and "is this group sufficient?" is re-decided by an
//    independent floating-point rank test (rank[A; target] == rank[A]) and must agree with the exact fraction engine;
//    generated questions have 5 distinct options with the key among them.
//  - P&C cases: the formula count equals the brute-force count for every case; questions have 5 distinct options.
//  - Probability and Data Comparison DI sets: 5 distinct options, the "Correct answer" line matches the key, probabilities lie in (0, 1),
//    comparison keys re-derived from the worked values.
import { genComparisonDi, genProbabilityDi } from '../src/lib/dataAnalysis/diSets'
import { satisfied } from '../src/lib/dataAnalysis/linear'
import { makeCase, generatePncCases } from '../src/lib/dataAnalysis/pnc'
import { MAINS_TEMPLATES, PRE_TEMPLATES, generateDataSufficiency, isSufficient, type DsTemplate } from '../src/lib/dataAnalysis/sufficiency'
import { createRng } from '../src/lib/mocks/rng'

let failures = 0
const fail = (m: string) => {
  failures++
  if (failures <= 30) console.error('FAIL', m)
}

function floatRank(rows: number[][]): number {
  const m = rows.map((r) => r.slice())
  let rank = 0
  const cols = m[0]?.length ?? 0
  for (let c = 0; c < cols && rank < m.length; c++) {
    let p = rank
    for (let i = rank; i < m.length; i++) if (Math.abs(m[i][c]) > Math.abs(m[p][c])) p = i
    if (Math.abs(m[p][c]) < 1e-9) continue
    ;[m[rank], m[p]] = [m[p], m[rank]]
    for (let i = 0; i < m.length; i++) {
      if (i === rank) continue
      const k = m[i][c] / m[rank][c]
      for (let j = c; j < cols; j++) m[i][j] -= k * m[rank][j]
    }
    rank++
  }
  return rank
}
function independentSufficient(t: DsTemplate, idx: number[]): boolean {
  const A = idx.flatMap((i) => t.pool[i].eqs.map((e) => e.coef))
  let c: number[]
  if (t.target.kind === 'lin') c = t.target.coef
  else {
    const num = t.target.num.reduce((s, a, i) => s + a * t.truth[i], 0)
    const den = t.target.den.reduce((s, a, i) => s + a * t.truth[i], 0)
    const r = num / den
    c = t.target.num.map((a, i) => a - r * (t.target as { den: number[] }).den[i])
  }
  if (A.length === 0) return c.every((x) => Math.abs(x) < 1e-12) && t.target.kind === 'ratio' ? false : c.every((x) => Math.abs(x) < 1e-12)
  return floatRank([...A, c]) === floatRank(A)
}

// ---- Data Sufficiency
const rng = createRng(2026)
let dsChecks = 0
for (let i = 0; i < 400; i++) {
  const t = rng.pick([...PRE_TEMPLATES, ...MAINS_TEMPLATES])(rng)
  t.pool.forEach((s) => satisfied(s.eqs, t.truth) || fail(`statement not true: ${s.text}`))
  const n = t.pool.length
  for (let a = 0; a < n; a++)
    for (let b = a; b < n; b++)
      for (const idx of a === b ? [[a]] : [[a, b]]) {
        dsChecks++
        const exact = isSufficient(t, idx.map((k) => t.pool[k]))
        if (exact !== independentSufficient(t, idx)) fail(`${t.question}: [${idx.map((k) => t.pool[k].text).join(' | ')}] exact=${exact}`)
      }
}
for (const lvl of ['pre', 'mains', 'mixed'] as const) {
  for (const q of generateDataSufficiency(lvl, 60, 99)) {
    if (q.options.length !== 5 || new Set(q.options).size !== 5) fail(`DS options: ${q.term}`)
    if (!q.options.includes(q.correctMeaning)) fail(`DS key missing: ${q.term}`)
  }
}
console.log(`data sufficiency: ${dsChecks} statement groups cross-checked`)

// ---- P&C
let pnc = 0
for (const lvl of ['pre', 'mains'] as const)
  for (let i = 0; i < Number(process.env.PNC ?? 300); i++) {
    const c = makeCase(rng, lvl)
    pnc++
    if (c.answer !== c.brute) fail(`P&C ${c.kind}: formula ${c.answer} vs listing ${c.brute} — ${c.stem}`)
  }
for (const q of generatePncCases('mixed', 40, 5)) {
  if (q.options.length !== 5 || new Set(q.options).size !== 5 || !q.options.includes(q.correctMeaning)) fail(`P&C options: ${q.term}`)
}
console.log(`P&C: ${pnc} cases, formula = brute force`)

// ---- DI sets
let diq = 0
for (let i = 0; i < 120; i++) {
  const lvl = i % 2 ? 'pre' : 'mains'
  for (const g of [genProbabilityDi(rng, lvl, 6), genComparisonDi(rng, lvl, 6)]) {
    if (!g.stimulus || g.questions.length < 3) fail(`DI set too small (${g.questions.length})`)
    for (const q of g.questions) {
      diq++
      if (q.options.length !== 5 || new Set(q.options).size !== 5) fail(`DI options ${q.options}`)
      const m = /Correct answer: \(([A-E])\)/.exec(q.explanation)
      if (!m || 'ABCDE'.indexOf(m[1]) !== q.answer) fail(`DI answer line: ${q.stem}`)
      if (q.topic === 'probability-pnc' && !q.explanation.includes('None of these')) {
        const [n, d] = q.options[q.answer].split('/').map(Number)
        if (!(n > 0 && (d === undefined ? n < 1 : n < d))) fail(`probability out of range: ${q.options[q.answer]}`)
      }
      if (q.stem.startsWith('Quantity I:')) {
        const vals = [...q.explanation.matchAll(/^(?:Step \d+: )?Quantity (?:I|II): .*= ([\d.]+)%?$/gm)].map((x) => Number(x[1]))
        if (vals.length === 2) {
          const want = Math.abs(vals[0] - vals[1]) < 0.01 ? 4 : vals[0] > vals[1] ? 0 : 2
          if (want !== q.answer) fail(`comparison key: ${q.stem} ${vals}`)
        } else fail(`comparison working unreadable: ${q.explanation}`)
      }
    }
  }
}
console.log(`DI: ${diq} probability / comparison questions checked`)

if (failures) {
  console.error(`${failures} failure(s)`)
  process.exit(1)
}
console.log('All Data Analysis checks passed.')
