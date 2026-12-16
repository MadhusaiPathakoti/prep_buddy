/** A word with the short definition the checklist gives for it. */
export interface WordNote {
  word: string
  meaning: string
}

/** Which heading of the checklist an item came from. */
export type ItemKind = 'vocab' | 'idiom' | 'phrasal' | 'oneword'

interface BaseItem {
  kind: ItemKind
  /** The thing to learn: the word, idiom, phrasal verb, or the single word for a one-word substitution. */
  term: string
  meaning: string
  /** The question's options exactly as printed ("None of these" left out). */
  options: string[]
  /** The printed option that is right; empty when the answer was "None of these". */
  answer: string
}

export interface VocabItem extends BaseItem {
  kind: 'vocab'
  /** What the printed question asks for. */
  asks: 'synonym' | 'antonym'
  synonyms: WordNote[]
  antonyms: WordNote[]
}

export interface PhraseItem extends BaseItem {
  kind: 'idiom' | 'phrasal'
  /** The sentence the idiom / phrasal verb is used in. */
  sentence: string
}

export interface OneWordItem extends BaseItem {
  kind: 'oneword'
  sentence: string
  /** The question's other options with their meanings. */
  others: WordNote[]
}

export type ChecklistItem = VocabItem | PhraseItem | OneWordItem

export interface Checklist {
  /** YYYY-MM-DD: the day the checklist is for. One checklist per day, so saving the same day again replaces it. */
  date: string
  items: ChecklistItem[]
}

export interface ChecklistSummary {
  date: string
  counts: Record<ItemKind, number>
  /** When it was last uploaded (ms). */
  savedAt: number
  /** Name of the uploaded file. */
  file: string
}

export const KIND_LABEL: Record<ItemKind, string> = {
  vocab: 'Vocabulary',
  idiom: 'Idioms & phrases',
  phrasal: 'Phrasal verbs',
  oneword: 'One-word substitutes',
}

export const KINDS: ItemKind[] = ['vocab', 'idiom', 'phrasal', 'oneword']

export function countKinds(items: ChecklistItem[]): Record<ItemKind, number> {
  const counts: Record<ItemKind, number> = { vocab: 0, idiom: 0, phrasal: 0, oneword: 0 }
  for (const item of items) counts[item.kind]++
  return counts
}
