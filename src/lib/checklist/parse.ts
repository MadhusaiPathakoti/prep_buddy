// Turns the text lines of a "Daily Checklist (Prelims + Mains)" PDF into words to learn. Pure functions, no PDF code here
// (see pdfText.ts), so scripts/verify-checklist.ts can test them.
//
// The vocabulary part of the sheet is four headed sections (VOCABULARY, IDIOMS, PHRASAL VERBS, ONE WORD SUBSTITUTES), each
// with numbered questions (Q1. ... A.-E.) followed by a solutions block (Q1 – C, then the explanations). Between days the
// solutions heading changes ("VOCABULARY SOLUTIONS", "SOLUTIONS", "Solutions"), "Explanation:" comes and goes, and
// one-word options are written both "Option A: Biped – ..." and "Option A – Biped: ...". Everything else on the sheet
// (error detection, RC, cloze, ...) is skipped.

import type { ChecklistItem, ItemKind, OneWordItem, PhraseItem, VocabItem, WordNote } from './types'

const DASH = '[-\\u2010-\\u2015\\u2212]'
const SECTIONS: [ItemKind, RegExp][] = [
  ['vocab', /^VOCABULARY(?: QUIZ)?$/],
  ['idiom', /^IDIOMS?(?: ?(?:&|AND) ?PHRASES)?$/],
  ['phrasal', /^PHRASAL VERBS?$/],
  ['oneword', /^ONE[- ]?WORD SUBSTITUT(?:ES?|IONS?)$/],
]
const SOLUTIONS = /^(?:.{0,40}\s)?SOLUTIONS?$/i
const PAGE_FURNITURE = /^(?:ENGLISH WITH NIMISHA BANSAL\b.*|\d{1,3})$/i
/** An all-capitals heading of some other section ends the section before it. */
const OTHER_HEADING = /^(?:ERROR DETECTION|READING COMPREHENSION|PARA ?JUMBLES?|CLOZE TEST|WORD SWAP|WORD USAGE\b.*|SENTENCE [A-Z]+\b.*|(?:SINGLE|DOUBLE) FILLERS?\b.*|\d\. ?TELEGRAM|YOUTUBE CHANNEL)$/

const BULLET = /^[•●▪◦∙·\uf0b7\uf0a7\uf0d8➢➤✓✔]\s*/
const Q_START = /^Q ?(\d{1,2}) ?[.)]\s*(.*)$/
const ANSWER = new RegExp(`^Q ?(\\d{1,2}) ?[.)]? ?${DASH} ?\\(?([A-E])\\)?$`)
const OPTION = /^([A-E]) ?[.)]\s+(.+)$/
const OPTION_NOTE = new RegExp(`^Option ([A-E]) ?(?::|${DASH}) ?(.+)$`, 'i')
const NONE = /^none of (?:these|the above)\.?$/i
/** The mark printed after the right option ("→ correct.", "✓"), which must not give the answer away in a quiz. */
const MARK = /\s*(?:[→➔➜✓✔✅☑\uf0e0\uf0fc]\ufe0f?)+\s*(?:correct(?: answer)?\.?)?\s*$/i
const MARK_WORD = /([.)])\s+correct\.?\s*$/i

const tidy = (s: string) =>
  s
    .replace(/[\u2018\u2019\u201b`]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/\s+/g, ' ')
    .trim()

const capitalise = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const titleCase = (s: string) => capitalise(s.toLowerCase())
const stripNote = (s: string) => capitalise(s.replace(MARK, '').replace(MARK_WORD, '$1').trim())

/** "Acrid – Having a strong smell" -> the two halves. The separator is a dash with a space around it, so "well-being" is safe. */
function splitNote(text: string): WordNote | null {
  const m = new RegExp(`^(.+?)(?:\\s+${DASH}+\\s*|${DASH}+\\s+)(.+)$`).exec(text)
  if (!m) return null
  const word = m[1].trim()
  const meaning = stripNote(m[2])
  return word && meaning ? { word: capitalise(word), meaning } : null
}

interface RawQuestion {
  prompt: string
  options: Map<string, string>
}

interface RawSection {
  kind: ItemKind
  questions: Map<number, RawQuestion>
  /** Per question: the answer letter and the explanation, one entry per bullet. */
  solutions: Map<number, { answer: string; notes: string[] }>
}

function splitSections(lines: string[]): { kind: ItemKind; lines: string[] }[] {
  const out: { kind: ItemKind; lines: string[] }[] = []
  let current: { kind: ItemKind; lines: string[] } | null = null
  for (const raw of lines) {
    const line = tidy(raw)
    if (!line || PAGE_FURNITURE.test(line)) continue
    const section = SECTIONS.find(([, re]) => re.test(line))
    if (section) {
      current = { kind: section[0], lines: [] }
      out.push(current)
    } else if (OTHER_HEADING.test(line)) {
      current = null
    } else current?.lines.push(line)
  }
  return out
}

function readSection(kind: ItemKind, lines: string[]): RawSection {
  const questions = new Map<number, RawQuestion>()
  const solutions: RawSection['solutions'] = new Map()
  let question: RawQuestion | null = null
  let option: string | null = null
  let solution: { answer: string; notes: string[] } | null = null

  for (const line of lines) {
    if (SOLUTIONS.test(line)) {
      question = null
      continue
    }
    const text = line.replace(BULLET, '').trim()
    const bulleted = text !== line
    const answer = ANSWER.exec(text)
    if (answer) {
      question = null
      solution = { answer: answer[2], notes: [] }
      solutions.set(Number(answer[1]), solution)
      continue
    }
    if (solution) {
      if (bulleted || solution.notes.length === 0) {
        if (text) solution.notes.push(text)
      } else solution.notes[solution.notes.length - 1] += ` ${text}` // a wrapped line
      continue
    }
    const start = Q_START.exec(text)
    if (start) {
      question = { prompt: start[2], options: new Map() }
      option = null
      questions.set(Number(start[1]), question)
      continue
    }
    if (!question) continue // the "Directions" paragraph
    const opt = OPTION.exec(text)
    if (opt) {
      option = opt[1]
      question.options.set(option, opt[2])
    } else if (option) question.options.set(option, `${question.options.get(option)} ${text}`)
    else question.prompt = `${question.prompt} ${text}`.trim()
  }
  return { kind, questions, solutions }
}

function printedOptions(q: RawQuestion | undefined): string[] {
  return q ? [...q.options.values()].map((o) => capitalise(o.trim())).filter((o) => !NONE.test(o)) : []
}

/** The text of the right option, or '' when it is "None of these". */
function printedAnswer(q: RawQuestion | undefined, answer: string): string {
  const right = q?.options.get(answer)?.trim() ?? ''
  return NONE.test(right) ? '' : capitalise(right)
}

function readVocab(q: RawQuestion | undefined, answer: string, notes: string[]): VocabItem | null {
  let word = ''
  let meaning = ''
  const synonyms: WordNote[] = []
  const antonyms: WordNote[] = []
  let list: WordNote[] | null = null
  for (const note of notes) {
    const field = /^(Word|Meaning|Synonyms?|Antonyms?) ?: ?(.*)$/i.exec(note)
    if (field) {
      const name = field[1].toLowerCase()
      if (name === 'word') word = field[2].trim()
      else if (name === 'meaning') meaning = stripNote(field[2])
      else {
        list = name.startsWith('syn') ? synonyms : antonyms
        const inline = field[2] ? splitNote(field[2]) : null
        if (inline) list.push(inline)
      }
      continue
    }
    const pair = splitNote(note)
    if (pair && list) list.push(pair)
  }
  if (!word || !meaning) return null
  return { kind: 'vocab', term: titleCase(word), meaning, options: printedOptions(q), answer: printedAnswer(q, answer), asks: /synonym|similar/i.test(q?.prompt ?? '') ? 'synonym' : 'antonym', synonyms, antonyms }
}

function readPhrase(kind: 'idiom' | 'phrasal', q: RawQuestion | undefined, answer: string, notes: string[]): PhraseItem | null {
  for (const note of notes) {
    const pair = splitNote(note.replace(/^Explanation ?: ?/i, ''))
    if (!pair) continue
    return {
      kind,
      term: pair.word,
      meaning: pair.meaning,
      sentence: q?.prompt ?? '',
      options: printedOptions(q),
      answer: printedAnswer(q, answer),
    }
  }
  return null
}

function readOneWord(q: RawQuestion | undefined, answer: string, notes: string[]): OneWordItem | null {
  let right: WordNote | null = null
  const others: WordNote[] = []
  for (const note of notes) {
    const m = OPTION_NOTE.exec(note)
    const body = m?.[2] ?? note.replace(/^Explanation ?: ?/i, '')
    if (!body) continue
    // "Biped – An animal ..." or "Verbose: Using more words ...": whichever separator comes first
    const colon = /^([A-Za-z][A-Za-z' -]{0,50}?) ?: ?(.+)$/.exec(body)
    const pair = colon ? { word: capitalise(colon[1].trim()), meaning: stripNote(colon[2]) } : splitNote(body)
    if (!pair) continue
    // With "None of these" (E) as the answer, the sheet explains the missing word in a line of its own.
    if (m ? m[1].toUpperCase() === answer : answer === 'E' && !right) right = pair
    else others.push(pair)
  }
  if (!right) return null
  return { kind: 'oneword', term: right.word, meaning: right.meaning, sentence: q?.prompt ?? '', options: printedOptions(q), answer: printedAnswer(q, answer), others }
}

/** Reads every word, idiom, phrasal verb and one-word substitution out of the sheet. `skipped` counts answers that could not be read. */
export function parseChecklist(lines: string[]): { items: ChecklistItem[]; skipped: number } {
  const items: ChecklistItem[] = []
  const seen = new Set<string>()
  let skipped = 0
  for (const { kind, lines: body } of splitSections(lines)) {
    const { questions, solutions } = readSection(kind, body)
    for (const n of questions.keys()) if (!solutions.has(n)) skipped++
    for (const [n, { answer, notes }] of solutions) {
      const q = questions.get(n)
      const item = kind === 'vocab' ? readVocab(q, answer, notes) : kind === 'oneword' ? readOneWord(q, answer, notes) : readPhrase(kind, q, answer, notes)
      if (!item) {
        skipped++
        continue
      }
      const key = `${item.kind}:${item.term.toLowerCase()}`
      if (seen.has(key)) continue
      seen.add(key)
      items.push(item)
    }
  }
  return { items, skipped }
}

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december']

/** The day a checklist is for, from its file name: "... (17th November, 2026)..pdf" -> "2026-11-17". Null when it has no date. */
export function dateFromFileName(name: string): string | null {
  const text = name.replace(/_/g, ' ')
  let y = 0
  let m = 0
  let d = 0
  let hit = /(\d{1,2})\s*(?:st|nd|rd|th)?[\s,.-]+([A-Za-z]{3,9})[\s,.-]+(\d{4})/i.exec(text)
  if (hit) [d, m, y] = [Number(hit[1]), monthNumber(hit[2]), Number(hit[3])]
  else if ((hit = /([A-Za-z]{3,9})[\s.-]+(\d{1,2})(?:st|nd|rd|th)?[\s,.-]+(\d{4})/i.exec(text))) [m, d, y] = [monthNumber(hit[1]), Number(hit[2]), Number(hit[3])]
  else if ((hit = /(\d{1,2})[-./ ](\d{1,2})[-./ ](\d{4})/.exec(text))) [d, m, y] = [Number(hit[1]), Number(hit[2]), Number(hit[3])]
  const date = new Date(Date.UTC(y, m - 1, d))
  if (y < 2000 || date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return null
  return date.toISOString().slice(0, 10)
}

function monthNumber(word: string): number {
  return MONTHS.findIndex((name) => name.startsWith(word.toLowerCase())) + 1
}
