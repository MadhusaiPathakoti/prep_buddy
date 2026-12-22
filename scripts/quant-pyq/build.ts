// Builds the Quant Previous Year Questions bank: reads scripts/quant-pyq/raw/<exam>.json, checks every question and writes
// src/data/quantPyq/<exam>.json (without the check expressions).
//
//   npm run build:pyq            build and report
//   npm run build:pyq -- --dry   only check
//
// Every raw question carries `check`: a JavaScript expression that computes the right answer from scratch. The build
// evaluates it and refuses any question whose marked option does not match (numbers within 0.5%, or text equal after
// normalising), so an answer key cannot silently be wrong.
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { PYQ_EXAM_IDS, PYQ_TOPIC_IDS, type PyqExam, type PyqQuestion } from '../../src/lib/quantPyq/types'

const here = dirname(fileURLToPath(import.meta.url))
const RAW = join(here, 'raw')
const OUT = join(here, '..', '..', 'src', 'data', 'quantPyq')
const dry = process.argv.includes('--dry')

type Raw = Omit<PyqQuestion, 'id' | 'exam'> & { exam?: string; check: string }

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').replace(/[₹,]/g, '').trim()

/** The number an option shows, e.g. "₹ 1,250" -> 1250, "37.5%" -> 37.5, "3/4" -> 0.75; null when it is not a single number. */
function optionNumber(o: string): number | null {
  const s = o.replace(/^\s*Rs\.?/i, '').replace(/[₹,%\s]/g, '').replace(/(units?|km\/hr|kmph|km\/h|km|m²|cm²|cm³|m³|cm|m|days?|hours?|hrs?|minutes?|min|years?|litres?|l|kg|sq\.?|cu\.?)$/i, '')
  if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s)
  const f = /^(-?\d+)\/(\d+)$/.exec(s)
  if (f) return Number(f[1]) / Number(f[2])
  return null
}

function matches(value: unknown, option: string): boolean {
  if (typeof value === 'number') {
    const n = optionNumber(option)
    if (n === null) return false
    if (value === 0) return Math.abs(n) < 1e-9
    return Math.abs(n - value) / Math.abs(value) <= 0.005
  }
  if (typeof value === 'string') return norm(value) === norm(option)
  return false
}


// Helpers a check expression may call.
/** Real roots of ax² + bx + c = 0. */
const roots = (a: number, b: number, c: number): number[] => {
  const d = b * b - 4 * a * c
  if (d < -1e-12) return []
  const r = Math.sqrt(Math.max(0, d))
  return d < 1e-12 ? [-b / (2 * a)] : [(-b + r) / (2 * a), (-b - r) / (2 * a)]
}
const asList = (v: number | number[]) => (Array.isArray(v) ? v : [v])
const EPS = 1e-9
/** Relation between every value of A and every value of B: '>', '<', '>=', '<=' or '=' (equal or no fixed relation). */
function relation(a: number | number[], b: number | number[]): '>' | '<' | '>=' | '<=' | '=' {
  const A = asList(a), B = asList(b)
  const minA = Math.min(...A), maxA = Math.max(...A), minB = Math.min(...B), maxB = Math.max(...B)
  if (minA > maxB + EPS) return '>'
  if (maxA < minB - EPS) return '<'
  if (Math.abs(maxA - minA) < EPS && Math.abs(maxB - minB) < EPS && Math.abs(minA - minB) < EPS) return '='
  if (minA >= maxB - EPS) return '>='
  if (maxA <= minB + EPS) return '<='
  return '='
}
/** The standard quadratic-equation option for x (from I) and y (from II). */
const rel = (x: number | number[], y: number | number[]) =>
  ({ '>': 'x > y', '<': 'x < y', '>=': 'x ≥ y', '<=': 'x ≤ y', '=': 'x = y or relationship cannot be established' })[relation(x, y)]
/** The standard quantity-comparison option. */
const qc = (q1: number | number[], q2: number | number[]) =>
  ({
    '>': 'Quantity I > Quantity II',
    '<': 'Quantity I < Quantity II',
    '>=': 'Quantity I ≥ Quantity II',
    '<=': 'Quantity I ≤ Quantity II',
    '=': 'Quantity I = Quantity II or relation cannot be established',
  })[relation(q1, q2)]
const nCr = (n: number, r: number): number => (r < 0 || r > n ? 0 : r === 0 || r === n ? 1 : (nCr(n - 1, r - 1) * n) / r)
const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1))
const HELPERS = { roots, rel, qc, nCr, fact }

const problems: string[] = []
const counts: Record<string, number> = {}
let total = 0

const files = readdirSync(RAW).filter((f) => f.endsWith('.json'))
const byExam = new Map<PyqExam, PyqQuestion[]>()

for (const file of files) {
  const exam = file.replace(/(\..*)?\.json$/, '') as PyqExam
  if (!PYQ_EXAM_IDS.includes(exam)) {
    problems.push(`${file}: file name is not an exam id (${PYQ_EXAM_IDS.join(', ')})`)
    continue
  }
  let raws: Raw[]
  try {
    raws = JSON.parse(readFileSync(join(RAW, file), 'utf8'))
  } catch (e) {
    problems.push(`${file}: not valid JSON (${(e as Error).message})`)
    continue
  }
  const list = byExam.get(exam) ?? []
  const seen = new Set(list.map((q) => q.id))
  raws.forEach((r, i) => {
    const where = `${file} #${i + 1}`
    const bad = (msg: string) => problems.push(`${where}: ${msg} — ${String(r.q).slice(0, 70)}`)
    if (r.stage !== 'prelims' && r.stage !== 'mains') return bad(`stage "${r.stage}"`)
    if (!Number.isInteger(r.year) || r.year < 2010 || r.year > 2026) return bad(`year ${r.year}`)
    if (!PYQ_TOPIC_IDS.includes(r.topic)) return bad(`topic "${r.topic}"`)
    if (typeof r.q !== 'string' || r.q.trim().length < 5) return bad('empty question')
    if (!Array.isArray(r.options) || r.options.length < 4 || r.options.length > 5) return bad('needs 4 or 5 options')
    if (r.options.some((o) => typeof o !== 'string' || !o.trim())) return bad('empty option')
    if (new Set(r.options.map(norm)).size !== r.options.length) return bad('duplicate options')
    if (!Number.isInteger(r.answer) || r.answer < 0 || r.answer >= r.options.length) return bad(`answer index ${r.answer}`)
    if (typeof r.solution !== 'string' || r.solution.trim().length < 10) return bad('no solution')
    if (r.table && (!Array.isArray(r.table.head) || !Array.isArray(r.table.rows) || r.table.rows.some((row) => row.length !== r.table!.head.length)))
      return bad('table rows do not match its header')
    if (typeof r.check !== 'string' || !r.check.trim()) return bad('no check expression')
    let value: unknown
    try {
      value = new Function(...Object.keys(HELPERS), `"use strict"; return (${r.check});`)(...Object.values(HELPERS))
    } catch (e) {
      return bad(`check throws: ${(e as Error).message}`)
    }
    if (!matches(value, r.options[r.answer])) {
      const other = r.options.findIndex((o) => matches(value, o))
      return bad(`check gives ${JSON.stringify(value)} but answer is "${r.options[r.answer]}"${other >= 0 ? ` (option ${other + 1} matches)` : ''}`)
    }
    const hits = r.options.filter((o) => matches(value, o)).length
    if (hits > 1) return bad(`check ${JSON.stringify(value)} matches ${hits} options`)

    const id = `${exam}-${createHash('sha1').update(`${r.stage}|${r.year}|${norm(r.passage ?? '')}|${norm(r.q)}`).digest('hex').slice(0, 10)}`
    if (seen.has(id)) return bad('duplicate question')
    seen.add(id)
    const q: PyqQuestion = {
      id,
      exam,
      stage: r.stage,
      year: r.year,
      ...(r.shift ? { shift: r.shift } : {}),
      topic: r.topic,
      ...(r.passage ? { passage: r.passage } : {}),
      ...(r.table ? { table: r.table } : {}),
      ...(r.set ? { set: `${exam}-${r.year}-${r.set}` } : {}),
      q: r.q.trim(),
      options: r.options.map((o) => o.trim()),
      answer: r.answer,
      solution: r.solution.trim(),
    }
    list.push(q)
  })
  byExam.set(exam, list)
}

for (const [exam, list] of byExam) {
  list.sort((a, b) => b.year - a.year || a.stage.localeCompare(b.stage) || PYQ_TOPIC_IDS.indexOf(a.topic) - PYQ_TOPIC_IDS.indexOf(b.topic))
  counts[exam] = list.length
  total += list.length
  if (!dry) {
    mkdirSync(OUT, { recursive: true })
    writeFileSync(join(OUT, `${exam}.json`), JSON.stringify(list) + '\n')
  }
}

console.log(Object.entries(counts).map(([e, n]) => `${e}: ${n}`).join('\n'))
console.log(`total: ${total}${dry ? ' (dry run, nothing written)' : ''}`)
if (problems.length) {
  console.log(`\n${problems.length} problem(s), these questions were left out:`)
  for (const p of problems) console.log('  ' + p)
  process.exitCode = 1
}
