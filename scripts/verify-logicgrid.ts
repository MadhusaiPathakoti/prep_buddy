// Verification harness for the Logic Grid engine.  Run:  npx tsx scripts/verify-logicgrid.ts
// The key check is independent: every clue sentence is parsed back from its English text (using only the puzzle's own item phrases),
// then ALL (n!)^2 arrangements are enumerated by brute force with a separate evaluator. Exactly one must satisfy every sentence and it
// must be the stored solution; removing any one clue must let a second arrangement through (no redundant clues). Also checks that each
// level uses the clue kinds it promises (and its hardest kind at least once) and that no sentence repeats.
import { CATEGORY_COUNT, GRID_LEVELS, GRID_SIZES, LEVEL_KINDS, generateGrid, type GridPuzzle } from '../src/lib/timepass/logicgrid'
import { seededRng } from '../src/lib/timepass/sudoku'

const RUNS = Number(process.env.RUNS ?? 25)
let failures = 0
const fail = (msg: string) => {
  failures++
  if (failures <= 25) console.error('FAIL', msg)
}

type Item = [number, number]
type Parsed = { kind: string; test: (slots: number[][]) => boolean }

function parseClue(text: string, p: GridPuzzle): Parsed | null {
  const lookup = new Map<string, Item>()
  p.cats.forEach((c, ci) => c.phrase.forEach((ph, ii) => lookup.set(ph, [ci, ii])))
  const find = (s: string): Item | null => lookup.get(s) ?? lookup.get(s.charAt(0).toLowerCase() + s.slice(1)) ?? null
  const slot = (sl: number[][], it: Item) => sl[it[0]][it[1]]
  const body = text.replace(/\.$/, '')
  let m: RegExpMatchArray | null
  if ((m = body.match(/^Exactly one of (.+?) and (.+?) is (.+)$/))) {
    const [a1, a2, b] = [find(m[1]), find(m[2]), find(m[3])]
    if (!a1 || !a2 || !b) return null
    return { kind: 'xor', test: (s) => (slot(s, a1) === slot(s, b)) !== (slot(s, a2) === slot(s, b)) }
  }
  if ((m = body.match(/^(.+?) is either (.+?) or (.+)$/))) {
    const [a, b1, b2] = [find(m[1]), find(m[2]), find(m[3])]
    if (!a || !b1 || !b2) return null
    return { kind: 'either', test: (s) => slot(s, a) === slot(s, b1) || slot(s, a) === slot(s, b2) }
  }
  if ((m = body.match(/^(.+?) is not (.+)$/))) {
    const [a, b] = [find(m[1]), find(m[2])]
    if (!a || !b) return null
    return { kind: 'diff', test: (s) => slot(s, a) !== slot(s, b) }
  }
  if ((m = body.match(/^(.+?) is (.+)$/))) {
    const [a, b] = [find(m[1]), find(m[2])]
    if (!a || !b) return null
    return { kind: 'same', test: (s) => slot(s, a) === slot(s, b) }
  }
  return null
}

function perms(n: number): number[][] {
  if (n === 1) return [[0]]
  const out: number[][] = []
  for (const rest of perms(n - 1)) for (let at = 0; at <= rest.length; at++) out.push([...rest.slice(0, at), n - 1, ...rest.slice(at)])
  return out
}

function countAll(p: GridPuzzle, tests: Parsed[]): { count: number; first: number[][] | null } {
  const ps = perms(p.size)
  const id = Array.from({ length: p.size }, (_, i) => i)
  let count = 0
  let first: number[][] | null = null
  for (const a of ps) {
    for (const b of ps) {
      const s = [id, a, b]
      if (tests.every((t) => t.test(s))) {
        count++
        first ??= s
      }
    }
  }
  return { count, first }
}

const seen: Record<string, Set<string>> = { easy: new Set(), medium: new Set(), hard: new Set() }
let total = 0
let clueTotal = 0
const t0 = Date.now()
for (const size of GRID_SIZES) {
  for (const level of GRID_LEVELS) {
    for (let run = 0; run < RUNS; run++) {
      const p = generateGrid(size, level, seededRng(run * 1237 + size * 19 + GRID_LEVELS.indexOf(level)))
      total++
      clueTotal += p.clues.length
      const tag = `${size}-person ${level} run ${run}`
      if (p.cats.length !== CATEGORY_COUNT || p.cats.some((c) => c.items.length !== size || new Set(c.items).size !== size)) fail(`${tag}: categories malformed`)
      if (p.solution.some((s) => new Set(s).size !== size)) fail(`${tag}: solution is not a permutation per category`)
      if (new Set(p.texts).size !== p.texts.length) fail(`${tag}: repeated clue sentence`)
      const parsed = p.texts.map((t) => parseClue(t, p))
      if (parsed.some((x) => x === null)) {
        fail(`${tag}: could not parse "${p.texts[parsed.findIndex((x) => x === null)]}"`)
        continue
      }
      const tests = parsed as Parsed[]
      tests.forEach((t, i) => {
        if (!LEVEL_KINDS[level].includes(t.kind as never)) fail(`${tag}: ${t.kind} not allowed at ${level}`)
        if (!t.test(p.solution)) fail(`${tag}: "${p.texts[i]}" is false in the stored solution`)
        seen[level].add(t.kind)
        if (t.kind !== p.clues[i].t) fail(`${tag}: sentence "${p.texts[i]}" reads as ${t.kind} but the clue is ${p.clues[i].t}`)
      })
      const all = countAll(p, tests)
      if (all.count !== 1) fail(`${tag}: ${all.count} arrangements satisfy the clues`)
      else if (JSON.stringify(all.first) !== JSON.stringify(p.solution)) fail(`${tag}: the unique arrangement differs from the stored solution`)
      // no redundant clue
      for (let i = 0; i < tests.length; i++) {
        const rest = tests.filter((_, k) => k !== i)
        if (countAll(p, rest).count === 1) fail(`${tag}: clue "${p.texts[i]}" is redundant`)
      }
      const kinds = new Set(tests.map((t) => t.kind))
      if (level === 'medium' && !kinds.has('either')) fail(`${tag}: medium puzzle without an either/or clue`)
      if (level === 'hard' && (!kinds.has('either') || !kinds.has('xor'))) fail(`${tag}: hard puzzle without either/or and exactly-one clues`)
    }
  }
}
for (const level of GRID_LEVELS) for (const k of LEVEL_KINDS[level]) if (!seen[level].has(k)) fail(`${level}: clue kind ${k} never appeared`)

if (failures) {
  console.error(`${failures} failure(s)`)
  process.exit(1)
}
console.log(`OK: logic grid engine verified (${total} puzzles, ${(clueTotal / total).toFixed(1)} clues on average, ${Date.now() - t0} ms)`)
