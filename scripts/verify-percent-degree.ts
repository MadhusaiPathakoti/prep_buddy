// Verification harness for the Percentage <-> Degree game.  Run:  npx tsx scripts/verify-percent-degree.ts
// Checks that every conversion in the pool is right (1% = 3.6°), that 42° = 11⅔% and 48° = 13⅓% are in it in both directions,
// that the learn table lists them in order, and that the answer checker accepts the right typed answers and refuses near misses.
import { generatePercentDegreeQuestions, getPercentDegreeConversions, inPercentDegreeRange } from '../src/lib/generators'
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

// ranges: only conversions inside the range are asked, in every direction
{
  /** The percentage and the degrees of a question, however it was asked. */
  const valuesOf = (q: { id: string; prompt: string; answer: number }) => {
    const asked = parseFloat(q.prompt.replace('⅔', '.6667').replace('⅓', '.3333'))
    return q.id.startsWith('p2d') ? { percent: asked, degrees: q.answer } : { percent: q.answer, degrees: asked }
  }
  const count = (dir: 'percent-to-degree' | 'degree-to-percent' | 'mixed', range?: Parameters<typeof generatePercentDegreeQuestions>[2]) => generatePercentDegreeQuestions(dir, 100000, range)

  const expectedIn = (by: 'percent' | 'degrees', from: number | null, to: number | null) =>
    table.filter((c) => (from === null || (by === 'percent' ? c.percent : c.degrees) >= from - 1e-9) && (to === null || (by === 'percent' ? c.percent : c.degrees) <= to + 1e-9)).length

  for (const [by, from, to] of [
    ['percent', 1, 10],
    ['percent', 5, 50],
    ['percent', 50, 100],
    ['percent', 10, null],
    ['percent', null, 20],
    ['degrees', 40, 50],
    ['degrees', 1, 36],
    ['degrees', 180, 360],
  ] as const) {
    for (const dir of ['percent-to-degree', 'degree-to-percent', 'mixed'] as const) {
      const qs = count(dir, { by, from, to })
      const per = dir === 'mixed' ? 2 : 1
      const want = expectedIn(by, from, to) * per
      if (qs.length !== want) fail(`${by} ${from}..${to} ${dir}: ${qs.length} questions, expected ${want}`)
      for (const q of qs) {
        const v = valuesOf(q)
        const x = by === 'percent' ? v.percent : v.degrees
        if ((from !== null && x < from - 0.001) || (to !== null && x > to + 0.001)) fail(`${by} ${from}..${to}: ${q.prompt} (${v.percent}% = ${v.degrees}°) is outside the range`)
      }
    }
  }

  // known contents
  const pct = (a: number, b: number) => count('percent-to-degree', { by: 'percent', from: a, to: b }).map((q) => q.prompt)
  if ([...pct(1, 10)].sort().join() !== ['1%', '1.5%', '2%', '2.5%', '3%', '5%', '10%'].sort().join()) fail(`1 to 10 should be 1, 1.5, 2, 2.5, 3, 5, 10 but is ${pct(1, 10)}`)
  const deg = count('percent-to-degree', { by: 'degrees', from: 40, to: 50 }).map((q) => q.displayAnswer).sort().join()
  if (deg !== ['42°', '43.2°', '48°'].sort().join()) fail(`40° to 50° should be 42°, 43.2°, 48° but is ${deg}`)
  if ([...pct(11, 12)].sort().join() !== ['11⅔%', '12%'].sort().join()) fail(`11 to 12 should hold only 11⅔% and 12% but holds ${pct(11, 12)}`)
  if (pct(11, 11.5).length !== 0) fail('11 to 11.5 holds no conversion')
  if (pct(11.67, 13).includes('11⅔%')) fail('11⅔% (11.6667) is below 11.67 and must be left out')
  if (!pct(11.66, 13).includes('11⅔%')) fail('11⅔% (11.6667) is above 11.66 and must be included')

  // no limit, empty and reversed ranges
  const all = count('mixed').length
  if (count('mixed', { by: 'percent' }).length !== all || count('mixed', { by: 'degrees', from: null, to: null }).length !== all) fail('a range with no limits should admit everything')
  if (count('mixed', { by: 'percent', from: 6, to: 9 }).length !== 0) fail('6 to 9 % holds no conversion, so no questions')
  if (count('mixed', { by: 'percent', from: 50, to: 5 }).length !== 0) fail('a reversed range holds nothing')
  if (!inPercentDegreeRange(10, 36) || !inPercentDegreeRange(10, 36, { by: 'percent', from: 10, to: 10 }) || inPercentDegreeRange(10, 36, { by: 'percent', from: 10.01 })) fail('inPercentDegreeRange edges')

  // a limited session never repeats a question and never exceeds the pool
  const small = generatePercentDegreeQuestions('mixed', 30, { by: 'percent', from: 1, to: 10 })
  if (new Set(small.map((q) => q.id)).size !== small.length || small.length !== 14) fail(`a 30-question session from 1 to 10 should hold the 14 available questions, got ${small.length}`)
}

console.log(`${failures === 0 ? 'OK' : 'FAILED'}: ${table.length} conversions in the table (42° and 48° included), pools and typed answers checked`)
process.exit(failures === 0 ? 0 : 1)
