export interface Question {
  id: string
  prompt: string
  answer: number
  /** How the correct answer should be displayed to the user (e.g. "11.11" instead of 11.109999) */
  displayAnswer: string
  /** Optional worked solution shown under the question in the end-of-session review (e.g. the mental shortcut). */
  note?: string
  /** Optional wording for the review list when `prompt` alone would read oddly there (e.g. fill-in-the-digit questions). */
  reviewPrompt?: string
  /** Text joining prompt and answer in the review list (default " = "); fill-in-the-blank games use " → ". */
  reviewJoiner?: string
  /** Replaces the game's usual text after the prompt, e.g. "" when the prompt already contains the gap (a series with a "?" in the middle). */
  promptSuffix?: string
  /** Replaces the game's usual hint in the empty answer box, e.g. "missing?". */
  answerHint?: string
}

export type CheckResult = 'correct' | 'wrong' | 'incomplete'

export interface SessionRecord {
  date: string
  correct: number
  wrongAttempts: number
  skipped: number
  total: number
  timeMs: number
}

export type Difficulty = 'easy' | 'medium' | 'hard'

/** A learnable entry for an MCQ "term -> meaning" game (vocabulary word, idiom, etc). */
export interface BankEntry {
  id: string
  term: string
  meaning: string
  difficulty: Difficulty
  hint: string
  example: string
  /** A second example sentence, in a different situation from `example` (Idioms, One Word Substitution, Phrasal Verbs). */
  example2?: string
  /** Abbreviated part of speech (e.g. "v", "n", "adj", "adv"), shown after the word. Vocabulary only. */
  partOfSpeech?: string
  /**
   * The word's own definition, shown alongside `meaning` when `meaning` itself holds a
   * related word rather than a definition (e.g. Synonyms/Antonyms, where `meaning` is the
   * matching synonym/antonym word).
   */
  definition?: string
  /** Words with a similar / the opposite meaning, shown under the meaning in the library. Vocabulary only. */
  synonyms?: string[]
  antonyms?: string[]
  /**
   * ISO timestamp of when this entry was added. Optional since older banks/entries predate
   * this field; a missing value is treated as "not recent" by freshness filtering.
   */
  createdAt?: string
}

/**
 * A single shared word bank backing both the Synonyms and Antonyms games — one entry per
 * word, carrying every synonym and antonym known for it, so the two games are just two
 * different ways of quizzing the same underlying data (unlike BankEntry's one-answer shape).
 */
export interface WordEntry {
  id: string
  word: string
  /** Abbreviated part of speech (e.g. "v", "n", "adj", "adv"). */
  partOfSpeech: string
  /** The word's own definition. */
  meaning: string
  example: string
  synonyms: string[]
  antonyms: string[]
  difficulty: Difficulty
  /** ISO timestamp of when this entry was added. */
  createdAt: string
}
