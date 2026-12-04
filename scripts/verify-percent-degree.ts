// Verification harness for the Percentage <-> Degree game.  Run:  npx tsx scripts/verify-percent-degree.ts
// Checks that every conversion in the pool is right (1% = 3.6°), that 42° = 11⅔% and 48° = 13⅓% are in it in both directions,
// that the learn table lists them in order, and that the answer checker accepts the right typed answers and refuses near misses.
import { generatePercentDegreeQuestions, getPercentDegreeConversions } from '../src/lib/generators'
import { validateDecimal } from '../src/lib/validators'

let failures = 0
const fail = (msg: string) => {
  failures++
  if (failures <= 25) console.error('FAIL', msg)
}

// the learn table: every row is a true conversion, sorted, and includes the fractional ones
const table = getPercentDegreeConversions()
for (const c of table) {
  if (Math.abs(c.percent * 3.6 - c.degrees) > 0.05) fail(`${c.percentLabel}% is not ${c.degreesLabel}°`)
}
if (table.some((c, i) => i > 0 && c.percent < table[i - 1].percent)) fail('the learn table is not sorted by percentage')
const row42 = table.find((c) => c.degrees === 42)
const row48 = table.find((c) => c.degrees === 48)
if (!row42 || row42.percentLabel !== '11⅔' || Math.abs(row42.percent - 35 / 3) > 1e-12) fail('42° = 11⅔% is missing from the table')
if (!row48 || row48.percentLabel !== '13⅓' || Math.abs(row48.percent - 40 / 3) > 1e-12) fail('48° = 13⅓% is missing from the table')
const tens = table.findIndex((c) => c.percent === 10)
const twelve = table.findIndex((c) => c.percent === 12)
const at42 = table.findIndex((c) => c.degrees === 42)
if (!(tens < at42 && at42 < twelve)) fail('11⅔% should sit between 10% and 12% in the table')

// the pool, in each direction
for (const dir of ['percent-to-degree', 'degree-to-percent', 'mixed'] as const) {
  const qs = generatePercentDegreeQuestions(dir, 100000)
  const ids = new Set(qs.map((q) => q.id))
  if (ids.size !== qs.length) fail(`${dir}: duplicate questions`)
  const per = dir === 'mixed' ? 2 : 1
  if (qs.length !== table.length * per) fail(`${dir}: ${qs.length} questions for ${table.length} conversions`)
  const hasP2D = (d: number) => qs.some((q) => q.id === `p2d-${d}deg` && q.answer === d && q.prompt.endsWith('%'))
  const hasD2P = (d: number, label: string) => qs.some((q) => q.id === `d2p-${d}deg` && q.prompt === `${d}°` && q.displayAnswer.startsWith(`${label}%`) && Math.abs(q.answer - (d / 3.6)) < 1e-12)
  const wantP2D = dir !== 'degree-to-percent'
  const wantD2P = dir !== 'percent-to-degree'
  for (const [d, label] of [[42, '11⅔'], [48, '13⅓']] as const) {
    if (hasP2D(d) !== wantP2D) fail(`${dir}: ${label}% → ${d}° ${wantP2D ? 'missing' : 'should not appear'}`)
    if (hasD2P(d, label) !== wantD2P) fail(`${dir}: ${d}° → ${label}% ${wantD2P ? 'missing' : 'should not appear'}`)
  }
  for (const q of qs) {
    if (q.id.startsWith('p2d') && !/^[\d.⅔⅓]+%$/.test(q.prompt)) fail(`${dir}: odd prompt ${q.prompt}`)
    if (q.id.startsWith('d2p') && !/^[\d.]+°$/.test(q.prompt)) fail(`${dir}: odd prompt ${q.prompt}`)
  }
}

// answers as typed
const ok = (typed: string, answer: number) => validateDecimal(typed, answer) === 'correct'
const bad = (typed: string, answer: number) => validateDecimal(typed, answer) === 'wrong'
if (!ok('11.67', 35 / 3) || !ok('11.666', 35 / 3) || !ok('11.6667', 35 / 3)) fail('11.67 should be accepted for 42°')
if (!ok('13.33', 40 / 3) || !ok('13.333', 40 / 3)) fail('13.33 should be accepted for 48°')
if (!bad('11.66', 35 / 3) || !bad('11.68', 35 / 3) || !bad('13.34', 40 / 3) || !bad('12.67', 35 / 3)) fail('near misses must be wrong')
if (!ok('42', 42) || !ok('48', 48)) fail('42 and 48 should be accepted for 11⅔% and 13⅓%')
if (ok('41', 42) || ok('49', 48)) fail('wrong degrees accepted')

console.log(`${failures === 0 ? 'OK' : 'FAILED'}: ${table.length} conversions in the table (42° and 48° included), pools and typed answers checked`)
process.exit(failures === 0 ? 0 : 1)
