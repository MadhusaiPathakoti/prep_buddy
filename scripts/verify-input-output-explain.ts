// Verification for the Input–Output explanations.  Run:  npx tsx scripts/verify-input-output-explain.ts   (RUNS=n for more rounds)
//
// The explanation is checked against the question TEXT with the selectors written out again here (not shared with the game):
//  - the worked example and the new input's steps in the explanation equal the rows printed in the question and in its written answer,
//  - in every step the item that moved is the one the rule's words pick (largest odd number, first alphabetically, most vowels …) among
//    the items not yet fixed, the candidates listed are exactly those items with correct notes, and it went to the end the rule names,
//  - shift: removing the moved item leaves the others in their old order; swap: only the moved item and the one in its spot exchanged,
//  - odd and even steps alternate between numbers and words, and the step the question asks about is the one marked.
import { generateInputOutputQuestions, workedExample, type InputOutputDifficulty } from '../src/lib/inputOutput'
import type { IOExplain } from '../src/lib/ioExplain'

const RUNS = Number(process.env.RUNS ?? 80)
let failures = 0
let checked = 0
let stepsChecked = 0
const fail = (msg: string) => {
  failures++
  if (failures <= 30) console.error('FAIL', msg)
}

const isNum = (t: string) => /^\d+$/.test(t)
const vowels = (w: string) => w.split('').filter((c) => 'aeiou'.includes(c)).length
const digitSum = (n: string) => n.split('').reduce((s, d) => s + Number(d), 0)
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']

/** what a selector sentence means: the eligible items, the value used to compare them, and whether the biggest wins */
function selector(text: string): { eligible: (t: string) => boolean; value: (t: string) => number | string; max: boolean; note: (t: string) => string | undefined } | null {
  const s = text.replace(/^the /, '')
  const num = { eligible: isNum }
  const val = (t: string) => Number(t)
  switch (s) {
    case 'largest number': return { ...num, value: val, max: true, note: () => undefined }
    case 'smallest number': return { ...num, value: val, max: false, note: () => undefined }
    case 'largest odd number': return { eligible: (t) => isNum(t) && Number(t) % 2 === 1, value: val, max: true, note: (t) => (Number(t) % 2 === 1 ? 'odd' : 'even — ignored') }
    case 'smallest odd number': return { eligible: (t) => isNum(t) && Number(t) % 2 === 1, value: val, max: false, note: (t) => (Number(t) % 2 === 1 ? 'odd' : 'even — ignored') }
    case 'largest even number': return { eligible: (t) => isNum(t) && Number(t) % 2 === 0, value: val, max: true, note: (t) => (Number(t) % 2 === 0 ? 'even' : 'odd — ignored') }
    case 'smallest even number': return { eligible: (t) => isNum(t) && Number(t) % 2 === 0, value: val, max: false, note: (t) => (Number(t) % 2 === 0 ? 'even' : 'odd — ignored') }
    case 'number with the largest digit sum': return { ...num, value: digitSum, max: true, note: (t) => `digit sum ${digitSum(t)}` }
    case 'number with the smallest digit sum': return { ...num, value: digitSum, max: false, note: (t) => `digit sum ${digitSum(t)}` }
    case 'word that comes first alphabetically': return { eligible: (t) => !isNum(t), value: (t) => t, max: false, note: () => undefined }
    case 'word that comes last alphabetically': return { eligible: (t) => !isNum(t), value: (t) => t, max: true, note: () => undefined }
    case 'longest word': return { eligible: (t) => !isNum(t), value: (t) => t.length, max: true, note: (t) => `${t.length} letters` }
    case 'shortest word': return { eligible: (t) => !isNum(t), value: (t) => t.length, max: false, note: (t) => `${t.length} letters` }
    case 'word with the most vowels': return { eligible: (t) => !isNum(t), value: vowels, max: true, note: (t) => `${vowels(t)} vowel${vowels(t) === 1 ? '' : 's'}` }
    case 'word with the fewest vowels': return { eligible: (t) => !isNum(t), value: vowels, max: false, note: (t) => `${vowels(t)} vowel${vowels(t) === 1 ? '' : 's'}` }
    case 'word whose last letter comes first in the alphabet': return { eligible: (t) => !isNum(t), value: (t) => t[t.length - 1], max: false, note: (t) => `ends in "${t[t.length - 1]}"` }
  }
  return null
}

function checkSteps(tag: string, input: string[], steps: IOExplain['steps'], rule: IOExplain['rule']) {
  const part = (text: string) => {
    const m = text.match(/^(.+) goes to the (left|right) end$/)
    return m ? { sel: selector(m[1]), end: m[2] === 'left' ? 'L' : 'R', num: /number/.test(m[1]) } : null
  }
  const odd = part(rule.odd)
  const even = part(rule.even)
  if (!odd?.sel || !even?.sel) return fail(`${tag}: cannot read the rule "${rule.odd}" / "${rule.even}"`)
  const swap = /swaps places/.test(rule.how)
  if (steps.length !== input.length - 1) fail(`${tag}: ${steps.length} steps for ${input.length} items`)
  let prev = input
  let left = 0
  let right = 0
  steps.forEach((st, i) => {
    stepsChecked++
    const r = i % 2 === 0 ? odd : even
    const t = `${tag} step ${ROMAN[i]}`
    if (st.side !== r.end) fail(`${t}: sent to ${st.side}, the rule says ${r.end}`)
    if ((st.kind === 'num') !== isNum(st.chosen)) fail(`${t}: kind ${st.kind} but moved ${st.chosen}`)
    if ((st.kind === 'num') !== r.num) fail(`${t}: this rule works on ${r.num ? 'numbers' : 'words'}, the step moved a ${st.kind}`)
    const fixed = new Set([...prev.slice(0, left), ...prev.slice(prev.length - right)])
    const free = prev.filter((x) => !fixed.has(x) && (st.kind === 'num') === isNum(x))
    if (st.candidates.map((c) => c.item).sort().join() !== free.slice().sort().join()) fail(`${t}: candidates ${st.candidates.map((c) => c.item).join(',')} but the free items are ${free.join(',')}`)
    for (const c of st.candidates) {
      if (c.note !== r.sel!.note(c.item)) fail(`${t}: note for ${c.item} is "${c.note}", expected "${r.sel!.note(c.item)}"`)
      if (c.eligible !== r.sel!.eligible(c.item)) fail(`${t}: eligibility of ${c.item}`)
    }
    // the moved item is the unique best of the eligible ones
    const pool = free.filter(r.sel!.eligible)
    const best = pool.slice().sort((a, b) => {
      const x = r.sel!.value(a)
      const y = r.sel!.value(b)
      return (x < y ? -1 : x > y ? 1 : 0) * (r.sel!.max ? -1 : 1)
    })
    if (!best.length || best[0] !== st.chosen || (best.length > 1 && r.sel!.value(best[0]) === r.sel!.value(best[1]))) fail(`${t}: the rule picks ${best[0]}, the explanation moved ${st.chosen}`)
    // how the row changed
    const slot = st.side === 'L' ? left : prev.length - 1 - right
    let want: string[]
    if (swap) {
      want = prev.slice()
      const a = want.indexOf(st.chosen)
      ;[want[a], want[slot]] = [want[slot], want[a]]
    } else {
      want = prev.filter((x) => x !== st.chosen)
      want.splice(slot, 0, st.chosen)
    }
    if (want.join() !== st.row.join()) fail(`${t}: row ${st.row.join(' ')} but the move gives ${want.join(' ')}`)
    if (st.side === 'L') left++
    else right++
    if (st.left !== left || st.right !== right) fail(`${t}: fixed counts ${st.left}/${st.right}, expected ${left}/${right}`)
    if (!st.why.includes(st.chosen) || !st.how) fail(`${t}: empty explanation`)
    prev = st.row
  })
}

const LEVELS: InputOutputDifficulty[] = ['easy', 'medium', 'hard', 'mixed']
for (let r = 0; r < RUNS; r++) {
  for (const q of generateInputOutputQuestions(LEVELS[r % 4], 9)) {
    checked++
    const tag = `[${LEVELS[r % 4]}] ${q.term.split('\n')[0]}`
    const ex = q.ioExplain
    if (!ex) {
      fail(`${tag}: no explanation`)
      continue
    }
    // the rows in the explanation are the rows printed in the question and in its written answer
    const ctx = q.context ?? ''
    const stepRows = (text: string) => [...text.matchAll(/^Step (I|II|III|IV|V|VI|VII|VIII): (.+)$/gm)].map((m) => m[2].split(' '))
    const exampleBlock = ctx.slice(0, ctx.indexOf('Now the machine'))
    const exampleInput = exampleBlock.match(/^Input: (.+)$/m)?.[1].split(' ')
    const newInput = ctx.slice(ctx.indexOf('Now the machine')).match(/^Input: (.+)$/m)?.[1].split(' ')
    if (exampleInput?.join(' ') !== ex.example.input.join(' ')) fail(`${tag}: example input differs`)
    if (newInput?.join(' ') !== ex.input.join(' ')) fail(`${tag}: new input differs`)
    const printedExample = stepRows(exampleBlock)
    if (printedExample.length !== ex.example.steps.length || printedExample.some((row, i) => row.join(' ') !== ex.example.steps[i].row.join(' '))) fail(`${tag}: example steps differ from the question`)
    const printedNew = stepRows((q.explanation ?? '').slice((q.explanation ?? '').indexOf('New input')))
    const firstStepsOnly = printedNew.slice(0, ex.steps.length)
    if (firstStepsOnly.length !== ex.steps.length || firstStepsOnly.some((row, i) => row.join(' ') !== ex.steps[i].row.join(' '))) fail(`${tag}: new steps differ from the written answer`)
    checkSteps(`${tag} (example)`, ex.example.input, ex.example.steps, ex.rule)
    checkSteps(`${tag} (new)`, ex.input, ex.steps, ex.rule)
    // the step the question asks about is the one marked
    const asked = q.term.match(/Step (I|II|III|IV|V|VI|VII|VIII)\b/)
    if (asked) {
      if (ex.focus !== ROMAN.indexOf(asked[1])) fail(`${tag}: focus ${ex.focus}, the question asks about step ${asked[1]}`)
    } else if (q.term.startsWith('In which step')) {
      const arrangement = q.term.split('\n')[1]
      if (ex.steps[ex.focus]?.row.join(' ') !== arrangement) fail(`${tag}: focus step does not show the arrangement asked about`)
    } else fail(`${tag}: unknown question shape`)
  }
}

// the example on the setup page
{
  const w = workedExample()
  checkSteps('worked example', w.input, w.steps, w.rule)
}

console.log(`${checked} questions and ${stepsChecked} steps checked over ${RUNS} rounds.`)
if (failures) {
  console.error(`${failures} failure(s)`)
  process.exit(1)
}
console.log('OK')
