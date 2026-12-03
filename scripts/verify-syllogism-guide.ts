// Verification for the Syllogism guide.  Run:  npx tsx scripts/verify-syllogism-guide.ts
//
// Every example shown in the "Read this before you start" guide is run through the game's own Venn model check: a definite conclusion must
// follow exactly when the guide says it does, a "can be" conclusion must be possible exactly when the guide says so, and the
// "either … or" example must be a pair where neither follows alone but the two are complementary.
import { CHAINS, EITHER, FORMS, ONLY, type GuideExample } from '../src/data/syllogismGuide'
import { buildModel, isComplementary, verdictOf } from '../src/lib/syllogismSolver/engine'
import { parseQuestion } from '../src/lib/syllogismSolver/parse'
import { solve } from '../src/lib/syllogismSolver/solve'

let failures = 0
let checked = 0
const fail = (msg: string) => {
  failures++
  console.error('FAIL', msg)
}

function checkExample(name: string, ex: GuideExample) {
  for (const c of ex.conclusions) {
    checked++
    const q = parseQuestion(`Statements:\n${ex.statements.join('\n')}\nConclusions:\nI. ${c.text}`)
    if (q.errors.length || q.unparsed.length || q.conclusions.length !== 1 || q.statements.length !== ex.statements.length) {
      fail(`${name}: "${c.text}" not understood (${q.errors.join('; ')} ${q.unparsed.join(' | ')})`)
      continue
    }
    const conclusion = q.conclusions[0]
    const v = verdictOf(buildModel(q), conclusion)
    const got = conclusion.possibility ? (v.follows ? 'possible' : 'not possible') : v.follows ? 'follows' : 'does not follow'
    if (got !== c.verdict) fail(`${name}: "${c.text}" — the guide says ${c.verdict}, the engine says ${got}`)
    if ((c.verdict === 'possible' || c.verdict === 'not possible') !== conclusion.possibility) fail(`${name}: "${c.text}" — the verdict word does not match the kind of conclusion`)
    if (!c.why.trim()) fail(`${name}: "${c.text}" has no reason`)
  }
}

for (const [k, ex] of Object.entries(FORMS)) checkExample(`form ${k}`, ex)
for (const [k, ex] of Object.entries(ONLY)) checkExample(`only ${k}`, ex)
for (const c of CHAINS) checkExample(`chain ${c.title}`, c.example)
checkExample('either', EITHER)

// "either … or": the two conclusions are complementary and neither follows alone
{
  const q = parseQuestion(`Statements:\n${EITHER.statements.join('\n')}\nConclusions:\nI. ${EITHER.conclusions[0].text}\nII. ${EITHER.conclusions[1].text}`)
  const model = buildModel(q)
  const [a, b] = q.conclusions
  if (!a || !b) fail('either: the two conclusions were not read')
  else {
    checked++
    if (verdictOf(model, a).follows || verdictOf(model, b).follows) fail('either: one of the conclusions follows alone')
    if (!isComplementary(a, b)) fail('either: the two conclusions are not complementary')
  }
}

// the puzzle that started it: a plain "Only … are …" statement is read, and the tie on B decides conclusion I
{
  checked++
  const puzzle = ['Statements:', 'No sofa is a chair.', 'No chair is durable items.', 'Only durable items are tables.', 'Conclusions:', 'I. No sofa is a table.', 'II. Some chairs are durable items.'].join('\n')
  const q = parseQuestion(puzzle)
  if (q.errors.length || q.unparsed.length || q.statements.length !== 3 || !q.statements[2].only) fail('the Only puzzle is not read')
  else {
    const s = solve(q)
    if (s.correct !== 0) fail(`the Only puzzle should be answered A (Only conclusion I follows), the solver says option ${s.correct === null ? '?' : 'ABCDE'[s.correct]}`)
  }
  // a link the statements force is kept: B is inside A, and A is inside C
  checked++
  const forced = ['Statements:', 'Only pens are books.', 'All pens are tables.', 'Conclusions:', 'I. All books are tables.', 'II. Some books are not tables.'].join('\n')
  const f = parseQuestion(forced)
  const v = f.conclusions.map((c) => verdictOf(buildModel(f), c).follows)
  if (v[0] !== true || v[1] !== false) fail(`a link the statements force must survive the tie (All books are tables follows, Some books are not tables does not): ${v.join(',')}`)
  for (const text of ['Only durable items are tables.', 'Only the durable items are tables', 'only durable items are tables']) {
    checked++
    const r = parseQuestion(['Statements:', text, 'Conclusions:', `I. ${text}`].join('\n'))
    if (!r.statements[0]?.only) fail(`"${text}" is not read as an Only statement`)
  }
}

// every statement form the guide teaches is one the quiz uses
for (const text of ['Only a few pens are books.', 'All pens are books.', 'No pen is a book.', 'Some pens are books.', 'Some pens are not books.', 'Some pens can be books.', 'Some pens may not be books.', 'All pens can be books.']) {
  checked++
  const q = parseQuestion(`Statements:\n${text}\nConclusions:\nI. ${text}`)
  if (q.conclusions.length !== 1) fail(`the form "${text}" is not understood by the game`)
}

console.log(`${checked} checks.`)
if (failures) {
  console.error(`${failures} failure(s)`)
  process.exit(1)
}
console.log('OK')
