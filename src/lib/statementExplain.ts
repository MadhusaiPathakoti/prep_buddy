import { conclusionFollows, deriveChainRelation, flipRelation, possibleOrders, type InequalityRelation, type Order } from './generators'

/**
 * Everything needed to explain a Statement & Conclusions question step by step: the statement as it was written (clauses), the one
 * chain the clauses join into, the two conclusions (as positions in that chain) and the correct answer. Plain data, so a question
 * carrying it can be saved and restored with the rest of a quiz.
 */
export interface StatementExplain {
  /** the statement as written: one clause, or several separate ones */
  clauses: string[]
  /** the elements of the joined chain, and the symbol between each neighbouring pair (relations[i] is between elements[i] and elements[i + 1]) */
  elements: string[]
  relations: InequalityRelation[]
  /** positions of the letters shared by two clauses (the points where the parts join); empty for a single chain */
  shared: number[]
  conclusions: { a: number; b: number; relation: InequalityRelation }[]
  answer: string
}

/**
 * One picture of the animation, drawn on the statements as they were written. Letters are identified by their position in the
 * joined chain (a letter that appears in two statements is one position, lit in both).
 */
export interface ExplainFrame {
  caption: string
  tone: 'info' | 'yes' | 'no'
  /** the letters visited so far */
  lit: number[]
  /** the two letters of the conclusion being checked */
  ends: number[]
  /** the letter the walk is at */
  cur?: number
  /** letters (and the link into them) where the walk got blocked, or reached the last letter without proving the conclusion */
  red?: number[]
  redLink?: [number, number]
  /** the last letter, reached, with the conclusion proved */
  green?: number[]
  /** the statement (clause number) the current step is in */
  active?: number
  /** 0 or 1 when a conclusion is being checked */
  conclusion?: 0 | 1
}

const ORDER_WORD: Record<Order, string> = { '<': 'smaller than', '=': 'equal to', '>': 'greater than' }

/** "A is greater than B, or A is equal to B" style reading of the orders still possible between two letters */
function possibilities(a: string, b: string, orders: Order[]): string {
  return orders.map((o) => `${a} is ${ORDER_WORD[o]} ${b}`).join(', or ')
}

const range = (from: number, to: number): number[] => {
  const dir = from <= to ? 1 : -1
  const out: number[] = []
  for (let i = from; i !== to + dir; i += dir) out.push(i)
  return out
}

/** the letters of a clause, in the order written ("T > J ≥ A" → T, J, A) */
export const clauseLetters = (clause: string): string[] => clause.split(' ').filter((_, i) => i % 2 === 0)

/** the number (from 0) of the statement in which the two neighbouring letters are linked, or -1 */
export function clauseOf(spec: StatementExplain, x: number, y: number): number {
  const a = spec.elements[x]
  const b = spec.elements[y]
  return spec.clauses.findIndex((c) => {
    const l = clauseLetters(c)
    return l.some((_, i) => i + 1 < l.length && ((l[i] === a && l[i + 1] === b) || (l[i] === b && l[i + 1] === a)))
  })
}

export function buildFrames(spec: StatementExplain): ExplainFrame[] {
  const E = spec.elements
  const R = spec.relations
  const frames: ExplainFrame[] = []
  const broken = spec.clauses.length > 1
  frames.push({
    tone: 'info',
    lit: [],
    ends: [],
    caption: broken
      ? 'These are the statements as given. For each conclusion we start at its first letter, follow the links, and move into the next statement wherever a letter is shared.'
      : 'This is the statement as given. For each conclusion we start at its first letter and follow the links one by one.',
  })

  spec.conclusions.forEach((c, k) => {
    const name = k === 0 ? 'I' : 'II'
    const A = E[c.a]
    const B = E[c.b]
    const conclusion = k as 0 | 1
    frames.push({ tone: 'info', lit: [c.a], ends: [c.a, c.b], cur: c.a, conclusion, caption: `Conclusion ${name}: ${A} ${c.relation} ${B}. Start at ${A} and look for a way to ${B}.` })
    const step = c.b > c.a ? 1 : -1
    let activeClause = clauseOf(spec, c.a, c.a + step)
    let stoppedAt: { prev: number; at: number; clause: number } | null = null
    for (let at = c.a + step; at !== c.b + step; at += step) {
      const prev = at - step
      const d = deriveChainRelation(R, c.a, at)
      const link = step === 1 ? R[at - 1] : flipRelation(R[at])
      const from = E[prev]
      const to = E[at]
      const inClause = clauseOf(spec, prev, at)
      // the walk reaches a letter that is shared with another statement: move there
      if (inClause !== activeClause && broken) {
        frames.push({ tone: 'info', lit: range(c.a, prev), ends: [c.a, c.b], cur: prev, active: inClause, conclusion, caption: `${from} is also in statement ${inClause + 1} (${spec.clauses[inClause]}). Move into that statement.` })
        activeClause = inClause
      }
      const where = broken ? `In statement ${inClause + 1}: ` : ''
      if (d === 'none') {
        frames.push({
          tone: 'no',
          lit: range(c.a, prev),
          ends: [c.a, c.b],
          cur: prev,
          red: [at],
          redLink: [prev, at],
          active: inClause,
          conclusion,
          caption: `${where}${from} ${link} ${to}. Blocked: this link points the other way from the links before it, so nothing certain connects ${A} to ${to}. The walk stops here.`,
        })
        stoppedAt = { prev, at, clause: inClause }
        break
      }
      const caption = at === c.a + step ? `${where}${A} ${link} ${to}.` : `${where}${from} ${link} ${to}. So far ${A} ${d} ${to}.`
      frames.push({ tone: 'info', lit: range(c.a, at), ends: [c.a, c.b], cur: at, active: inClause, conclusion, caption })
    }
    const d = deriveChainRelation(R, c.a, c.b)
    const follows = conclusionFollows(d, c.relation)
    if (stoppedAt) {
      frames.push({ tone: 'no', lit: range(c.a, stoppedAt.prev), ends: [c.a, c.b], cur: stoppedAt.prev, red: [stoppedAt.at], redLink: [stoppedAt.prev, stoppedAt.at], active: stoppedAt.clause, conclusion, caption: `Conclusion ${name} does not follow: the walk from ${A} could not reach ${B} with a certain relation.` })
    } else if (follows) {
      frames.push({ tone: 'yes', lit: range(c.a, c.b), ends: [c.a, c.b], cur: c.b, green: [c.b], conclusion, caption: `Reached ${B}: ${A} ${d} ${B}, so “${A} ${c.relation} ${B}” is certainly true. Conclusion ${name} follows.` })
    } else {
      frames.push({ tone: 'no', lit: range(c.a, c.b), ends: [c.a, c.b], cur: c.b, red: [c.b], conclusion, caption: `Reached ${B}: the chain only gives ${A} ${d} ${B}, which does not make “${A} ${c.relation} ${B}” certain. Conclusion ${name} does not follow.` })
    }
  })

  const [I, II] = spec.conclusions
  const dI = deriveChainRelation(R, I.a, I.b)
  const samePair = (I.a === II.a && I.b === II.b) || (I.a === II.b && I.b === II.a)
  const either = spec.answer.startsWith('Either')
  let last = `So the answer is: ${spec.answer}.`
  if (either && samePair) last = `Neither follows on its own, but ${E[I.a]} and ${E[I.b]} can only be related like this: ${possibilities(E[I.a], E[I.b], possibleOrders(dI))}. Conclusion I and II together cover every one of those cases, so one of them must be true. ${spec.answer}.`
  frames.push({ tone: 'info', lit: [], ends: [], caption: last })
  return frames
}
