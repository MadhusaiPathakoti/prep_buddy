// Turns the text lines of a "Vocab of Perfection" PDF into the day's words. Pure functions, no PDF code here (the lines
// come from checklist/pdfText.ts), so scripts/verify-perfection.ts can test them.
//
// A PDF holds a title page with the date, sets of a passage with its questions, then a VOCABULARY list ("● Relic – An
// object ..."), blank pages for class notes, and an advert page. The words come from the list; the passages and
// questions are only used to find a sentence that shows each word in use.

import { dateFromFileName } from '../checklist/parse'
import { findDate } from '../editorial/parse'
import type { PvWord } from './types'

const HEADING = /^(?:(?:important|key|today'?s) )?vocab(?:ulary)?(?: (?:list|words))?\s*:?$/i
/** What comes after the list: the advert page, or another set. */
const LIST_END = /^(?:★|\d\. ?TELEGRAM\b|TELEGRAM\b|SET ?[-–] ?\d|Directions?\b|Q ?\d{1,2} ?[.)])/i
const BULLET = /^[•●▪◦∙·\uf0b7\uf0a7]\s*/
/** The dash between a word and its meaning has a space on at least one side, so "Far-reaching" stays whole. */
const ENTRY = /^(.{2,60}?)(?:\s+[-–—]+\s*|[–—]+\s*)(.+)$/
const FURNITURE = /^(?:VOCAB OF PERFECTION|\d{1,3})$/i

const tidy = (s: string) =>
  s
    .replace(/[\u200b-\u200d\ufeff]/g, '')
    .replace(/[\u2018\u2019\u201b`]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/\s+/g, ' ')
    .trim()

const capitalise = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

function splitEntry(text: string): { word: string; meaning: string } | null {
  const m = ENTRY.exec(text)
  if (!m) return null
  const word = capitalise(m[1].replace(/^\d{1,3} ?[.)]\s*/, '').trim())
  const meaning = capitalise(m[2].trim())
  return /[A-Za-zÀ-ÿ]{2}/.test(word) && meaning ? { word, meaning } : null
}

/** The entries of every VOCABULARY list, a word that is listed twice with two meanings keeping both. */
function readList(lines: string[]): { word: string; meaning: string }[] {
  const lists: string[][] = []
  let current: string[] | null = null
  for (const line of lines) {
    if (HEADING.test(line)) lists.push((current = []))
    else if (current && LIST_END.test(line)) current = null
    else current?.push(line)
  }
  const out = new Map<string, { word: string; meaning: string }>()
  for (const list of lists) {
    const bulleted = list.some((l) => BULLET.test(l))
    const entries: string[] = []
    for (const line of list) {
      const starts = bulleted ? BULLET.test(line) : !!splitEntry(line)
      if (starts) entries.push(line.replace(BULLET, ''))
      else if (entries.length) entries[entries.length - 1] += ` ${line}` // a wrapped line
    }
    for (const text of entries) {
      const entry = splitEntry(tidy(text))
      if (!entry) continue
      const key = entry.word.toLowerCase()
      const before = out.get(key)
      if (!before) out.set(key, entry)
      else if (!before.meaning.toLowerCase().includes(entry.meaning.toLowerCase())) before.meaning += ` Also: ${entry.meaning}`
    }
  }
  return [...out.values()]
}

// ---- example sentences ----------------------------------------------------------------------------------------------

const splitSentences = (text: string) => text.split(/(?<=[.!?]["')]?)\s+(?=["'(]?[A-Z])/)
/** A blank to fill, or the (A)/ (B)/ marks of a sentence that may hold a deliberate mistake. */
const UNUSABLE = /_{2,}|\([A-Ea-e1-9]\) ?\/|\/ ?\([A-Ea-e]\)|\(\d{1,2}\)/

/** The sentences of the passages, and those of the questions and options (used only when no passage has the word). */
export function readSentences(lines: string[]): { passage: string[]; question: string[] } {
  const blocks: { kind: 'passage' | 'question'; text: string }[] = []
  let kind: 'passage' | 'question' | 'skip' = 'skip'
  /** Inside an answer option, which may run on to the next line. */
  let option = false
  const start = (k: 'passage' | 'question', text: string) => {
    blocks.push({ kind: k, text })
    kind = k
  }
  for (const line of lines) {
    if (HEADING.test(line)) break
    if (!line || FURNITURE.test(line)) continue
    if (/^(?:SET ?[-–] ?\d+|Directions?\b.*)$/i.test(line)) {
      option = false
      // "Directions ... questions." may wrap: what follows is the passage once the sentence has ended
      if (/^Directions/i.test(line) && !/[.:]$/.test(line)) kind = 'skip'
      else start('passage', '')
      continue
    }
    if (/^Q ?\d{1,2} ?[.)]/.test(line)) {
      option = false
      start('question', line.replace(/^Q ?\d{1,2} ?[.)]\s*/, ''))
      continue
    }
    const opt = /^\(([A-Ea-e])\)\s+(.+)$/.exec(line)
    if (opt && !line.includes('/')) {
      option = opt[1] === 'e'
      start('question', opt[2])
      continue
    }
    const last = blocks.at(-1)
    if (kind === 'skip') {
      if (/[.:]$/.test(line)) start('passage', '')
      continue
    }
    // after option (e) a new passage begins, unless the option itself is still running (long, and no full stop yet)
    if (option && last && (/[.?!]["']?$/.test(last.text) || last.text.length < 60)) {
      option = false
      start('passage', line)
      continue
    }
    if (last) last.text += ` ${line}`
  }
  const of = (k: 'passage' | 'question') =>
    blocks
      .filter((b) => b.kind === k)
      .flatMap((b) => splitSentences(tidy(b.text)))
      .map((s) => s.replace(/^\((?:[IVX]+|[A-Ea-e])\)\s+/, '')) // the number of a statement in a question
      .filter((s) => /[.!?]["')]?$/.test(s) && !UNUSABLE.test(s) && !/ \d{1,2}\.$/.test(s) && s.split(' ').length >= 6 && s.length <= 420)
  return { passage: of('passage'), question: of('question') }
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Where a sentence uses the word exactly as listed, or failing that in another form ("Pedestrian" in "pedestrians"). */
function patterns(word: string): RegExp[] {
  const exact = escape(word.toLowerCase()).replace(/ /g, '\\s+')
  const out = [new RegExp(`(?<![\\p{L}-])${exact}(?![\\p{L}-])`, 'giu')]
  if (/^[a-z]{5,}$/i.test(word)) out.push(new RegExp(`(?<![\\p{L}-])${exact.replace(/(?:y|e)$/, '')}(?:s|es|ies|y|d|ed|ing|ly)(?![\\p{L}-])`, 'giu'))
  return out
}

/** A sentence that uses the word, best once only (so a blank does not give itself away) and of a comfortable length. */
export function exampleFor(word: string, sentences: { passage: string[]; question: string[] }): string {
  const awkward = (s: string, uses: number) => (uses > 1 ? 1000 : 0) + (s.length < 45 ? 45 - s.length : Math.max(0, s.length - 160))
  for (const re of patterns(word))
    for (const list of [sentences.passage, sentences.question]) {
      let best = ''
      let bestScore = Infinity
      for (const s of list) {
        const uses = s.match(re)?.length ?? 0
        if (uses === 0) continue
        const score = awkward(s, uses)
        if (score < bestScore) [best, bestScore] = [s, score]
      }
      if (best) return best
    }
  return ''
}

// ---- the whole PDF --------------------------------------------------------------------------------------------------

export interface ParsedPerfection {
  words: PvWord[]
  /** The day the PDF says it is for (title page, else the file name), or null. */
  date: string | null
}

export function parsePerfection(rawLines: string[], fileName = ''): ParsedPerfection {
  const lines = rawLines.map(tidy).filter(Boolean)
  const sentences = readSentences(lines)
  const words = readList(lines).map(({ word, meaning }) => ({ word, meaning, example: exampleFor(word, sentences), synonyms: [], antonyms: [] }))
  return { words, date: findDate(lines.slice(0, 8).join(' ')) ?? dateFromFileName(fileName) }
}
