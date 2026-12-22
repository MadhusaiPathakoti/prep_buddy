// Daily Editorial Analysis: what is kept of each day's PDF. The PDF never leaves the device; the browser reads the words
// and crops each card's picture, and only those are saved (text in one place, pictures in another, see api/_lib/editorial.js).

/** A vocabulary card: the word with its pronunciation, meaning, three synonyms, three antonyms and an example. */
export interface EdVocab {
  word: string
  /** "vur-choo-OSS-uh-tee" */
  pron: string
  meaning: string
  synonyms: string[]
  antonyms: string[]
  example: string
  /** Id of the card's picture ('' when it has none). */
  img: string
}

export type PhraseKind = 'oneword' | 'phrasal' | 'idiom'

/** A one-word substitute, phrasal verb, or idiom card. */
export interface EdPhrase {
  term: string
  meaning: string
  /** The card's example, or for an idiom the sentence of the day's story that uses it. */
  example: string
  img: string
}

export interface EditorialContent {
  vocab: EdVocab[]
  oneword: EdPhrase[]
  phrasal: EdPhrase[]
  idiom: EdPhrase[]
}

export interface EditorialDay extends EditorialContent {
  /** YYYY-MM-DD. One per day: uploading the same day again replaces it. */
  date: string
}

export type EdKind = 'vocab' | PhraseKind

export const ED_KINDS: EdKind[] = ['vocab', 'oneword', 'phrasal', 'idiom']

export const ED_LABEL: Record<EdKind, string> = {
  vocab: 'Vocabulary',
  oneword: 'One-word substitutes',
  phrasal: 'Phrasal verbs',
  idiom: 'Idioms & phrases',
}

export interface EditorialSummary {
  date: string
  counts: Record<EdKind, number>
  /** How many pictures were saved with it. */
  images: number
  savedAt: number
  file: string
}

/** Picture id -> data URL. */
export type EdImages = Record<string, string>

export function countEditorial(c: EditorialContent): Record<EdKind, number> {
  return { vocab: c.vocab.length, oneword: c.oneword.length, phrasal: c.phrasal.length, idiom: c.idiom.length }
}
