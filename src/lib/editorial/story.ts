// The fairy tale of an editorial day (written and kept on the server, api/_lib/editorialStory.js). Each of the day's words
// is marked in it as [number|form used], the number being its place in storyCards().
import { ED_KINDS, type EdKind, type EditorialContent } from './types'

export interface Story {
  title: string
  paragraphs: string[]
  moral: string
  /** Numbers of the day's words that are not in the story, normally none. */
  missing: number[]
}

export interface StoryCard {
  kind: EdKind
  term: string
  meaning: string
}

/** The day's words in the order the story numbers them: same as `cardsOf` in api/_lib/editorialStory.js. */
export const storyCards = (day: EditorialContent): StoryCard[] =>
  ED_KINDS.flatMap((kind): StoryCard[] => (kind === 'vocab' ? day.vocab.map((v) => ({ kind, term: v.word, meaning: v.meaning })) : day[kind].map((p) => ({ kind, term: p.term, meaning: p.meaning }))))

/** A paragraph as plain text and marked words (`n` is the word's number). */
export function storyParts(paragraph: string): { text: string; n?: number }[] {
  return paragraph
    .split(/(\[\d+\|[^\]]+\])/)
    .filter(Boolean)
    .map((part) => {
      const m = /^\[(\d+)\|([^\]]+)\]$/.exec(part)
      return m ? { text: m[2], n: Number(m[1]) } : { text: part }
    })
}
