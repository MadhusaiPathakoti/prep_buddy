/**
 * Descriptive Writing (SBI PO Mains style). Plain data, no JSX. Model answers use "\n\n" between paragraphs and a
 * single "\n" for lines that belong together (an email's header lines, a letter's address block).
 */

export type DwType = 'email' | 'report' | 'precis' | 'situation' | 'essay' | 'letter'

export interface DwTypeInfo {
  type: DwType
  label: string
  icon: string
  /** Which exam pattern asks it: the newer 3-of-6 pattern, the older letter + essay pattern, or both. */
  pattern: 'new' | 'old'
  /** Typical word range to aim for. Exam prompts state their own limit; follow the prompt when it differs. */
  words: [number, number]
  /** Minutes to budget for one answer of this type in a 30-minute paper. */
  minutes: number
  marks: number
  blurb: string
}

export interface DwTask {
  id: string
  type: DwType
  title: string
  /** The question exactly as a candidate would read it. */
  prompt: string
  /** Passage to condense, for précis tasks only. */
  passage?: string
  /** Word range for this task; defaults to the type's range. */
  words?: [number, number]
  level: 'moderate' | 'hard'
  theme: 'banking' | 'economy' | 'technology' | 'social' | 'workplace' | 'environment' | 'governance'
  /** Set when the task is modelled on a reported previous-year question, e.g. "Based on SBI PO 2024". */
  basedOn?: string
  /** Content points a good answer should cover, in order. Used as the self-check list. */
  points: string[]
  /** A model answer that fits the word range. */
  model: string
  /** One exam-specific hint shown before writing. */
  tip?: string
}

export interface PyqEntry {
  year: number
  type: DwType
  /** Topic as reported by candidates (memory-based; SBI does not publish its descriptive papers). */
  topic: string
}
