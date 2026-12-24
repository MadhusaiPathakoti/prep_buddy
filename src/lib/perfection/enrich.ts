import { sharedGist } from '../editorial/questions'
import type { PvWord } from './types'

interface Known {
  word: string
  meaning: string
  synonyms: string[]
  antonyms: string[]
  /** The Hindu and Mnemonic banks have several examples, the Synonyms & Antonyms bank one. */
  examples?: string[]
  example?: string
}

/** At most this many of each on a card. */
const MOST = 5

/**
 * Fills in the synonyms and antonyms (and an example, where the PDF gave none) of the words `banks` have. A bank's entry
 * is used only when its meaning has something in common with the PDF's: "Incumbent" is a person in office in one and
 * "obligatory" in the other, and the synonyms of the wrong sense would teach a mistake. The first bank that agrees wins; a
 * later one only fills in what it lacks.
 */
export function addKnownWords(words: PvWord[], banks: readonly (readonly Known[])[]): PvWord[] {
  const known = new Map<string, Known[]>()
  for (const bank of banks)
    for (const w of bank) {
      const key = w.word.toLowerCase()
      known.set(key, [...(known.get(key) ?? []), w])
    }
  const pick = (list: string[] = []) => [...new Set(list.map((s) => s.replace(/- /g, '-').trim()).filter(Boolean))].slice(0, MOST)
  return words.map((w) => {
    const same = (known.get(w.word.toLowerCase()) ?? []).filter((k) => sharedGist(k.meaning, w.meaning) > 0)
    if (same.length === 0) return w
    return {
      ...w,
      synonyms: pick(same.find((k) => k.synonyms.length)?.synonyms),
      antonyms: pick(same.find((k) => k.antonyms.length)?.antonyms),
      example: w.example || same.map((k) => k.examples?.[0] || k.example || '').find(Boolean) || '',
    }
  })
}

/** Looks the words up in the app's bundled banks (The Hindu, Mnemonic, Synonyms & Antonyms). Offline they are simply left without. */
export async function enrich(words: PvWord[]): Promise<PvWord[]> {
  const got = await Promise.allSettled([
    import('../hinduVocab').then((m) => m.loadHinduBank()),
    import('../mnemonicVocab').then((m) => m.loadMnemonicBank()),
    import('../../data/wordBank').then((m) => m.WORD_BANK),
  ])
  return addKnownWords(words, got.flatMap((r) => (r.status === 'fulfilled' ? [r.value as readonly Known[]] : [])))
}
