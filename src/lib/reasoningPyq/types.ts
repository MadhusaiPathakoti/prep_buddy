// The Reasoning "Previous Year Questions" bank: memory-based questions in the pattern of SBI, IBPS and IBPS RRB PO / Clerk
// papers, tagged by exam, stage, year and topic. Source files are scripts/reasoning-pyq/raw/<exam>.json;
// `npm run build:reasoning-pyq` re-solves every answer it can (puzzles by brute force, syllogisms with the solver engine,
// inequalities, series, directions…) and writes src/data/reasoningPyq/<exam>.json, which the pages load per exam.

export type RPyqExam = 'sbi-po' | 'sbi-clerk' | 'ibps-po' | 'ibps-clerk' | 'rrb-po' | 'rrb-clerk'
export type RPyqStage = 'prelims' | 'mains'

export interface RPyqQuestion {
  /** Stable id: exam + a hash of the question text. */
  id: string
  exam: RPyqExam
  stage: RPyqStage
  year: number
  /** The sitting when known, e.g. "Shift 2". */
  shift?: string
  topic: string
  /** Shared directions / puzzle text for a set; every question of the set carries the same passage. */
  passage?: string
  /** Set id, shared by the questions that use the same passage. */
  set?: string
  q: string
  options: string[]
  answer: number
  /** Step-by-step solution: one step per line, "• " lines are bullets, a line starting "Shortcut:" or "Tip:" is highlighted. */
  solution: string
  /** A final arrangement / table shown under the solution of a puzzle set (monospace). */
  grid?: string
}

export interface RPyqExamInfo {
  id: RPyqExam
  label: string
  short: string
  icon: string
}

export const RPYQ_EXAMS: RPyqExamInfo[] = [
  { id: 'sbi-po', label: 'SBI PO', short: 'SBI PO', icon: '🏦' },
  { id: 'sbi-clerk', label: 'SBI Clerk', short: 'SBI Clerk', icon: '🧾' },
  { id: 'ibps-po', label: 'IBPS PO', short: 'IBPS PO', icon: '🏛️' },
  { id: 'ibps-clerk', label: 'IBPS Clerk', short: 'IBPS Clerk', icon: '📋' },
  { id: 'rrb-po', label: 'IBPS RRB PO (Officer Scale I)', short: 'RRB PO', icon: '🌾' },
  { id: 'rrb-clerk', label: 'IBPS RRB Clerk (Office Assistant)', short: 'RRB Clerk', icon: '🚜' },
]

export const RPYQ_EXAM_IDS = RPYQ_EXAMS.map((e) => e.id)
export const isRPyqExam = (s: string | undefined | null): s is RPyqExam => !!s && (RPYQ_EXAM_IDS as string[]).includes(s)
export const rExamInfo = (id: RPyqExam): RPyqExamInfo => RPYQ_EXAMS.find((e) => e.id === id)!

export interface RPyqTopic {
  id: string
  label: string
  group: 'puzzle' | 'verbal' | 'logic' | 'mains'
}

export const RPYQ_TOPICS: RPyqTopic[] = [
  { id: 'seating-linear', label: 'Linear Seating', group: 'puzzle' },
  { id: 'seating-circular', label: 'Circular / Square Seating', group: 'puzzle' },
  { id: 'floor-puzzle', label: 'Floor & Flat Puzzle', group: 'puzzle' },
  { id: 'box-puzzle', label: 'Box / Stack Puzzle', group: 'puzzle' },
  { id: 'scheduling', label: 'Month / Day / Year Puzzle', group: 'puzzle' },
  { id: 'misc-puzzle', label: 'Category & Comparison Puzzle', group: 'puzzle' },
  { id: 'syllogism', label: 'Syllogism', group: 'logic' },
  { id: 'inequality', label: 'Inequality (Direct & Coded)', group: 'logic' },
  { id: 'blood-relation', label: 'Blood Relations', group: 'logic' },
  { id: 'direction', label: 'Direction & Distance', group: 'logic' },
  { id: 'order-ranking', label: 'Order & Ranking', group: 'logic' },
  { id: 'alphanumeric', label: 'Alphanumeric / Number Series', group: 'verbal' },
  { id: 'coding-decoding', label: 'Coding–Decoding', group: 'verbal' },
  { id: 'word-letter', label: 'Word, Letter & Number Based', group: 'verbal' },
  { id: 'input-output', label: 'Input–Output', group: 'mains' },
  { id: 'data-sufficiency', label: 'Data Sufficiency', group: 'mains' },
  { id: 'critical', label: 'Critical / Logical Reasoning', group: 'mains' },
]

export const RPYQ_TOPIC_IDS = RPYQ_TOPICS.map((t) => t.id)
export const rTopicLabel = (id: string) => RPYQ_TOPICS.find((t) => t.id === id)?.label ?? id

/** "SBI PO Prelims 2019 (Shift 2)" */
export function rPaperName(q: Pick<RPyqQuestion, 'exam' | 'stage' | 'year' | 'shift'>): string {
  const stage = q.stage === 'prelims' ? 'Prelims' : 'Mains'
  return `${rExamInfo(q.exam).short} ${stage} ${q.year}${q.shift ? ` (${q.shift})` : ''}`
}
