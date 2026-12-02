/**
 * Data for the visual explanations in the Ranking & Order final review. Plain data (no functions), so a question carrying it can
 * be saved and restored with the rest of a quiz.
 *
 * Ordering puzzles: after each clue, which places every person can still take (a person × place grid) and which "A is above B"
 * facts are now certain — the picture of the clues closing in on the one possible order.
 * Position puzzles (rows and class ranks): a ruler showing the people before, between and after the named people, with the counts.
 */

export interface OrderStep {
  /** possible[person][place]: can this person still stand in this place (place 0 = top) once the clues so far are used? */
  possible: boolean[][]
  /** how many orders the clues so far still allow */
  orders: number
  /** the "a is above b" facts that are certain, with the ones implied by others left out */
  links: [number, number][]
}

export interface OrderExplain {
  kind: 'order'
  who: string[]
  measure: string
  topWord: string
  bottomWord: string
  /** the final order, top first, as indexes into `who` */
  order: number[]
  /** the clues in the order they are given, with the people each one names */
  clues: { text: string; people: number[] }[]
  /** steps[k]: what is known after the first k clues (steps[0] = nothing yet) */
  steps: OrderStep[]
  /** the people the question is about */
  focus: number[]
}

export interface RulerBlock {
  t: 'people' | 'person'
  /** for 'people': how many people */
  n?: number
  /** for 'person': the name */
  name?: string
  label: string
  /** people who leave or join in the puzzle */
  dashed?: boolean
  /** the block the question asks about */
  answer?: boolean
}

export interface RulerBrace {
  /** first and last block the brace covers */
  from: number
  to: number
  label: string
  side: 'top' | 'bottom'
}

export interface RulerExplain {
  kind: 'ruler'
  skin: 'row' | 'class'
  clues: string[]
  blocks: RulerBlock[]
  braces: RulerBrace[]
}

export type RankingExplain = OrderExplain | RulerExplain
