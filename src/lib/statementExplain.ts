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

/** One picture of the animation: what is lit, which two letters the conclusion is about, and what is said. */
export interface ExplainFrame {
  caption: string
  tone: 'info' | 'yes' | 'no'
  /** positions of the chain that are lit (the walk so far) */
  lit: number[]
  /** the two letters of the conclusion being checked */
  ends: number[]
  /** show the separate clauses of the statement */
  clauses?: boolean
  /** 0 or 1 when a conclusion is being checked */
  conclusion?: 0 | 1
}

const ORDER_WORD: Record<Order, string> = { '<': 'smaller than', '=': 'equal to', '>': 'greater than' }

/** "A is greater than or equal to B" style reading of the orders still possible between two letters */
function possibilities(a: string, b: string, orders: Order[]): string {
  return orders.map((o) => `${a} is ${ORDER_WORD[o]} ${b}`).join(', or ')
}

const range = (from: number, to: number): number[] => {
  const dir = from <= to ? 1 : -1
  const out: number[] = []
  for (let i = from; i !== to + dir; i += dir) out.push(i)
  return out
}

export function buildFrames(spec: StatementExplain): ExplainFrame[] {
  const E = spec.elements
  const R = spec.relations
  const frames: ExplainFrame[] = []
  const broken = spec.clauses.length > 1
  if (broken) {
    frames.push({ tone: 'info', lit: spec.shared, ends: [], clauses: true, caption: `The statement comes in separate parts. Letters that appear in two parts — ${spec.shared.map((i) => E[i]).join(', ')} — are where the parts join.` })
    frames.push({ tone: 'info', lit: spec.shared, ends: [], caption: 'Joined into one chain. A part that has to be read backwards has its symbols flipped (N ≥ P becomes P ≤ N).' })
  } else frames.push({ tone: 'info', lit: [], ends: [], caption: 'The statement is one chain: every letter is linked to the next.' })

  spec.conclusions.forEach((c, k) => {
    const name = k === 0 ? 'I' : 'II'
    const A = E[c.a]
    const B = E[c.b]
    const conclusion = k as 0 | 1
    frames.push({ tone: 'info', lit: [c.a, c.b], ends: [c.a, c.b], conclusion, caption: `Conclusion ${name}: ${A} ${c.relation} ${B}. Find ${A} and ${B} in the chain, then walk from ${A} to ${B}.` })
    const step = c.b > c.a ? 1 : -1
    let previous: InequalityRelation | 'none' = '='
    for (let at = c.a + step; at !== c.b + step; at += step) {
      const d = deriveChainRelation(R, c.a, at)
      const link = step === 1 ? R[at - 1] : flipRelation(R[at])
      const from = E[at - step]
      const to = E[at]
      let caption: string
      if (d === 'none') {
        caption = previous === 'none' ? `Still nothing certain between ${A} and ${to}.` : `The link ${from} ${link} ${to} points the other way from the links before it, so nothing certain can be said about ${A} and ${to} any more.`
      } else if (at === c.a + step) caption = `${A} ${d} ${to}.`
      else caption = `${A} ${d} ${to}${d === previous ? ` (the link ${from} ${link} ${to} keeps the same direction)` : ` (${link} added)`}.`
      frames.push({ tone: 'info', lit: range(c.a, at), ends: [c.a, c.b], conclusion, caption })
      previous = d
    }
    const d = deriveChainRelation(R, c.a, c.b)
    const follows = conclusionFollows(d, c.relation)
    const path = range(c.a, c.b)
    const verdict =
      d === 'none'
        ? `Nothing certain links ${A} and ${B}: the symbols between them point both ways. Conclusion ${name} does not follow.`
        : follows
          ? `${A} ${d} ${B}, so “${A} ${c.relation} ${B}” is certainly true. Conclusion ${name} follows.`
          : `The chain only gives ${A} ${d} ${B}, which does not make “${A} ${c.relation} ${B}” certain. Conclusion ${name} does not follow.`
    frames.push({ tone: follows ? 'yes' : 'no', lit: path, ends: [c.a, c.b], conclusion, caption: verdict })
  })

  const [I, II] = spec.conclusions
  const dI = deriveChainRelation(R, I.a, I.b)
  const samePair = (I.a === II.a && I.b === II.b) || (I.a === II.b && I.b === II.a)
  const either = spec.answer.startsWith('Either')
  let last = `So the answer is: ${spec.answer}.`
  if (either && samePair) last = `Neither follows on its own, but ${E[I.a]} and ${E[I.b]} can only be related like this: ${possibilities(E[I.a], E[I.b], possibleOrders(dI))}. Conclusion I and II together cover every one of those cases, so one of them must be true. ${spec.answer}.`
  frames.push({ tone: either ? 'info' : 'info', lit: [], ends: [], caption: last })
  return frames
}
