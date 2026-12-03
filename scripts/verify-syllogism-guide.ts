// Verification for the Syllogism guide.  Run:  npx tsx scripts/verify-syllogism-guide.ts
//
// Every example shown in the "Read this before you start" guide is run through the game's own Venn model check: a definite conclusion must
// follow exactly when the guide says it does, a "can be" conclusion must be possible exactly when the guide says so, and the
// "either … or" example must be a pair where neither follows alone but the two are complementary.
import { CHAINS, EITHER, FORMS, ONLY, type GuideExample } from '../src/data/syllogismGuide'
import { buildModel, isComplementary, verdictOf } from '../src/lib/syllogismSolver/engine'
import { parseQuestion } from '../src/lib/syllogismSolver/parse'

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
