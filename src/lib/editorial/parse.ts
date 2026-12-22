// Turns the pages of a Daily Editorial Analysis PDF into the day's cards. Pure functions over positioned text and picture
// boxes (see pageData.ts), so they run the same in the browser and in tests.
//
// What a PDF holds, and what is kept:
//   * vocabulary slides: "1 Virtuosity (vur-choo-OSS-uh-tee)", ★ Meaning, SYNONYMS / ANTONYMS bullets, an EXAMPLE box,
//     a picture, and a Hindi gloss (left out: its font does not give real text)
//   * one slide each of "One-word substitutes:", "Phrasal Verbs:" and "Idioms & Phrases:-", four cards in a 2×2 grid,
//     each "(1) Term – meaning. Example: ..." with a picture to its right
//   * the short stories, which are where an idiom's usage sentence is taken from
// Everything else (blank annotation slides, recaps, articles, questions, adverts) is ignored, as is any annotation drawn
// on the slides: only the printed text in those places is read.

import type { EditorialContent, EdPhrase, EdVocab, PhraseKind } from './types'

export interface PageText {
  str: string
  /** PDF user space: origin bottom-left, y up. */
  x: number
  y: number
  w: number
  h: number
}

export interface PageRect {
  x0: number
  y0: number
  x1: number
  y1: number
}

export interface PageData {
  /** 1-based page number. */
  n: number
  width: number
  height: number
  items: PageText[]
  /** Where each picture is drawn (full-page backgrounds included). */
  images: PageRect[]
}

/** A picture to cut out of a page. */
export interface ImageRef {
  id: string
  page: number
  rect: PageRect
}

export interface ParsedEditorial {
  content: EditorialContent
  images: ImageRef[]
  /** The day the PDF says it is for (title slide, else the file name), or null. */
  date: string | null
}

// ---- small helpers --------------------------------------------------------------------------------------------------

/** Devanagari, and the stray Latin marks its font produces when read as text. */
const HINDI = {
  test: (s: string) =>
    [...s].some((ch) => {
      const c = ch.codePointAt(0) ?? 0
      return (c >= 0x900 && c <= 0x97f) || c === 0x1d3 || (c >= 0x300 && c <= 0x36f)
    }),
}
const clean = (s: string) => s.replace(/\s+/g, ' ').trim()

interface Row {
  y: number
  text: string
  items: PageText[]
}

/** Text runs regrouped into lines (same height), top to bottom, each left to right. */
export function rows(items: PageText[]): Row[] {
  const out: Row[] = []
  for (const item of items) {
    if (!item.str.trim()) continue
    const tolerance = Math.max(2, (item.h || 10) * 0.3)
    const row = out.find((r) => Math.abs(r.y - item.y) <= tolerance)
    if (row) row.items.push(item)
    else out.push({ y: item.y, text: '', items: [item] })
  }
  out.sort((a, b) => b.y - a.y)
  for (const row of out) {
    row.items.sort((a, b) => a.x - b.x)
    let text = ''
    let end = -Infinity
    for (const it of row.items) {
      if (text && it.x - end > (it.h || 10) * 0.12 && !text.endsWith(' ') && !it.str.startsWith(' ')) text += ' '
      text += it.str
      end = it.x + it.w
    }
    row.text = clean(text)
  }
  return out
}

const area = (r: PageRect) => Math.max(0, r.x1 - r.x0) * Math.max(0, r.y1 - r.y0)

/** The pictures of a page that are not its background, clipped to the page. */
function cardImages(page: PageData): PageRect[] {
  const pageArea = page.width * page.height
  return page.images
    .map((r) => ({ x0: Math.max(0, r.x0), y0: Math.max(0, r.y0), x1: Math.min(page.width, r.x1), y1: Math.min(page.height, r.y1) }))
    .filter((r) => area(r) > pageArea * 0.004 && area(r) < pageArea * 0.45)
}

const label = (page: PageData, word: string) => page.items.find((i) => i.str.trim().toUpperCase() === word)
const centre = (i: PageText) => i.y + i.h / 2

// ---- vocabulary slides ----------------------------------------------------------------------------------------------

const HEAD = /^(\d{1,2})\s+([A-Za-z][A-Za-z' -]*?)\s*(?:\(\d{1,2}\)\s*)?\(([A-Za-z' -]+)\)/

function parseVocabPage(page: PageData): (EdVocab & { n: number; picture: PageRect | null }) | null {
  const syn = label(page, 'SYNONYMS')
  const ant = label(page, 'ANTONYMS')
  const ex = label(page, 'EXAMPLE')
  if (!syn || !ant) return null
  const all = rows(page.items)
  const headRow = all.find((r) => HEAD.test(r.text))
  if (!headRow) return null
  const [, num, word, pron] = HEAD.exec(headRow.text)!

  // ★ Meaning: the line that has it and the ones right under it, up to the first bullet or label
  const english = page.items.filter((i) => !HINDI.test(i.str))
  const meaningItem = english.find((i) => /^\s*Meaning\b/.test(i.str))
  let meaning = ''
  if (meaningItem) {
    const lines: string[] = []
    let lastY = meaningItem.y + 1
    for (const row of rows(english.filter((i) => i.y <= meaningItem.y + 2))) {
      if (/●|^(SYNONYMS|ANTONYMS|EXAMPLE)\b/.test(row.text) || lastY - row.y > 40) break
      lines.push(row.text)
      lastY = row.y
    }
    meaning = clean(lines.join(' ').replace(/^★?\s*Meaning\s*:?\s*/, ''))
  }

  // bullets left of the example box belong to the nearer of the two labels; the box holds the example
  const boxX = ex ? ex.x - 30 : page.width * 0.53
  const synonyms: string[] = []
  const antonyms: string[] = []
  for (const bullet of english.filter((i) => i.str.trim() === '●' && i.x < boxX)) {
    const text = clean(
      english
        .filter((i) => i !== bullet && Math.abs(i.y - bullet.y) < 3 && i.x > bullet.x && i.x < boxX)
        .sort((a, b) => a.x - b.x)
        .map((i) => i.str)
        .join(' '),
    )
    if (!text) continue
    const toSyn = Math.abs(centre(bullet) - centre(syn)) <= Math.abs(centre(bullet) - centre(ant))
    ;(toSyn ? synonyms : antonyms).push(text)
  }
  const example = ex
    ? clean(
        rows(english.filter((i) => i.x >= boxX && i.y < ex.y && i.str.trim() !== '●'))
          .map((r) => r.text)
          .join(' '),
      )
    : ''

  const pictures = cardImages(page).sort((a, b) => area(b) - area(a))
  return { n: Number(num), word: clean(word), pron: clean(pron), meaning, synonyms, antonyms, example, img: '', picture: pictures[0] ?? null }
}

// ---- one-word / phrasal / idiom grids -------------------------------------------------------------------------------

const GRID_TITLES: [RegExp, PhraseKind][] = [
  [/^One[- ]?word substitut/i, 'oneword'],
  [/^Phrasal verbs?\b/i, 'phrasal'],
  [/^Idioms?\s*(&|and)\s*Phrases?/i, 'idiom'],
]

function gridKind(page: PageData): PhraseKind | null {
  const all = rows(page.items)
  if (!all.some((r) => /^\(1\)/.test(r.text))) return null
  for (const row of all.slice(0, 3)) for (const [re, kind] of GRID_TITLES) if (re.test(row.text)) return kind
  return null
}

const CARD = /^\((\d{1,2})\)\s*(.+?)\s+[–—]\s+(.+)$/s
const CARD_HYPHEN = /^\((\d{1,2})\)\s*(.+?)\s+-\s+(.+)$/s

function parseCard(text: string): { n: number; term: string; meaning: string; example: string } | null {
  const m = CARD.exec(text) ?? CARD_HYPHEN.exec(text)
  if (!m) return null
  const [meaning, example = ''] = m[3].split(/\bExample\s*:\s*/i)
  const term = clean(m[2].replace(/\s*\(\d{1,2}\)\s*$/, ''))
  return term ? { n: Number(m[1]), term, meaning: clean(meaning), example: clean(example) } : null
}

function parseGridPage(page: PageData): { n: number; term: string; meaning: string; example: string; picture: PageRect | null }[] {
  const pictures = cardImages(page)
  const groups = new Map<number, PageText[]>()
  const headerY = rows(page.items).find((r) => GRID_TITLES.some(([re]) => re.test(r.text)))?.y ?? Infinity
  const body = page.items.filter((i) => i.y < headerY - 2 && i.str.trim())
  if (pictures.length > 0) {
    // a card's text sits to the left of its picture, on the same band
    for (const item of body) {
      let best = -1
      pictures.forEach((p, k) => {
        if (item.y < p.y0 - 12 || item.y > p.y1 + 6 || p.x0 < item.x - 2) return
        if (best < 0 || p.x0 < pictures[best].x0) best = k
      })
      if (best >= 0) groups.set(best, [...(groups.get(best) ?? []), item])
    }
  } else {
    // no pictures: four quarters of the page
    const ys = body.map((i) => i.y).sort((a, b) => a - b)
    const midY = ys[Math.floor(ys.length / 2)] ?? page.height / 2
    for (const item of body) {
      const k = (item.x < page.width / 2 ? 0 : 1) + (item.y < midY ? 2 : 0)
      groups.set(k, [...(groups.get(k) ?? []), item])
    }
  }
  const cards = []
  for (const [k, items] of groups) {
    const card = parseCard(clean(rows(items).map((r) => r.text).join(' ')))
    if (card) cards.push({ ...card, picture: pictures[k] ?? null })
  }
  return cards.sort((a, b) => a.n - b.n)
}

// ---- idiom usage from the stories -----------------------------------------------------------------------------------

/** The text of the short stories: the pages after a "SHORT STORY" title, up to its moral. */
function storySentences(pages: PageData[]): string[] {
  const out: string[] = []
  let inStory = false
  for (const page of pages) {
    const text = clean(rows(page.items).map((r) => r.text).join(' '))
    if (/\bSHORT STORY\b/.test(text)) {
      inStory = true
      continue
    }
    if (!inStory) continue
    if (/Moral of the Story/i.test(text)) {
      inStory = false
      continue
    }
    out.push(...text.split(/(?<=[.!?]["'”’]?)\s+(?=["'“‘]?[A-Z])/))
  }
  return out
}

const GENERIC = new Set(['to', 'a', 'an', 'the', 'one', "one's", 'someone', "someone's", 'something', 'of'])
const stem = (w: string) => w.slice(0, Math.min(w.length, w.length > 5 ? 5 : 4))
const words = (s: string) => s.toLowerCase().replace(/[‘’]/g, "'").match(/[a-z]+(?:'[a-z]+)*/g) ?? []

/** The shortest story sentence that has every word of the phrase in it (word starts, so "ran" ≠ "run" but "taken"="take"). */
export function usageFor(term: string, sentences: string[]): string {
  const wanted = words(term).filter((w, i) => !(i === 0 && w === 'to') && !GENERIC.has(w)).map(stem)
  if (wanted.length === 0) return ''
  let best = ''
  for (const s of sentences) {
    const have = words(s)
    if (wanted.every((w) => have.some((h) => h.startsWith(w))) && (!best || s.length < best.length)) best = s
  }
  return clean(best)
}

// ---- the date -------------------------------------------------------------------------------------------------------

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']

/** "19th December, 2026" or "19th Dec, 2026" -> "2026-12-19". */
export function findDate(text: string): string | null {
  const m = /\b(\d{1,2})(?:st|nd|rd|th)?\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?,?\s+(20\d{2})\b/i.exec(text)
  if (!m) return null
  const month = MONTHS.indexOf(m[2].toLowerCase()) + 1
  const day = Number(m[1])
  const d = new Date(Date.UTC(Number(m[3]), month - 1, day))
  if (d.getUTCDate() !== day) return null
  return `${m[3]}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

// ---- the whole PDF --------------------------------------------------------------------------------------------------

export function parseEditorial(pages: PageData[], fileName = ''): ParsedEditorial {
  const content: EditorialContent = { vocab: [], oneword: [], phrasal: [], idiom: [] }
  const images: ImageRef[] = []
  const seenVocab = new Set<string>()
  const prefix: Record<PhraseKind, string> = { oneword: 'o', phrasal: 'p', idiom: 'i' }

  for (const page of pages) {
    const vocab = parseVocabPage(page)
    if (vocab) {
      // the slides are repeated at the end of some PDFs: the first copy is kept
      const key = vocab.word.toLowerCase()
      if (seenVocab.has(key)) continue
      seenVocab.add(key)
      const { n: _n, picture, ...card } = vocab
      if (picture) {
        card.img = `v${content.vocab.length + 1}`
        images.push({ id: card.img, page: page.n, rect: picture })
      }
      content.vocab.push(card)
      continue
    }
    const kind = gridKind(page)
    if (!kind || content[kind].length > 0) continue
    for (const { picture, n: _n, ...card } of parseGridPage(page)) {
      const phrase: EdPhrase = { ...card, img: '' }
      if (picture) {
        phrase.img = `${prefix[kind]}${content[kind].length + 1}`
        images.push({ id: phrase.img, page: page.n, rect: picture })
      }
      content[kind].push(phrase)
    }
  }

  // a card without an example gets the sentence of the day's story that uses it
  const story = storySentences(pages)
  for (const kind of ['idiom', 'phrasal', 'oneword'] as const) for (const card of content[kind]) if (!card.example) card.example = usageFor(card.term, story)

  const firstPage = pages[0] ? rows(pages[0].items).map((r) => r.text).join(' ') : ''
  return { content, images, date: findDate(firstPage) ?? findDate(fileName.replace(/[_]+/g, ' ')) }
}
