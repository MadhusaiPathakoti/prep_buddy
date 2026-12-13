import { QUANTITY_OPTIONS } from '../mocks/options'
import type { Rng } from '../mocks/rng'
import type { Group, QuestionDraft, Stimulus } from '../mocks/types'
import { F, fadd, fcmp, fmul, fracStr, fsub, choose, fixedQ, strQ, type Frac } from '../mocks/quant/util'

/**
 * Probability-based DI and Data Comparison DI (Data Analysis & Interpretation, SBI PO Prelims and Mains).
 * Probability: bags of red, green and blue balls in a table; every probability is computed as an exact fraction.
 * Comparison: a production/sales table, and each question compares two quantities read or worked out from it.
 * Both return a `Group` (a stimulus plus questions) so the DI practice, review and verifier treat them like any other set.
 */

export type DaLevel = 'pre' | 'mains'

const BAGS = ['A', 'B', 'C', 'D', 'E']

interface Bag {
  name: string
  r: number
  g: number
  b: number
}
const tot = (x: Bag) => x.r + x.g + x.b
const fs = (f: Frac) => fracStr(f)
/** A value as a decimal (up to 2 places), for the comparison workings. */
const dv = (f: Frac) => (f.d === 1 ? String(f.n) : (f.n / f.d).toFixed(2).replace(/\.?0+$/, ''))

/** Plausible wrong fractions: the given mistakes, then nearby fractions. */
function fracWrongs(ans: Frac, mistakes: Frac[]): string[] {
  const out: string[] = []
  const add = (f: Frac) => {
    if (f.n > 0 && f.n < f.d && fcmp(f, ans) !== 0) out.push(fs(f))
  }
  mistakes.forEach(add)
  for (const [dn, dd] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [2, 0],
    [1, 1],
    [-1, -1],
    [0, 2],
  ]) {
    if (ans.d + dd > 0) add(F(ans.n + dn, ans.d + dd))
  }
  return out
}

function probQ(rng: Rng, stem: string, ans: Frac, mistakes: Frac[], why: string): QuestionDraft {
  return strQ(rng, { topic: 'probability-pnc', stem, correct: fs(ans), wrong: fracWrongs(ans, mistakes), why, none: 0.1 })
}

const C2 = (n: number) => choose(n, 2)

// ------------------------------------------------------------------ Probability DI

export function genProbabilityDi(rng: Rng, level: DaLevel, n: number): Group {
  const bags: Bag[] = BAGS.map((name) => ({ name, r: rng.int(2, 9), g: rng.int(2, 9), b: rng.int(2, 9) }))
  let stimulus: Stimulus
  if (level === 'pre') {
    stimulus = {
      directions: 'The table shows the number of red, green and blue balls in five bags A to E. Study it carefully and answer the questions that follow.',
      parts: [{ kind: 'table', heading: 'Balls in each bag', columns: ['Bag', 'Red', 'Green', 'Blue'], rows: bags.map((x) => [x.name, x.r, x.g, x.b]) }],
    }
  } else {
    // Mains: total, red, and the probability of green are given; green and blue must be worked out first
    stimulus = {
      directions:
        'Each of the five bags A to E contains only red, green and blue balls. The table shows the total number of balls in each bag, the number of red balls, and the probability of drawing a green ball when one ball is drawn at random. Study it carefully and answer the questions that follow.',
      parts: [{ kind: 'table', heading: 'Bags', columns: ['Bag', 'Total balls', 'Red balls', 'P(green)'], rows: bags.map((x) => [x.name, tot(x), x.r, fs(F(x.g, tot(x)))]) }],
    }
  }
  stimulus.workings = [
    { kind: 'table', heading: 'Balls in each bag (worked out)', columns: ['Bag', 'Red', 'Green', 'Blue', 'Total'], rows: bags.map((x) => [x.name, x.r, x.g, x.b, tot(x)]) },
  ]
  const derive = (x: Bag) => (level === 'mains' ? `Bag ${x.name}: green = ${fs(F(x.g, tot(x)))} × ${tot(x)} = ${x.g}; blue = ${tot(x)} − ${x.r} − ${x.g} = ${x.b}` : '')
  const lines = (...xs: string[]) => xs.filter(Boolean).join('\n')

  const makers: ((x: Bag, y: Bag) => QuestionDraft)[] = [
    (x) => {
      const ans = F(x.r + x.g, tot(x))
      return probQ(rng, `One ball is drawn at random from bag ${x.name}. What is the probability that it is not blue?`, ans, [F(x.b, tot(x)), F(x.r, tot(x)), F(x.g, tot(x))], lines(derive(x), `Not blue = red + green = ${x.r + x.g} out of ${tot(x)}`, `P = ${x.r + x.g}/${tot(x)} = ${fs(ans)}`))
    },
    (x) => {
      const ans = F(C2(x.g), C2(tot(x)))
      return probQ(rng, `Two balls are drawn at random from bag ${x.name} without replacement. What is the probability that both are green?`, ans, [F(x.g * x.g, tot(x) * tot(x)), F(x.g, tot(x)), F(C2(x.g), tot(x) * tot(x))], lines(derive(x), `Ways to pick 2 green = C(${x.g}, 2) = ${C2(x.g)}`, `Ways to pick any 2 = C(${tot(x)}, 2) = ${C2(tot(x))}`, `P = ${C2(x.g)}/${C2(tot(x))} = ${fs(ans)}`))
    },
    (x) => {
      const ans = F(x.r * x.b, C2(tot(x)))
      return probQ(rng, `Two balls are drawn at random from bag ${x.name}. What is the probability that one is red and the other is blue?`, ans, [F(x.r * x.b, tot(x) * tot(x)), F(2 * x.r * x.b, tot(x) * tot(x)), F(x.r + x.b, tot(x))], lines(derive(x), `Ways = ${x.r} red × ${x.b} blue = ${x.r * x.b}`, `Any 2 balls = C(${tot(x)}, 2) = ${C2(tot(x))}`, `P = ${x.r * x.b}/${C2(tot(x))} = ${fs(ans)}`))
    },
    (x, y) => {
      const ans = fmul(F(x.r, tot(x)), F(y.r, tot(y)))
      return probQ(rng, `One ball is drawn at random from each of bags ${x.name} and ${y.name}. What is the probability that both balls are red?`, ans, [F(x.r + y.r, tot(x) + tot(y)), fadd(F(x.r, tot(x)), F(y.r, tot(y))), F(x.r * y.r, tot(x) + tot(y))], lines(derive(x), derive(y), `P(red from ${x.name}) = ${x.r}/${tot(x)}, P(red from ${y.name}) = ${y.r}/${tot(y)}`, `Both (independent) = ${x.r}/${tot(x)} × ${y.r}/${tot(y)} = ${fs(ans)}`))
    },
    (x, y) => {
      const ans = F(x.g + y.g, tot(x) + tot(y))
      return probQ(rng, `All the balls of bags ${x.name} and ${y.name} are put into one empty box and one ball is drawn at random. What is the probability that it is green?`, ans, [fmul(F(1, 2), fadd(F(x.g, tot(x)), F(y.g, tot(y)))), F(x.g, tot(x)), F(y.g, tot(y))], lines(derive(x), derive(y), `Green = ${x.g} + ${y.g} = ${x.g + y.g}; all balls = ${tot(x)} + ${tot(y)} = ${tot(x) + tot(y)}`, `P = ${x.g + y.g}/${tot(x) + tot(y)} = ${fs(ans)}`))
    },
  ]
  if (level === 'mains') {
    makers.push(
      (x) => {
        const none = F(choose(tot(x) - x.b, 3), choose(tot(x), 3))
        const ans = fsub(F(1), none)
        return probQ(rng, `Three balls are drawn at random from bag ${x.name}. What is the probability that at least one of them is blue?`, ans, [none, F(x.b, tot(x)), F(x.b * C2(tot(x) - x.b), choose(tot(x), 3))], lines(derive(x), `P(no blue) = C(${tot(x) - x.b}, 3)/C(${tot(x)}, 3) = ${choose(tot(x) - x.b, 3)}/${choose(tot(x), 3)} = ${fs(none)}`, `P(at least one blue) = 1 − ${fs(none)} = ${fs(ans)}`))
      },
      (x, y) => {
        const ans = fmul(F(1, 2), fadd(F(x.r, tot(x)), F(y.r, tot(y))))
        return probQ(rng, `One of the bags ${x.name} and ${y.name} is chosen at random, and then one ball is drawn from it. What is the probability that the ball is red?`, ans, [F(x.r + y.r, tot(x) + tot(y)), fadd(F(x.r, tot(x)), F(y.r, tot(y))), fmul(F(x.r, tot(x)), F(y.r, tot(y)))], lines(derive(x), derive(y), `P = ½ × ${x.r}/${tot(x)} + ½ × ${y.r}/${tot(y)} = ${fs(ans)}`))
      },
      (x, y) => {
        // one ball moved from x to y, then one drawn from y: P(green)
        const T = tot(y) + 1
        const ans = fadd(fmul(F(x.g, tot(x)), F(y.g + 1, T)), fmul(F(tot(x) - x.g, tot(x)), F(y.g, T)))
        return probQ(rng, `One ball is drawn at random from bag ${x.name} and put into bag ${y.name}. Then one ball is drawn at random from bag ${y.name}. What is the probability that this ball is green?`, ans, [F(y.g, tot(y)), F(y.g + 1, T), F(y.g, T)], lines(derive(x), derive(y), `If the moved ball is green (${x.g}/${tot(x)}): ${y.name} has ${y.g + 1} green of ${T} → ${x.g}/${tot(x)} × ${y.g + 1}/${T}`, `If it is not green (${tot(x) - x.g}/${tot(x)}): ${y.g} green of ${T} → ${tot(x) - x.g}/${tot(x)} × ${y.g}/${T}`, `P = ${fs(ans)}`))
      },
      (x) => {
        const ans = F(C2(x.r) + C2(x.g) + C2(x.b), C2(tot(x)))
        return probQ(rng, `Two balls are drawn at random from bag ${x.name}. What is the probability that both are of the same colour?`, ans, [F(C2(x.r), C2(tot(x))), fsub(F(1), ans), F(x.r * x.r + x.g * x.g + x.b * x.b, tot(x) * tot(x))], lines(derive(x), `Same colour = C(${x.r}, 2) + C(${x.g}, 2) + C(${x.b}, 2) = ${C2(x.r)} + ${C2(x.g)} + ${C2(x.b)} = ${C2(x.r) + C2(x.g) + C2(x.b)}`, `Any 2 = C(${tot(x)}, 2) = ${C2(tot(x))}`, `P = ${fs(ans)}`))
      },
      (x) => {
        const k = rng.int(2, 6)
        const ans = F(x.g + k, tot(x) + k)
        return probQ(rng, `If ${k} more green balls are added to bag ${x.name}, what will be the probability of drawing a green ball from it?`, ans, [F(x.g + k, tot(x)), F(x.g, tot(x) + k), F(x.g, tot(x))], lines(derive(x), `Green = ${x.g} + ${k} = ${x.g + k}; total = ${tot(x)} + ${k} = ${tot(x) + k}`, `P = ${x.g + k}/${tot(x) + k} = ${fs(ans)}`))
      },
    )
  }
  const qs: QuestionDraft[] = []
  const order = rng.shuffle(makers.map((_, i) => i))
  for (let i = 0; qs.length < n && i < order.length * 3; i++) {
    const [x, y] = rng.sample(bags, 2)
    try {
      qs.push(makers[order[i % order.length]](x, y))
    } catch {
      /* not enough distinct options for this draw; try another */
    }
  }
  return { stimulus, questions: qs }
}

// ------------------------------------------------------------------ Data Comparison DI

interface Qty {
  text: string
  val: Frac
  unit: 'count' | 'pct' | 'money'
  work: string
}

const COMPANIES = ['P', 'Q', 'R', 'S', 'T']

export function genComparisonDi(rng: Rng, level: DaLevel, n: number): Group {
  const rows = COMPANIES.map((name) => {
    const produced = rng.int(10, 40) * 20
    const pct = rng.pick([55, 60, 65, 70, 75, 80, 85, 90])
    const sold = (produced * pct) / 100
    const price = rng.int(6, 30) * 5
    return { name, produced, sold, price }
  })
  const showPrice = level === 'mains'
  const stimulus: Stimulus = {
    directions: `The table shows the number of units produced and sold by five companies P to T${showPrice ? ', and the selling price per unit' : ''}. Each question has two quantities: compare them and choose the right relation.`,
    parts: [
      {
        kind: 'table',
        heading: 'Production and sales',
        columns: ['Company', 'Units produced', 'Units sold', ...(showPrice ? ['Price per unit (₹)'] : [])],
        rows: rows.map((r) => [r.name, r.produced, r.sold, ...(showPrice ? [r.price] : [])]),
      },
    ],
  }
  stimulus.workings = [
    {
      kind: 'table',
      heading: 'Worked-out values',
      columns: ['Company', 'Produced', 'Sold', 'Unsold', 'Sold (% of produced)', ...(showPrice ? ['Revenue (₹)'] : [])],
      rows: rows.map((r) => [r.name, r.produced, r.sold, r.produced - r.sold, Number(((r.sold / r.produced) * 100).toFixed(2)), ...(showPrice ? [r.sold * r.price] : [])]),
    },
  ]
  const qtys: Qty[] = []
  for (const r of rows) {
    qtys.push({ text: `Units sold by ${r.name}`, val: F(r.sold), unit: 'count', work: `Units sold by ${r.name} = ${r.sold}` })
    qtys.push({ text: `Unsold units of ${r.name}`, val: F(r.produced - r.sold), unit: 'count', work: `${r.produced} − ${r.sold} = ${r.produced - r.sold}` })
    for (const p of rng.sample([20, 25, 40, 50, 60, 75, 80, 120, 125, 150], 2)) {
      const v = F(r.produced * p, 100)
      qtys.push({ text: `${p}% of the units produced by ${r.name}`, val: v, unit: 'count', work: `${p}% of ${r.produced} = ${dv(v)}` })
    }
    qtys.push({ text: `Units sold by ${r.name} as a percentage of the units it produced`, val: F(r.sold * 100, r.produced), unit: 'pct', work: `${r.sold}/${r.produced} × 100 = ${dv(F(r.sold * 100, r.produced))}%` })
  }
  for (let i = 0; i < 6; i++) {
    const [a, b] = rng.sample(rows, 2)
    qtys.push({ text: `Total units sold by ${a.name} and ${b.name} together`, val: F(a.sold + b.sold), unit: 'count', work: `${a.sold} + ${b.sold} = ${a.sold + b.sold}` })
    qtys.push({ text: `Average number of units produced by ${a.name} and ${b.name}`, val: F(a.produced + b.produced, 2), unit: 'count', work: `(${a.produced} + ${b.produced}) ÷ 2 = ${dv(F(a.produced + b.produced, 2))}` })
    const d = Math.abs(a.produced - b.produced)
    qtys.push({ text: `Difference between the units produced by ${a.name} and ${b.name}`, val: F(d), unit: 'count', work: `|${a.produced} − ${b.produced}| = ${d}` })
    if (showPrice) {
      qtys.push({ text: `Average revenue of ${a.name} and ${b.name} (₹)`, val: F(a.sold * a.price + b.sold * b.price, 2), unit: 'money', work: `(${a.sold} × ${a.price} + ${b.sold} × ${b.price}) ÷ 2 = (${a.sold * a.price} + ${b.sold * b.price}) ÷ 2 = ${dv(F(a.sold * a.price + b.sold * b.price, 2))}` })
      const pc = fmul(F(a.produced - b.produced, b.produced), F(100))
      if (a.produced > b.produced) qtys.push({ text: `Percentage by which the units produced by ${a.name} exceed those produced by ${b.name}`, val: pc, unit: 'pct', work: `(${a.produced} − ${b.produced})/${b.produced} × 100 = ${dv(pc)}%` })
    }
  }
  if (showPrice) {
    for (const r of rows) {
      qtys.push({ text: `Revenue of ${r.name} (₹)`, val: F(r.sold * r.price), unit: 'money', work: `${r.sold} × ${r.price} = ${r.sold * r.price}` })
      const up = rng.pick([10, 20, 25, 40])
      const v = F(r.sold * r.price * (100 + up), 100)
      qtys.push({ text: `Revenue of ${r.name} (₹) if its price per unit were ${up}% higher and the units sold stayed the same`, val: v, unit: 'money', work: `${r.sold} × ${r.price} × ${(100 + up) / 100} = ${dv(v)}` })
      const unsoldValue = F((r.produced - r.sold) * r.price)
      qtys.push({ text: `Value of the unsold units of ${r.name} at its price per unit (₹)`, val: unsoldValue, unit: 'money', work: `(${r.produced} − ${r.sold}) × ${r.price} = ${dv(unsoldValue)}` })
    }
  }

  const pairs: [Qty, Qty][] = []
  for (let i = 0; i < qtys.length; i++) for (let j = i + 1; j < qtys.length; j++) if (qtys[i].unit === qtys[j].unit && !sharesSubject(qtys[i], qtys[j])) pairs.push([qtys[i], qtys[j]])
  const equal = rng.shuffle(pairs.filter(([a, b]) => fcmp(a.val, b.val) === 0))
  const unequal = rng.shuffle(pairs.filter(([a, b]) => fcmp(a.val, b.val) !== 0 && Math.abs(fval(a.val) / fval(b.val) - 1) < (level === 'mains' ? 0.15 : 0.35)))
  const picked: [Qty, Qty][] = []
  const used = new Set<string>()
  for (let i = 0; picked.length < n && i < 200; i++) {
    const src = equal.length && rng.chance(0.2) ? equal : unequal
    const pr = src.shift()
    if (!pr) continue
    if (used.has(pr[0].text) || used.has(pr[1].text)) continue
    used.add(pr[0].text)
    used.add(pr[1].text)
    picked.push(rng.chance(0.5) ? pr : [pr[1], pr[0]])
  }
  const questions = picked.map(([a, b]) => {
    const c = fcmp(a.val, b.val)
    const idx = c > 0 ? 0 : c < 0 ? 2 : 4
    const unit = a.unit === 'pct' ? '%' : ''
    const why = [
      `Quantity I: ${a.work}`,
      `Quantity II: ${b.work}`,
      `${dv(a.val)}${unit} ${c > 0 ? '>' : c < 0 ? '<' : '='} ${dv(b.val)}${unit}, so ${c > 0 ? 'Quantity I > Quantity II' : c < 0 ? 'Quantity II > Quantity I' : 'Quantity I = Quantity II'}`,
    ].join('\n')
    return fixedQ('di-table', `Quantity I: ${a.text}.\nQuantity II: ${b.text}.`, [...QUANTITY_OPTIONS], idx, why)
  })
  return { stimulus, questions }
}

const fval = (f: Frac) => f.n / f.d
/** Two quantities about the very same figure (e.g. "units sold by P" and "units sold by P as % …") make a dull question. */
function sharesSubject(a: Qty, b: Qty): boolean {
  return a.text.replace(/\d+% of /, '') === b.text.replace(/\d+% of /, '')
}

