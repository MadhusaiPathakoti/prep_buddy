/**
 * Data for the step-by-step explanation of an Input–Output puzzle in the final review. Plain data (no functions), so a question
 * carrying it can be saved and restored with the rest of a quiz.
 */

export interface IOCandidate {
  item: string
  /** why this item is (or is not) a candidate: "even", "3 vowels", "digit sum 9" … */
  note?: string
  /** false when the rule ignores it (an odd number when only even numbers count) */
  eligible: boolean
}

export interface IOStep {
  /** which kind of item moved in this step */
  kind: 'num' | 'word'
  chosen: string
  /** the end it was sent to */
  side: 'L' | 'R'
  /** the items of that kind that had not been moved yet, with what matters about each */
  candidates: IOCandidate[]
  /** the picking, in words: which item the rule selects and why */
  why: string
  /** how the rest moved: "the others slide along" / "it swapped places with X" */
  how: string
  /** the whole line after this step */
  row: string[]
  /** how many items sit fixed at the left end and at the right end after this step */
  left: number
  right: number
}

export interface IOExplain {
  /** the rule in three short pieces, for the summary */
  rule: { odd: string; even: string; how: string }
  example: { input: string[]; steps: IOStep[] }
  input: string[]
  steps: IOStep[]
  /** the step of the new input the question is about (-1 when it is about no single step) */
  focus: number
}
