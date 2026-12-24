// Perfection Vocab: what is kept of each day's "Vocab of Perfection" PDF. The PDF never leaves the device; the browser
// reads its word list and only the words are saved (see api/_lib/perfection.js).

export interface PvWord {
  /** A word or a short phrase ("Blind spot", "To no avail"). */
  word: string
  meaning: string
  /** The sentence of the day's own passages (or questions) that uses it, else one from the app's banks; '' when there is none. */
  example: string
  /** From the app's own word banks, for the words they have; the PDF itself lists none. */
  synonyms: string[]
  antonyms: string[]
}

export interface PerfectionDay {
  /** YYYY-MM-DD. One per day: uploading the same day again replaces it. */
  date: string
  words: PvWord[]
}

export interface PerfectionSummary {
  date: string
  /** How many words the day has. */
  words: number
  savedAt: number
  file: string
}
