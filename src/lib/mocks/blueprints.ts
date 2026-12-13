import { topicsOf } from './topics'
import type { MockDifficulty, MockExamId, MockSectionId, MockTopicId } from './types'

// Exam patterns and per-section topic mixes, one config per real paper: SBI PO, SBI Clerk, IBPS PO and
// IBPS RRB (Officer Scale-I and Office Assistant share one pattern), each as a Prelims mock and a Mains
// mock. Patterns follow the official notifications:
//   Prelims: sectional timing, 1 mark per question, 1/4 mark off for a wrong answer.
//     SBI PO 100Q/60min (English 40, Quant 30, Reasoning 30); SBI Clerk and IBPS PO 100Q/60min
//     (English 30, Quant 35, Reasoning 35); IBPS RRB 80Q/45min (Reasoning 40 in 25 min, Quant 40 in 20 min).
//   Mains: sectional timing and unequal marks (e.g. 60 marks over 40 questions); a wrong answer costs a
//     quarter of that question's marks. Mains-only sections are DI, General / Economy / Banking Awareness
//     and Computer, drawn from the Banking and Computer Awareness question banks.
// The topic mixes follow the shift-wise analyses of recent papers: puzzles/seating dominate Reasoning;
// DI + arithmetic + approximation/series dominate Quant; RC, cloze, error detection, para jumbles and
// fillers make up English. IBPS RRB Mains English is offered in English only (the paper also allows Hindi).
// The descriptive paper (letter and essay) of SBI PO / IBPS PO Mains is not part of these objective mocks.

export const MARKS_PER_QUESTION = 1
export const NEGATIVE_MARKS = 0.25
/** A wrong answer costs this fraction of the marks the question carries. */
export const NEGATIVE_FRACTION = 0.25

export const ARITHMETIC_POOL: MockTopicId[] = [
  'percentage',
  'profit-loss',
  'ratio-partnership',
  'ages-averages',
  'interest',
  'time-work',
  'speed-distance',
  'mixture-alligation',
  'mensuration',
  'probability-pnc',
  'number-system',
]

export interface BlueprintEntry {
  /** Topics this slice of the paper draws from. */
  topics: MockTopicId[]
  count: number
  /** 'one': the whole slice comes from one topic picked at random from the pool (sets). 'spread': split across the pool. */
  mode: 'one' | 'spread'
}

export interface SectionBlueprint {
  id: MockSectionId
  name: string
  durationSec: number
  entries: BlueprintEntry[]
  /** Total marks of the section when it is not one mark per question (Mains); marks per question = marks / question count. */
  marks?: number
}

/** How hard the generated Quant / Reasoning questions are, per question family. Non-DI Quant and non-puzzle Reasoning are always Mains-level. */
export interface ExamLevel {
  /** DI sets: the prelims-style generators, or the Mains-level ones (multi-step, indirect data). */
  di: 'prelims' | 'mains'
  /** Seating and puzzles: prelims-style, medium (Mains engine with fewer attributes and clues) or full Mains. */
  puzzle: 'prelims' | 'medium' | 'mains'
}

export type ExamFamilyId = 'sbi-po' | 'sbi-clerk' | 'ibps-po' | 'ibps-rrb'
export type ExamStage = 'pre' | 'mains'

/** The eight current exam ids ('po' and 'clerk' only exist on mocks saved before the split). */
export type CurrentExamId = Exclude<MockExamId, 'po' | 'clerk'>

export interface ExamConfig {
  id: CurrentExamId
  family: ExamFamilyId
  stage: ExamStage
  /** e.g. "SBI PO Prelims". */
  name: string
  shortName: string
  /** English questions and the prelims-style generators are drawn at this level. */
  difficulty: MockDifficulty
  level: ExamLevel
  tagline: string
  sections: SectionBlueprint[]
}

const one = (topics: MockTopicId[] | MockTopicId, count: number): BlueprintEntry => ({ topics: Array.isArray(topics) ? topics : [topics], count, mode: 'one' })
const spread = (topics: MockTopicId[], count: number): BlueprintEntry => ({ topics, count, mode: 'spread' })

const MIN = 60

// ---- recipes shared by several papers ------------------------------------------------------------------------

const SEATING: MockTopicId[] = ['seating-linear', 'seating-circular']
const DI_SETS: MockTopicId[] = ['di-bar', 'di-line', 'di-pie', 'di-caselet']
const QUAD_QC: MockTopicId[] = ['quadratic-equations', 'quantity-comparison']

/** Mains English at 35 or 40 questions: passage-heavy, as in the Mains papers. */
const mainsEnglish = (n: 35 | 40): BlueprintEntry[] =>
  n === 40
    ? [one('rc', 10), one('cloze', 5), one('error-detection', 5), one('fillers', 5), one('para-jumble', 5), one('word-swap', 3), one('phrase-replacement', 4), one('match-column', 3)]
    : [one('rc', 10), one('cloze', 5), one('error-detection', 5), one('para-jumble', 5), one('fillers', 4), one('word-swap', 3), one('phrase-replacement', 3)]

const EXAM_LIST: ExamConfig[] = [
  // ======================================================================================== SBI PO
  {
    id: 'sbi-po-pre',
    family: 'sbi-po',
    stage: 'pre',
    name: 'SBI PO Prelims',
    shortName: 'SBI PO Pre',
    difficulty: 'hard',
    level: { di: 'prelims', puzzle: 'prelims' },
    tagline: '100 questions · 60 min · English 40, Quant 30, Reasoning 30. Mains-style arithmetic, series and logic with 8-person puzzles.',
    sections: [
      {
        id: 'english',
        name: 'English Language',
        durationSec: 20 * MIN,
        entries: [one('rc', 9), one('cloze', 6), one('word-swap', 4), one('error-detection', 6), one('para-jumble', 5), one('match-column', 2), one('phrase-replacement', 4), one('fillers', 4)],
      },
      {
        id: 'quant',
        name: 'Quantitative Aptitude',
        durationSec: 20 * MIN,
        entries: [one('di-table', 5), one(DI_SETS, 5), one('approximation', 5), spread(ARITHMETIC_POOL, 8), spread(QUAD_QC, 3), one('wrong-number-series', 4)],
      },
      {
        id: 'reasoning',
        name: 'Reasoning Ability',
        durationSec: 20 * MIN,
        entries: [one(SEATING, 5), one('puzzle-floor', 5), one(['puzzle-schedule', 'puzzle-box'], 5), one('blood-relation', 3), one('syllogism', 3), one('direction-distance', 3), one('inequality', 3), one('order-ranking', 3)],
      },
    ],
  },
  {
    id: 'sbi-po-mains',
    family: 'sbi-po',
    stage: 'mains',
    name: 'SBI PO Mains',
    shortName: 'SBI PO Mains',
    difficulty: 'hard',
    level: { di: 'mains', puzzle: 'mains' },
    tagline: '170 questions · 3 hours · 200 marks. Reasoning & Computer, DI, Banking Awareness and English, each with its own clock.',
    sections: [
      {
        id: 'reasoning',
        name: 'Reasoning & Computer Aptitude',
        durationSec: 60 * MIN,
        marks: 60,
        entries: [one(SEATING, 5), one('puzzle-floor', 5), one('puzzle-schedule', 5), one('puzzle-box', 5), one('syllogism', 3), one('inequality', 2), one('order-ranking', 3), one('reasoning-misc', 3), one('computer-aptitude', 9)],
      },
      {
        id: 'di',
        name: 'Data Analysis & Interpretation',
        durationSec: 45 * MIN,
        marks: 60,
        entries: [one('di-table', 5), one('di-bar', 5), one('di-line', 5), one('di-pie', 5), one('di-caselet', 5), one(['di-table', 'di-bar'], 5)],
      },
      { id: 'awareness', name: 'General / Economy / Banking Awareness', durationSec: 45 * MIN, marks: 60, entries: [one('banking-awareness', 40), one('static-gk', 20)] },
      { id: 'english', name: 'English Language', durationSec: 30 * MIN, marks: 20, entries: mainsEnglish(40) },
    ],
  },

  // ======================================================================================== SBI Clerk
  {
    id: 'sbi-clerk-pre',
    family: 'sbi-clerk',
    stage: 'pre',
    name: 'SBI Clerk Prelims',
    shortName: 'SBI Clerk Pre',
    difficulty: 'medium',
    level: { di: 'prelims', puzzle: 'prelims' },
    tagline: '100 questions · 60 min · English 30, Numerical 35, Reasoning 35. Simplification-heavy Quant, direct data and 7–8 person puzzles.',
    sections: [
      {
        id: 'english',
        name: 'English Language',
        durationSec: 20 * MIN,
        entries: [one('rc', 9), one('word-swap', 3), one('fillers', 5), one('error-detection', 5), one('para-jumble', 5), one('phrase-replacement', 3)],
      },
      {
        id: 'quant',
        name: 'Numerical Ability',
        durationSec: 20 * MIN,
        entries: [one('simplification', 8), one('approximation', 2), one('missing-number-series', 2), spread(ARITHMETIC_POOL, 13), one('di-table', 5), one('di-bar', 5)],
      },
      {
        id: 'reasoning',
        name: 'Reasoning Ability',
        durationSec: 20 * MIN,
        entries: [one(SEATING, 5), one('puzzle-floor', 5), one('puzzle-schedule', 5), one('puzzle-comparison', 3), one('alphanumeric-series', 5), one('syllogism', 3), one('sentence-coding', 5), one('coding-decoding', 2), one('reasoning-misc', 2)],
      },
    ],
  },
  {
    id: 'sbi-clerk-mains',
    family: 'sbi-clerk',
    stage: 'mains',
    name: 'SBI Clerk Mains',
    shortName: 'SBI Clerk Mains',
    difficulty: 'hard',
    level: { di: 'prelims', puzzle: 'medium' },
    tagline: '190 questions · 160 min · 200 marks. Awareness, English, Quant and Reasoning & Computer, each with its own clock.',
    sections: [
      { id: 'awareness', name: 'General / Financial Awareness', durationSec: 35 * MIN, marks: 50, entries: [one('banking-awareness', 35), one('static-gk', 15)] },
      { id: 'english', name: 'General English', durationSec: 35 * MIN, marks: 40, entries: mainsEnglish(40) },
      {
        id: 'quant',
        name: 'Quantitative Aptitude',
        durationSec: 45 * MIN,
        marks: 50,
        entries: [one('simplification', 6), one('approximation', 4), spread(QUAD_QC, 4), one(['wrong-number-series', 'missing-number-series'], 4), spread(ARITHMETIC_POOL, 17), one('di-table', 5), one(['di-bar', 'di-line'], 5), one(['di-pie', 'di-caselet'], 5)],
      },
      {
        id: 'reasoning',
        name: 'Reasoning Ability & Computer Aptitude',
        durationSec: 45 * MIN,
        marks: 60,
        entries: [
          one(SEATING, 5),
          one('puzzle-floor', 5),
          one('puzzle-schedule', 5),
          one('puzzle-box', 5),
          one('syllogism', 4),
          one('inequality', 3),
          one('blood-relation', 3),
          one('direction-distance', 2),
          one('coding-decoding', 2),
          one('order-ranking', 2),
          one('reasoning-misc', 2),
          one('computer-aptitude', 12),
        ],
      },
    ],
  },

  // ======================================================================================== IBPS PO
  {
    id: 'ibps-po-pre',
    family: 'ibps-po',
    stage: 'pre',
    name: 'IBPS PO Prelims',
    shortName: 'IBPS PO Pre',
    difficulty: 'hard',
    level: { di: 'prelims', puzzle: 'prelims' },
    tagline: '100 questions · 60 min · English 30, Quant 35, Reasoning 35. Indirect data, multi-step arithmetic and 8-person puzzles.',
    sections: [
      {
        id: 'english',
        name: 'English Language',
        durationSec: 20 * MIN,
        entries: [one('rc', 8), one('cloze', 5), one('word-swap', 3), one('error-detection', 4), one('para-jumble', 4), one('match-column', 2), one('phrase-replacement', 4)],
      },
      {
        id: 'quant',
        name: 'Quantitative Aptitude',
        durationSec: 20 * MIN,
        entries: [one('di-table', 5), one(DI_SETS, 5), one('approximation', 5), spread(ARITHMETIC_POOL, 12), spread(QUAD_QC, 4), one('wrong-number-series', 4)],
      },
      {
        id: 'reasoning',
        name: 'Reasoning Ability',
        durationSec: 20 * MIN,
        entries: [one(SEATING, 5), one('puzzle-floor', 5), one('puzzle-schedule', 5), one('puzzle-box', 5), one('puzzle-comparison', 3), one('blood-relation', 3), one('syllogism', 3), one('direction-distance', 3), one('reasoning-misc', 3)],
      },
    ],
  },
  {
    id: 'ibps-po-mains',
    family: 'ibps-po',
    stage: 'mains',
    name: 'IBPS PO Mains',
    shortName: 'IBPS PO Mains',
    difficulty: 'hard',
    level: { di: 'mains', puzzle: 'mains' },
    tagline: '155 questions · 3 hours · 200 marks. Reasoning & Computer, Banking Awareness, English and DI, each with its own clock.',
    sections: [
      {
        id: 'reasoning',
        name: 'Reasoning & Computer Aptitude',
        durationSec: 60 * MIN,
        marks: 60,
        entries: [one(SEATING, 5), one('puzzle-floor', 5), one('puzzle-schedule', 5), one('puzzle-box', 5), one('syllogism', 3), one('inequality', 3), one('blood-relation', 3), one('direction-distance', 2), one('reasoning-misc', 2), one('order-ranking', 2), one('computer-aptitude', 10)],
      },
      { id: 'awareness', name: 'General / Economy / Banking Awareness', durationSec: 35 * MIN, marks: 40, entries: [one('banking-awareness', 28), one('static-gk', 12)] },
      { id: 'english', name: 'English Language', durationSec: 40 * MIN, marks: 40, entries: mainsEnglish(35) },
      {
        id: 'di',
        name: 'Data Analysis & Interpretation',
        durationSec: 45 * MIN,
        marks: 60,
        entries: [one('di-table', 5), one('di-bar', 5), one('di-line', 5), one('di-pie', 5), one('di-caselet', 5), one(['di-table', 'di-bar'], 5), one(['di-pie', 'di-line'], 5)],
      },
    ],
  },

  // ======================================================================================== IBPS RRB (Officer Scale-I and Office Assistant)
  {
    id: 'ibps-rrb-pre',
    family: 'ibps-rrb',
    stage: 'pre',
    name: 'IBPS RRB Prelims',
    shortName: 'RRB Pre',
    difficulty: 'medium',
    level: { di: 'prelims', puzzle: 'prelims' },
    tagline: '80 questions · 45 min · Reasoning 40 (25 min), Numerical 40 (20 min). Officer Scale-I and Office Assistant.',
    sections: [
      {
        id: 'reasoning',
        name: 'Reasoning',
        durationSec: 25 * MIN,
        entries: [one(SEATING, 5), one('puzzle-floor', 5), one('puzzle-schedule', 5), one('syllogism', 4), one('inequality', 4), one('blood-relation', 3), one('direction-distance', 3), one('coding-decoding', 3), one('alphanumeric-series', 5), one('order-ranking', 3)],
      },
      {
        id: 'quant',
        name: 'Numerical Ability',
        durationSec: 20 * MIN,
        entries: [one('simplification', 8), one('approximation', 5), one('wrong-number-series', 5), spread(QUAD_QC, 5), spread(ARITHMETIC_POOL, 12), one('di-table', 5)],
      },
    ],
  },
  {
    id: 'ibps-rrb-mains',
    family: 'ibps-rrb',
    stage: 'mains',
    name: 'IBPS RRB Mains',
    shortName: 'RRB Mains',
    difficulty: 'medium',
    level: { di: 'prelims', puzzle: 'medium' },
    tagline: '200 questions · 120 min · 200 marks. Reasoning, Quant, Awareness, English and Computer Knowledge, each with its own clock.',
    sections: [
      {
        id: 'reasoning',
        name: 'Reasoning',
        durationSec: 30 * MIN,
        marks: 50,
        entries: [one(SEATING, 5), one('puzzle-floor', 5), one('puzzle-schedule', 5), one('puzzle-box', 5), one('syllogism', 4), one('inequality', 3), one('blood-relation', 3), one('direction-distance', 3), one('order-ranking', 3), one('coding-decoding', 2), one('reasoning-misc', 2)],
      },
      {
        id: 'quant',
        name: 'Numerical Ability',
        durationSec: 30 * MIN,
        marks: 50,
        entries: [one('simplification', 6), one('approximation', 4), one(['wrong-number-series', 'missing-number-series'], 5), spread(QUAD_QC, 5), spread(ARITHMETIC_POOL, 10), one('di-table', 5), one(['di-bar', 'di-line', 'di-pie'], 5)],
      },
      { id: 'awareness', name: 'General Awareness', durationSec: 15 * MIN, marks: 40, entries: [one('banking-awareness', 25), one('static-gk', 15)] },
      { id: 'english', name: 'English Language', durationSec: 30 * MIN, marks: 40, entries: mainsEnglish(40) },
      { id: 'computer', name: 'Computer Knowledge', durationSec: 15 * MIN, marks: 20, entries: [one('computer-aptitude', 40)] },
    ],
  },
]

export const EXAMS = Object.fromEntries(EXAM_LIST.map((e) => [e.id, e])) as Record<CurrentExamId, ExamConfig>

export interface ExamFamily {
  id: ExamFamilyId
  name: string
  blurb: string
  pre: ExamConfig
  mains: ExamConfig
}

export const EXAM_FAMILIES: ExamFamily[] = [
  { id: 'sbi-po', name: 'SBI PO', blurb: 'Probationary Officer', pre: EXAMS['sbi-po-pre'], mains: EXAMS['sbi-po-mains'] },
  { id: 'sbi-clerk', name: 'SBI Clerk', blurb: 'Junior Associate', pre: EXAMS['sbi-clerk-pre'], mains: EXAMS['sbi-clerk-mains'] },
  { id: 'ibps-po', name: 'IBPS PO', blurb: 'Probationary Officer / Management Trainee', pre: EXAMS['ibps-po-pre'], mains: EXAMS['ibps-po-mains'] },
  { id: 'ibps-rrb', name: 'IBPS RRB', blurb: 'Officer Scale-I and Office Assistant', pre: EXAMS['ibps-rrb-pre'], mains: EXAMS['ibps-rrb-mains'] },
]

/** Mocks saved before the split: 'po' was the SBI/IBPS PO prelims, 'clerk' the SBI/IBPS Clerk prelims. */
export function examConfig(id: MockExamId): ExamConfig {
  if (id === 'po') return EXAMS['sbi-po-pre']
  if (id === 'clerk') return EXAMS['sbi-clerk-pre']
  return EXAMS[id]
}

export const isMockExamId = (s: string | undefined): s is CurrentExamId => !!s && Object.prototype.hasOwnProperty.call(EXAMS, s)

export function entryTotal(entries: BlueprintEntry[]): number {
  return entries.reduce((n, e) => n + e.count, 0)
}

export function sectionQuestionCount(exam: MockExamId, section: MockSectionId): number {
  const s = examConfig(exam).sections.find((x) => x.id === section)
  return s ? entryTotal(s.entries) : 0
}

/** Marks for a correct answer and the penalty for a wrong one, per question, in one section of an exam. */
export function sectionMarking(sb: SectionBlueprint): { marksPerQuestion: number; negativeMarks: number } {
  const marksPerQuestion = sb.marks === undefined ? MARKS_PER_QUESTION : sb.marks / entryTotal(sb.entries)
  return { marksPerQuestion, negativeMarks: marksPerQuestion * NEGATIVE_FRACTION }
}

export const examTotalMarks = (exam: ExamConfig): number => exam.sections.reduce((n, s) => n + (s.marks ?? entryTotal(s.entries)), 0)
export const examTotalQuestions = (exam: ExamConfig): number => exam.sections.reduce((n, s) => n + entryTotal(s.entries), 0)

/** Section names for topic-wise mocks (a topic's own section, named as this exam names it). */
export function sectionName(exam: MockExamId, section: MockSectionId): string {
  return examConfig(exam).sections.find((s) => s.id === section)?.name ?? DEFAULT_SECTION_NAMES[section]
}

const DEFAULT_SECTION_NAMES: Record<MockSectionId, string> = {
  english: 'English Language',
  quant: 'Quantitative Aptitude',
  reasoning: 'Reasoning Ability',
  di: 'Data Analysis & Interpretation',
  awareness: 'General / Banking Awareness',
  computer: 'Computer Knowledge',
}

const DI_TOPICS: MockTopicId[] = ['di-table', 'di-bar', 'di-pie', 'di-line', 'di-caselet']
export const isDiTopic = (t: MockTopicId): boolean => DI_TOPICS.includes(t)

/** Topics a topic-wise mock may pick from for one section of an exam (DI has its own section when the exam has one; Computer questions sit inside Reasoning & Computer). */
export function sectionTopicIds(exam: ExamConfig, section: MockSectionId): MockTopicId[] {
  const hasDi = exam.sections.some((s) => s.id === 'di')
  const own = topicsOf(section).map((t) => t.id)
  const base = section === 'di' ? DI_TOPICS : section === 'quant' && hasDi ? own.filter((t) => !isDiTopic(t)) : own
  const fromBlueprint = exam.sections.filter((s) => s.id === section).flatMap((s) => s.entries.flatMap((e) => e.topics))
  return [...new Set([...base, ...fromBlueprint])]
}

/** Topic-wise test limits. */
export const TOPIC_TEST = { minQuestions: 5, maxQuestions: 40, minSecPerQ: 30, maxSecPerQ: 60, defaultSecPerQ: 45, defaultQuestions: 10 }
