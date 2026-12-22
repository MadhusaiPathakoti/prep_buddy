// The General Awareness "Previous Year Questions" bank: GA / banking awareness / current affairs questions recalled from
// SBI, IBPS and IBPS RRB PO / Clerk papers, tagged by exam, stage, year and topic. Source files are
// scripts/ga-pyq/raw/<exam>.json; `npm run build:ga-pyq` checks every question (and that a second, blind answering of it
// agreed with the key) and writes src/data/gaPyq/<exam>.json, which the pages load per exam.
//
// Prelims of all six exams have no General Awareness section (only English, Reasoning and Quant), so every question here is
// from a Mains paper.

export type GaExam = 'sbi-po' | 'sbi-clerk' | 'ibps-po' | 'ibps-clerk' | 'rrb-po' | 'rrb-clerk'
export type GaStage = 'mains'

export interface GaQuestion {
  /** Stable id: exam + a hash of the question text. */
  id: string
  exam: GaExam
  stage: GaStage
  /** Calendar year the paper was held. */
  year: number
  /** The sitting when known, e.g. "Nov" or "Shift 2". */
  shift?: string
  topic: string
  q: string
  /** Four or five options in the paper's order (some refer to each other, so they are never shuffled). */
  options: string[]
  answer: number
  /** Why the answer is right; lines starting with "• " are bullets. */
  explain: string
  /** For facts that change (office holders, rates, rankings): "as at Oct 2019" — the key is right for that date. */
  asOf?: string
}

export interface GaExamInfo {
  id: GaExam
  label: string
  short: string
  icon: string
}

export const GA_EXAMS: GaExamInfo[] = [
  { id: 'sbi-po', label: 'SBI PO', short: 'SBI PO', icon: '🏦' },
  { id: 'sbi-clerk', label: 'SBI Clerk (Junior Associate)', short: 'SBI Clerk', icon: '🧾' },
  { id: 'ibps-po', label: 'IBPS PO', short: 'IBPS PO', icon: '🏛️' },
  { id: 'ibps-clerk', label: 'IBPS Clerk', short: 'IBPS Clerk', icon: '📋' },
  { id: 'rrb-po', label: 'IBPS RRB PO (Officer Scale I)', short: 'RRB PO', icon: '🌾' },
  { id: 'rrb-clerk', label: 'IBPS RRB Clerk (Office Assistant)', short: 'RRB Clerk', icon: '🚜' },
]

export const GA_EXAM_IDS = GA_EXAMS.map((e) => e.id)
export const isGaExam = (s: string | undefined | null): s is GaExam => !!s && (GA_EXAM_IDS as string[]).includes(s)
export const gaExamInfo = (id: GaExam): GaExamInfo => GA_EXAMS.find((e) => e.id === id)!

export interface GaTopic {
  id: string
  label: string
  icon: string
  group: 'banking' | 'current' | 'static'
}

export const GA_TOPICS: GaTopic[] = [
  { id: 'rbi', label: 'RBI & Monetary Policy', icon: '🏛️', group: 'banking' },
  { id: 'banks', label: 'Banks & NBFCs', icon: '🏦', group: 'banking' },
  { id: 'digital', label: 'Digital Banking & Payments', icon: '📲', group: 'banking' },
  { id: 'markets', label: 'Capital Markets & SEBI', icon: '📈', group: 'banking' },
  { id: 'insurance', label: 'Insurance & Pension', icon: '🛡️', group: 'banking' },
  { id: 'terms', label: 'Banking Terms', icon: '📖', group: 'banking' },
  { id: 'intlfin', label: 'World Financial Bodies', icon: '🌐', group: 'banking' },
  { id: 'schemes', label: 'Government Schemes', icon: '🇮🇳', group: 'current' },
  { id: 'economy', label: 'Economy, Budget & Indices', icon: '📊', group: 'current' },
  { id: 'appointments', label: 'Appointments & People', icon: '👔', group: 'current' },
  { id: 'awards', label: 'Awards & Books', icon: '🏆', group: 'current' },
  { id: 'sports', label: 'Sports', icon: '🏅', group: 'current' },
  { id: 'defence', label: 'Defence', icon: '🪖', group: 'current' },
  { id: 'science', label: 'Science & Technology', icon: '🚀', group: 'current' },
  { id: 'environment', label: 'Environment & Energy', icon: '🌿', group: 'current' },
  { id: 'national', label: 'National & States', icon: '🗺️', group: 'current' },
  { id: 'world', label: 'World Affairs', icon: '🌍', group: 'current' },
  { id: 'static', label: 'Static GK', icon: '📌', group: 'static' },
]

export const GA_TOPIC_IDS = GA_TOPICS.map((t) => t.id)
export const GA_GROUPS: { id: GaTopic['group']; label: string }[] = [
  { id: 'banking', label: 'Banking & finance' },
  { id: 'current', label: 'Current affairs' },
  { id: 'static', label: 'Static GK' },
]
export const gaTopic = (id: string): GaTopic => GA_TOPICS.find((t) => t.id === id) ?? GA_TOPICS[GA_TOPICS.length - 1]

/** "SBI PO Mains 2019 (Nov)" */
export function gaPaperName(q: Pick<GaQuestion, 'exam' | 'stage' | 'year' | 'shift'>): string {
  return `${gaExamInfo(q.exam).short} Mains ${q.year}${q.shift ? ` (${q.shift})` : ''}`
}
