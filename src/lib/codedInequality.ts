// Coded Inequality: the statements are written in symbols such as @ # % $ & ^ whose meaning is given above the question
// ("P @ Q" means "P is greater than Q"; "P % Q" means "P is not greater than Q"; ...). The questions are the same inequality chains as
// Statement & Conclusions (one chain, clauses laid end to end, or clauses joined at a MIDDLE element), but every question must be
// decoded first. Two layouts, as in the exams:
//   - two conclusions, answered with the five standard options (only I / only II / either / neither / both);
//   - three conclusions, answered with the ones that follow ("Only II and III follow", "All I, II and III follow", "None follows").
import {
  ANSWER_OPTIONS,
  STATEMENT_TIERS,
  allPairs,
  balancedAnswers,
  brokenBlockSizesFor,
  buildBrokenChain,
  buildForkChain,
  buildSimpleChain,
  conclusionFollows,
  conclusionsFor,
  deriveIn,
  followingRelations,
  nonFollowingRelations,
  pickPair,
  randomOf,
  relationClause,
  resolveStatementAnswer,
  shuffle,
  simpleChainLengthFor,
  verdictLine,
  type ChainDescriptor,
  type ConclusionSpec,
  type InequalityRelation,
  type MCQQuestion,
  type OrientedPair,
  type StatementConclusionDifficulty,
} from './generators'

type Rel = InequalityRelation

/** 'two' / 'three' conclusions per question, or a blend. */
export type CodedFormat = 'two' | 'three' | 'mixed'
/** 'fixed': always @ # % $ & with the meanings of the exam sample · 'varied': other symbols (also ^) and other meanings, and wordings such as "is not greater than", every question. */
export type CodedSymbols = 'fixed' | 'varied'
export type CodedDifficulty = StatementConclusionDifficulty

const RELATIONS: Rel[] = ['>', '≥', '<', '≤', '=']
const SYMBOL_POOL = ['@', '#', '%', '$', '&', '^']
/** The exam sample's meanings, in the order they are listed. */
const FIXED_ROWS: { sym: string; rel: Rel }[] = [
  { sym: '@', rel: '>' },
  { sym: '#', rel: '≥' },
  { sym: '%', rel: '<' },
  { sym: '$', rel: '≤' },
  { sym: '&', rel: '=' },
]

const WORDS: Record<'standard' | 'negative', Record<Rel, string>> = {
  standard: { '>': 'is greater than', '≥': 'is greater than or equal to', '<': 'is smaller than', '≤': 'is smaller than or equal to', '=': 'is equal to' },
  negative: { '>': 'is greater than', '≥': 'is not less than', '<': 'is less than', '≤': 'is not greater than', '=': 'is neither greater than nor less than' },
}

interface Code {
  rows: { sym: string; rel: Rel }[]
  words: 'standard' | 'negative'
}

const symOf = (code: Code, rel: Rel) => (code.rows.find((r) => r.rel === rel) as { sym: string }).sym

function makeCode(varied: boolean): Code {
  if (!varied) return { rows: FIXED_ROWS, words: 'standard' }
  const syms = shuffle(SYMBOL_POOL).slice(0, 5)
  const rels = shuffle(RELATIONS)
  return { rows: syms.map((sym, i) => ({ sym, rel: rels[i] })), words: Math.random() < 0.5 ? 'standard' : 'negative' }
}

/** The directions shown above the question. */
function legendFor(code: Code): string {
  const syms = code.rows.map((r) => r.sym)
  const intro = `In the following questions, the symbols ${syms.slice(0, -1).join(', ')} and ${syms[syms.length - 1]} are used with the following meanings:`
  return [intro, ...code.rows.map((r) => `"P ${r.sym} Q" means "P ${WORDS[code.words][r.rel]} Q".`)].join('\n')
}

const ROMAN = ['I', 'II', 'III']

/** What each answer option says about a set of the conclusions that follow, e.g. [1, 2] → "Only II and III follow". */
function optionText(follow: number[]): string {
  if (follow.length === 0) return 'None follows'
  if (follow.length === ROMAN.length) return `All ${ROMAN.slice(0, -1).join(', ')} and ${ROMAN[ROMAN.length - 1]} follow`
  const names = follow.map((i) => ROMAN[i])
  return `Only ${names.join(' and ')} ${names.length === 1 ? 'follows' : 'follow'}`
}

const SUBSETS: number[][] = [[], [0], [1], [2], [0, 1], [0, 2], [1, 2], [0, 1, 2]]

/** Three conclusions about three different pairs, each made to follow or not as asked. */
function threeConclusions(chain: ChainDescriptor, truths: boolean[]): ConclusionSpec[] | null {
  const pairs = allPairs(chain)
  const used = new Set<string>()
  const key = (p: OrientedPair) => `${Math.min(p.a, p.b)}-${Math.max(p.a, p.b)}`
  const out: ConclusionSpec[] = []
  for (const wanted of truths) {
    const p = pickPair(chain, pairs, (x) => !used.has(key(x)) && (!wanted || x.derived !== 'none'))
    if (!p) return null
    used.add(key(p))
    const rel = randomOf(wanted ? followingRelations(p.derived) : nonFollowingRelations(p.derived))
    out.push({ a: p.a, b: p.b, relation: rel })
  }
  // the finished conclusions must really follow / not follow as planned
  return out.every((c, i) => conclusionFollows(deriveIn(chain, c.a, c.b), c.relation) === truths[i]) ? out : null
}

function writeStatements(chain: ChainDescriptor, code: Code, separator: string): string {
  return chain.clauses.map((c) => c.elements.map((el, i) => (i < c.relations.length ? `${el} ${symOf(code, c.relations[i])} ` : el)).join('')).join(separator)
}

const decodedLine = (code: Code) => `Decode the symbols first: ${code.rows.map((r) => `${r.sym} is ${r.rel}`).join(', ')}.`

function baseQuestion(chain: ChainDescriptor, code: Code, conclusions: ConclusionSpec[], n: number) {
  const { elements } = chain
  const separator = Math.random() < 0.5 ? '; ' : ', '
  const lines = conclusions.map((c, i) => `${ROMAN[i]}. ${elements[c.a]} ${symOf(code, c.relation)} ${elements[c.b]}`)
  const asked = (c: ConclusionSpec) => `${elements[c.a]} ${symOf(code, c.relation)} ${elements[c.b]}, i.e. ${elements[c.a]} ${c.relation} ${elements[c.b]}`
  const verdicts = conclusions.map((c, i) => verdictLine(ROMAN[i], chain, c, asked(c)))
  return {
    id: `coded-${n}-${elements.join('')}`,
    term: `Statements:\n${writeStatements(chain, code, separator)}\n\nConclusions:\n${lines.join('\n')}`,
    context: legendFor(code),
    hint: conclusions.map((c) => relationClause(chain, c.a, c.b)).join(' '),
    decoded: `${decodedLine(code)}\nThe statements then read: ${chain.clauses.map((c) => c.elements.map((el, i) => (i < c.relations.length ? `${el} ${c.relations[i]} ` : el)).join('')).join(separator)}.`,
    verdicts,
  }
}

function twoConclusionQuestion(chain: ChainDescriptor, target: (typeof ANSWER_OPTIONS)[number], code: Code, n: number): MCQQuestion | null {
  const spec = conclusionsFor(target, chain)
  if (!spec) return null
  const answer = resolveStatementAnswer(chain, spec[0], spec[1])
  const base = baseQuestion(chain, code, spec, n)
  return {
    id: base.id,
    term: base.term,
    context: base.context,
    correctMeaning: answer,
    options: [...ANSWER_OPTIONS],
    hint: base.hint,
    explanation: `${base.decoded}\n${base.verdicts.join('\n')}\nAnswer: ${answer}.`,
    // the animated walk follows one chain from end to end, so a fork has only the written explanation
    ...(chain.edges
      ? {}
      : {
          explain: {
            clauses: chain.statementsText.split('; '),
            elements: chain.elements,
            relations: chain.relations,
            shared: (chain.blocks ?? []).slice(1).map((b) => b.start),
            conclusions: spec.map((c) => ({ a: c.a, b: c.b, relation: c.relation })),
            answer,
          },
        }),
  }
}

function threeConclusionQuestion(chain: ChainDescriptor, follow: number[], code: Code, n: number): MCQQuestion | null {
  const spec = threeConclusions(chain, ROMAN.map((_, i) => follow.includes(i)))
  if (!spec) return null
  const base = baseQuestion(chain, code, spec, n)
  const answer = optionText(follow)
  // five different answers: the right one and four other combinations
  const others = shuffle(SUBSETS.filter((s) => optionText(s) !== answer)).slice(0, 4)
  const options = shuffle([follow, ...others]).map(optionText)
  return {
    id: base.id,
    term: base.term,
    context: base.context,
    correctMeaning: answer,
    options,
    hint: base.hint,
    explanation: `${base.decoded}\n${base.verdicts.join('\n')}\nAnswer: ${answer}.`,
  }
}

/**
 * Coded inequality questions. The chain shapes are a third plain chains and clauses laid end to end, and a third forks (clauses
 * joined at a middle element, as in "A @ B # C & D % E, F $ C @ G # H"); every answer of a layout is correct equally often.
 */
export function generateCodedInequalityQuestions(difficulty: CodedDifficulty, count: number, format: CodedFormat = 'mixed', symbols: CodedSymbols = 'varied'): MCQQuestion[] {
  const threes = format === 'three' ? count : format === 'two' ? 0 : Math.floor(count / 2)
  const twoTargets = balancedAnswers(count - threes)
  const threeTargets = shuffle(Array.from({ length: threes }, (_, i) => SUBSETS[i % SUBSETS.length]))
  const jobs = shuffle([...twoTargets.map((t) => ({ two: t })), ...threeTargets.map((t) => ({ three: t }))] as ({ two: (typeof ANSWER_OPTIONS)[number] } | { three: number[] })[])

  const seen = new Set<string>()
  const questions: MCQQuestion[] = []
  let attempts = 0
  for (const job of jobs) {
    for (let tries = 0; tries < 300; tries++) {
      attempts++
      const tier = difficulty === 'mixed' ? STATEMENT_TIERS[Math.floor(Math.random() * STATEMENT_TIERS.length)] : difficulty
      const shape = Math.random()
      const chain = shape < 1 / 3 ? buildSimpleChain(simpleChainLengthFor(tier)) : shape < 2 / 3 ? buildBrokenChain(brokenBlockSizesFor(tier)) : buildForkChain(brokenBlockSizesFor(tier))
      const code = makeCode(symbols === 'varied')
      const q = 'two' in job ? twoConclusionQuestion(chain, job.two, code, attempts) : threeConclusionQuestion(chain, job.three, code, attempts)
      if (!q || seen.has(q.term + q.context)) continue
      seen.add(q.term + q.context)
      questions.push(q)
      break
    }
  }
  return shuffle(questions)
}
