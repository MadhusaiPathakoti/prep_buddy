import type { Stimulus } from '../mocks/types'

/**
 * Data Interpretation (DI): sets of questions that share one stimulus (a table, a chart, a paragraph).
 * Three kinds of set share one shape: `bank` sets imported from the user's PDFs (the stimulus is a picture of what the PDF
 * shows), `generated` sets built by the app's DI generators (the stimulus is real data the app can redraw and derive tables from),
 * and `mine` sets the person kept from the generated ones.
 */

export type DiTag = 'table' | 'bar' | 'line' | 'pie' | 'caselet' | 'venn' | 'missing' | 'probability' | 'comparison' | 'radar' | 'mixed'
export const DI_TAGS: DiTag[] = ['pie', 'line', 'bar', 'table', 'caselet', 'venn', 'missing', 'probability', 'comparison', 'radar', 'mixed']
export const DI_TAG_LABEL: Record<DiTag, string> = {
  pie: 'Pie charts',
  line: 'Line charts',
  bar: 'Bar graphs',
  table: 'Tables',
  caselet: 'Caselets',
  venn: 'Venn / overlapping groups',
  missing: 'Missing data (find the ?)',
  probability: 'Probability-based DI',
  comparison: 'Data comparison (Quantity I vs II)',
  radar: 'Radar charts',
  mixed: 'Mixed charts',
}
export const DI_TAG_ICON: Record<DiTag, string> = { pie: '◔', line: '📈', bar: '📊', table: '▦', caselet: '¶', venn: '⚭', missing: '❓', probability: '🎲', comparison: '⇄', radar: '✳', mixed: '⧉' }
/** Tags the app can generate fresh sets for, at both exam levels. */
export const GENERATABLE_TAGS: DiTag[] = ['pie', 'line', 'bar', 'table', 'caselet', 'venn', 'missing', 'probability', 'comparison', 'radar', 'mixed']

/** Exam level of a set: prelims (read-and-compute, with easy / medium / hard) or mains (SBI PO Mains style: data split across charts and text, multi-step). */
export type DiExam = 'pre' | 'mains'
export const DI_EXAM_LABEL: Record<DiExam, string> = { pre: 'Prelims', mains: 'Mains' }

export type DiDifficulty = 'easy' | 'medium' | 'hard'
export const DI_DIFFICULTIES: DiDifficulty[] = ['easy', 'medium', 'hard']

export type DiOrigin = 'bank' | 'generated' | 'mine'
/** key = from an answer key / worked solution in the source; solved = worked out and matched exactly one option; unverified = best guess. */
export type DiTrust = 'key' | 'solved' | 'unverified'

export interface DiQuestion {
  id: string
  stem: string
  /** Exactly five options (A to E). */
  options: string[]
  /** 0-based index of the right option. */
  answer: number
  /** The working, as plain text (steps on separate lines). */
  solution: string
  /** A mental-math trick for this kind of question, worked out by shortcuts.ts. */
  shortcut: string
  trust?: DiTrust
}

/** How to rebuild a generated set exactly (the generators are seeded), so a saved set can follow the person to another device. */
export interface DiRecipe {
  tag: DiTag
  difficulty: DiDifficulty
  perSet: number
  seed: number
  /** Engine version. 4 = radar and mixed-chart tags, and Mains-level sets; 3 = Venn and missing-data tags, caselets are paragraphs only; 2 = the tougher levels; missing = the first release, rebuilt with its original levels. */
  v?: number
  /** Missing = prelims. */
  exam?: DiExam
}

export interface DiSet {
  id: string
  origin: DiOrigin
  title: string
  /** Where the set comes from, e.g. "253 Pre DIs (SBI & IBPS PO Prelims)" or "Generated". */
  sourceLabel: string
  tags: DiTag[]
  difficulty: DiDifficulty
  /** Generated sets: the exam level they were built for (missing = prelims). Bank sets are all prelims. */
  exam?: DiExam
  examType?: string
  /** Text of the data / directions. Bank sets show the images instead when there are any. */
  directions?: string
  /** Generated sets: the data to draw (tables, charts, paragraphs). */
  stimulus?: Stimulus
  /** Bank sets: image paths, relative to /di-bank/img/. */
  images?: string[]
  /** The table(s) worked out from the chart: generated sets build them from `stimulus.workings` or from the chart, bank sets use these pictures. */
  workingsImages?: string[]
  questions: DiQuestion[]
  recipe?: DiRecipe
  /** ISO time the set was added to My bank. */
  addedAt?: string
}

/** The light entry in the bank's index: enough to list and filter without loading the sets. */
export interface DiIndexEntry {
  id: string
  source: string
  sourceLabel: string
  n: number
  title: string
  tags: DiTag[]
  difficulty: DiDifficulty
  examType: string
  nq: number
  trusted: boolean
}
