/**
 * Data for the step-by-step explanation of a Word Rearrangement question in the final review. Plain data (no functions), so a
 * question carrying it can be saved and restored with the rest of a quiz.
 *
 * Letters are identified by their place in the ORIGINAL word (0-based), so a letter can be followed as it slides to its new place
 * even when the word has repeated letters.
 */
export interface WordFrame {
  /** which phase of the explanation this picture belongs to */
  phase: 'rearrange' | 'answer'
  /** the letter (by original place) standing at each place, left to right */
  order: number[]
  /** letters to light up in amber: the ones that just moved, or the one being looked at */
  hot?: number[]
  /** letters that count / do not count so far (answer phase) */
  yes?: number[]
  no?: number[]
  /** letters ringed as the neighbour being compared */
  ring?: number[]
  /** show a V / C label under every letter */
  tags?: boolean
  caption: string
}

export interface WordExplain {
  /** the letters of the original word */
  letters: string[]
  frames: WordFrame[]
}
