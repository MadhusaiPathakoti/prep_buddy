/**
 * Content model for the Study Center. Every Math chapter and every Reasoning game guide is a `StudyDoc`:
 * plain data (no JSX), rendered by `StudyBlocks`. Strings may use **double asterisks** for bold; nothing else.
 */

export interface FormulaRow {
  /** What the formula is called, e.g. "Product rule". */
  name: string
  /** The formula in plain Unicode text, e.g. "aᵐ × aⁿ = aᵐ⁺ⁿ" or "√(ab) = √a × √b". */
  formula: string
  /** Optional condition or reminder, e.g. "a ≠ 0". */
  note?: string
}

export interface ExampleItem {
  /** The question or the case, one or two sentences. */
  q: string
  /** The working, step by step, as short lines separated by " → " or a sentence or two. Optional for trivial cases. */
  steps?: string
  /** The answer. */
  a: string
}

export type CalloutKind = 'tip' | 'trap' | 'note'

export type Block =
  | { t: 'heading'; text: string }
  | { t: 'text'; text: string }
  | { t: 'bullets'; title?: string; items: string[] }
  | { t: 'formulas'; title?: string; rows: FormulaRow[] }
  | { t: 'table'; title?: string; head: string[]; rows: string[][]; note?: string }
  | { t: 'examples'; title?: string; items: ExampleItem[] }
  | { t: 'callout'; kind: CalloutKind; title?: string; text: string }

export interface PracticeLink {
  label: string
  to: string
}

export interface StudyDoc {
  /** URL slug, unique within its section. */
  id: string
  title: string
  /** One or two sentences shown on the index card. */
  summary: string
  blocks: Block[]
  /** Existing games or banks where the reader can practise what the page teaches. */
  practice?: PracticeLink[]
}
