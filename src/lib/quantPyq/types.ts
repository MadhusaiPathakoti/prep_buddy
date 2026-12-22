// The Quant "Previous Year Questions" bank: questions from SBI, IBPS and IBPS RRB PO / Clerk papers, tagged by exam, stage,
// year and topic. Source files are scripts/quant-pyq/raw/<exam>.json; `npm run build:pyq` checks every answer key and writes
// src/data/quantPyq/<exam>.json, which the pages load per exam.

export type PyqExam = 'sbi-po' | 'sbi-clerk' | 'ibps-po' | 'ibps-clerk' | 'rrb-po' | 'rrb-clerk'
export type PyqStage = 'prelims' | 'mains'

export interface PyqTable {
  caption?: string
  head: string[]
  rows: (string | number)[][]
}

export interface PyqQuestion {
  /** Stable id: exam + a hash of the question text. */
  id: string
  exam: PyqExam
  stage: PyqStage
  year: number
  /** The sitting when known, e.g. "Nov 2023" or "Shift 2". */
  shift?: string
  topic: string
  /** Shared data for a DI or caselet set; every question of a set carries the same text and table. */
  passage?: string
  table?: PyqTable
  /** Set id, shared by the questions that use the same passage / table. */
  set?: string
  q: string
  options: string[]
  answer: number
  /** Step-by-step solution: one step per line, "• " lines are bullets, a line starting "Shortcut:" is highlighted. */
  solution: string
}

export interface PyqExamInfo {
  id: PyqExam
  label: string
  short: string
  body: 'SBI' | 'IBPS' | 'IBPS RRB'
  icon: string
}

export const PYQ_EXAMS: PyqExamInfo[] = [
  { id: 'sbi-po', label: 'SBI PO', short: 'SBI PO', body: 'SBI', icon: '🏦' },
  { id: 'sbi-clerk', label: 'SBI Clerk', short: 'SBI Clerk', body: 'SBI', icon: '🧾' },
  { id: 'ibps-po', label: 'IBPS PO', short: 'IBPS PO', body: 'IBPS', icon: '🏛️' },
  { id: 'ibps-clerk', label: 'IBPS Clerk', short: 'IBPS Clerk', body: 'IBPS', icon: '📋' },
  { id: 'rrb-po', label: 'IBPS RRB PO (Officer Scale I)', short: 'RRB PO', body: 'IBPS RRB', icon: '🌾' },
  { id: 'rrb-clerk', label: 'IBPS RRB Clerk (Office Assistant)', short: 'RRB Clerk', body: 'IBPS RRB', icon: '🚜' },
]

export const PYQ_EXAM_IDS = PYQ_EXAMS.map((e) => e.id)
export const isPyqExam = (s: string | undefined | null): s is PyqExam => !!s && (PYQ_EXAM_IDS as string[]).includes(s)
export const examInfo = (id: PyqExam): PyqExamInfo => PYQ_EXAMS.find((e) => e.id === id)!

export interface PyqTopic {
  id: string
  label: string
  group: 'calc' | 'di' | 'arith'
}

export const PYQ_TOPICS: PyqTopic[] = [
  { id: 'simplification', label: 'Simplification', group: 'calc' },
  { id: 'approximation', label: 'Approximation', group: 'calc' },
  { id: 'missing-series', label: 'Missing Number Series', group: 'calc' },
  { id: 'wrong-series', label: 'Wrong Number Series', group: 'calc' },
  { id: 'quadratic', label: 'Quadratic Equations', group: 'calc' },
  { id: 'quantity-comparison', label: 'Quantity Comparison', group: 'calc' },
  { id: 'data-sufficiency', label: 'Data Sufficiency', group: 'calc' },
  { id: 'di', label: 'Data Interpretation', group: 'di' },
  { id: 'caselet', label: 'Caselet DI', group: 'di' },
  { id: 'number-system', label: 'Number System', group: 'arith' },
  { id: 'percentage', label: 'Percentage', group: 'arith' },
  { id: 'profit-loss', label: 'Profit & Loss', group: 'arith' },
  { id: 'si-ci', label: 'Simple & Compound Interest', group: 'arith' },
  { id: 'ratio', label: 'Ratio, Proportion & Partnership', group: 'arith' },
  { id: 'average-age', label: 'Average & Ages', group: 'arith' },
  { id: 'time-work', label: 'Time & Work, Pipes', group: 'arith' },
  { id: 'speed-distance', label: 'Speed, Trains & Boats', group: 'arith' },
  { id: 'mixture', label: 'Mixture & Alligation', group: 'arith' },
  { id: 'mensuration', label: 'Mensuration', group: 'arith' },
  { id: 'probability', label: 'Probability', group: 'arith' },
  { id: 'pnc', label: 'Permutation & Combination', group: 'arith' },
]

export const PYQ_TOPIC_IDS = PYQ_TOPICS.map((t) => t.id)
export const topicLabel = (id: string) => PYQ_TOPICS.find((t) => t.id === id)?.label ?? id

/** "SBI PO Prelims 2019 (Shift 2)" */
export function paperName(q: Pick<PyqQuestion, 'exam' | 'stage' | 'year' | 'shift'>): string {
  const stage = q.stage === 'prelims' ? 'Prelims' : 'Mains'
  return `${examInfo(q.exam).short} ${stage} ${q.year}${q.shift ? ` (${q.shift})` : ''}`
}
