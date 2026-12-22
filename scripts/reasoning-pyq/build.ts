// Builds the Reasoning Previous Year Questions bank: reads scripts/reasoning-pyq/raw/<exam>*.json, re-solves every answer it
// can and writes src/data/reasoningPyq/<exam>.json.
//
//   npm run build:reasoning-pyq            build and report
//   npm run build:reasoning-pyq -- --dry   only check
//
// A raw file is a JSON array. Each item is either a single question or a SET (it has `questions`): a set's stage, year,
// shift, topic and passage are inherited by its questions.
//
// Every question carries `check`, a JavaScript expression evaluated with the helpers below in scope:
//   • a string result must equal the marked option's text (case and spaces ignored);
//   • a number result must equal the number the marked option shows;
//   • "manual" (the string itself) marks a question that cannot be computed (critical reasoning) — counted, not checked.
// A set may carry `solve`: the body of a function that returns EVERY arrangement satisfying the clues (use perms()). The build
// insists on exactly one, and its questions' checks see it as S.
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { RPYQ_EXAM_IDS, RPYQ_TOPIC_IDS, type RPyqExam, type RPyqQuestion } from '../../src/lib/reasoningPyq/types'
import { parseQuestion } from '../../src/lib/syllogismSolver/parse'
import { buildModel, consistent, correctOption, isComplementary, OPTION_TEXT, verdictOf } from '../../src/lib/syllogismSolver/engine'

const here = dirname(fileURLToPath(import.meta.url))
const RAW = join(here, 'raw')
const OUT = join(here, '..', '..', 'src', 'data', 'reasoningPyq')
const dry = process.argv.includes('--dry')

// ─── helpers available to check / solve expressions ─────────────────────────

/** Every ordering of the array. */
function perms<T>(arr: T[]): T[][] {
  if (arr.length <= 1) return [arr.slice()]
  const out: T[][] = []
  arr.forEach((x, i) => {
    for (const p of perms([...arr.slice(0, i), ...arr.slice(i + 1)])) out.push([x, ...p])
  })
  return out
}

/** Syllogism with conclusions I and II: the standard option text ("Only conclusion I follows" …). */
function syl(text: string): string {
  const q = parseQuestion(text)
  if (q.errors.length) throw new Error(`syllogism parse: ${q.errors.join('; ')}`)
  if (q.conclusions.length !== 2) throw new Error(`syl() needs exactly 2 conclusions, got ${q.conclusions.length}`)
  const model = buildModel(q)
  if (!consistent(model)) throw new Error('syllogism statements contradict each other')
  const [a, b] = q.conclusions.map((c) => verdictOf(model, c))
  const either = !a.follows && !b.follows && isComplementary(q.conclusions[0], q.conclusions[1])
  return OPTION_TEXT[correctOption(a.follows, b.follows, either)]
}

/** Syllogism: for each conclusion, does it follow? (for three-conclusion questions). */
function sylF(text: string): boolean[] {
  const q = parseQuestion(text)
  if (q.errors.length) throw new Error(`syllogism parse: ${q.errors.join('; ')}`)
  const model = buildModel(q)
  if (!consistent(model)) throw new Error('syllogism statements contradict each other')
  return q.conclusions.map((c) => verdictOf(model, c).follows)
}

type Cmp = '>' | '<' | '='
const REL_RE = /(≥|≤|>=|<=|>|<|=)/

/** The relations X can have with Y given the statements, e.g. "A > B ≥ C; C = D < E". */
function possibleRel(stmts: string, x: string, y: string): Set<Cmp> {
  const strict = new Map<string, Set<string>>() // a > b
  const weak = new Map<string, Set<string>>() // a ≥ b
  const add = (m: Map<string, Set<string>>, a: string, b: string) => (m.get(a) ?? m.set(a, new Set()).get(a)!).add(b)
  for (const chain of stmts.split(/[;,]/)) {
    const parts = chain.trim().split(REL_RE).map((s) => s.trim()).filter(Boolean)
    for (let i = 0; i + 2 < parts.length; i += 2) {
      const [a, op, b] = [parts[i], parts[i + 1], parts[i + 2]]
      if (op === '>') add(strict, a, b)
      else if (op === '<') add(strict, b, a)
      else if (op === '≥' || op === '>=') add(weak, a, b)
      else if (op === '≤' || op === '<=') add(weak, b, a)
      else if (op === '=') {
        add(weak, a, b)
        add(weak, b, a)
      }
    }
  }
  // best[n] = 2 if from reaches n via a path with a strict step, 1 if only weak steps
  const reach = (from: string): Map<string, number> => {
    const best = new Map<string, number>([[from, 1]])
    const stack: [string, number][] = [[from, 1]]
    while (stack.length) {
      const [n, s] = stack.pop()!
      for (const [m, step] of [...[...(strict.get(n) ?? [])].map((m) => [m, 2] as const), ...[...(weak.get(n) ?? [])].map((m) => [m, 1] as const)]) {
        const v = Math.max(s, step)
        if ((best.get(m) ?? 0) < v) {
          best.set(m, v)
          stack.push([m, v])
        }
      }
    }
    return best
  }
  const xy = x === y ? 1 : (reach(x).get(y) ?? 0)
  const yx = x === y ? 1 : (reach(y).get(x) ?? 0)
  if (xy === 2 && yx) throw new Error(`inequality statements contradict (${x}, ${y})`)
  if (xy === 2) return new Set(['>'])
  if (yx === 2) return new Set(['<'])
  if (xy && yx) return new Set(['='])
  if (xy) return new Set(['>', '='])
  if (yx) return new Set(['<', '='])
  return new Set(['>', '=', '<'])
}

const COVER: Record<string, Cmp[]> = { '>': ['>'], '<': ['<'], '=': ['='], '≥': ['>', '='], '>=': ['>', '='], '≤': ['<', '='], '<=': ['<', '='] }

function parseConclusion(c: string): { x: string; y: string; cover: Set<Cmp> } {
  const parts = c.split(REL_RE).map((s) => s.trim()).filter(Boolean)
  if (parts.length !== 3) throw new Error(`conclusion "${c}" should be like "A > B"`)
  return { x: parts[0], y: parts[2], cover: new Set(COVER[parts[1]]) }
}

/** Does the conclusion ("A > D") definitely follow from the statements? */
function ineq(stmts: string, conclusion: string): boolean {
  const c = parseConclusion(conclusion)
  return [...possibleRel(stmts, c.x, c.y)].every((r) => c.cover.has(r))
}

export const INEQ_OPTIONS = ['Only I is true', 'Only II is true', 'Either I or II is true', 'Neither I nor II is true', 'Both I and II are true']

/** Two conclusions: the standard option text ("Only I is true" … "Both I and II are true"). */
function ineq2(stmts: string, c1: string, c2: string): string {
  const a = ineq(stmts, c1)
  const b = ineq(stmts, c2)
  if (a && b) return INEQ_OPTIONS[4]
  if (a) return INEQ_OPTIONS[0]
  if (b) return INEQ_OPTIONS[1]
  const p = parseConclusion(c1)
  let q = parseConclusion(c2)
  if (q.x === p.y && q.y === p.x) {
    const flip: Record<Cmp, Cmp> = { '>': '<', '<': '>', '=': '=' }
    q = { x: p.x, y: p.y, cover: new Set([...q.cover].map((r) => flip[r])) }
  }
  if (q.x === p.x && q.y === p.y) {
    const possible = possibleRel(stmts, p.x, p.y)
    const disjoint = [...p.cover].every((r) => !q.cover.has(r))
    if (disjoint && [...possible].every((r) => p.cover.has(r) || q.cover.has(r))) return INEQ_OPTIONS[2]
  }
  return INEQ_OPTIONS[3]
}

/** Compass name of a displacement (x east, y north): "North-East", "South" … */
function dirOf(dx: number, dy: number): string {
  const ns = Math.abs(dy) < 1e-9 ? '' : dy > 0 ? 'North' : 'South'
  const ew = Math.abs(dx) < 1e-9 ? '' : dx > 0 ? 'East' : 'West'
  return ns && ew ? `${ns}-${ew}` : ns || ew || 'Same point'
}
const dist = (dx: number, dy: number) => Math.hypot(dx, dy)

/** Walks a path like "N5 E3 S2.5 W1" from (0,0) and returns [x, y]. */
function walk(path: string): [number, number] {
  let x = 0
  let y = 0
  for (const m of path.trim().split(/\s+/)) {
    const d = m[0].toUpperCase()
    const n = Number(m.slice(1))
    if (d === 'N') y += n
    else if (d === 'S') y -= n
    else if (d === 'E') x += n
    else if (d === 'W') x -= n
    else throw new Error(`walk step "${m}"`)
  }
  return [x, y]
}

/** Alphabet position: pos('A') = 1; letter(1) = 'A'. */
const pos = (c: string) => c.toUpperCase().charCodeAt(0) - 64
const letter = (n: number) => String.fromCharCode(64 + ((((n - 1) % 26) + 26) % 26) + 1)
const VOWELS = 'AEIOU'
const isVowel = (c: string) => VOWELS.includes(c.toUpperCase())

const HELPERS = { perms, syl, sylF, ineq, ineq2, dirOf, dist, walk, pos, letter, isVowel }
const run = (body: string, S?: unknown): unknown =>
  new Function(...Object.keys(HELPERS), 'S', `"use strict"; ${body}`)(...Object.values(HELPERS), S)

// ─── checking ────────────────────────────────────────────────────────────────

const norm = (s: string) => s.toLowerCase().replace(/[‘’]/g, "'").replace(/\s+/g, ' ').replace(/[.]$/, '').trim()

function optionNumber(o: string): number | null {
  const s = o.replace(/[,\s]|m$|km$|metres?$|meters?$/gi, '')
  return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : null
}

function matches(value: unknown, option: string): boolean {
  if (typeof value === 'number') {
    const n = optionNumber(option)
    return n !== null && Math.abs(n - value) < 1e-6
  }
  if (typeof value === 'string') return norm(value) === norm(option)
  return false
}

interface RawQ {
  stage?: string
  year?: number
  shift?: string
  topic?: string
  passage?: string
  q: string
  options: string[]
  answer: number
  solution: string
  check: string
  grid?: string
}
interface RawSet extends Omit<RawQ, 'q' | 'options' | 'answer' | 'solution' | 'check'> {
  id: string
  solve?: string
  questions: RawQ[]
}

const problems: string[] = []
const counts: Record<string, { total: number; manual: number }> = {}
const byExam = new Map<RPyqExam, RPyqQuestion[]>()

for (const file of readdirSync(RAW).filter((f) => f.endsWith('.json')).sort()) {
  const exam = file.replace(/(\..*)?\.json$/, '') as RPyqExam
  if (!RPYQ_EXAM_IDS.includes(exam)) {
    problems.push(`${file}: file name must start with an exam id (${RPYQ_EXAM_IDS.join(', ')})`)
    continue
  }
  let items: (RawQ | RawSet)[]
  try {
    items = JSON.parse(readFileSync(join(RAW, file), 'utf8'))
  } catch (e) {
    problems.push(`${file}: not valid JSON (${(e as Error).message})`)
    continue
  }
  const list = byExam.get(exam) ?? []
  byExam.set(exam, list)
  const seen = new Set(list.map((q) => q.id))
  const c = (counts[exam] ??= { total: 0, manual: 0 })

  const addQuestion = (r: RawQ, where: string, set?: { key: string; S: unknown; base: RawSet }) => {
    const base = set?.base
    const stage = r.stage ?? base?.stage
    const year = r.year ?? base?.year
    const topic = r.topic ?? base?.topic
    const passage = r.passage ?? base?.passage
    const shift = r.shift ?? base?.shift
    const bad = (msg: string) => problems.push(`${where}: ${msg} — ${String(r.q).slice(0, 70)}`)
    if (stage !== 'prelims' && stage !== 'mains') return bad(`stage "${stage}"`)
    if (!Number.isInteger(year) || year! < 2015 || year! > 2026) return bad(`year ${year}`)
    if (!topic || !RPYQ_TOPIC_IDS.includes(topic)) return bad(`topic "${topic}"`)
    if (typeof r.q !== 'string' || r.q.trim().length < 5) return bad('empty question')
    if (!Array.isArray(r.options) || r.options.length < 4 || r.options.length > 5) return bad('needs 4 or 5 options')
    if (r.options.some((o) => typeof o !== 'string' || !o.trim())) return bad('empty option')
    if (new Set(r.options.map(norm)).size !== r.options.length) return bad('duplicate options')
    if (!Number.isInteger(r.answer) || r.answer < 0 || r.answer >= r.options.length) return bad(`answer index ${r.answer}`)
    if (typeof r.solution !== 'string' || r.solution.split('\n').filter((l) => l.trim()).length < 2) return bad('solution needs at least 2 steps')
    if (typeof r.check !== 'string' || !r.check.trim()) return bad('no check expression')
    if (r.check.trim() === 'manual') {
      c.manual++
    } else {
      let value: unknown
      try {
        value = run(`return (${r.check});`, set?.S)
      } catch (e) {
        return bad(`check throws: ${(e as Error).message}`)
      }
      if (!matches(value, r.options[r.answer])) {
        const other = r.options.findIndex((o) => matches(value, o))
        return bad(`check gives ${JSON.stringify(value)} but answer is "${r.options[r.answer]}"${other >= 0 ? ` (option ${other + 1} matches)` : ' (no option matches)'}`)
      }
      const hits = r.options.filter((o) => matches(value, o)).length
      if (hits > 1) return bad(`check ${JSON.stringify(value)} matches ${hits} options`)
    }
    const id = `${exam}-${createHash('sha1').update(`${stage}|${year}|${norm(passage ?? '')}|${norm(r.q)}`).digest('hex').slice(0, 10)}`
    if (seen.has(id)) return bad('duplicate question')
    seen.add(id)
    const grid = r.grid ?? base?.grid
    list.push({
      id,
      exam,
      stage,
      year: year!,
      ...(shift ? { shift } : {}),
      topic,
      ...(passage ? { passage: passage.trim() } : {}),
      ...(set ? { set: set.key } : {}),
      q: r.q.trim(),
      options: r.options.map((o) => o.trim()),
      answer: r.answer,
      solution: r.solution.trim(),
      ...(grid ? { grid } : {}),
    })
    c.total++
  }

  items.forEach((item, i) => {
    const where = `${file} #${i + 1}`
    if ('questions' in item) {
      if (!item.id) return problems.push(`${where}: set without id`)
      if (!Array.isArray(item.questions) || !item.questions.length) return problems.push(`${where}: set "${item.id}" has no questions`)
      let S: unknown
      if (item.solve) {
        try {
          const all = run(item.solve) as unknown[]
          if (!Array.isArray(all)) return problems.push(`${where}: set "${item.id}" solve did not return an array`)
          if (all.length !== 1) return problems.push(`${where}: set "${item.id}" has ${all.length} arrangements satisfying the clues (need exactly 1)`)
          S = all[0]
        } catch (e) {
          return problems.push(`${where}: set "${item.id}" solve throws: ${(e as Error).message}`)
        }
      }
      const key = `${exam}-${item.year}-${item.id}`
      item.questions.forEach((q, j) => addQuestion(q, `${where}.${j + 1}`, { key, S, base: item }))
    } else addQuestion(item, where)
  })
}

const TOPIC_ORDER = RPYQ_TOPIC_IDS
for (const [exam, list] of byExam) {
  list.sort((a, b) => b.year - a.year || b.stage.localeCompare(a.stage) || TOPIC_ORDER.indexOf(a.topic) - TOPIC_ORDER.indexOf(b.topic))
  if (!dry) {
    mkdirSync(OUT, { recursive: true })
    writeFileSync(join(OUT, `${exam}.json`), JSON.stringify(list))
  }
}

for (const [exam, n] of Object.entries(counts)) console.log(`${exam.padEnd(11)} ${String(n.total).padStart(4)} questions (${n.manual} manual)`)
console.log(`total       ${String(Object.values(counts).reduce((s, n) => s + n.total, 0)).padStart(4)}`)
if (problems.length) {
  console.error(`\n${problems.length} problem(s):`)
  for (const p of problems) console.error('  ' + p)
  process.exit(1)
}
console.log(dry ? 'All checks passed (dry run, nothing written).' : `All checks passed; wrote ${OUT}`)
