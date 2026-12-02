// Verification for the Ranking & Order explanations.  Run:  npx tsx scripts/verify-ranking-explain.ts   (RUNS=n for more rounds)
//
// Everything is re-derived from the clue TEXT the player sees:
//  - Ordering: each clue sentence is read back into a constraint, every one of the n! orders is tried, and the places grid, the number of
//    orders left and the "is above" facts after each clue must equal what the explanation shows; the last step must leave exactly the
//    order the explanation names, and the questions about people must agree with it.
//  - Positions: the counts on the ruler must reproduce each "k-th from the left / right" clue and the answer (the total, or the number between).
import { generateRankingQuestions, type RankingDifficulty, type RankingType } from '../src/lib/rankingOrder'
import type { OrderExplain, RulerExplain } from '../src/lib/rankingExplain'

const RUNS = Number(process.env.RUNS ?? 40)
let failures = 0
let checked = 0
const counts = { order: 0, ruler: 0 }
const fail = (msg: string) => {
  failures++
  if (failures <= 30) console.error('FAIL', msg)
}

const ATTRS = [
  { measure: 'height', isMore: 'is taller than', isLess: 'is shorter than', top: 'tallest', bottom: 'shortest', areMore: 'are taller than', areLess: 'are shorter than' },
  { measure: 'age', isMore: 'is older than', isLess: 'is younger than', top: 'oldest', bottom: 'youngest', areMore: 'are older than', areLess: 'are younger than' },
  { measure: 'weight', isMore: 'is heavier than', isLess: 'is lighter than', top: 'heaviest', bottom: 'lightest', areMore: 'are heavier than', areLess: 'are lighter than' },
  { measure: 'marks', isMore: 'scored more than', isLess: 'scored less than', top: 'highest scorer', bottom: 'lowest scorer', areMore: 'scored more than', areLess: 'scored less than' },
  { measure: 'salary', isMore: 'earns more than', isLess: 'earns less than', top: 'highest earner', bottom: 'lowest earner', areMore: 'earn more than', areLess: 'earn less than' },
]
const NUM: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 }

type Test = (pos: number[]) => boolean // pos[person] = place, 0 = top

function readClue(text: string, who: string[], at: (typeof ATTRS)[number]): Test | null {
  const N = who.length
  const nm = '([A-Z][a-z]+)'
  const id = (s: string) => who.indexOf(s)
  let m: RegExpMatchArray | null
  const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  if ((m = text.match(new RegExp(`^${nm} ${esc(at.isMore)} ${nm} but ${esc(at.isLess)} ${nm}\\.$`)))) {
    const [a, b, c] = [id(m[1]), id(m[2]), id(m[3])]
    return (p) => p[c] < p[a] && p[a] < p[b]
  }
  if ((m = text.match(new RegExp(`^${nm} ${esc(at.isMore)} ${nm}, with exactly (\\w+) (?:person|people) between them in ${at.measure}\\.$`)))) {
    const [a, b, k] = [id(m[1]), id(m[2]), NUM[m[3]]]
    return (p) => p[a] < p[b] && p[b] - p[a] - 1 === k
  }
  if ((m = text.match(new RegExp(`^${nm} and ${nm} are not next to each other in ${at.measure}\\.$`)))) {
    const [a, b] = [id(m[1]), id(m[2])]
    return (p) => Math.abs(p[a] - p[b]) !== 1
  }
  if ((m = text.match(new RegExp(`^Either ${nm} or ${nm} is the (${at.top}|${at.bottom})\\.$`)))) {
    const [a, b] = [id(m[1]), id(m[2])]
    const top = m[3] === at.top
    return (p) => (top ? p[a] === 0 || p[b] === 0 : p[a] === N - 1 || p[b] === N - 1)
  }
  if ((m = text.match(new RegExp(`^${nm} is exactly midway between ${nm} and ${nm} in ${at.measure}\\.$`)))) {
    const [c, a, b] = [id(m[1]), id(m[2]), id(m[3])]
    return (p) => p[a] + p[b] === 2 * p[c]
  }
  if ((m = text.match(new RegExp(`^${nm} ${esc(at.isMore)} ${nm}, and nobody is between them in ${at.measure}\\.$`)))) {
    const [a, b] = [id(m[1]), id(m[2])]
    return (p) => p[b] === p[a] + 1
  }
  if ((m = text.match(new RegExp(`^${nm} ${esc(at.isMore)} ${nm}\\.$`)))) {
    const [a, b] = [id(m[1]), id(m[2])]
    return (p) => p[a] < p[b]
  }
  if ((m = text.match(new RegExp(`^${nm} is not the ${at.top}\\.$`)))) return (p) => p[id(m![1])] !== 0
  if ((m = text.match(new RegExp(`^${nm} is not the ${at.bottom}\\.$`)))) return (p) => p[id(m![1])] !== N - 1
  if ((m = text.match(new RegExp(`^${nm} is the ${at.top}\\.$`)))) return (p) => p[id(m![1])] === 0
  if ((m = text.match(new RegExp(`^${nm} is the ${at.bottom}\\.$`)))) return (p) => p[id(m![1])] === N - 1
  if ((m = text.match(new RegExp(`^Exactly (\\w+) (?:person is|people are) between ${nm} and ${nm} in ${at.measure}\\.$`)))) {
    const [k, a, b] = [NUM[m[1]], id(m[2]), id(m[3])]
    return (p) => Math.abs(p[a] - p[b]) - 1 === k
  }
  if ((m = text.match(new RegExp(`^Exactly (\\w+) (?:person|people) (${esc(at.isMore)}|${esc(at.areMore)}|${esc(at.isLess)}|${esc(at.areLess)}) ${nm}\\.$`)))) {
    const [k, a] = [NUM[m[1]], id(m[3])]
    const more = m[2] === at.isMore || m[2] === at.areMore
    return (p) => (more ? p[a] === k : N - 1 - p[a] === k)
  }
  return null
}

function allOrders(n: number): number[][] {
  const out: number[][] = []
  const cur: number[] = []
  const used: boolean[] = Array(n).fill(false)
  const rec = (i: number) => {
    if (i === n) return void out.push([...cur])
    for (let p = 0; p < n; p++) if (!used[p]) {
      used[p] = true
      cur[i] = p
      rec(i + 1)
      used[p] = false
    }
  }
  rec(0)
  return out
}
const cache = new Map<number, number[][]>()
const orders = (n: number) => cache.get(n) ?? (cache.set(n, allOrders(n)), cache.get(n)!)

function checkOrder(tag: string, q: { term: string; correctMeaning: string }, ex: OrderExplain) {
  counts.order++
  const n = ex.who.length
  const at = ATTRS.find((a) => a.measure === ex.measure)
  if (!at) return fail(`${tag}: unknown measure ${ex.measure}`)
  const tests: Test[] = []
  for (const c of ex.clues) {
    const t = readClue(c.text, ex.who, at)
    if (!t) return fail(`${tag}: cannot read clue "${c.text}"`)
    tests.push(t)
  }
  if (ex.steps.length !== ex.clues.length + 1) return fail(`${tag}: ${ex.steps.length} steps for ${ex.clues.length} clues`)
  let alive = orders(n)
  for (let k = 0; k <= tests.length; k++) {
    if (k > 0) alive = alive.filter(tests[k - 1])
    const st = ex.steps[k]
    if (st.orders !== alive.length) fail(`${tag} k=${k}: ${st.orders} orders shown, ${alive.length} fit`)
    for (let p = 0; p < n; p++)
      for (let pl = 0; pl < n; pl++) if (st.possible[p][pl] !== alive.some((o) => o[p] === pl)) fail(`${tag} k=${k}: ${ex.who[p]} in place ${pl + 1} shown as ${st.possible[p][pl]}`)
    // the certain "above" facts, and the ones left out because a chain already gives them
    const above = (a: number, b: number) => alive.every((o) => o[a] < o[b])
    const want = new Set<string>()
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (a !== b && above(a, b) && !Array.from({ length: n }, (_, c) => c).some((c) => c !== a && c !== b && above(a, c) && above(c, b))) want.add(`${a}>${b}`)
    const got = new Set(st.links.map((l) => `${l[0]}>${l[1]}`))
    if (want.size !== got.size || [...want].some((x) => !got.has(x))) fail(`${tag} k=${k}: links differ (${[...got].join(' ')} vs ${[...want].join(' ')})`)
  }
  if (alive.length !== 1) return fail(`${tag}: ${alive.length} orders fit all the clues`)
  // the named final order is the one that is left
  const final = alive[0]
  if (ex.order.some((person, place) => final[person] !== place)) fail(`${tag}: the final order shown is not the one the clues give`)
  // the question must agree with that order
  const place = (name: string) => final[ex.who.indexOf(name)]
  let m: RegExpMatchArray | null
  if ((m = q.term.match(/^How many people (?:are|scored|earn) .+ ([A-Z][a-z]+)\?$/))) {
    const more = ex.steps && new RegExp(`${at.areMore}|${at.isMore}`).test(q.term)
    const want = more ? place(m[1]) : n - 1 - place(m[1])
    if (String(want) !== q.correctMeaning) fail(`${tag}: "${q.term}" shows ${q.correctMeaning}, order says ${want}`)
  } else if ((m = q.term.match(new RegExp(`^Who is exactly between ([A-Z][a-z]+) and ([A-Z][a-z]+) in ${at.measure}\\?$`)))) {
    const [a, b] = [place(m[1]), place(m[2])]
    const mid = ex.who.find((_, i) => final[i] === (a + b) / 2)
    if (mid !== q.correctMeaning) fail(`${tag}: between answer ${q.correctMeaning}, order says ${mid}`)
  } else if ((m = q.term.match(new RegExp(`^Who ${at.isLess.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} ([A-Z][a-z]+) with nobody in between\\?$`)))) {
    const next = ex.who.find((_, i) => final[i] === place(m![1]) + 1)
    if (next !== q.correctMeaning) fail(`${tag}: adjacent answer ${q.correctMeaning}, order says ${next}`)
  }
  // the people the question is about are marked
  if (q.term.startsWith('Which of the following') ? ex.focus.length !== 0 : ex.focus.length === 0) fail(`${tag}: focus people ${ex.focus.join(',')}`)
}

function checkRuler(tag: string, q: { term: string; correctMeaning: string }, ex: RulerExplain) {
  counts.ruler++
  const size = (b: RulerExplain['blocks'][number]) => (b.t === 'person' ? 1 : (b.n ?? 0))
  const joined = (b: RulerExplain['blocks'][number]) => /join/.test(b.label)
  const nameAt = (name: string) => ex.blocks.findIndex((b) => b.t === 'person' && b.name === name)
  // positions the clues state must be reproduced by the ruler
  const L = '(?:from the left|from the top)'
  const R = '(?:from the right|from the bottom)'
  for (const c of ex.clues) {
    let m: RegExpMatchArray | null
    if ((m = c.match(new RegExp(`^([A-Z][a-z]+) (?:is|ranks) (\\d+)(?:st|nd|rd|th) ${L}\\.$`)))) {
      const i = nameAt(m[1])
      const pos = ex.blocks.slice(0, i).reduce((s, b) => s + size(b), 0) + 1
      if (i < 0 || pos !== Number(m[2])) fail(`${tag}: ${m[1]} is ${pos} from the left on the ruler, the clue says ${m[2]}`)
    } else if ((m = c.match(new RegExp(`^([A-Z][a-z]+) (?:is|ranks) (\\d+)(?:st|nd|rd|th) ${R}\\.$`)))) {
      const i = nameAt(m[1])
      const pos = ex.blocks.slice(i + 1).reduce((s, b) => s + (joined(b) ? 0 : size(b)), 0) + 1
      if (i < 0 || pos !== Number(m[2])) fail(`${tag}: ${m[1]} is ${pos} from the right on the ruler, the clue says ${m[2]}`)
    } else if ((m = c.match(/^After (\d+) (?:more people join at the left end and|new students are ranked above everyone and) (\d+) (?:at the right end|below the last rank), ([A-Z][a-z]+) (?:becomes|ranks) (\d+)(?:st|nd|rd|th) from the (?:left|top) and (\d+)(?:st|nd|rd|th) from the (?:right|bottom)\.$/))) {
      const i = nameAt(m[3])
      const fromLeft = ex.blocks.slice(0, i).reduce((acc, b) => acc + size(b), 0) + 1
      const fromRight = ex.blocks.slice(i + 1).reduce((acc, b) => acc + size(b), 0) + 1
      if (i < 0 || fromLeft !== Number(m[4]) || fromRight !== Number(m[5])) fail(`${tag}: after joining, ${m[3]} is ${fromLeft} / ${fromRight} on the ruler, the clue says ${m[4]} / ${m[5]}`)
      const dashed = ex.blocks.filter((b) => b.dashed).map((b) => b.n)
      if (dashed.join() !== `${m[1]},${m[2]}`) fail(`${tag}: the newcomers on the ruler are ${dashed.join('+')}, the clue says ${m[1]}+${m[2]}`)
    } else if ((m = c.match(/^If the (?:first|top) (\d+) and the (?:last|bottom) (\d+) (?:people leave|students are removed), ([A-Z][a-z]+) (?:becomes|ranks) (\d+)(?:st|nd|rd|th) from the (?:right|bottom)\.$/))) {
      const i = nameAt(m[3])
      const after = ex.blocks.slice(i + 1).reduce((acc, b) => acc + (b.dashed ? 0 : size(b)), 0) + 1
      const dashed = ex.blocks.filter((b) => b.dashed).map((b) => b.n)
      if (i < 0 || after !== Number(m[4])) fail(`${tag}: after they leave, ${m[3]} is ${after} from the right on the ruler, the clue says ${m[4]}`)
      if (dashed.join() !== `${m[1]},${m[2]}`) fail(`${tag}: the people leaving on the ruler are ${dashed.join('+')}, the clue says ${m[1]}+${m[2]}`)
    } else if ((m = c.match(/^After ([A-Z][a-z]+) and ([A-Z][a-z]+) (?:interchange their positions|exchange ranks), ([A-Z][a-z]+) (?:becomes|ranks) (\d+)(?:st|nd|rd|th) from the (?:left|top) and ([A-Z][a-z]+) (?:becomes|ranks) (\d+)(?:st|nd|rd|th) from the (?:right|bottom)\.$/))) {
      // the first takes the second's old place, so the second's old place from the left is what the clue calls the first's new place
      const j = nameAt(m[2])
      const bPlace = ex.blocks.slice(0, j).reduce((acc, b) => acc + size(b), 0) + 1
      if (j < 0 || bPlace !== Number(m[4])) fail(`${tag}: ${m[2]} stood ${bPlace} from the left on the ruler, the clue says ${m[1]} becomes ${m[4]}`)
      // the second takes the first's old place: its distance from the right end is that of the first's old place
      const i = nameAt(m[1])
      const total = ex.blocks.reduce((acc, b) => acc + size(b), 0)
      const aPlace = ex.blocks.slice(0, i).reduce((acc, b) => acc + size(b), 0) + 1
      const lastBlockIsTail = ex.blocks[ex.blocks.length - 1].t === 'people' && ex.blocks[ex.blocks.length - 1].label !== 'between them'
      if (i >= 0 && lastBlockIsTail && total + 1 - aPlace !== Number(m[6])) fail(`${tag}: ${m[5]} should become ${total + 1 - aPlace} from the right, the clue says ${m[6]}`)
    } else if ((m = c.match(/^Exactly (\d+) (?:people stand|students are ranked) between ([A-Z][a-z]+) and ([A-Z][a-z]+)\.$/))) {
      const [i, j] = [nameAt(m[2]), nameAt(m[3])]
      const between = ex.blocks.slice(Math.min(i, j) + 1, Math.max(i, j)).reduce((s, b) => s + size(b), 0)
      if (i < 0 || j < 0 || between !== Number(m[1])) fail(`${tag}: ${between} between ${m[2]} and ${m[3]} on the ruler, the clue says ${m[1]}`)
    }
  }
  // the answer
  if (/^How many (?:people|students) (?:are there|stand between|are ranked between)/.test(q.term) && /There are|How many people are there|How many students are there/.test(q.term + ' there are')) {
    if (/How many (?:people|students) are there in/.test(q.term)) {
      const total = ex.blocks.filter((b) => !joined(b)).reduce((s, b) => s + size(b), 0)
      if (String(total) !== q.correctMeaning) fail(`${tag}: the ruler adds up to ${total}, the answer is ${q.correctMeaning}`)
    }
  }
  if (/How many (?:people stand|students are ranked) between/.test(q.term)) {
    const marked = ex.blocks.filter((b) => b.answer).reduce((s, b) => s + size(b), 0)
    if (String(marked) !== q.correctMeaning) fail(`${tag}: the highlighted blocks add up to ${marked}, the answer is ${q.correctMeaning}`)
  }
  if (!/How many|What is/.test(q.term)) fail(`${tag}: unexpected question`)
}

const LEVELS: RankingDifficulty[] = ['easy', 'medium', 'hard', 'mixed']
const TYPES: RankingType[] = ['mixed', 'positions', 'ordering']
for (let r = 0; r < RUNS; r++) {
  const level = LEVELS[r % 4]
  const type = TYPES[(r >> 2) % 3]
  for (const q of generateRankingQuestions(level, type, 9)) {
    checked++
    const tag = `[${level}/${type}] ${q.term}`
    const ex = q.rankExplain
    if (!ex) {
      fail(`${tag}: no explanation`)
      continue
    }
    if (ex.kind === 'order') checkOrder(tag, q, ex)
    else checkRuler(tag, q, ex)
  }
}

console.log(`${checked} questions checked over ${RUNS} rounds (${counts.order} ordering, ${counts.ruler} position).`)
if (failures) {
  console.error(`${failures} failure(s)`)
  process.exit(1)
}
console.log('OK')
