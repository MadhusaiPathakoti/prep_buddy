// Verification harness for the Knights & Knaves engine.  Run:  npx tsx scripts/verify-knights.ts
// The key check is independent: every spoken sentence is parsed back from its English text by a small parser written here (not the
// engine's own description code), evaluated over all 2^n arrangements, and compared with the engine's logical form. So if a sentence ever
// said something different from what the engine believes, this fails. It also checks that exactly one arrangement is consistent and equals
// the stored solution, that statements never talk about the speaker (except "us"), that each level only uses the kinds it promises,
// that every allowed kind actually shows up, and a few hand-made classics.
import { KNIGHTS_LEVELS, KNIGHTS_SIZES, LEVEL_KINDS, NAMES, consistentAssignments, evalStmt, generateKnights, reasoningTable, type KnightsLevel, type Stmt } from '../src/lib/timepass/knights'
import { seededRng } from '../src/lib/timepass/sudoku'

const RUNS = Number(process.env.RUNS ?? 60)
let failures = 0
const fail = (msg: string) => {
  failures++
  if (failures <= 25) console.error('FAIL', msg)
}

type Truth = (a: boolean[]) => boolean
interface Parsed {
  kind: string
  speakerMentioned: boolean
  truth: Truth
  /** For "us" counts the scope is everyone; otherwise the named people. */
  scopeIsAll?: boolean
}

const idx = (name: string) => NAMES.indexOf(name)
const WORDS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5 }

/** Independent reading of a sentence. Returns null if the sentence matches none of the allowed shapes. */
function parse(text: string, speaker: number, n: number): Parsed | null {
  let m: RegExpMatchArray | null
  const isK = (w: string) => w === 'knight' || w === 'knights'
  const names = (s: string) => s.split(/, | and /).filter(Boolean).map(idx)
  const mention = (ids: number[]) => ids.includes(speaker)

  if ((m = text.match(/^([A-E]) is a (knight|knave)\.$/))) {
    const [w, k] = [idx(m[1]), isK(m[2])]
    return { kind: 'is', speakerMentioned: mention([w]), truth: (a) => a[w] === k }
  }
  if ((m = text.match(/^([A-E]) and ([A-E]) are the same type\.$/))) {
    const [x, y] = [idx(m[1]), idx(m[2])]
    return { kind: 'rel', speakerMentioned: mention([x, y]), truth: (a) => a[x] === a[y] }
  }
  if ((m = text.match(/^([A-E]) and ([A-E]) are different types\.$/))) {
    const [x, y] = [idx(m[1]), idx(m[2])]
    return { kind: 'rel', speakerMentioned: mention([x, y]), truth: (a) => a[x] !== a[y] }
  }
  if ((m = text.match(/^([A-E]) and ([A-E]) are both (knights|knaves)\.$/))) {
    const [x, y, k] = [idx(m[1]), idx(m[2]), isK(m[3])]
    return { kind: 'both', speakerMentioned: mention([x, y]), truth: (a) => a[x] === k && a[y] === k }
  }
  if ((m = text.match(/^At least one of ([A-E]) and ([A-E]) is a (knight|knave)\.$/))) {
    const [x, y, k] = [idx(m[1]), idx(m[2]), isK(m[3])]
    return { kind: 'any', speakerMentioned: mention([x, y]), truth: (a) => a[x] === k || a[y] === k }
  }
  if ((m = text.match(/^Either ([A-E]) is a (knight|knave) or ([A-E]) is a (knight|knave)\.$/))) {
    const [x, kx, y, ky] = [idx(m[1]), isK(m[2]), idx(m[3]), isK(m[4])]
    return { kind: 'or', speakerMentioned: mention([x, y]), truth: (a) => a[x] === kx || a[y] === ky }
  }
  if ((m = text.match(/^If ([A-E]) is a (knight|knave), then ([A-E]) is a (knight|knave)\.$/))) {
    const [x, kx, y, ky] = [idx(m[1]), isK(m[2]), idx(m[3]), isK(m[4])]
    return { kind: 'if', speakerMentioned: mention([x, y]), truth: (a) => a[x] !== kx || a[y] === ky }
  }
  // counting sentences
  const scopeOf = (s: string) => (s === 'us' ? Array.from({ length: n }, (_, i) => i) : names(s))
  const countKind = (s: string) => (s === 'us' ? 'countUs' : 'countOthers')
  if ((m = text.match(/^None of (us|[A-E, and]+) is a (knight|knave)\.$/))) {
    const [scope, k] = [scopeOf(m[1]), isK(m[2])]
    return { kind: countKind(m[1]), speakerMentioned: m[1] !== 'us' && mention(scope), scopeIsAll: m[1] === 'us', truth: (a) => scope.filter((i) => a[i] === k).length === 0 }
  }
  if ((m = text.match(/^All of (us|[A-E, and]+) are (knights|knaves)\.$/))) {
    const [scope, k] = [scopeOf(m[1]), isK(m[2])]
    return { kind: countKind(m[1]), speakerMentioned: m[1] !== 'us' && mention(scope), scopeIsAll: m[1] === 'us', truth: (a) => scope.filter((i) => a[i] === k).length === scope.length }
  }
  if ((m = text.match(/^(Exactly|At least|At most) (one|two|three|four|five) of (us|[A-E, and]+) (?:is a (knight|knave)|are (knights|knaves))\.$/))) {
    const [mode, k, scope, kn] = [m[1], WORDS[m[2]], scopeOf(m[3]), isK(m[4] ?? m[5])]
    const cnt = (a: boolean[]) => scope.filter((i) => a[i] === kn).length
    // grammar check: singular for one, plural otherwise
    if ((k === 1) !== (m[4] !== undefined)) return null
    return {
      kind: countKind(m[3]),
      speakerMentioned: m[3] !== 'us' && mention(scope),
      scopeIsAll: m[3] === 'us',
      truth: (a) => (mode === 'Exactly' ? cnt(a) === k : mode === 'At least' ? cnt(a) >= k : cnt(a) <= k),
    }
  }
  return null
}

const allAssignments = (n: number) => Array.from({ length: 1 << n }, (_, mask) => Array.from({ length: n }, (_, i) => (mask & (1 << i)) !== 0))

const seenKinds: Record<KnightsLevel, Set<string>> = { easy: new Set(), medium: new Set(), hard: new Set() }
let total = 0
const t0 = Date.now()
for (const size of KNIGHTS_SIZES) {
  for (const level of KNIGHTS_LEVELS) {
    for (let run = 0; run < RUNS; run++) {
      const p = generateKnights(size, level, seededRng(run * 6151 + size * 17 + KNIGHTS_LEVELS.indexOf(level)))
      total++
      const tag = `${size}-person ${level} run ${run}`
      if (p.people.length !== size) fail(`${tag}: ${p.people.length} people`)
      const parsed = p.people.map((person, i) => {
        if (person.name !== NAMES[i]) fail(`${tag}: person ${i} is named ${person.name}`)
        const r = parse(person.text, i, size)
        if (!r) fail(`${tag}: could not parse "${person.text}"`)
        return r
      })
      if (parsed.some((r) => r === null)) continue
      const rs = parsed as Parsed[]
      const all = allAssignments(size)
      // the sentence means exactly what the engine's logic says, in every arrangement
      rs.forEach((r, i) => {
        for (const a of all) {
          if (r.truth(a) !== evalStmt(p.people[i].stmt, a)) {
            fail(`${tag}: "${p.people[i].text}" reads differently from the engine's logic for ${a.map((x) => (x ? 'K' : 'N')).join('')}`)
            break
          }
        }
        if (r.kind !== 'countUs' && r.kind !== 'countOthers' && r.speakerMentioned) fail(`${tag}: ${NAMES[i]} talks about themself in "${p.people[i].text}"`)
        if (r.kind === 'countOthers' && r.speakerMentioned) fail(`${tag}: others-count includes the speaker in "${p.people[i].text}"`)
        if (!LEVEL_KINDS[level].includes(r.kind)) fail(`${tag}: kind ${r.kind} is not allowed at ${level}`)
        seenKinds[level].add(r.kind)
      })
      // exactly one consistent arrangement, using only the independent readings
      const consistent = all.filter((a) => rs.every((r, i) => r.truth(a) === a[i]))
      if (consistent.length !== 1) fail(`${tag}: ${consistent.length} consistent arrangements by the independent parser`)
      else if (consistent[0].some((v, i) => v !== p.solution[i])) fail(`${tag}: stored solution differs from the independent one`)
      if (consistentAssignments(p.people.map((x) => x.stmt)).length !== 1) fail(`${tag}: engine counts more than one consistent arrangement`)
      // the reasoning table: exactly one fully consistent row, and it is the solution
      const rows = reasoningTable(p)
      if (rows.length !== 1 << size) fail(`${tag}: reasoning table has ${rows.length} rows`)
      const okRows = rows.filter((r) => r.ok)
      if (okRows.length !== 1 || okRows[0].assign.some((v, i) => v !== p.solution[i])) fail(`${tag}: reasoning table does not single out the solution`)
      if (new Set(p.people.map((x) => x.text)).size !== size) fail(`${tag}: two people say the same sentence`)
    }
  }
}

// each level actually uses every kind it allows
for (const level of KNIGHTS_LEVELS) {
  for (const k of LEVEL_KINDS[level]) if (!seenKinds[level].has(k)) fail(`${level}: statement kind ${k} never appeared`)
}

// hand-made classic: A says "We are both knaves." B says "A is a knave." -> A knave, B knight
const classic: Stmt[] = [
  { t: 'count', scope: [0, 1], mode: 'exactly', k: 2, knight: false },
  { t: 'is', who: 0, knight: false },
]
const sol = consistentAssignments(classic)
if (sol.length !== 1 || sol[0][0] !== false || sol[0][1] !== true) fail(`classic puzzle solved wrongly: ${JSON.stringify(sol)}`)
// a paradox has no solution: A says "I am a knave" (self reference through "us" with one person)
const paradox: Stmt[] = [{ t: 'is', who: 0, knight: false }]
if (consistentAssignments(paradox).length !== 0) fail('"I am a knave" must have no consistent arrangement')
// an unconstrained statement leaves two
const loose: Stmt[] = [{ t: 'is', who: 0, knight: true }]
if (consistentAssignments(loose).length !== 2) fail('"I am a knight" is consistent for both kinds')
// implication truth table
const impl: Stmt = { t: 'if', x: { who: 0, knight: true }, y: { who: 1, knight: true } }
const expect: [boolean, boolean, boolean][] = [[true, true, true], [true, false, false], [false, true, true], [false, false, true]]
for (const [a, b, e] of expect) if (evalStmt(impl, [a, b]) !== e) fail(`if-then truth table wrong for ${a}/${b}`)

console.log(`${total} puzzles in ${Date.now() - t0} ms; statement kinds seen:`, Object.fromEntries(KNIGHTS_LEVELS.map((l) => [l, [...seenKinds[l]].sort().join(', ')])))
if (failures) {
  console.error(`${failures} failure(s)`)
  process.exit(1)
}
console.log('OK: knights & knaves engine verified')
