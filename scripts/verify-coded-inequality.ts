// Verification for the Coded Inequality game.  Run:  npx tsx scripts/verify-coded-inequality.ts   (RUNS=n for more rounds)
//
// Everything is read back from the question TEXT: the legend ("P @ Q" means "P is greater than Q") gives each symbol's meaning, the
// statements are decoded clause by clause, and each conclusion is judged by which of < = > the statements still allow between its two
// letters (a graph of ≥ / > links closed under transitivity — not the path walk the generator uses).
import { generateCodedInequalityQuestions, type CodedDifficulty, type CodedFormat, type CodedSymbols } from '../src/lib/codedInequality'

const RUNS = Number(process.env.RUNS ?? 60)
let failures = 0
let checked = 0
const fail = (msg: string) => {
  failures++
  if (failures <= 30) console.error('FAIL', msg)
}

type Rel = '>' | '≥' | '=' | '≤' | '<'
type Order = '<' | '=' | '>'

const MEANING: Record<string, Rel> = {
  'is greater than': '>',
  'is greater than or equal to': '≥',
  'is smaller than': '<',
  'is less than': '<',
  'is smaller than or equal to': '≤',
  'is not greater than': '≤',
  'is not less than': '≥',
  'is equal to': '=',
  'is neither greater than nor less than': '=',
}

function allowed(clauses: { x: string; rel: Rel; y: string }[], a: string, b: string): Set<Order> {
  const names = [...new Set(clauses.flatMap((c) => [c.x, c.y]))]
  const idx = new Map(names.map((nm, i) => [nm, i]))
  const n = names.length
  const reach = Array.from({ length: n }, () => Array<number>(n).fill(0)) // 0 none, 1 "i ≥ j", 2 "i > j"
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
  for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (reach[i][k] && reach[k][j]) put(i, j, Math.max(reach[i][k], reach[k][j]))
  const out = new Set<Order>()
  const i = idx.get(a)
  const j = idx.get(b)
  if (i === undefined || j === undefined) return new Set<Order>(['<', '=', '>'])
  if (reach[j][i] === 0) out.add('>')
  if (reach[i][j] === 0) out.add('<')
  if (reach[i][j] !== 2 && reach[j][i] !== 2) out.add('=')
  return out
}

const truth = (rel: Rel): Set<Order> => new Set<Order>(rel === '>' ? ['>'] : rel === '≥' ? ['>', '='] : rel === '=' ? ['='] : rel === '≤' ? ['<', '='] : ['<'])
const subset = (a: Set<Order>, b: Set<Order>) => [...a].every((x) => b.has(x))
const flip = (o: Order): Order => (o === '<' ? '>' : o === '>' ? '<' : '=')

interface Read {
  clauses: { x: string; rel: Rel; y: string }[]
  conclusions: { a: string; rel: Rel; b: string }[]
  symbols: string[]
  meanings: Rel[]
}

function read(context: string, term: string): Read | null {
  const code = new Map<string, Rel>()
  for (const line of context.split('\n').slice(1)) {
    const m = line.match(/^"P (\S) Q" means "P (.+) Q"\.$/)
    if (!m || !MEANING[m[2]]) return null
    code.set(m[1], MEANING[m[2]])
  }
  const t = term.match(/^Statements:\n(.+)\n\nConclusions:\n([\s\S]+)$/)
  if (!t) return null
  const clauses: Read['clauses'] = []
  for (const text of t[1].split(/[;,] /)) {
    const parts = text.split(' ')
    for (let k = 0; k + 2 < parts.length; k += 2) {
      const rel = code.get(parts[k + 1])
      if (!rel) return null
      clauses.push({ x: parts[k], rel, y: parts[k + 2] })
    }
  }
  const conclusions: Read['conclusions'] = []
  for (const line of t[2].split('\n')) {
    const m = line.match(/^(?:I|II|III)\. ([A-Z]) (\S) ([A-Z])$/)
    const rel = m ? code.get(m[2]) : undefined
    if (!m || !rel) return null
    conclusions.push({ a: m[1], rel, b: m[3] })
  }
  return { clauses, conclusions, symbols: [...code.keys()], meanings: [...code.values()] }
}

const STANDARD = ['Only conclusion I follows', 'Only conclusion II follows', 'Either conclusion I or II follows', 'Neither conclusion I nor II follows', 'Both conclusions I and II follow']

function expectedTwo(r: Read): string {
  const [I, II] = r.conclusions
  const sI = allowed(r.clauses, I.a, I.b)
  const sII = allowed(r.clauses, II.a, II.b)
  const trueI = subset(sI, truth(I.rel))
  const trueII = subset(sII, truth(II.rel))
  if (trueI && trueII) return STANDARD[4]
  if (trueI) return STANDARD[0]
  if (trueII) return STANDARD[1]
  if ((I.a === II.a && I.b === II.b) || (I.a === II.b && I.b === II.a)) {
    const tII = I.a === II.a ? truth(II.rel) : new Set([...truth(II.rel)].map(flip))
    if ([...sI].every((o) => truth(I.rel).has(o) || tII.has(o))) return STANDARD[2]
  }
  return STANDARD[3]
}

function expectedThree(r: Read): string {
  const follow = r.conclusions.map((c) => subset(allowed(r.clauses, c.a, c.b), truth(c.rel)))
  const names = ['I', 'II', 'III'].filter((_, i) => follow[i])
  if (names.length === 0) return 'None follows'
  if (names.length === 3) return 'All I, II and III follow'
  return `Only ${names.join(' and ')} ${names.length === 1 ? 'follows' : 'follow'}`
}

// the exam question that started this game
{
  const ctx = 'In the following questions, the symbols @, %, #, & and ^ are used with the following meanings:\n"P @ Q" means "P is greater than Q".\n"P % Q" means "P is not greater than Q".\n"P # Q" means "P is less than Q".\n"P & Q" means "P is not less than Q".\n"P ^ Q" means "P is neither greater than nor less than Q".'
  const term = 'Statements:\nR ^ P % D; Q ^ M @ R % G; H & L ^ T # W; T & Q # Z % B\n\nConclusions:\nI. L & P\nII. Q # D\nIII. W @ R'
  const r = read(ctx, term)
  if (!r) fail('the exam question could not be read')
  else {
    const got = r.conclusions.map((c) => subset(allowed(r.clauses, c.a, c.b), truth(c.rel)))
    if (got.join() !== 'true,false,true') fail(`exam question: expected I and III only, got ${got.join()}`)
  }
  // and the other, shorter one:  A @ B # C & D % E, F $ C @ G # H  with @ > · # ≥ · % < · $ ≤ · & =
  const r2 = read('x\n"P @ Q" means "P is greater than Q".\n"P # Q" means "P is greater than or equal to Q".\n"P % Q" means "P is smaller than Q".\n"P $ Q" means "P is smaller than or equal to Q".\n"P & Q" means "P is equal to Q".', 'Statements:\nA @ B # C & D % E, F $ C @ G # H\n\nConclusions:\nI. D % G\nII. A @ F')
  if (!r2 || r2.conclusions.map((c) => subset(allowed(r2.clauses, c.a, c.b), truth(c.rel))).join() !== 'false,true') fail('the first exam question (only II follows) was misjudged')
}

const LEVELS: CodedDifficulty[] = ['easy', 'medium', 'hard', 'mixed']
const FORMATS: CodedFormat[] = ['mixed', 'two', 'three']
const SYMBOLS: CodedSymbols[] = ['varied', 'fixed']
const seenWords = new Set<string>()
let forks = 0
let threes = 0

for (let run = 0; run < RUNS; run++) {
  const level = LEVELS[run % 4]
  const format = FORMATS[(run >> 2) % 3]
  const symbols = SYMBOLS[(run >> 1) % 2]
  const count = [10, 15, 20, 12, 7][run % 5]
  const qs = generateCodedInequalityQuestions(level, count, format, symbols)
  const tag = `[${level}/${format}/${symbols}/${count}]`
  if (qs.length !== count) fail(`${tag}: ${qs.length} questions made`)
  const tally = new Map<string, number>()
  for (const q of qs) {
    checked++
    if (!q.context) {
      fail(`${tag}: no legend`)
      continue
    }
    const r = read(q.context, q.term)
    if (!r) {
      fail(`${tag}: could not read\n${q.context}\n${q.term}`)
      continue
    }
    if (new Set(r.symbols).size !== 5 || new Set(r.meanings).size !== 5) fail(`${tag}: the legend does not give five different symbols and meanings\n${q.context}`)
    if (symbols === 'fixed' && r.symbols.join('') + r.meanings.join('') !== '@#%$&>≥<≤=') fail(`${tag}: fixed legend changed: ${r.symbols.join('')} ${r.meanings.join('')}`)
    for (const m of q.context.matchAll(/means "P (.+) Q"/g)) seenWords.add(m[1])
    if (new Set(q.options).size !== 5 || !q.options.includes(q.correctMeaning)) fail(`${tag}: options ${q.options.join(' | ')} / answer ${q.correctMeaning}`)
    if (!q.hint || !q.explanation) fail(`${tag}: missing hint / explanation`)
    if (!q.explanation?.includes(`Answer: ${q.correctMeaning}.`)) fail(`${tag}: explanation does not end with the answer`)
    // each letter of a conclusion is in the statement, and the two letters differ
    const letters = new Set(r.clauses.flatMap((c) => [c.x, c.y]))
    for (const c of r.conclusions) if (!letters.has(c.a) || !letters.has(c.b) || c.a === c.b) fail(`${tag}: conclusion uses a letter not in the statement`)
    // a fork: some letter stands in the middle of two clauses
    const clauseLetters = q.term.match(/^Statements:\n(.+)\n/)![1].split(/[;,] /).map((c) => c.split(' ').filter((_, i) => i % 2 === 0))
    for (let i = 0; i < clauseLetters.length; i++)
      for (let j = i + 1; j < clauseLetters.length; j++)
        for (const l of clauseLetters[i].filter((x) => clauseLetters[j].includes(x)))
          if (clauseLetters[i].indexOf(l) % (clauseLetters[i].length - 1) !== 0 && clauseLetters[j].indexOf(l) % (clauseLetters[j].length - 1) !== 0) forks++
    if (r.conclusions.length === 2) {
      const want = expectedTwo(r)
      if (JSON.stringify(q.options) !== JSON.stringify(STANDARD)) fail(`${tag}: options changed: ${q.options.join(' | ')}`)
      if (want !== q.correctMeaning) fail(`${tag}: game says "${q.correctMeaning}", recount says "${want}"\n${q.context}\n${q.term}`)
    } else if (r.conclusions.length === 3) {
      threes++
      const want = expectedThree(r)
      if (want !== q.correctMeaning) fail(`${tag}: game says "${q.correctMeaning}", recount says "${want}"\n${q.context}\n${q.term}`)
      if (!q.options.every((o) => /^(None follows|All I, II and III follow|Only (I|II|III)( and (II|III))? follows?)$/.test(o))) fail(`${tag}: odd option text ${q.options.join(' | ')}`)
    } else fail(`${tag}: ${r.conclusions.length} conclusions`)
    tally.set(q.correctMeaning, (tally.get(q.correctMeaning) ?? 0) + 1)
  }
  if (format === 'two') {
    const lo = Math.floor(count / 5)
    const hi = Math.ceil(count / 5)
    for (const o of STANDARD) if ((tally.get(o) ?? 0) < lo || (tally.get(o) ?? 0) > hi) fail(`${tag}: answers not balanced: ${STANDARD.map((x) => tally.get(x) ?? 0).join('/')}`)
  }
}
if (!forks) fail('no fork (clauses joined in the middle) was ever made')
if (!threes) fail('no three-conclusion question was ever made')
if (!seenWords.has('is not greater than') || !seenWords.has('is neither greater than nor less than') || !seenWords.has('is smaller than')) fail(`wordings seen: ${[...seenWords].join(' | ')}`)

console.log(`${checked} questions checked over ${RUNS} sessions; ${threes} with three conclusions, ${forks} forks.`)
if (failures) {
  console.error(`${failures} failure(s)`)
  process.exit(1)
}
console.log('OK')
