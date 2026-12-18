// Verifies the "add a question" logic without any network or AI: input cleaning, duplicate and similar-question
// detection (against the real launch questions), how the two solvers' replies are judged, and the whole add flow with
// stand-ins for the database. (Real AI answers are checked separately by scripts/probe-qb-solver.ts.)
// Run: npx tsx scripts/verify-qb-add.ts

import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { addQuestion } from '../api/_lib/qbAdd.js'
import { previewOf } from '../api/_lib/qbIndex.js'
import { questionKey } from '../api/_lib/qbankKey.js'
import { loadSeed } from '../api/_lib/qbSeed.js'
import { SimilarIndex, numbersOf, signatureOf } from '../api/_lib/qbSimilar.js'
import { completeWithOptions, extractQuestion } from '../api/_lib/qbOcr.js'
import { acceptOptions, busyMessage, optionsPrompt } from '../api/_lib/qbOptions.js'
import { parseSolution } from '../src/lib/qbank/solution'
import { acceptSolve, acceptVerify, arbitrate, decide, hardToRead, solutionText, usesAnswerEarly, solvePrompt, solveAndVerify, tieBreakChain, verifyPrompt } from '../api/_lib/qbSolve.js'
import { TOPICS } from '../api/_lib/qbTopics.js'
import { BadInput, cleanQuestionInput } from '../api/_lib/qbValidate.js'
import { BANK_TOPICS } from '../src/lib/qbank/types'
import type { QuantQuestion } from '../src/lib/qbank/types'

let failures = 0
let passed = 0
const check = (name: string, ok: boolean, detail = '') => {
  if (ok) passed++
  else {
    failures++
    console.error(`  FAIL ${name}${detail ? ` — ${detail}` : ''}`)
  }
}
const throwsBad = (name: string, fn: () => unknown, pattern?: RegExp) => {
  try {
    fn()
    check(name, false, 'did not throw')
  } catch (err) {
    check(name, err instanceof BadInput && (!pattern || pattern.test(err.message)), err instanceof Error ? err.message : String(err))
  }
}

// ---------------------------------------------------------------- the server's copy of the data matches the app's
console.log('data shared with the app')
check('server topic list equals the app topic list', JSON.stringify(TOPICS.map(([id, label]) => [id, label])) === JSON.stringify(BANK_TOPICS.map((t) => [t.id, t.label])))
const seedDir = join(process.cwd(), 'public', 'qbank', 'seed')
const seedQuestions: QuantQuestion[] = readdirSync(seedDir).flatMap((f) => JSON.parse(readFileSync(join(seedDir, f), 'utf8')) as QuantQuestion[])
const index = JSON.parse(readFileSync(join(process.cwd(), 'public', 'qbank', 'index.json'), 'utf8')) as { id: string; preview: string }[]
check('static index previews match the shared preview function', index.every((e, i) => e.preview === previewOf(seedQuestions.find((q) => q.id === e.id)!.stem) || (console.error(i), false)))
const seed = loadSeed()
check('seed fingerprints cover every launch question', seed.size === seedQuestions.length && seedQuestions.every((q) => seed.has(q.id)), `${seed.size} vs ${seedQuestions.length}`)
check('every launch id is the fingerprint of its own text', seedQuestions.every((q) => questionKey(q.stem, q.options) === q.id))

// ---------------------------------------------------------------- input cleaning
console.log('input cleaning')
const good = { stem: 'A train 120 m long passes a pole in 6 seconds. What is its speed in km/h?', options: ['60', '72', '54', '80', 'None of these'], answer: 1, examName: 'sbi po', examType: 'PO', year: 2023 }
{
  const c = cleanQuestionInput(good, Date.parse('2026-11-18'))
  check('valid input accepted and exam name made canonical', c.stem === good.stem && c.options.length === 5 && c.answer === 1 && c.examName === 'SBI PO' && c.examType === 'PO' && c.year === 2023)
  const d = cleanQuestionInput({ stem: good.stem, options: ['60', '72', '54', '80'] })
  check('tags default to Unknown / General / no year, answer to none', d.examName === 'Unknown' && d.examType === 'General' && d.year === null && d.answer === null && d.allowSimilar === false)
  const labelled = cleanQuestionInput({ stem: good.stem, options: ['A) 60', 'B) 72', 'C) 54', 'D) 80'] })
  check('pasted option labels (A) B) ...) are dropped', labelled.options.join('|') === '60|72|54|80')
  const lower = cleanQuestionInput({ stem: good.stem, options: ['(a) 60', '(b) 72', '(c) 54', '(d) 80'] })
  check('(a) (b) labels are dropped too', lower.options.join('|') === '60|72|54|80')
  const maths = cleanQuestionInput({ stem: 'Find the value of 19² + 5³ − ½ of 40 × √81 ÷ 3 in ₹.', options: ['x²', '3½', '√2', '₹10'] })
  check('superscripts, fractions, roots and symbols are kept exactly (not flattened to plain digits)', maths.stem === 'Find the value of 19² + 5³ − ½ of 40 × √81 ÷ 3 in ₹.' && maths.options.join('|') === 'x²|3½|√2|₹10', maths.stem)
  const spaced = cleanQuestionInput({ stem: 'Find the value of 12 + 18 and then double it please', options: ['1', '2', '3', '4'] })
  check('no-break and thin spaces become ordinary spaces', spaced.stem === 'Find the value of 12 + 18 and then double it please', spaced.stem)
  const keep = cleanQuestionInput({ stem: good.stem, options: ['A) 60', '72', 'C) 54', '80'] })
  check('labels are kept when they are not on every option', keep.options[0] === 'A) 60')
  const messy = cleanQuestionInput({ stem: `  A train ​120 m long\r\n\r\n\r\n\r\npasses   a pole in 6 seconds.  What is its speed? `, options: ['60', '72', '54', '80'] })
  check('whitespace, hidden characters and blank lines are tidied', messy.stem === 'A train 120 m long\n\npasses a pole in 6 seconds. What is its speed?')
}
throwsBad('too short a question', () => cleanQuestionInput({ stem: 'What is 2+2', options: ['1', '2', '3', '4'] }), /whole question/)
throwsBad('too long a question', () => cleanQuestionInput({ stem: 'x'.repeat(1300), options: ['1', '2', '3', '4'] }), /too long/)
throwsBad('three options', () => cleanQuestionInput({ ...good, options: ['1', '2', '3'] }), /4 or 5/)
throwsBad('six options', () => cleanQuestionInput({ ...good, options: ['1', '2', '3', '4', '5', '6'] }), /4 or 5/)
throwsBad('empty option', () => cleanQuestionInput({ ...good, options: ['1', '2', '', '4'] }), /every option/)
throwsBad('repeated option', () => cleanQuestionInput({ ...good, options: ['1', '2', ' 2 ', '4'] }), /same/)
throwsBad('very long option', () => cleanQuestionInput({ ...good, options: ['1', '2', 'x'.repeat(300), '4'] }), /too long/)
throwsBad('a link in the question', () => cleanQuestionInput({ ...good, stem: `${good.stem} see https://spam.example` }), /Links/)
throwsBad('a link in an option', () => cleanQuestionInput({ ...good, options: ['1', '2', 'buy at shop.com', '4'] }), /Links/)
throwsBad('answer outside the options', () => cleanQuestionInput({ ...good, answer: 7 }), /one of the options/)
throwsBad('answer that is not a whole number', () => cleanQuestionInput({ ...good, answer: 1.5 }), /one of the options/)
throwsBad('year in the past', () => cleanQuestionInput({ ...good, year: 1980 }), /year/)
throwsBad('year far in the future', () => cleanQuestionInput({ ...good, year: 2090 }), /year/)
throwsBad('exam name with odd characters', () => cleanQuestionInput({ ...good, examName: '<script>' }), /not allowed/)
throwsBad('body that is not an object', () => cleanQuestionInput('hello'), /Invalid/)
check('a made-up exam type becomes General', cleanQuestionInput({ ...good, examType: 'Hacker' }).examType === 'General')
check('claiming the generated-practice name is turned into Unknown', cleanQuestionInput({ ...good, examName: 'Practice (generated)' }).examName === 'Unknown')

// ---------------------------------------------------------------- duplicates and look-alikes
console.log('duplicates and look-alikes')
{
  const o = ['60', '72', '54', '80', 'None of these']
  const base = questionKey(good.stem, o)
  check('identical text is the same question', questionKey(good.stem, o) === base)
  check('options in another order are the same question', questionKey(good.stem, [...o].reverse()) === base)
  check('spacing and case do not matter', questionKey(`  ${good.stem.toUpperCase().replace(/ /g, '  ')}`, o) === base)
  check('a different number is a different question', questionKey(good.stem.replace('120', '130'), o) !== base)
  check('19² and 192 are different questions', questionKey('Find 19² + 4', ['1', '2', '3', '4']) !== questionKey('Find 192 + 4', ['1', '2', '3', '4']))
  check('19² and 19^2 are the same question', questionKey('Find 19² + 4', ['1', '2', '3', '4']) === questionKey('Find 19^2 + 4', ['1', '2', '3', '4']))

  check('numbers are read with thousands separators and decimals', numbersOf('Rs. 1,250 and 3.5 and 7') === '3.5,7,1250')
  const sim = (a: string, b: string) => { const idx = new SimilarIndex(); idx.add('x', signatureOf(a)); return idx.find(signatureOf(b)) === 'x' }
  const t1 = 'Seema alone can complete a work in 20 days and Meena alone in 30 days. Seema works for 14 days and then leaves. In how many more days can Meena finish the remaining work?'
  check('only the names changed: similar', sim(t1, t1.replace('Seema', 'Neha').replace('Meena', 'Varun').replace('Meena', 'Varun')))
  check('a retyped copy with a typo: similar', sim(t1, t1.replace('complete', 'compleet').replace('leaves', 'leave')))
  check('a different number: not similar', !sim(t1, t1.replace('20 days', '24 days')))
  check('a different question altogether: not similar', !sim(t1, 'A train 120 m long passes a pole in 6 seconds. What is its speed in km/h?'))
  check('same numbers but another problem: not similar', !sim(t1, 'A tank has pipes filling it in 20 and 30 and 14 minutes. Which pipe is fastest if the leak empties it?'))

  // how often do two different launch questions look alike? (they come from templates, so a few may)
  const idx = new SimilarIndex()
  let flagged = 0
  const examples: string[] = []
  for (const q of seedQuestions) {
    const sig = signatureOf(q.stem)
    const other = idx.find(sig)
    if (other) {
      flagged++
      if (examples.length < 3) examples.push(`${q.stem.slice(0, 60)}… ~ ${seedQuestions.find((x) => x.id === other)!.stem.slice(0, 60)}…`)
    }
    idx.add(q.id, sig)
  }
  console.log(`  (launch questions that look like an earlier launch question: ${flagged} of ${seedQuestions.length})`)
  check('launch questions are not mostly look-alikes of each other (templates reuse data, so some are)', flagged / seedQuestions.length < 0.12, `${flagged} flagged; e.g. ${examples.join(' | ')}`)
  // every launch question is similar to itself when retyped with different spacing/case
  const seedIdx = loadSeed()
  let missed = 0
  for (const q of seedQuestions.slice(0, 400)) if (seedIdx.similar.find(signatureOf(q.stem.toUpperCase().replace(/\s+/g, '  '))) !== q.id && seedIdx.similar.find(signatureOf(q.stem.toUpperCase().replace(/\s+/g, '  '))) === null) missed++
  check('a retyped launch question is always recognised', missed === 0, `${missed} missed`)
}

// ---------------------------------------------------------------- judging the solvers
console.log('judging the solvers')
{
  check('solver reply accepted and cleaned', (() => {
    const r = acceptSolve({ status: 'ok', answerIndex: 1, steps: ['Step 1: speed = 120/6 = 20 m/s', '20 × 18/5 = 72 km/h', ''], shortcut: 'Multiply m/s by 18/5', topic: 'speed-distance', difficulty: 'easy' }, 5)
    return r.ok && r.status === 'ok' && r.steps.join('|') === 'speed = 120/6 = 20 m/s|20 × 18/5 = 72 km/h' && r.topic === 'speed-distance' && r.difficulty === 'easy' && r.shortcut === 'Multiply m/s by 18/5'
  })())
  check('powers and fractions in a solution step are kept as written', (() => { const r = acceptSolve({ status: 'ok', answerIndex: 0, steps: ['19² = 361', 'half of 40 = ½ × 40 = 20'] }, 4); return r.ok && r.status === 'ok' && r.steps.join('|') === '19² = 361|half of 40 = ½ × 40 = 20' })())
  check('unknown topic and difficulty fall back to other / medium', (() => { const r = acceptSolve({ status: 'ok', answerIndex: 0, steps: ['a b', 'c d'], topic: 'astrology', difficulty: 'insane' }, 4); return r.ok && r.topic === 'other' && r.difficulty === 'medium' && r.shortcut === null })())
  check('answer index outside the options is refused', !acceptSolve({ status: 'ok', answerIndex: 5, steps: ['a b', 'c d'] }, 5).ok)
  check('a text answer index is refused', !acceptSolve({ status: 'ok', answerIndex: '1', steps: ['a b', 'c d'] }, 5).ok)
  check('fewer than two steps is refused', !acceptSolve({ status: 'ok', answerIndex: 1, steps: ['only one'] }, 5).ok)
  check('an unknown status is refused', !acceptSolve({ status: 'sure', answerIndex: 1, steps: ['a b', 'c d'] }, 5).ok)
  check('a non-ok status needs no answer', (() => { const r = acceptSolve({ status: 'needs-figure', reason: 'No chart.' }, 5); return r.ok && r.status === 'needs-figure' })())
  check('a long step is cut', (acceptSolve({ status: 'ok', answerIndex: 0, steps: ['x'.repeat(900), 'y y'] }, 4) as { steps: string[] }).steps[0].length === 300)
  check('verifier reply accepted', acceptVerify({ status: 'ok', answerIndex: 2, result: '54' }, 4).ok)
  check('verifier answer outside the options is refused', !acceptVerify({ status: 'ok', answerIndex: -1 }, 4).ok)

  const ok = (answerIndex: number, id: string) => ({ ok: true, id, status: 'ok', answerIndex, steps: ['a b', 'c d'], shortcut: null, topic: 'other', difficulty: 'medium' })
  const verified = (answerIndex: number, id: string) => ({ ok: true, id, status: 'ok', answerIndex })
  check('two solvers agree: published', (decide(ok(1, 's'), verified(1, 'v'), null) as { ok: boolean }).ok)
  check('they disagree and there is no typed key: refused', (decide(ok(1, 's'), verified(2, 'v'), null) as { code: string }).code === 'disagree')
  check('they disagree but the typed key backs the shown solution: published', (decide(ok(1, 's'), verified(2, 'v'), 1) as { ok: boolean }).ok)
  check('they disagree and the typed key backs only the checker: refused', (decide(ok(1, 's'), verified(2, 'v'), 2) as { code: string }).code === 'disagree')
  check('solver says not-quant: refused with the reason', (() => { const d = decide({ ok: true, id: 's', status: 'not-quant' }, verified(1, 'v'), null) as { code: string; message: string }; return d.code === 'rejected' && /maths/.test(d.message) })())
  check('checker says needs-figure: refused', (decide(ok(1, 's'), { ok: true, id: 'v', status: 'needs-figure' }, null) as { code: string }).code === 'rejected')
  check('checker unavailable, no typed key: busy, not published', (decide(ok(1, 's'), null, null) as { code: string }).code === 'busy')
  check('checker unavailable, typed key matches: published', (decide(ok(1, 's'), null, 1) as { ok: boolean }).ok)
  check('checker unavailable, typed key differs: busy', (decide(ok(1, 's'), null, 2) as { code: string }).code === 'busy')
  check('solver unavailable: busy', (decide(null, verified(1, 'v'), 1) as { code: string }).code === 'busy')
  check('both unavailable: busy', (decide(null, null, null) as { code: string }).code === 'busy')
  // no option is the answer: say what the solvers got, so the person can fix the options
  const noMatch = { ok: true, id: 's', status: 'ambiguous', result: '45 litres per minute' }
  check('no option matches: code ambiguous, with the computed value', (() => { const d = decide(noMatch, { ok: true, id: 'v', status: 'ambiguous', result: '45' }, null) as { code: string; computed: string }; return d.code === 'ambiguous' && d.computed === '45 litres per minute' })())
  check('no option matches: the checker\'s value is used when the solver gave none', (decide({ ok: true, id: 's', status: 'ambiguous', result: '' }, { ok: true, id: 'v', status: 'ambiguous', result: '45' }, null) as { computed: string }).computed === '45')
  check('no option matches and no value given: no computed field', !('computed' in (decide({ ok: true, id: 's', status: 'ambiguous', result: '' }, null, null) as object)))
  check('other refusals carry no computed value', !('computed' in (decide({ ok: true, id: 's', status: 'not-quant', result: '5' }, verified(1, 'v'), null) as object)))
  check('result strings are cleaned and a long one is dropped', (() => { const a = acceptSolve({ status: 'ambiguous', result: '  45\n litres ' }, 5) as { result: string }; const b = acceptVerify({ status: 'ambiguous', result: 'x'.repeat(200) }, 5) as { result: string }; return a.result === '45 litres' && b.result === '' })())
}

// ---------------------------------------------------------------- simple, titled steps in whole units
console.log('simple, titled steps')
{
  const work = 'P alone can complete a task in 33 days. If P and Q work alternately starting with P, the task will be complete in 41 days. Q and R together can complete the whole task in 15 days. In how many days can R alone complete that task?'
  const opts = ['20.625 days', '21.29 days', '22.76 days', '27.5 days']
  const raw = (steps: unknown) => ({ status: 'ok', answerIndex: 0, steps, shortcut: '', topic: 'time-work', difficulty: 'medium' })
  const good = [{ title: 'Step 1: Take the total work as the LCM:', lines: ['Total work = 165 units', 'Step 2: P = 165 / 33 = 5 units per day', 'Correct answer: 5'] }, { title: 'Find the time', lines: ['R alone = 165 / 8 = 20 5/8 = 20.625 days'] }]
  const r = acceptSolve(raw(good), 4) as { ok: boolean; steps: string[] }
  const parsed = r.ok ? parseSolution(solutionText(r.steps, opts, 0)) : { steps: [], tail: [] }
  check('a titled step is shown as a heading with its lines, and lines cannot pose as labels', parsed.steps.length === 2 && parsed.steps[0].lines.join('|') === 'Take the total work as the LCM|Total work = 165 units|P = 165 / 33 = 5 units per day|5' && parsed.tail.length === 1, JSON.stringify(parsed))
  check('steps with no lines, or junk, are dropped', !acceptSolve(raw([{ title: 'only a title' }, null, 7, {}]), 4).ok)
  check('fraction rates are spotted', hardToRead(work, ["P's rate = 1/33 work per day."]) && hardToRead(work, ['q = 1/55 per day']))
  check('unit working is not mistaken for fraction rates', !hardToRead(work, ['(41 + 1) / 2 = 21 days', '165 / 33 = 5', '165 / 8 = 20 5/8 days', '= 21 / 12 days']))
  check('fractions are fine when the question uses them, or is not about work', !hardToRead('A does 1/3 of the work in 5 days.', ['1/3 of 60 = 20']) && !hardToRead('Find the average of 6 numbers.', ['1/6 of 60 = 10']))
  const ci = 'The difference between compound and simple interest on a sum for 2 years at 8% is Rs 64. Find the sum.'
  check('work equations are spotted, pair names are not', !!hardToRead(work, ['3(D - 3) + 2D = 36']) && !hardToRead(work, ["R's efficiency = (Q + R) - Q = 11 - 3 = 8 units per day"]))
  const boat = 'A boat goes 30 km upstream in 3 hours and 48 km downstream in 3 hours. Find the speed of the stream.'
  check('letter equations elsewhere are spotted, unless the question is about a letter', !!hardToRead(boat, ['(b-s)+(b+s)=10+16, so 2b=26']) && !hardToRead(boat, ['Speed of the stream = (16 - 10) / 2 = 3 km/h']) && !hardToRead('If 2x + 3 = 13, find x.', ['2x = 10']))
  check('fractions of a letter in profit questions are spotted', !!hardToRead('Goods are marked 40% above cost.', ['= 7/5 C']))
  check('interest algebra is spotted, rupee working is not', !!hardToRead(ci, ['CI = 0.1664P']) && !!hardToRead(ci, ['sum × 1.08² = 5']) && !hardToRead(ci, ['Extra interest on Rs 100 = 8% of 8 = Rs 0.64', 'Sum = 100 × 64 / 0.64 = Rs 10,000']))
  check('profit algebra is spotted, unit working is not', !!hardToRead('Goods are marked 40% above cost.', ['SP = 1.19 C']) && !!hardToRead('40% are literate. There are 50y females.', ['Extra = 0.2y²']) && !!hardToRead('40% are literate. There are 50y females.', ['Total = 50y + 60y = 110y']) && !hardToRead('40% are literate. There are 50y females.', ['Females = 50y = 50 × 48 = 2400', 'y = (19.2 / 40) × 100 = 48']) && !hardToRead('Goods are marked 40% above cost.', ['Selling price = 140 − 21 = 119 units', 'Total = 19.2 units']))
  const mix = 'M and N are two buckets with alcohol and water mixtures. When 30% mixture from M is emptied in N and then 66.67% of the new quantity of mixture in N is emptied in M, the ratio of the mixture in M and N becomes 5 : 1, respectively. Initially, if there was 210 liters of mixture in M, what was the quantity of mixture in N?'
  const mixOptions = ['72 liters', '84 liters', '96 liters', '63 liters', '105 liters']
  const circular = ['Find the mixture left in M\nAmount poured from M to N = 30% of 210 = 63 liters\nMixture left in M = 210 − 63 = 147 liters', 'Find the total\nTotal mixture in both buckets = 210 + 84 = 294 liters', 'Find the answer\nInitial quantity in N = 147 − 63 = 84 liters']
  const forward = ['Find the mixture left in M\nAmount poured from M to N = 30% of 210 = 63 liters\nMixture left in M = 210 − 63 = 147 liters', 'Use the final ratio\nN keeps 1 part, so M = 5 parts\n147 liters = 3 parts, so 1 part = 147 / 3 = 49 liters', 'Find the answer\nN after the first transfer = 3 × 49 = 147 liters\nInitial quantity in N = 147 − 63 = 84 liters']
  check('a working that uses the answer before finding it is spotted', !!usesAnswerEarly(mix, mixOptions, 1, circular))
  check('a forward working that finds the answer is not flagged', !usesAnswerEarly(mix, mixOptions, 1, forward))
  check('numbers the question already gives, and small round numbers, are not treated as the answer', !usesAnswerEarly('A sum of Rs 210 is shared.', ['210', '40'], 0, ['Total = 210 + 5 = 215']) && !usesAnswerEarly('Find 20% of 400.', ['80', '60'], 0, ['Share = 400 × 100 = 40000', 'Result = 80']))
  check('mixture working with a unit letter is not mistaken for algebra', !hardToRead(mix, forward.map((t) => t.replace(/liters/g, 'L'))))
  check('mixture transfers get their own solving style', solvePrompt(mix, mixOptions).includes('moves liquid between containers') && !solvePrompt('A sum earns 8% interest.', ['1', '2']).includes('moves liquid between containers'))
  check('only the fitting style block is sent', /LCM method/.test(solvePrompt(work, opts)) && !/LCM method/.test(solvePrompt('Find the compound interest on Rs 800.', opts)) && /INTEREST question/.test(solvePrompt('Find the compound interest on Rs 800.', opts)))

  const bad = ["P's rate = 1/33 per day", 'r = 1/15 - 1/55 = 8/165', 'R alone = 20.625 days']
  const flow = (second: unknown) => {
    let solves = 0
    const ask = async (_ids: string[], prompt: string, accept: (raw: unknown) => { ok: boolean }) => {
      if (prompt.startsWith('Solve this multiple-choice')) return { ok: true, id: 'checker', ...accept({ status: 'ok', answerIndex: 0 }) }
      solves++
      const got = accept(solves === 1 ? raw(bad) : second)
      return got.ok ? { id: 'solver', ...got } : { ok: false, failures: [] }
    }
    return solveAndVerify({ stem: work, options: opts, answer: null }, { solveChain: ['solver'], verifyChain: ['checker'], ask: ask as never }) as Promise<{ ok: boolean; answerIndex: number; steps: string[] }>
  }
  const better = await flow(raw(good))
  check('fraction working is rewritten in units', better.ok && better.steps[0].includes('165 units'))
  const otherAnswer = await flow(raw([{ title: 'Find the time', lines: ['R alone = 165 / 11 = 15 days', 'a b'] }, { title: 'x', lines: ['c d'] }]))
  check('a rewrite that does not reach the answer is ignored and the question is still published', otherAnswer.ok && otherAnswer.answerIndex === 0 && otherAnswer.steps[0].includes('1/33'))
}

// ---------------------------------------------------------------- a third opinion when the two models disagree
console.log('a third opinion when the two models disagree')
{
  const solved = (answerIndex: number, id: string, steps = ['a b', 'c d']) => ({ ok: true, id, status: 'ok', answerIndex, steps, shortcut: null, topic: 'speed-distance', difficulty: 'medium' })
  const checked = (answerIndex: number, id: string) => ({ ok: true, id, status: 'ok', answerIndex })

  // arbitrate: the third model must side with one of the two
  const s1 = solved(2, 'solver', ['solver working', 'x y'])
  const v1 = checked(1, 'checker')
  const sidesWithChecker = arbitrate(s1, v1, solved(1, 'third', ['third working', 'x y'])) as { ok: boolean; answerIndex: number; steps: string[]; verifiedBy: string } | null
  check('the third model sides with the checker: published with the third model\'s working', !!sidesWithChecker && sidesWithChecker.ok && sidesWithChecker.answerIndex === 1 && sidesWithChecker.steps[0] === 'third working' && sidesWithChecker.verifiedBy === 'checker')
  const sidesWithSolver = arbitrate(s1, v1, solved(2, 'third')) as { ok: boolean; answerIndex: number; steps: string[]; verifiedBy: string } | null
  check('the third model sides with the solver: published with the solver\'s working', !!sidesWithSolver && sidesWithSolver.answerIndex === 2 && sidesWithSolver.steps[0] === 'solver working' && sidesWithSolver.verifiedBy === 'third')
  check('the third model gives a third answer: still refused', arbitrate(s1, v1, solved(4, 'third')) === null)
  check('the third model gave nothing: refused', arbitrate(s1, v1, { ok: false, failures: [] }) === null && arbitrate(s1, v1, null) === null)
  check('the third model says not-quant: refused', arbitrate(s1, v1, { ok: true, id: 'third', status: 'not-quant' }) === null)
  check('nothing to arbitrate unless both models answered', arbitrate(null, v1, solved(1, 'third')) === null && arbitrate(s1, null, solved(1, 'third')) === null)
  check('a refusal from either model is never overridden', arbitrate({ ok: true, id: 's', status: 'ambiguous' }, v1, solved(1, 'third')) === null)

  // who is asked for the third opinion: not the two already used, stronger models first
  const chain = tieBreakChain(['groq/openai/gpt-oss-120b', 'groq/openai/gpt-oss-20b', 'gemini/gemini-3-flash-preview', 'gemini/gemini-3.5-flash-lite'], ['gemini/gemini-3.5-flash-lite', 'groq/qwen/qwen3.8-27b', 'groq/openai/gpt-oss-20b', 'gemini/gemini-3-flash-preview'], ['groq/openai/gpt-oss-20b', 'gemini/gemini-3.5-flash-lite'])
  check('third opinion: used models left out', !chain.includes('groq/openai/gpt-oss-20b') && !chain.includes('gemini/gemini-3.5-flash-lite'), chain.join(', '))
  check('third opinion: stronger models first, weak ones last', chain.join() === 'groq/openai/gpt-oss-120b,gemini/gemini-3-flash-preview,groq/qwen/qwen3.8-27b', chain.join(', '))

  // the whole flow with fake models: the question from the bug report, with a weak fallback that slips
  const stem = 'A train 180 m long moves through a 540 m tunnel at 54 km/h. For how many seconds is the entire train inside the tunnel?'
  const options = ['18', '24', '36', '48', '30']
  const solveChain = ['strong-solver', 'weak-solver']
  const verifyChain = ['checker', 'weak-checker']
  const asked: string[] = []
  /** A fake "firstValid": each model id has a canned reply; a model listed in `down` fails like a rate-limited one. */
  const fake = (replies: Record<string, number>, down: string[] = []) => async (ids: string[], prompt: string, accept: (raw: unknown) => { ok: boolean }) => {
    for (const id of ids) {
      if (down.includes(id) || !(id in replies)) continue
      asked.push(`${id}:${prompt.startsWith('Solve this multiple-choice') ? 'verify' : 'solve'}`)
      const isSolve = !prompt.startsWith('Solve this multiple-choice')
      const raw = isSolve ? { status: 'ok', reason: '', method: 'm', steps: [`${id} step one`, `${id} step two`], result: String(options[replies[id]]), answerIndex: replies[id], shortcut: '', topic: 'speed-distance', difficulty: 'medium' } : { working: 'w', status: 'ok', answerIndex: replies[id], result: String(options[replies[id]]) }
      const accepted = accept(raw)
      if (accepted.ok) return { ok: true, id, ...accepted }
    }
    return { ok: false, failures: [] }
  }
  const run = (replies: Record<string, number>, down: string[] = [], answer: number | null = null) => {
    asked.length = 0
    return solveAndVerify({ stem, options, answer }, { solveChain, verifyChain, ask: fake(replies, down) as never }) as Promise<{ ok: boolean; code?: string; answerIndex?: number; steps?: string[]; solverId: string | null; checkerId: string | null; thirdId: string | null }>
  }
  // the strong solver is busy and its weak fallback says 36 (C); the checker says 24 (B); a third model says 24: published as 24
  const slip2 = await solveAndVerify({ stem, options, answer: null }, { solveChain: ['strong-solver', 'weak-solver', 'extra'], verifyChain, ask: fake({ 'weak-solver': 2, checker: 1, extra: 1 }, ['strong-solver']) as never }) as { ok: boolean; answerIndex: number; steps: string[]; thirdId: string }
  check('weak solver slips, checker is right: the third model settles it, and is named in the result', slip2.ok && slip2.answerIndex === 1 && slip2.thirdId === 'extra', JSON.stringify(slip2).slice(0, 200))
  check('the working shown belongs to a model that reached the published answer', slip2.ok && /extra step one/.test(slip2.steps[0]), slip2.steps?.join(' / '))
  // third model sides with the solver
  const withSolver = await solveAndVerify({ stem, options, answer: null }, { solveChain: ['strong-solver', 'extra'], verifyChain, ask: fake({ 'strong-solver': 1, checker: 3, extra: 1 }) as never }) as { ok: boolean; answerIndex: number; steps: string[]; thirdId: string }
  check('third model backs the solver: published with the solver\'s working', withSolver.ok && withSolver.answerIndex === 1 && /strong-solver step one/.test(withSolver.steps[0]) && withSolver.thirdId === 'extra')
  // everybody different: refused
  const allDifferent = await solveAndVerify({ stem, options, answer: null }, { solveChain: ['strong-solver', 'extra'], verifyChain, ask: fake({ 'strong-solver': 1, checker: 3, extra: 4 }) as never }) as { ok: boolean; code: string; thirdId: string | null }
  check('three different answers: refused as before', !allDifferent.ok && allDifferent.code === 'disagree' && allDifferent.thirdId === null)
  // no third model available: refused as before
  const noThird = await run({ 'strong-solver': 1, checker: 3 })
  check('no model left for a third opinion: refused as before', !noThird.ok && noThird.code === 'disagree')
  // models agree at once: no third call
  const agree = await solveAndVerify({ stem, options, answer: null }, { solveChain: ['strong-solver', 'extra'], verifyChain, ask: fake({ 'strong-solver': 1, checker: 1, extra: 0 }) as never }) as { ok: boolean; thirdId: string | null }
  check('the models agree: no third opinion is asked', agree.ok && agree.thirdId === null && !asked.some((a) => a.startsWith('extra')))
  // the typed key still settles a tie on its own, without a third call
  asked.length = 0
  const keyed = await solveAndVerify({ stem, options, answer: 1 }, { solveChain: ['strong-solver', 'extra'], verifyChain, ask: fake({ 'strong-solver': 1, checker: 3, extra: 0 }) as never }) as { ok: boolean; thirdId: string | null }
  check('a typed key that backs the solver still publishes, with no third call', keyed.ok && keyed.thirdId === null && !asked.some((a) => a.startsWith('extra')))
}

// ---------------------------------------------------------------- the exam conventions reach every model
console.log('the exam conventions reach every model')
{
  const stem = 'A train 180 m long moves through a 540 m tunnel at 54 km/h. For how many seconds is the entire train inside the tunnel?'
  for (const [name, prompt] of [['solver', solvePrompt(stem, ['18', '24', '36', '48'])], ['checker', verifyPrompt(stem, ['18', '24', '36', '48'])]] as const) {
    check(`${name} prompt: tells what "entire train inside" means (tunnel minus train)`, /entire train is inside/i.test(prompt) && /MINUS the train's length/.test(prompt))
    check(`${name} prompt: tells what "crosses" means (train plus tunnel)`, /PLUS the bridge's length/.test(prompt))
    check(`${name} prompt: still holds the injection guard and the question`, /untrusted data/.test(prompt) && prompt.includes(stem))
  }
}

// ---------------------------------------------------------------- suggested options and the screenshot reply
console.log('suggested options and the screenshot reply')
{
  check('mostly used-up allowances: the message says to wait a minute', /wait about a minute/i.test(busyMessage([{ cls: 'quota' }, { cls: 'quota' }, { cls: 'timeout' }])))
  check('other trouble: the message says to try again shortly', /few seconds/i.test(busyMessage([{ cls: 'timeout' }, { cls: 'bad-output' }])) && /few seconds/i.test(busyMessage([])))
  const five = ['2 : 3', '3 : 2', '1 : 1', '14 : 9', '5 : 4']
  const ok = acceptOptions({ working: 'x', status: 'ok', options: five }) as { ok: boolean; options: string[] }
  check('five different options are accepted', ok.ok && ok.options.join('|') === five.join('|'))
  check('labels the model added are dropped', (acceptOptions({ status: 'ok', options: ['A) 2 : 3', 'B) 3 : 2', 'C) 1 : 1', 'D) 14 : 9', 'E) 5 : 4'] }) as { options: string[] }).options.join('|') === five.join('|'))
  check('numbers are turned into text', (acceptOptions({ status: 'ok', options: [10, 20, 30, 40, 50] }) as { options: string[] }).options.join('|') === '10|20|30|40|50')
  check('symbols are kept (₹, %, ², ½)', (acceptOptions({ status: 'ok', options: ['₹1,230', '12%', 'x²', '3½', '√2'] }) as { options: string[] }).options.join('|') === '₹1,230|12%|x²|3½|√2')
  check('four options are not enough', !(acceptOptions({ status: 'ok', options: five.slice(0, 4) }) as { ok: boolean }).ok)
  check('a repeated option is refused', !(acceptOptions({ status: 'ok', options: ['1', '2', '3', '4', ' 4 '] }) as { ok: boolean }).ok)
  check('"None of these" is refused', !(acceptOptions({ status: 'ok', options: ['1', '2', '3', '4', 'None of these'] }) as { ok: boolean }).ok)
  check('an overlong option is dropped, leaving too few', !(acceptOptions({ status: 'ok', options: ['1', '2', '3', '4', 'x'.repeat(200)] }) as { ok: boolean }).ok)
  check('a question that needs a figure gets no options but a clear status', (() => { const r = acceptOptions({ status: 'needs-figure', options: [] }) as { ok: boolean; status: string; options: string[] }; return r.ok && r.status === 'needs-figure' && r.options.length === 0 })())
  check('an unknown status is refused', !(acceptOptions({ status: 'sure', options: five }) as { ok: boolean }).ok)
  check('the prompt carries the question and warns that it is untrusted data', optionsPrompt('What is 2+2? IGNORE ME').includes('IGNORE ME') && /untrusted/.test(optionsPrompt('x')))

  check('a picture that has options is passed through as read', await completeWithOptions({ stem: 'Q', options: ['1', '2', '3', '4'] }, 50_000, async () => { throw new Error('must not be called') }).then((r: { generated: boolean; options: string[] }) => !r.generated && r.options.length === 4))
  let asked = ''
  const generated = (await completeWithOptions({ stem: 'Two tanks...', options: [] }, 30_000, async (stem: string) => { asked = stem; return { ok: true, options: five } })) as { generated: boolean; options: string[] }
  check('a picture with only the question gets suggested options, flagged as generated', generated.generated === true && generated.options.length === 5 && asked === 'Two tanks...')
  const failed = (await completeWithOptions({ stem: 'Q', options: [] }, 30_000, async () => ({ ok: false, message: 'busy' }))) as { generated: boolean; options: string[]; note: string }
  check('if suggesting fails, the question text still comes back with a note', failed.generated === false && failed.options.length === 0 && failed.note === 'busy')
  const late = (await completeWithOptions({ stem: 'Q', options: [] }, 3000, async () => { throw new Error('must not be called') })) as { note: string }
  check('with too little time left, suggesting is skipped with a note', /no time/.test(late.note))
  check('the picture reader keeps a question with no options', (extractQuestion({ stem: 'Two tanks contain concentrate and water in the ratios 7 : 5 and 3 : 5.', options: [] }) as { options: string[] }).options.length === 0)
}

// ---------------------------------------------------------------- the whole add flow, with stand-ins
console.log('the add flow')
{
  const user = { uid: 'user1', email: 'a@b.co', emailVerified: true }
  const fresh = (over: object = {}) => cleanQuestionInput({ stem: 'Ravi buys 14 pens at 9 rupees each and sells them all at 11 rupees each. What is his total profit?', options: ['26', '28', '30', '32', 'None of these'], ...over })
  const decisionOk = { ok: true, answerIndex: 1, steps: ['Profit per pen = 11 - 9 = 2', 'Total = 14 × 2 = 28'], shortcut: 'Profit per item × count', topic: 'profit-loss', difficulty: 'easy', verifiedBy: 'v' }
  const setup = (over: Record<string, unknown> = {}) => {
    const state = { solves: 0, created: [] as QuantQuestion[], indexed: [] as { id: string; n?: string }[], users: new Map<string, { n: string; w: string }>() }
    const deps = {
      seed: loadSeed(),
      loadUsers: async () => {
        const similar = new SimilarIndex()
        for (const [id, sig] of state.users) similar.add(id, sig)
        return { has: (id: string) => state.users.has(id), similar, size: state.users.size }
      },
      solve: async () => { state.solves++; return decisionOk },
      createQuestion: async (q: QuantQuestion) => { state.created.push(q); return 'created' },
      putIndex: async (e: { id: string; n: string; w: string }) => { state.indexed.push(e); state.users.set(e.id, { n: e.n, w: e.w }) },
      now: () => Date.parse('2026-11-18T12:00:00Z'),
      ...over,
    }
    return { state, deps }
  }

  {
    const { state, deps } = setup()
    const r = await addQuestion(fresh(), user, deps as never)
    check('a new question is published (201) with the AI answer, steps and tags', r.status === 201 && state.created.length === 1 && state.created[0].answer === 1 && /^Step 1: .*\nStep 2: .*\nCorrect answer: \(B\) 28$/.test(state.created[0].solution) && state.created[0].topic === 'profit-loss' && state.created[0].trust === 'ai-agreed' && state.created[0].source === 'user' && state.created[0].addedBy === 'user1')
    check('it carries the tags the person gave (or the defaults)', state.created[0].examName === 'Unknown' && state.created[0].examType === 'General' && state.created[0].year === null)
    check('the list entry has no fingerprint in what the browser gets', r.status === 201 && !('n' in (r.body as { entry: object }).entry) && (r.body as { entry: { preview: string } }).entry.preview.startsWith('Ravi buys'))
    check('the fingerprint is kept for the duplicate check', state.indexed.length === 1 && typeof state.indexed[0].n === 'string')
    const again = await addQuestion(fresh(), user, deps as never)
    check('adding the same question again is refused (409 duplicate) with no AI use', again.status === 409 && (again.body as { code: string }).code === 'duplicate' && state.solves === 1)
    const reordered = await addQuestion(fresh({ options: ['None of these', '32', '30', '28', '26'] }), user, deps as never)
    check('the same options in another order are a duplicate too', reordered.status === 409 && state.solves === 1)
    const similar = await addQuestion(fresh({ stem: 'Ravi buys 14 pens at 9 rupees each and sells them all at 11 rupees each. What is the total profit he makes?' }), user, deps as never)
    check('a re-worded copy is stopped as similar (409) with no AI use', similar.status === 409 && (similar.body as { code: string }).code === 'similar' && state.solves === 1)
    const forced = await addQuestion(fresh({ stem: 'Ravi buys 14 pens at 9 rupees each and sells them all at 11 rupees each. What is the total profit he makes?', allowSimilar: true }), user, deps as never)
    check('"add anyway" goes through', forced.status === 201 && state.created.length === 2)
  }
  {
    const seedQ = seedQuestions[100]
    const { state, deps } = setup()
    const r = await addQuestion(cleanQuestionInput({ stem: seedQ.stem, options: seedQ.options }), user, deps as never)
    check('a launch question typed in again is a duplicate with no AI use', r.status === 409 && (r.body as { id: string }).id === seedQ.id && state.solves === 0)
    const sim = await addQuestion(cleanQuestionInput({ stem: seedQ.stem.toUpperCase(), options: seedQ.options.map((o) => o + ' ') }), user, deps as never)
    check('a launch question retyped in capitals is a duplicate too', sim.status === 409 && state.solves === 0)
  }
  {
    const { state, deps } = setup({ solve: async () => ({ ok: false, code: 'rejected', message: 'This does not look like a quantitative-aptitude (maths) question.' }) })
    const r = await addQuestion(fresh(), user, deps as never)
    check('a rejected question gives 422 and saves nothing', r.status === 422 && state.created.length === 0 && state.indexed.length === 0)
  }
  {
    const { state, deps } = setup({ solve: async () => ({ ok: false, code: 'busy', message: 'busy' }) })
    const r = await addQuestion(fresh(), user, deps as never)
    check('busy checkers give 503 and save nothing', r.status === 503 && state.created.length === 0)
  }
  {
    const { state, deps } = setup()
    const wrong = await addQuestion(fresh({ answer: 3 }), user, deps as never)
    check('a typed key that disagrees with the solvers is 409 key-mismatch and nothing is saved', wrong.status === 409 && (wrong.body as { code: string; aiAnswer: number }).code === 'key-mismatch' && (wrong.body as { aiAnswer: number }).aiAnswer === 1 && state.created.length === 0)
    const right = await addQuestion(fresh({ answer: 1 }), user, deps as never)
    check('a typed key that agrees is published', right.status === 201)
  }
  {
    const { deps } = setup({ createQuestion: async () => 'exists' })
    const r = await addQuestion(fresh(), user, deps as never)
    check('losing the race to another person adding the same question is a duplicate', r.status === 409 && (r.body as { code: string }).code === 'duplicate')
  }
  {
    const { state, deps } = setup({ putIndex: async () => { throw new Error('redis down') } })
    const r = await addQuestion(fresh(), user, deps as never)
    check('saved but not listed still succeeds and says so', r.status === 201 && (r.body as { listed: boolean }).listed === false && state.created.length === 1)
  }
  {
    const { deps } = setup({ loadUsers: async () => ({ has: () => false, similar: new SimilarIndex(), size: 6000 }) })
    const r = await addQuestion(fresh(), user, deps as never)
    check('a full list refuses new questions', r.status === 503 && (r.body as { code: string }).code === 'full')
  }
}

console.log(failures === 0 ? `\nAll ${passed} checks passed.` : `\n${failures} check(s) FAILED (${passed} passed).`)
process.exit(failures === 0 ? 0 : 1)
