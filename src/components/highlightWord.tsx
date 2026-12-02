import type { ReactNode } from 'react'

/** Bolds the word (and forms like "abashed" / "abating") wherever it appears in an example sentence. */
export function highlight(sentence: string, word: string): ReactNode {
  const clean = word.replace(/[^\p{L}\s'-]/gu, '').trim()
  if (!clean) return sentence
  const stem = clean.length > 4 ? clean.slice(0, -1) : clean
  const escaped = stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const parts = sentence.split(new RegExp(`(${escaped}[\\p{L}'-]*)`, 'iu'))
  return parts.map((p, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold not-italic text-indigo-600 dark:text-indigo-400">
        {p}
      </strong>
    ) : (
      p
    ),
  )
}

/**
 * Bolds an idiom / phrasal verb / phrase in an example sentence, allowing each word to be inflected
 * ("look after" also finds "looks after" and "looked after"). A phrase that cannot be found is left unmarked.
 */
export function highlightPhrase(sentence: string, phrase: string): ReactNode {
  const first = phrase.split(/[/(]/)[0] // "Bear on/upon" -> "Bear on", "A (fine) kettle" -> "A"
  const words = first.replace(/[^\p{L}\s'-]/gu, ' ').split(/\s+/).filter(Boolean)
  if (words.length === 0) return sentence
  if (words.length === 1) return highlight(sentence, words[0])
  const escape = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const pattern = words.map((w) => `${escape(w.length > 3 ? w.slice(0, -1) : w)}[\\p{L}'-]*`).join('\\s+')
  const match = new RegExp(`(${pattern})`, 'iu').exec(sentence)
  if (!match) return sentence
  return (
    <>
      {sentence.slice(0, match.index)}
      <strong className="font-semibold not-italic text-indigo-600 dark:text-indigo-400">{match[0]}</strong>
      {sentence.slice(match.index + match[0].length)}
    </>
  )
}
