// Verification for the Missing / Wrong Number Series games.  Run:  npx tsx scripts/verify-series-games.ts   (N=n questions per kind and level)
// Re-derives every answer independently of the generator's own check: the series shown in the question is rebuilt from the explanation,
// the single answer is the only option that is right, options are distinct, and the new "a x previous + b x the one before" family really appears.
import { generateSeriesGameQuestions } from '../src/lib/numberSeriesGames'

const N = Number(process.env.N ?? 400)
let failures = 0
const fail = (m: string) => {
  failures++
  if (failures <= 25) console.error('FAIL', m)
}
const seenRec2: Record<string, number> = {}
for (const kind of ['missing', 'wrong'] as const) {
  for (const level of ['easy', 'medium', 'hard', 'mixed'] as const) {
    const qs = generateSeriesGameQuestions(kind, level, N)
    if (qs.length !== N) fail(`${kind}/${level}: asked ${N}, got ${qs.length}`)
    let rec2 = 0
    for (const q of qs) {
      const terms = q.term.split(/,\s+/)
      if (q.options.length !== 5 || new Set(q.options).size !== 5) fail(`${kind}/${level}: options not 5 distinct: ${q.options}`)
      if (!q.options.includes(q.correctMeaning)) fail(`${kind}/${level}: correct answer missing from options`)
      if (kind === 'missing') {
        if (terms.filter((t) => t === '?').length !== 1) fail(`${kind}/${level}: need exactly one ?: ${q.term}`)
        // "With this rule the series is a, b, c ..." must agree with the shown terms and contain the answer
        const m = /the series is ([\d, ]+)\n/.exec(q.explanation ?? '')
        if (!m) { fail(`${kind}/${level}: no rule series in explanation`); continue }
        const full = m[1].split(', ').map(Number)
        terms.forEach((t, i) => { if (t !== '?' && Number(t) !== full[i]) fail(`${kind}/${level}: shown ${q.term} disagrees with ${full}`) })
        const at = terms.indexOf('?')
        if (q.correctMeaning !== 'None of these' && Number(q.correctMeaning) !== full[at]) fail(`${kind}/${level}: answer ${q.correctMeaning} != ${full[at]}`)
        if (q.correctMeaning === 'None of these' && q.options.some((o) => o !== 'None of these' && Number(o) === full[at])) fail(`${kind}/${level}: None-of-these but correct value is listed`)
      } else {
        if (terms.includes('?')) fail(`${kind}/${level}: wrong-number series should have no ?`)
        const m = /the series is ([\d, ]+)\n/.exec(q.explanation ?? '')
        if (!m) { fail(`${kind}/${level}: no rule series`); continue }
        const full = m[1].split(', ').map(Number)
        const bad = terms.map(Number).map((t, i) => (t !== full[i] ? i : -1)).filter((i) => i >= 0)
        if (bad.length !== 1) fail(`${kind}/${level}: expected exactly one differing term: ${q.term} vs ${full}`)
        else if (Number(q.correctMeaning) !== Number(terms[bad[0]])) fail(`${kind}/${level}: answer ${q.correctMeaning} is not the changed term ${terms[bad[0]]}`)
      }
      const full = /the series is ([\d, ]+)\n/.exec(q.explanation ?? '')?.[1].split(', ').map(Number)
      if (/the term before that/.test(q.explanation ?? '')) {
        rec2++
        const a = /each term = (?:(\d) × )?the previous term \+ (?:(\d) × )?the term before that/.exec(q.explanation ?? '')
        const A = Number(a?.[1] ?? 1)
        const B = Number(a?.[2] ?? 1)
        const k = /the term before that ([+−]) (\d)/.exec(q.explanation ?? '')
        const K = k ? (k[1] === '+' ? 1 : -1) * Number(k[2]) : 0
        if (full) for (let i = 2; i < full.length; i++) if (A * full[i - 1] + B * full[i - 2] + K !== full[i]) fail(`${kind}/${level}: rec2 rule broken in ${full}`)
      }
    }
    seenRec2[`${kind}/${level}`] = rec2
  }
}
console.log('questions using "a × previous + b × the one before":', seenRec2)
if (seenRec2['missing/hard'] === 0 || seenRec2['wrong/hard'] === 0 || seenRec2['missing/medium'] === 0) fail('the new pattern never appeared')
if (seenRec2['missing/easy'] !== 0) fail('the new pattern should not appear at easy')
if (failures) { console.error(`${failures} failure(s)`); process.exit(1) }
console.log('OK: all series-game questions verified')
