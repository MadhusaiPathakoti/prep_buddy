import type { MCQQuestion } from './generators'
import { createRng, randomSeed, type Rng } from './mocks/rng'
import { buildNth, isCls, makeSeries, nthIndex, viewOf, type Anchor, type Built, type Cls, type Level, type View } from './alphaNumSeries'

/**
 * Element Finder: a speed drill on one thing only — name the element at a place in a row of letters, digits and symbols.
 * Every question is "Which element is …?" with four options; no counting questions. The wording, the engine (`viewOf`,
 * `anchorIndex`, `nthIndex`) and the worked explanation are the Alphanumeric Series game's, so the two games always agree;
 * `scripts/verify-element-finder.ts` re-derives every answer from the question text by counting elements one at a time.
 *
 *  - ends:     the 7th from the left end, or the 3rd to the left of the 12th from the right end
 *  - kind:     the 2nd to the right of the 3rd number / symbol / vowel / consonant / even / odd from an end
 *  - named:    the 4th to the left of 'K'
 *  - modified: the same, after the row is reversed (and, on hard, after a kind of element is dropped)
 */

export type FinderDifficulty = 'easy' | 'medium' | 'hard' | 'mixed'
export type FinderType = 'mixed' | 'ends' | 'kind' | 'named' | 'modified'

type End = 'L' | 'R'
type Form = 'endDirect' | 'endRel' | 'kindDirect' | 'kindRel' | 'namedRel'
interface Plan {
  form: Form
  view: 'plain' | 'reversed' | 'drop'
}

const KINDS: Cls[] = ['letter', 'vowel', 'consonant', 'digit', 'even', 'odd', 'symbol']
const BIG_KINDS: Cls[] = ['letter', 'consonant', 'digit', 'symbol'] // plentiful enough to count to the 3rd–6th
const DROPPABLE: Cls[] = ['digit', 'symbol', 'vowel', 'even', 'odd']

/** Four options: the right one plus the slips a hurried solver makes (the elements either side of it, the same count the other way round). */
function fourOptions(rng: Rng, row: string[], idx: number, sameKind: boolean): { options: string[]; answer: number } | null {
  const correct = row[idx]
  const kindOf = (ch: string): Cls => (isCls(ch, 'letter') ? 'letter' : isCls(ch, 'digit') ? 'digit' : 'symbol')
  const slips = [row[idx - 1], row[idx + 1], row[idx - 2], row[idx + 2]].filter((x): x is string => x !== undefined && x !== correct)
  // "the 2nd number from the left" has a digit for an answer: a lone digit among letters would give it away, so the others are digits too
  const ok = (x: string) => !sameKind || kindOf(x) === kindOf(correct)
  const wrong: string[] = []
  for (const x of rng.shuffle(slips.filter(ok))) if (!wrong.includes(x) && wrong.length < 2) wrong.push(x)
  for (const x of rng.shuffle(row.filter(ok))) if (x !== correct && !wrong.includes(x) && wrong.length < 3) wrong.push(x)
  if (!sameKind) for (const x of rng.shuffle(row)) if (x !== correct && !wrong.includes(x) && wrong.length < 3) wrong.push(x)
  if (wrong.length < 3) return null
  const answer = rng.int(0, 3)
  const options = wrong.slice(0, 3)
  options.splice(answer, 0, correct)
  return { options, answer }
}

function tryPlan(rng: Rng, p: Plan, series: string[], level: Level): Built | null {
  const view: View = p.view === 'plain' ? { t: 'plain' } : p.view === 'reversed' ? { t: 'reversed' } : { t: 'drop', cls: rng.pick(DROPPABLE) }
  const row = viewOf(series, view)
  const end = (): End => rng.pick<End>(['L', 'R'])
  const jMax = level === 'easy' ? 4 : level === 'hard' ? 11 : 7
  const maxRank = level === 'hard' ? 6 : 4
  const anyRank = (): Anchor => ({ t: 'rank', cls: 'any', n: rng.int(3, Math.max(3, row.length - 3)), from: end() })
  const kindRank = (): Anchor => {
    const cls = rng.pick(level === 'easy' ? BIG_KINDS : p.form === 'kindDirect' ? BIG_KINDS : KINDS)
    const have = row.filter((ch) => isCls(ch, cls)).length
    return { t: 'rank', cls, n: rng.int(1, Math.min(have, maxRank)), from: end() }
  }
  let anchor: Anchor
  let j: number
  switch (p.form) {
    case 'endDirect':
      anchor = { t: 'rank', cls: 'any', n: rng.int(2, row.length - 1), from: end() }
      j = 0
      break
    case 'endRel':
      anchor = anyRank()
      j = rng.int(2, jMax)
      break
    case 'kindDirect':
      anchor = kindRank()
      j = 0
      break
    case 'kindRel':
      anchor = kindRank()
      j = rng.int(1, jMax)
      break
    case 'namedRel':
      anchor = { t: 'el', ch: rng.pick(row) }
      j = rng.int(1, jMax)
      break
  }
  const dir = end()
  const b = buildNth(rng, series, view, anchor, dir, j)
  const idx = nthIndex(row, { anchor, dir, j })
  if (!b || idx < 0) return null
  const o = fourOptions(rng, row, idx, j === 0 && anchor.t === 'rank' && anchor.cls !== 'any')
  return o ? { ...b, ...o } : null
}

const ENDS: Form[] = ['endDirect', 'endRel', 'endRel']
const KIND: Form[] = ['kindDirect', 'kindRel', 'kindRel']
const NAMED: Form[] = ['namedRel']

function plan(rng: Rng, level: Level, type: FinderType): Plan[] {
  const plain = (form: Form): Plan => ({ form, view: 'plain' })
  const modView = (): Plan['view'] => (level === 'hard' && rng.chance(0.4) ? 'drop' : 'reversed')
  const modified = (): Plan => ({ form: rng.pick<Form>([...ENDS, ...KIND, ...NAMED]), view: modView() })
  const many = (f: () => Plan) => Array.from({ length: 5 }, f)
  switch (type) {
    case 'ends':
      return many(() => plain(rng.pick(ENDS)))
    case 'kind':
      return many(() => plain(rng.pick(KIND)))
    case 'named':
      return many(() => plain('namedRel'))
    case 'modified':
      return many(modified)
    case 'mixed': {
      const core = rng.shuffle<Plan>([plain('endRel'), plain(rng.pick(KIND)), plain('namedRel'), plain(rng.pick([...ENDS, ...KIND]))])
      return rng.shuffle<Plan>([...core, level === 'easy' ? plain(rng.pick(KIND)) : modified()])
    }
  }
}

export interface FinderSet {
  series: string[]
  questions: { stem: string; options: string[]; answer: number; spec: Built['spec'] }[]
  explanations: string[]
  hints: string[]
}

const SET_SIZE = 5

function buildSet(rng: Rng, level: Level, type: FinderType, size: number): { series: string[]; built: Built[] } {
  for (let attempt = 0; attempt < 4000; attempt++) {
    const series = makeSeries(rng, level)
    const plans = plan(rng, level, type).slice(0, size)
    const built: Built[] = []
    const stems = new Set<string>()
    let ok = true
    for (const p of plans) {
      let got: Built | null = null
      for (let t = 0; t < 150 && !got; t++) {
        const b = tryPlan(rng, p, series, level)
        if (b && !stems.has(b.stem)) got = b
      }
      if (!got) {
        ok = false
        break
      }
      stems.add(got.stem)
      built.push(got)
    }
    if (ok) return { series, built }
  }
  throw new Error('element finder: generation failed')
}

/** Sets of five questions, each set on its own row. Also the entry point for the verifier. */
export function generateFinderSets(difficulty: FinderDifficulty, type: FinderType, count: number, rng: Rng = createRng(randomSeed())): FinderSet[] {
  const sets: FinderSet[] = []
  for (let made = 0; made < count; made += SET_SIZE) {
    const level: Level = difficulty === 'mixed' ? (['easy', 'medium', 'hard'] as Level[])[sets.length % 3] : difficulty
    const { series, built } = buildSet(rng, level, type, Math.min(SET_SIZE, count - made))
    sets.push({
      series,
      questions: built.map((b) => ({ spec: b.spec, stem: b.stem, options: b.options, answer: b.answer })),
      explanations: built.map((b) => b.explanation),
      hints: built.map((b) => b.hint),
    })
  }
  return sets
}

export function generateElementFinderQuestions(difficulty: FinderDifficulty, type: FinderType, count: number): MCQQuestion[] {
  const run = randomSeed().toString(36)
  const out: MCQQuestion[] = []
  generateFinderSets(difficulty, type, count).forEach((set, si) => {
    set.questions.forEach((q, qi) => {
      out.push({
        id: `finder-${run}-${si}-${qi}`,
        instruction: `Series · question ${qi + 1} of ${set.questions.length}`,
        context: set.series.join(' '),
        contextBig: true,
        term: q.stem,
        termSmall: true,
        correctMeaning: q.options[q.answer],
        options: q.options,
        hint: set.hints[qi],
        explanation: set.explanations[qi],
        noPronounce: true,
      })
    })
  })
  return out
}
