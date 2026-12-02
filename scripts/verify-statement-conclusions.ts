// Verification for the Statement & Conclusions game.  Run:  npx tsx scripts/verify-statement-conclusions.ts   (RUNS=n for more rounds)
//
// 1. Balance: in every session each of the five answers is correct equally often (counts differ by at most one when the number of
//    questions is not a multiple of five).
// 2. Correctness: the answer is re-derived from the question TEXT with a different method from the generator — every clause is read
//    separately into a graph of "≥ / >" links, closed under transitivity, and each conclusion is judged by which of < = > the
//    statements still allow between its two elements. (The generator instead splices the clauses into one chain.)
import { generateStatementConclusionQuestions, type StatementConclusionDifficulty } from '../src/lib/generators'
import { buildFrames } from '../src/lib/statementExplain'

const RUNS = Number(process.env.RUNS ?? 60)
let failures = 0
let checked = 0
const fail = (msg: string) => {
  failures++
  if (failures <= 30) console.error('FAIL', msg)
}

const OPTIONS = ['Only conclusion I follows', 'Only conclusion II follows', 'Either conclusion I or II follows', 'Neither conclusion I nor II follows', 'Both conclusions I and II follow']

type Rel = '>' | '≥' | '=' | '≤' | '<'
type Order = '<' | '=' | '>'

/** which of "<", "=", ">" the statements allow between a and b */
function allowed(clauses: { x: string; rel: Rel; y: string }[], a: string, b: string): Set<Order> {
  const names = [...new Set(clauses.flatMap((c) => [c.x, c.y]))]
  const idx = new Map(names.map((nm, i) => [nm, i]))
  const n = names.length
  // reach[i][j]: 0 no link, 1 "i ≥ j", 2 "i > j" (certain, by transitivity)
  const reach = Array.from({ length: n }, () => Array<number>(n).fill(0))
  const put = (i: number, j: number, v: number) => {
    reach[i][j] = Math.max(reach[i][j], v)
  }
  for (const { x, rel, y } of clauses) {
    const i = idx.get(x) as number
    const j = idx.get(y) as number
    if (rel === '>') put(i, j, 2)
    else if (rel === '≥') put(i, j, 1)
    else if (rel === '<') put(j, i, 2)
    else if (rel === '≤') put(j, i, 1)
    else {
      put(i, j, 1)
      put(j, i, 1)
    }
  }
  for (let k = 0; k < n; k++)
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) if (reach[i][k] && reach[k][j]) put(i, j, Math.max(reach[i][k], reach[k][j]))
  const out = new Set<Order>()
  const i = idx.get(a)
  const j = idx.get(b)
  if (i === undefined || j === undefined) return new Set<Order>(['<', '=', '>'])
  if (reach[j][i] === 0) out.add('>') // a > b is possible unless b ≥ a is certain
  if (reach[i][j] === 0) out.add('<')
  if (reach[i][j] !== 2 && reach[j][i] !== 2) out.add('=')
  return out
}

const truth = (rel: Rel): Set<Order> => new Set<Order>(rel === '>' ? ['>'] : rel === '≥' ? ['>', '='] : rel === '=' ? ['='] : rel === '≤' ? ['<', '='] : ['<'])
const subset = (a: Set<Order>, b: Set<Order>) => [...a].every((x) => b.has(x))

function expected(term: string): string | null {
  const m = term.match(/^Statements:\n(.+)\n\nConclusions:\nI\. ([A-Z]) ([>≥=≤<]) ([A-Z])\nII\. ([A-Z]) ([>≥=≤<]) ([A-Z])$/)
  if (!m) return null
  const clauses: { x: string; rel: Rel; y: string }[] = []
  for (const text of m[1].split('; ')) {
    const parts = text.split(' ')
    for (let k = 0; k + 2 < parts.length; k += 2) clauses.push({ x: parts[k], rel: parts[k + 1] as Rel, y: parts[k + 2] })
  }
  const I = { a: m[2], rel: m[3] as Rel, b: m[4] }
  const II = { a: m[5], rel: m[6] as Rel, b: m[7] }
  const sI = allowed(clauses, I.a, I.b)
  const sII = allowed(clauses, II.a, II.b)
  const trueI = subset(sI, truth(I.rel))
  const trueII = subset(sII, truth(II.rel))
  if (trueI && trueII) return OPTIONS[4]
  if (trueI) return OPTIONS[0]
  if (trueII) return OPTIONS[1]
  // "either": the same two elements, and one of the two conclusions must hold whichever way the statements are read
  if ((I.a === II.a && I.b === II.b) || (I.a === II.b && I.b === II.a)) {
    const same = I.a === II.a
    const flip = (o: Order): Order => (o === '<' ? '>' : o === '>' ? '<' : '=')
    const tII = same ? truth(II.rel) : new Set([...truth(II.rel)].map(flip))
    if ([...sI].every((o) => truth(I.rel).has(o) || tII.has(o))) return OPTIONS[2]
  }
  return OPTIONS[3]
}

/** the animated explanation must agree with the question text and with the independently derived verdicts */
function checkExplain(tag: string, q: { term: string; correctMeaning: string; explain?: import('../src/lib/statementExplain').StatementExplain }) {
  const ex = q.explain
  if (!ex) return fail(`${tag}: no explanation data`)
  const m = q.term.match(/^Statements:\n(.+)\n\nConclusions:\nI\. ([A-Z]) ([>≥=≤<]) ([A-Z])\nII\. ([A-Z]) ([>≥=≤<]) ([A-Z])$/)
  if (!m) return
  if (ex.clauses.join('; ') !== m[1]) fail(`${tag}: clauses differ from the statement`)
  // the joined chain must say nothing the clauses do not say
  const clauses: { x: string; rel: Rel; y: string }[] = []
  for (const text of m[1].split('; ')) {
    const parts = text.split(' ')
    for (let k = 0; k + 2 < parts.length; k += 2) clauses.push({ x: parts[k], rel: parts[k + 1] as Rel, y: parts[k + 2] })
  }
  ex.relations.forEach((rel, i) => {
    if (!subset(allowed(clauses, ex.elements[i], ex.elements[i + 1]), truth(rel))) fail(`${tag}: chain link ${ex.elements[i]} ${rel} ${ex.elements[i + 1]} is not given by the statement`)
  })
  const want = [{ a: m[2], r: m[3], b: m[4] }, { a: m[5], r: m[6], b: m[7] }]
  ex.conclusions.forEach((c, k) => {
    if (ex.elements[c.a] !== want[k].a || ex.elements[c.b] !== want[k].b || c.relation !== want[k].r) fail(`${tag}: conclusion ${k + 1} differs from the question`)
  })
  if (ex.answer !== q.correctMeaning) fail(`${tag}: explanation answer differs`)
  // frames: each conclusion's verdict frame must match the independently derived truth, and the walk must run from the first letter to the last
  const frames = buildFrames(ex)
  ex.conclusions.forEach((c, k) => {
    const truthOf = subset(allowed(clauses, want[k].a, want[k].b), truth(want[k].r as Rel))
    const mine = frames.filter((f) => f.conclusion === k)
    const verdict = mine[mine.length - 1]
    if (!verdict || (verdict.tone === 'yes') !== truthOf) fail(`${tag}: verdict frame for conclusion ${k + 1} says ${verdict?.tone}, truth is ${truthOf}`)
    // the walk, checked on the statements as written: it must stop at the first letter where nothing certain is left, or reach the last letter
    const path: number[] = []
    for (let i = c.a; i !== c.b + (c.b > c.a ? 1 : -1); i += c.b > c.a ? 1 : -1) path.push(i)
    const firstBlocked = path.slice(1).find((i) => allowed(clauses, want[k].a, ex.elements[i]).size === 3)
    const reds = mine.filter((f) => (f.red?.length ?? 0) > 0 && f.redLink)
    if (mine[0].cur !== c.a || mine[0].lit.join() !== String(c.a)) fail(`${tag}: the walk for conclusion ${k + 1} does not start at the first letter`)
    if (firstBlocked !== undefined) {
      // blocked: the first red letter is the first one with no certain relation to the start; nothing after it is visited
      if (!reds.length || reds[0].red![0] !== firstBlocked) fail(`${tag}: conclusion ${k + 1} should be blocked at ${ex.elements[firstBlocked]}, frames say ${reds[0] ? ex.elements[reds[0].red![0]] : 'nowhere'}`)
      if (mine.some((f) => f.lit.includes(firstBlocked) || f.lit.includes(c.b))) fail(`${tag}: the walk for conclusion ${k + 1} goes past the blocked letter`)
    } else {
      const before = mine[mine.length - 2]
      if (!before || before.lit.join() !== path.join()) fail(`${tag}: the walk for conclusion ${k + 1} does not reach the last letter`)
      if (mine.some((f) => f.redLink)) fail(`${tag}: conclusion ${k + 1} is not blocked anywhere but a frame says so`)
    }
    // every step happens inside a statement that really contains the letters involved
    for (const f of mine) {
      if (f.active === undefined) continue
      const letters = m[1].split('; ')[f.active].split(' ').filter((_, i) => i % 2 === 0)
      const need = f.redLink ? [ex.elements[f.redLink[0]], ex.elements[f.redLink[1]]] : f.cur !== undefined ? [ex.elements[f.cur]] : []
      if (need.some((l) => !letters.includes(l))) fail(`${tag}: a step is shown in statement ${f.active + 1}, which lacks ${need.join(',')}`)
    }
  })
  if (!frames[frames.length - 1].caption.includes(q.correctMeaning)) fail(`${tag}: the last frame does not state the answer`)
}

const LEVELS: StatementConclusionDifficulty[] = ['easy', 'medium', 'hard', 'mixed']
const COUNTS = [10, 15, 20, 30, 12, 7]
const totals = new Map<string, number>()

for (let r = 0; r < RUNS; r++) {
  const level = LEVELS[r % 4]
  const count = COUNTS[(r >> 2) % COUNTS.length]
  const qs = generateStatementConclusionQuestions(level, count)
  const tag = `[${level}/${count}]`
  if (qs.length !== count) fail(`${tag}: ${qs.length} questions made`)
  if (new Set(qs.map((q) => q.term)).size !== qs.length) fail(`${tag}: a question repeats`)

  const tally = new Map(OPTIONS.map((o) => [o, 0]))
  for (const q of qs) {
    checked++
    tally.set(q.correctMeaning, (tally.get(q.correctMeaning) ?? 0) + 1)
    totals.set(q.correctMeaning, (totals.get(q.correctMeaning) ?? 0) + 1)
    if (JSON.stringify(q.options) !== JSON.stringify(OPTIONS)) fail(`${tag}: options changed: ${q.options.join(' | ')}`)
    checkExplain(tag, q)
    const want = expected(q.term)
    if (want === null) fail(`${tag}: could not read\n${q.term}`)
    else if (want !== q.correctMeaning) fail(`${tag}: game says "${q.correctMeaning}", recount says "${want}"\n${q.term}`)
  }
  const values = [...tally.values()]
  const lo = Math.floor(count / 5)
  const hi = Math.ceil(count / 5)
  if (values.some((v) => v < lo || v > hi)) fail(`${tag}: answers not balanced: ${OPTIONS.map((o, k) => `${'abcde'[k]}=${tally.get(o)}`).join(' ')}`)
}

console.log(`${checked} questions checked over ${RUNS} sessions. Correct answers overall: ${OPTIONS.map((o, k) => `(${'abcde'[k]}) ${totals.get(o)}`).join('  ')}`)
if (failures) {
  console.error(`${failures} failure(s)`)
  process.exit(1)
}
console.log('OK')
