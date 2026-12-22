// Builds the General Awareness Previous Year Questions bank: reads scripts/ga-pyq/raw/<exam>.json, checks every question
// and writes src/data/gaPyq/<exam>.json.
//
//   npm run build:ga-pyq              build and report
//   npm run build:ga-pyq -- --dry     only check
//   npm run build:ga-pyq -- --blind   also write scripts/ga-pyq/blind/<exam>.json: the questions without their keys, for a
//                                     second, independent answering (its answers go in scripts/ga-pyq/verify/<exam>.json)
//
// A GA answer cannot be computed, so the guard against a wrong key is a blind second answering: verify/<exam>.json maps a
// question id to the option text the checker chose without seeing the key ({ "ga-…": { "pick": "…" } }). A question is
// published only when that pick equals the keyed option. A disagreement is resolved by looking the fact up and fixing the
// key (or the checker's pick, with a "resolved" note saying why). Editing a question's text or options changes its id, so
// an edited question has to be checked again.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gaId, normText } from './build-id'
import { GA_EXAM_IDS, GA_TOPIC_IDS, gaPaperName, type GaExam, type GaQuestion } from '../../src/lib/gaPyq/types'

const here = dirname(fileURLToPath(import.meta.url))
const RAW = join(here, 'raw')
const VERIFY = join(here, 'verify')
const BLIND = join(here, 'blind')
const OUT = join(here, '..', '..', 'src', 'data', 'gaPyq')
const dry = process.argv.includes('--dry')
const blind = process.argv.includes('--blind')
const verbose = process.argv.includes('--verbose')

type Raw = Omit<GaQuestion, 'id' | 'exam'> & { exam?: string }
interface Check {
  pick: string
  resolved?: string
}

/** For the duplicate-option check: like normText but keeps + and - (so "BBB" and "BBB-" differ). */
const optionKey = (s: string) => s.normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim()

const problems: string[] = []
const unverified: string[] = []
const disagreed: string[] = []
let published = 0

const files = readdirSync(RAW).filter((f) => f.endsWith('.json'))
if (!dry) mkdirSync(OUT, { recursive: true })
if (blind) mkdirSync(BLIND, { recursive: true })

for (const file of files) {
  const exam = file.replace(/\.json$/, '') as GaExam
  if (!GA_EXAM_IDS.includes(exam)) {
    problems.push(`${file}: unknown exam`)
    continue
  }
  let raws: Raw[]
  try {
    raws = JSON.parse(readFileSync(join(RAW, file), 'utf8'))
  } catch (e) {
    problems.push(`${file}: not valid JSON (${(e as Error).message})`)
    continue
  }
  const checksPath = join(VERIFY, file)
  const checks: Record<string, Check> = existsSync(checksPath) ? JSON.parse(readFileSync(checksPath, 'utf8')) : {}
  const seen = new Map<string, string>()
  const out: GaQuestion[] = []
  const blindList: { id: string; paper: string; q: string; options: string[] }[] = []

  raws.forEach((r, i) => {
    const where = `${file} #${i + 1}`
    const bad = (msg: string) => problems.push(`${where}: ${msg}${r?.q ? ` — "${String(r.q).slice(0, 60)}"` : ''}`)
    if (!r || typeof r !== 'object') return bad('not an object')
    if (r.stage !== 'mains') return bad('stage must be "mains" (prelims papers have no GA section)')
    if (!Number.isInteger(r.year) || r.year < 2016 || r.year > 2026) return bad(`year ${r.year} outside 2016–2026`)
    if (r.shift !== undefined && (typeof r.shift !== 'string' || !r.shift.trim() || r.shift.length > 16)) return bad('bad shift')
    if (!GA_TOPIC_IDS.includes(r.topic)) return bad(`unknown topic "${r.topic}"`)
    if (typeof r.q !== 'string' || r.q.trim().length < 8) return bad('question text missing')
    if (!Array.isArray(r.options) || r.options.length < 4 || r.options.length > 5) return bad('needs 4 or 5 options')
    if (r.options.some((o) => typeof o !== 'string' || !o.trim())) return bad('empty option')
    if (new Set(r.options.map(optionKey)).size !== r.options.length) return bad('two options are the same')
    if (!Number.isInteger(r.answer) || r.answer < 0 || r.answer >= r.options.length) return bad('answer index out of range')
    if (typeof r.explain !== 'string' || r.explain.trim().length < 10) return bad('explanation missing')
    if (r.asOf !== undefined && (typeof r.asOf !== 'string' || !r.asOf.trim())) return bad('bad asOf')
    const dupKey = normText(r.q)
    if (seen.has(dupKey)) return bad(`same question as ${seen.get(dupKey)}`)
    seen.set(dupKey, where)

    const id = gaId(exam, r.q, r.options)
    const q: GaQuestion = {
      id,
      exam,
      stage: 'mains',
      year: r.year,
      ...(r.shift ? { shift: r.shift.trim() } : {}),
      topic: r.topic,
      q: r.q.trim(),
      options: r.options.map((o) => o.trim()),
      answer: r.answer,
      explain: r.explain.trim(),
      ...(r.asOf ? { asOf: r.asOf.trim() } : {}),
    }
    const check = checks[id]
    if (blind && !check) blindList.push({ id, paper: gaPaperName(q), q: q.q, options: q.options })
    if (!check) return void unverified.push(`${where} (${id})`)
    if (normText(check.pick) !== normText(q.options[q.answer])) {
      return void disagreed.push(`${where} (${id}): key "${q.options[q.answer]}" vs check "${check.pick}" — ${q.q.slice(0, 90)}`)
    }
    out.push(q)
  })

  out.sort((a, b) => b.year - a.year || (a.shift ?? '').localeCompare(b.shift ?? '') || a.topic.localeCompare(b.topic) || a.id.localeCompare(b.id))
  published += out.length
  if (!dry) writeFileSync(join(OUT, file), JSON.stringify(out))
  if (blind) writeFileSync(join(BLIND, file), '[\n' + blindList.map((b) => JSON.stringify(b)).join(',\n') + '\n]\n')
  const years = [...new Set(out.map((q) => q.year))].sort().join(', ')
  console.log(`${exam.padEnd(11)} ${String(out.length).padStart(4)} published of ${raws.length}   years: ${years || '—'}`)
}

const list = (title: string, items: string[]) => {
  if (!items.length) return
  console.log(`\n${title} (${items.length}):`)
  for (const p of verbose || items.length <= 40 ? items : items.slice(0, 40)) console.log('  ' + p)
  if (!verbose && items.length > 40) console.log(`  … and ${items.length - 40} more (--verbose to list all)`)
}
list('Problems — left out', problems)
list('Key and blind check disagree — left out', disagreed)
list('Not checked yet — left out', unverified)
console.log(`\n${published} questions published${dry ? ' (dry run, nothing written)' : ''}.`)
if (problems.length) process.exitCode = 1
