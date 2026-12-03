/**
 * Data for the step-by-step explanation of a Meaningful Words question in the final review: every arrangement of the letters, grouped
 * by the letter it starts with, with the meaningful words marked. Plain data, so a question carrying it can be saved with the quiz.
 */
export interface WordFormGroup {
  /** the letter every arrangement in this group starts with */
  first: string
  /** all the different arrangements that start with it, in alphabetical order */
  arrangements: string[]
  /** the meaningful words among them */
  words: string[]
}

export interface WordFormExplain {
  /** the letters as given in the question */
  letters: string[]
  /** how many different arrangements there are altogether */
  total: number
  groups: WordFormGroup[]
  /** every meaningful word, in alphabetical order */
  words: string[]
  /** for a "which word" question: the word that is among the options */
  target?: string
}
