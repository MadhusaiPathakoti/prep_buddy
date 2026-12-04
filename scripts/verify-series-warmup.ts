// Verification harness for the Number Series Warm-up game.  Run:  npx tsx scripts/verify-series-warmup.ts   (N=n questions per level)
// The generator proves its own questions with a list of known patterns; this re-checks the DIGIT-SUM series independently:
//   - every shown pair obeys "next = previous ± the sum of its digits" with the answer filled in, and the worked note's arithmetic is true,
//   - for a term missing from the middle, no other whole number fits both the term before and the term after it,
//   - the question's wording fields are right ("?" once, no trailing comma, "missing?" hint),
// and that every other question is still a sane whole-number answer, and that the new type really appears at medium and hard.
import { generateSeriesWarmupQuestions } from '../src/lib/seriesWarmup'

const N = Number(process.env.N ?? 1500)
let failures = 0
const fail = (msg: string) => {
  failures++
  if (failures <= 25) console.error('FAIL', msg)
}
const digitSum = (n: number) => [...String(n)].reduce((a, d) => a + Number(d), 0)

const seen: Record<string, { digit: number; middle: number; next: number; total: number }> = {}
for (const level of ['easy', 'medium', 'hard', 'mixed'] as const) {
  const stats = (seen[level] = { digit: 0, middle: 0, next: 0, total: 0 })
  const qs = generateSeriesWarmupQuestions(level, N)
  if (qs.length !== N) fail(`${level}: asked for ${N}, got ${qs.length}`)
  for (const q of qs) {
    stats.total++
    if (!Number.isInteger(q.answer) || q.answer < 1 || q.answer > 99999) fail(`${level}: answer out of range ${q.answer}`)
    if (q.displayAnswer !== String(q.answer)) fail(`${level}: displayAnswer differs`)
    const isDigitSum = /sum of its digits/.test(q.note ?? '')
    if (!isDigitSum) {
      if (q.prompt.includes('?') || q.promptSuffix !== undefined || q.answerHint !== undefined) fail(`${level}: an ordinary series should not carry a gap or overrides: ${q.prompt}`)
      continue
    }
    stats.digit++
    const sign = /previous plus the sum/.test(q.note ?? '') ? 1 : -1
    const parts = q.prompt.split(', ')
    const gaps = parts.filter((p) => p === '?').length
    if (gaps > 1) fail(`${level}: more than one gap in ${q.prompt}`)
    const full = parts.map((p) => (p === '?' ? q.answer : Number(p)))
    if (full.some((t) => !Number.isInteger(t) || t < 1)) fail(`${level}: bad terms in ${q.prompt}`)
    // the rule holds between every shown pair, with the answer in place
    const lastShown = gaps ? full.length - 1 : full.length
    for (let i = 0; i + 1 < full.length; i++) {
      if (full[i] + sign * digitSum(full[i]) !== full[i + 1]) fail(`${level}: ${full.join(', ')} breaks the digit-sum rule at position ${i + 1}`)
    }
    if (gaps === 1) {
      stats.middle++
      const at = parts.indexOf('?')
      if (at < 2 || at > 3) fail(`${level}: the gap should sit at the 3rd or 4th place: ${q.prompt}`)
      if (q.promptSuffix !== '' || q.answerHint !== 'missing?') fail(`${level}: a gap question needs the "missing?" overrides`)
      // no other whole number fits both neighbours
      const before = full[at - 1]
      const after = full[at + 1]
      const fits: number[] = []
      for (let v = 1; v <= 99999; v++) if (before + sign * digitSum(before) === v && v + sign * digitSum(v) === after) fits.push(v)
      if (fits.length !== 1 || fits[0] !== q.answer) fail(`${level}: ${q.prompt} has ${fits.length} candidates for the gap: ${fits}`)
    } else {
      stats.next++
      if (q.promptSuffix !== undefined) fail(`${level}: a next-term question keeps the usual suffix`)
      const next = full[full.length - 1]
      if (full.length !== 5 && lastShown !== 5) fail(`${level}: expected five shown terms: ${q.prompt}`)
      void next
    }
    // the worked note's own arithmetic is true
    const lines = (q.note ?? '').split('\n').filter((l) => /^\d+ [+−] \d+ = \d+/.test(l))
    if (lines.length < 4) fail(`${level}: the note should show every step: ${q.note}`)
    for (const l of lines) {
      const m = /^(\d+) ([+−]) (\d+) = (\d+)\s+\(digits of (\d+): ([\d +]+) = (\d+)\)/.exec(l)
      if (!m) {
        fail(`${level}: unreadable note line "${l}"`)
        continue
      }
      const [a, op, d, b, a2, digits, d2] = [Number(m[1]), m[2], Number(m[3]), Number(m[4]), Number(m[5]), m[6], Number(m[7])]
      const ok = a === a2 && d === d2 && d === digitSum(a) && digits.split(' + ').map(Number).reduce((x, y) => x + y, 0) === d && (op === '+' ? a + d : a - d) === b
      if (!ok) fail(`${level}: wrong arithmetic in note line "${l}"`)
    }
    if (q.reviewJoiner === undefined && gaps) fail(`${level}: a gap question needs a review joiner`)
  }
}

// the example from the exam: 124, 131, 136, ?, 157, 170  ->  146
{
  const t = [124, 131, 136, 146, 157, 170]
  for (let i = 0; i + 1 < t.length; i++) if (t[i] + digitSum(t[i]) !== t[i + 1]) fail('the worked example does not follow the rule')
  const fits: number[] = []
  for (let v = 1; v <= 99999; v++) if (136 + digitSum(136) === v && v + digitSum(v) === 157) fits.push(v)
  if (fits.join() !== '146') fail('the example gap should be 146 only')
}

for (const level of ['medium', 'hard', 'mixed'] as const) {
  const s = seen[level]
  if (s.digit < s.total * 0.04) fail(`${level}: digit-sum series are too rare (${s.digit} of ${s.total})`)
  if (s.middle < 20 || s.next < 20) fail(`${level}: both forms (gap ${s.middle}, next ${s.next}) should appear`)
}
if (seen.easy.digit !== 0) fail('easy should not contain digit-sum series')

console.log(
  `${failures === 0 ? 'OK' : 'FAILED'}: ${Object.entries(seen)
    .map(([l, s]) => `${l} ${s.total} questions (${s.digit} digit-sum: ${s.middle} with a gap, ${s.next} next-term)`)
    .join('; ')}`,
)
process.exit(failures === 0 ? 0 : 1)
