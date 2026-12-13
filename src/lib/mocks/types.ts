// Shared contract for the Mocks module. Quant/Reasoning generators (deterministic, code-verified) and
// the English pipeline (Gemini + independent verification) all produce `Group`s of `QuestionDraft`s;
// the paper composer (compose.ts) turns those into a `MockPaper` the test engine runs.

/**
 * One id per real paper: 4 exams (SBI PO, SBI Clerk, IBPS PO, IBPS RRB) x 2 stages (prelims, mains).
 * 'po' and 'clerk' are the ids of the single prelims mocks that predate the split; they only occur in
 * attempts saved on a device before then (and 'po' in the Daily Dose papers), and map to the SBI/IBPS PO and Clerk prelims.
 */
export type MockExamId = 'sbi-po-pre' | 'sbi-po-mains' | 'sbi-clerk-pre' | 'sbi-clerk-mains' | 'ibps-po-pre' | 'ibps-po-mains' | 'ibps-rrb-pre' | 'ibps-rrb-mains' | 'po' | 'clerk'
/** hard = PO-level English/prelims generators, medium = Clerk-level. */
export type MockDifficulty = 'medium' | 'hard'
/** 'di' = a separate Data Analysis & Interpretation section (Mains); 'awareness' = General / Economy / Banking Awareness; 'computer' = Computer Knowledge (RRB Mains). */
export type MockSectionId = 'quant' | 'reasoning' | 'english' | 'di' | 'awareness' | 'computer'

export type QuantTopicId =
  | 'simplification'
  | 'approximation'
  | 'wrong-number-series'
  | 'missing-number-series'
  | 'quadratic-equations'
  | 'quantity-comparison'
  | 'di-table'
  | 'di-bar'
  | 'di-pie'
  | 'di-line'
  | 'di-caselet'
  | 'percentage'
  | 'profit-loss'
  | 'ratio-partnership'
  | 'ages-averages'
  | 'interest'
  | 'time-work'
  | 'speed-distance'
  | 'mixture-alligation'
  | 'mensuration'
  | 'probability-pnc'
  | 'number-system'

export type ReasoningTopicId =
  | 'seating-linear'
  | 'seating-circular'
  | 'puzzle-floor'
  | 'puzzle-schedule'
  | 'puzzle-box'
  | 'puzzle-comparison'
  | 'syllogism'
  | 'inequality'
  | 'blood-relation'
  | 'direction-distance'
  | 'coding-decoding'
  | 'sentence-coding'
  | 'alphanumeric-series'
  | 'order-ranking'
  | 'reasoning-misc'

export type EnglishTopicId =
  | 'rc'
  | 'cloze'
  | 'error-detection'
  | 'para-jumble'
  | 'fillers'
  | 'word-swap'
  | 'phrase-replacement'
  | 'match-column'

/** English topics that exist only in the Daily Dose paper (built from the word banks, not the mock pipeline). */
export type DailyEnglishTopicId = 'vocab-quiz' | 'idioms' | 'phrasal-verbs' | 'one-word'

/** Mains-only topics drawn from the General Awareness question banks (Static GK pools the four static books). */
export type AwarenessTopicId = 'banking-awareness' | 'static-gk' | 'computer-aptitude'

export type MockTopicId = QuantTopicId | ReasoningTopicId | EnglishTopicId | DailyEnglishTopicId | AwarenessTopicId

/** One block of shared content shown beside a question (RC passage, DI table/chart, puzzle statement…). */
export type StimulusPart =
  | { kind: 'text'; heading?: string; paragraphs: string[] }
  | { kind: 'table'; heading?: string; columns: string[]; rows: (string | number)[][]; note?: string }
  | { kind: 'bar'; heading?: string; categories: string[]; series: { name: string; values: number[] }[]; unit?: string; stacked?: boolean }
  | { kind: 'line'; heading?: string; categories: string[]; series: { name: string; values: number[] }[]; unit?: string }
  /** Radar / spider chart: one spoke per category, one closed polygon per series (same data shape as a line graph). */
  | { kind: 'radar'; heading?: string; categories: string[]; series: { name: string; values: number[] }[]; unit?: string }
  | { kind: 'pie'; heading?: string; slices: { label: string; value: number }[]; unit?: string }

export interface Stimulus {
  /** Direction line shown above the content, e.g. "Study the following information carefully and answer the questions given below:". */
  directions?: string
  parts: StimulusPart[]
  /**
   * Result-analysis only (never shown during the test, never used to tell two sets apart): the given data
   * re-expressed as complete tables, including derived columns/rows (e.g. literate and illiterate people
   * worked out from population and % literate), so a student can see every number the solution uses.
   */
  workings?: StimulusPart[]
}

/** A question as produced by a generator, before the composer assigns ids/sections. */
export interface QuestionDraft {
  topic: MockTopicId
  /** Plain text (newlines preserved). Keep to Latin-1 plus: − √ ≤ ≥ ≠ ₹ → ∴ (the PDF writer maps these). */
  stem: string
  /** Always exactly 5 distinct options (A–E), as in the real SBI/IBPS papers. */
  options: string[]
  /** 0-based index of the single correct option. */
  answer: number
  /** Short worked solution / reasoning, shown in the solution analysis. */
  explanation: string
}

/** Questions sharing one stimulus (a set), or a single stand-alone question (no stimulus). */
export interface Group {
  stimulus?: Stimulus
  questions: QuestionDraft[]
}

export type TopicGenerator = (rng: import('./rng').Rng, difficulty: MockDifficulty, count: number) => Group[]

/** A question inside a composed paper. */
export interface MockQuestion extends QuestionDraft {
  /** Unique within the paper, e.g. "q-17". */
  id: string
  section: MockSectionId
  /** Present when the question belongs to a set; key into MockPaper.sets. */
  setId?: string
}

export interface MockSection {
  id: MockSectionId
  name: string
  /** Seconds. */
  durationSec: number
  questionIds: string[]
  /** Marks for a correct answer in this section; falls back to MockPaper.marksPerQuestion (Mains sections carry unequal marks, e.g. 60 marks over 40 questions). */
  marksPerQuestion?: number
  /** Marks lost for a wrong answer in this section (one quarter of its marks per question); falls back to MockPaper.negativeMarks. */
  negativeMarks?: number
}

/** 'daily' = the Daily Dose practice paper: one fixed paper per section per day, no time limit. */
export type MockKind = 'full' | 'sectional' | 'topic' | 'daily'

export interface MockPaper {
  id: string
  exam: MockExamId
  kind: MockKind
  title: string
  difficulty: MockDifficulty
  createdAt: string
  /** true: each section has its own timer and can't be revisited (real exam behaviour). false: one overall timer. */
  sectionLocked: boolean
  /** Overall duration in seconds (sum of sections when sectionLocked). */
  totalDurationSec: number
  /** Default marks per question and penalty; a section can override both (see MockSection). */
  marksPerQuestion: number
  negativeMarks: number
  sections: MockSection[]
  questions: MockQuestion[]
  sets: Record<string, Stimulus>
  /** Daily Dose papers only: which day and section this paper belongs to. */
  daily?: { dateKey: string; section: MockSectionId; /** Bumped when the daily plan changes, so stale cached papers are rebuilt. */ version?: number }
}

export interface TopicInfo {
  id: MockTopicId
  section: MockSectionId
  label: string
  /** Short description shown on the topic picker. */
  blurb: string
  /** Not offered in the Mocks topic picker (used by the Daily Dose only). */
  dailyOnly?: boolean
}
