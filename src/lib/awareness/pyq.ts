// "Previous year questions" of Banking Awareness: the exam bank's questions recalled from past papers (src: 'pyq'), shown
// with their exam and year. Favourites and learnt marks are the exam bank's own, so a star here is a star there too.
// The screens are src/pages/awareness/pyq/*.
import { topicOf, type ExamQuestion } from './examBank'

export const PYQ_PATH = '/general-awareness/banking/previous-year'
export const PYQ_GAME_ID = 'banking-pyq-practice'

export interface PyqExam {
  id: string
  /** As it starts the paper label, e.g. "IBPS RRB PO". */
  name: string
  short: string
  icon: string
}

export const PYQ_EXAMS: PyqExam[] = [
  { id: 'sbi-po', name: 'SBI PO', short: 'SBI PO', icon: '🏛️' },
  { id: 'sbi-clerk', name: 'SBI Clerk', short: 'SBI Clerk', icon: '🏦' },
  { id: 'ibps-po', name: 'IBPS PO', short: 'IBPS PO', icon: '🎯' },
  { id: 'ibps-clerk', name: 'IBPS Clerk', short: 'IBPS Clerk', icon: '🧾' },
  { id: 'rrb-po', name: 'IBPS RRB PO', short: 'RRB PO', icon: '🌾' },
  { id: 'rrb-clerk', name: 'IBPS RRB Clerk', short: 'RRB Clerk', icon: '🚜' },
]

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'June', 'July', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec']
const LABEL = /^(SBI|IBPS RRB|IBPS) (PO|Clerk) (Prelims|Mains)(?: ([A-Za-z]+))? (\d{4})$/

export interface Paper {
  /** The full label, e.g. "SBI PO Mains Sept 2025". */
  label: string
  exam: PyqExam
  stage: 'Prelims' | 'Mains'
  year: number
  /** 1–12, or 0 when the label gives no month. */
  month: number
  /** "Sept 2025" or "2019". */
  when: string
}

const papers = new Map<string, Paper | null>()

/** The paper a label names, or null if it is not one of the six exams. */
export function paperOf(label: string | undefined): Paper | null {
  if (!label) return null
  if (!papers.has(label)) {
    const m = LABEL.exec(label)
    const exam = m && PYQ_EXAMS.find((e) => e.name === `${m[1]} ${m[2]}`)
    papers.set(
      label,
      m && exam ? { label, exam, stage: m[3] as Paper['stage'], year: Number(m[5]), month: m[4] ? MONTHS.indexOf(m[4]) + 1 : 0, when: m[4] ? `${m[4]} ${m[5]}` : m[5] } : null,
    )
  }
  return papers.get(label) ?? null
}

export const isPyq = (q: ExamQuestion) => q.src === 'pyq' && paperOf(q.exam) !== null

/** Newest paper first; within a date, in the order of PYQ_EXAMS. */
export function comparePapers(a: Paper, b: Paper): number {
  return b.year - a.year || (b.month || 6.5) - (a.month || 6.5) || PYQ_EXAMS.indexOf(a.exam) - PYQ_EXAMS.indexOf(b.exam)
}

/** Every paper that has questions, newest first, with its question count. */
export function listPapers(qs: readonly ExamQuestion[]): { paper: Paper; count: number }[] {
  const counts = new Map<string, number>()
  for (const q of qs) counts.set(q.exam!, (counts.get(q.exam!) ?? 0) + 1)
  return [...counts]
    .map(([label, count]) => ({ paper: paperOf(label)!, count }))
    .filter((p) => p.paper)
    .sort((a, b) => comparePapers(a.paper, b.paper))
}

export interface PyqFilter {
  /** A PYQ_EXAMS id. */
  exam: string
  year: string
  /** A paper label. */
  paper: string
  /** A topic id, or "banking" / "general" for a whole group. */
  topic: string
}

export const EMPTY_FILTER: PyqFilter = { exam: '', year: '', paper: '', topic: '' }

export function filterFromParams(params: URLSearchParams): PyqFilter {
  return { exam: params.get('exam') ?? '', year: params.get('year') ?? '', paper: params.get('paper') ?? '', topic: params.get('topic') ?? '' }
}

export function matchesFilter(q: ExamQuestion, f: PyqFilter): boolean {
  const p = paperOf(q.exam)
  if (!p) return false
  return (
    (!f.exam || p.exam.id === f.exam) &&
    (!f.year || String(p.year) === f.year) &&
    (!f.paper || p.label === f.paper) &&
    (!f.topic || q.topic === f.topic || topicOf(q.topic).group === f.topic)
  )
}

/** The filter as URL parameters, leaving out empty ones (extra entries are added as they are). */
export function filterQuery(f: PyqFilter, extra: Record<string, string | null | undefined> = {}): string {
  const all: Record<string, string | null | undefined> = { ...f, ...extra }
  const out = new URLSearchParams()
  for (const [k, v] of Object.entries(all)) if (v) out.set(k, v)
  const s = out.toString()
  return s ? `?${s}` : ''
}
