import { itemKey } from './questions'
import { KIND_LABEL, type Checklist, type ItemKind, type WordNote } from './types'

// The user's word banks inside the Daily Checklist: the words of every checklist marked as learnt, sorted by kind. They are
// worked out from those checklists rather than stored again, so marking a day fills them, un-marking or deleting it takes
// its words back out, and uploading a better copy of a PDF corrects them.

export type BankId = 'synonyms' | 'antonyms' | ItemKind

export const BANKS: { id: BankId; label: string; icon: string }[] = [
  { id: 'vocab', label: KIND_LABEL.vocab, icon: '📚' },
  { id: 'synonyms', label: 'Synonyms', icon: '🟰' },
  { id: 'antonyms', label: 'Antonyms', icon: '↔️' },
  { id: 'idiom', label: KIND_LABEL.idiom, icon: '💬' },
  { id: 'phrasal', label: KIND_LABEL.phrasal, icon: '🔀' },
  { id: 'oneword', label: KIND_LABEL.oneword, icon: '🔤' },
]

export const bankById = (id: string | null | undefined) => BANKS.find((b) => b.id === id)

export interface BankWord {
  term: string
  meaning: string
  /** The checklist it came from. */
  date: string
  /** Synonyms / Antonyms banks: the words that go with `term`. */
  pairs?: WordNote[]
}

/** The same checklists with a word that came up on several days kept only once (its first place in the list, so the newest day). */
export function withoutRepeats(checklists: Checklist[]): Checklist[] {
  const seen = new Set<string>()
  return checklists.map((c) => ({
    ...c,
    items: c.items.filter((item) => {
      const key = itemKey(item)
      if (seen.has(key)) return false
      seen.add(key)
      return true
    }),
  }))
}

/** A bank's words in alphabetical order, each once. Vocabulary and one-word substitutes include the options explained with them. */
export function bankWords(checklists: Checklist[], bank: BankId): BankWord[] {
  const words = new Map<string, BankWord>()
  const add = (word: BankWord) => {
    const key = word.term.toLowerCase()
    if (!words.has(key)) words.set(key, word)
  }
  const extras: BankWord[] = []
  for (const { date, items } of checklists) {
    for (const item of items) {
      const head = { term: item.term, meaning: item.meaning, date }
      if (bank === 'synonyms' || bank === 'antonyms') {
        if (item.kind === 'vocab' && item[bank].length > 0) add({ ...head, pairs: item[bank] })
      } else if (item.kind === bank) {
        add(head)
        const notes = item.kind === 'vocab' ? [...item.synonyms, ...item.antonyms] : item.kind === 'oneword' ? item.others : []
        for (const n of notes) extras.push({ term: n.word, meaning: n.meaning, date })
      }
    }
  }
  extras.forEach(add) // after every main word, whose own meaning is the fuller one
  return [...words.values()].sort((a, b) => a.term.localeCompare(b.term))
}
