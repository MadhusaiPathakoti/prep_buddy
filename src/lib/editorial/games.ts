// The practice games of Daily Editorial Analysis (Odd One Out, Fill in the Blanks, Match the Following, Memory Flip,
// Picture Recall, Word Ladder): which days and cards a game draws from, and each game's rounds. Pure functions, so they
// are the same in the browser and in tests.

import { formatDay } from '../checklist/dates'
import { shuffle } from '../generators'
import { getHistory } from '../storage'
import { tooSimilar } from '../bankStudy'
import { allEntries, CHECKLIST_PREFIX, isChecklistDate, LAST_DAYS, plainDay, sourceName, SOURCES, withoutRepeats, type BankEntry, type Source } from './banks'
import { closeInMeaning } from './questions'
import { ED_KINDS, type EditorialDay, type EdKind } from './types'

export { LAST_DAYS, SOURCES }

// ---- what a game draws from -----------------------------------------------------------------------------------------

export interface Selection {
  source: Source
  /** Only days marked as learnt (the word banks); otherwise every uploaded day. */
  learntOnly: boolean
  /** The last this many days; 0 = no limit (then `from` / `to` apply). */
  last: number
  from: string
  to: string
  /** Chosen days (checklist ones prefixed `chk:`); empty = every day in the period. */
  days: string[]
  /** Kinds of card; empty = all. */
  kinds: EdKind[]
}

const isDay = (s: string | null): s is string => !!s && /^20\d{2}-\d{2}-\d{2}$/.test(s)
const isDayId = (s: string) => isDay(plainDay(s))

export function readSelection(params: URLSearchParams): Selection {
  const last = Math.max(0, Math.min(3650, Math.floor(Number(params.get('last')) || 0)))
  const from = params.get('from')
  const to = params.get('to')
  return {
    source: SOURCES.find((s) => s.id === params.get('source'))?.id ?? 'editorial',
    learntOnly: params.get('learnt') === '1',
    last,
    from: !last && isDay(from) ? from : '',
    to: !last && isDay(to) ? to : '',
    days: (params.get('days') ?? '').split(',').filter(isDayId).slice(0, 400),
    kinds: (params.get('kinds') ?? '').split(',').filter((k): k is EdKind => (ED_KINDS as string[]).includes(k)),
  }
}

/** The selection as a query string, leaving out the defaults. */
export function selectionQuery(s: Selection): string {
  const p = new URLSearchParams()
  if (s.source !== 'editorial') p.set('source', s.source)
  if (s.learntOnly) p.set('learnt', '1')
  if (s.last) p.set('last', String(s.last))
  else {
    if (s.from) p.set('from', s.from)
    if (s.to) p.set('to', s.to)
  }
  if (s.days.length) p.set('days', s.days.join(','))
  if (s.kinds.length && s.kinds.length < ED_KINDS.length) p.set('kinds', s.kinds.join(','))
  return p.toString()
}

function localDay(daysAgo: number, now: Date): string {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** Is a day (YYYY-MM-DD) inside the selection's period? */
export function inSelectionPeriod(date: string, s: Pick<Selection, 'last' | 'from' | 'to'>, now = new Date()): boolean {
  if (s.last) return date >= localDay(s.last - 1, now)
  return (!s.from || date >= s.from) && (!s.to || date <= s.to)
}

export interface DayOption {
  /** The day's id: its date, prefixed `chk:` for a checklist and `pv:` for Perfection Vocab. */
  id: string
  source: 'editorial' | 'checklist' | 'perfection'
  date: string
  learnt: boolean
  cards: number
}

/** The days the selection's source, "learnt only" and period allow, newest first (before picking particular ones). */
export function dayOptions(
  editorial: { date: string; cards: number }[],
  checklist: { date: string; cards: number }[],
  learnt: { editorial: Record<string, unknown>; checklist: Record<string, unknown> },
  s: Selection,
  now = new Date(),
): DayOption[] {
  const out: DayOption[] = []
  if (s.source !== 'checklist') for (const d of editorial) out.push({ id: d.date, source: 'editorial', date: d.date, learnt: !!learnt.editorial[d.date], cards: d.cards })
  if (s.source !== 'editorial') for (const d of checklist) out.push({ id: `${CHECKLIST_PREFIX}${d.date}`, source: 'checklist', date: d.date, learnt: !!learnt.checklist[d.date], cards: d.cards })
  return out
    .filter((d) => (!s.learntOnly || d.learnt) && inSelectionPeriod(d.date, s, now))
    .sort((a, b) => b.date.localeCompare(a.date) || Number(a.source === 'checklist') - Number(b.source === 'checklist'))
}

/** The ids of the days a game plays: the picked ones that are still on offer, or every one on offer. */
export function chosenDays(options: DayOption[], s: Selection): string[] {
  const offered = new Set(options.map((o) => o.id))
  const picked = s.days.filter((d) => offered.has(d))
  return picked.length ? picked : options.map((o) => o.id)
}

/** Every card of the days, each once (on its newest day), of the selected kinds. */
export function gameEntries(days: EditorialDay[], kinds: EdKind[]): BankEntry[] {
  const sorted = [...days].sort((a, b) => plainDay(b.date).localeCompare(plainDay(a.date)))
  return allEntries(withoutRepeats(sorted)).filter((e) => kinds.length === 0 || kinds.includes(e.kind))
}

// ---- answers that are typed -----------------------------------------------------------------------------------------

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^a-z' ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

function distance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0]
    row[0] = i
    for (let j = 1; j <= b.length; j++) {
      const cur = row[j]
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1))
      prev = cur
    }
  }
  return row[b.length]
}

/** 'right', 'close' (one slip in a longer word: counted right, the spelling is shown) or 'wrong'. */
export function checkTyped(typed: string, answers: string[]): 'right' | 'close' | 'wrong' {
  const t = norm(typed)
  if (!t) return 'wrong'
  const wanted = answers.map(norm).filter(Boolean)
  if (wanted.includes(t)) return 'right'
  if (wanted.some((a) => a.length >= 6 && distance(t, a) <= 1)) return 'close'
  return 'wrong'
}

/** "B _ _ _ _ _ _ _ _" for "Bifurcate": the first letter, a mark per letter, spaces kept between words. */
export function letterMask(word: string, revealed = 1): string {
  let shown = 0
  return [...word]
    .map((ch) => {
      if (!/[a-z]/i.test(ch)) return ch === ' ' ? '   ' : ch
      shown++
      return shown <= revealed ? ch.toUpperCase() : '_'
    })
    .join(' ')
    .replace(/ {4,}/g, '   ')
}

// ---- Fill in the Blanks ---------------------------------------------------------------------------------------------

export interface BlankRound {
  entry: BankEntry
  /** The example with the word taken out. */
  sentence: string
  /** The form the sentence used ("bifurcates"); the base word is accepted too. */
  answer: string
}

/** The example with the card's word taken out, and the form that was there; null when the sentence does not use it recognisably. */
export function blankFor(entry: BankEntry): BlankRound | null {
  const text = entry.example
  if (!text) return null
  const words = entry.term.trim().split(/\s+/)
  // the word exactly as the card has it, else in another form
  let re = new RegExp(`(?<![\\p{L}-])${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s+')}(?![\\p{L}-])`, 'iu')
  if (re.test(text)) {
    /* found */
  } else if (words.length === 1) {
    const w = words[0].replace(/[^A-Za-z]/g, '')
    if (w.length < 3) return null
    const stem = w.length > 6 ? w.slice(0, w.length - 2) : w.length > 4 ? w.slice(0, w.length - 1) : w
    re = new RegExp(`\\b${stem}[a-z]*\\b`, 'i')
  } else {
    // phrasal verbs change their first word (run -> ran, get -> gets): only the particles have to match exactly
    const [head, ...rest] = words.map((w) => w.replace(/[^A-Za-z']/g, ''))
    const first = head.length > 3 ? `${head.slice(0, 3)}[a-z]*` : `[a-z]{2,6}`
    re = new RegExp(`\\b${first}\\s+${rest.join('\\s+')}\\b`, 'i')
    if (!re.test(text)) re = new RegExp(`\\b${[head, ...rest].join('\\s+')}\\b`, 'i')
  }
  const m = re.exec(text)
  if (!m) return null
  return { entry, sentence: `${text.slice(0, m.index)}_____${text.slice(m.index + m[0].length)}`, answer: m[0] }
}

export function blankRounds(entries: BankEntry[], count: number): BlankRound[] {
  const out: BlankRound[] = []
  for (const e of shuffle(entries)) {
    if (out.length >= count) break
    const round = blankFor(e)
    if (round) out.push(round)
  }
  return out
}

// ---- Odd One Out ----------------------------------------------------------------------------------------------------

export interface OddRound {
  entry: BankEntry
  /** What the three belong to: 'synonyms' of the word, or its 'antonyms'. */
  group: 'synonyms' | 'antonyms'
  options: string[]
  odd: string
}

/** Three of a word's synonyms (or antonyms) and one word that does not belong: from the other side, or another card. */
export function oddRounds(entries: BankEntry[], count: number): OddRound[] {
  const vocab = entries.filter((e) => e.kind === 'vocab')
  const out: OddRound[] = []
  for (const entry of shuffle(vocab)) {
    if (out.length >= count) break
    const groups = shuffle((['synonyms', 'antonyms'] as const).filter((g) => entry[g].length >= 3))
    const group = groups[0]
    if (!group) continue
    const three = shuffle(entry[group]).slice(0, 3)
    const other = group === 'synonyms' ? entry.antonyms : entry.synonyms
    const outsiders = shuffle(vocab.filter((v) => v !== entry && !v.synonyms.concat(v.antonyms, v.term).some((w) => three.includes(w))).flatMap((v) => [v.term, ...v.synonyms]))
    const odd = [...shuffle(other), ...outsiders].find((w) => !three.some((t) => tooSimilar(t, w)))
    if (!odd) continue
    out.push({ entry, group, options: shuffle([...three, odd]), odd })
  }
  return out
}

// ---- Match the Following / Memory Flip ------------------------------------------------------------------------------

export type MatchMode = 'meaning' | 'picture' | 'synonym' | 'antonym'

export const MATCH_MODES: { id: MatchMode; label: string }[] = [
  { id: 'meaning', label: 'Meaning' },
  { id: 'picture', label: 'Picture' },
  { id: 'synonym', label: 'Synonym' },
  { id: 'antonym', label: 'Antonym' },
]

export interface Pair {
  entry: BankEntry
  /** The text it is matched with; for 'picture', the picture's id (the picture itself is looked up by day). */
  value: string
}

export function canPair(e: BankEntry, mode: MatchMode): boolean {
  if (mode === 'picture') return !!e.img && !isChecklistDate(e.date)
  if (mode === 'synonym') return e.synonyms.length > 0
  if (mode === 'antonym') return e.antonyms.length > 0
  return !!e.meaning
}

const valueOf = (e: BankEntry, mode: MatchMode) => (mode === 'picture' ? `${e.date}|${e.img}` : mode === 'synonym' ? shuffle(e.synonyms)[0] : mode === 'antonym' ? shuffle(e.antonyms)[0] : e.meaning)

/** `rounds` sets of up to `size` pairs; nothing in a set reads the same as anything else in it, so every match is clear. */
export function pairRounds(entries: BankEntry[], mode: MatchMode, rounds: number, size: number): Pair[][] {
  const out: Pair[][] = []
  let set: Pair[] = []
  for (const entry of shuffle(entries.filter((e) => canPair(e, mode)))) {
    if (out.length >= rounds) break
    const value = valueOf(entry, mode)
    const clash = (p: Pair) => p.entry.term.toLowerCase() === entry.term.toLowerCase() || (mode !== 'picture' && tooSimilar(p.value, value)) || (mode === 'meaning' && closeInMeaning(p.value, value)) || p.entry.synonyms.includes(value) || entry.synonyms.includes(p.value)
    if (!value || set.some(clash)) continue
    set.push({ entry, value })
    if (set.length === size) {
      out.push(set)
      set = []
    }
  }
  if (set.length >= 3 && out.length < rounds) out.push(set)
  return out
}

/** The pictures these cards need: date -> picture ids. */
export function picturesOf(entries: BankEntry[]): Record<string, string[]> {
  const out: Record<string, string[]> = {}
  for (const e of entries) if (e.img && !isChecklistDate(e.date) && !out[e.date]?.includes(e.img)) (out[e.date] ??= []).push(e.img)
  return out
}

// ---- Picture Recall -------------------------------------------------------------------------------------------------

export function pictureRounds(entries: BankEntry[], count: number): BankEntry[] {
  return shuffle(entries.filter((e) => canPair(e, 'picture'))).slice(0, count)
}

// ---- which games a pool can feed ------------------------------------------------------------------------------------

export type GameId = 'odd-one-out' | 'fill-blanks' | 'match' | 'memory' | 'picture-recall' | 'word-ladder'

export const GAMES: { id: GameId; title: string; icon: string; text: string; kinds?: EdKind[] }[] = [
  { id: 'fill-blanks', title: 'Fill in the Blanks', icon: '✍️', text: 'Type the missing word back into its example sentence. Only the first letter is shown; hints cost points.' },
  { id: 'odd-one-out', title: 'Odd One Out', icon: '🧩', text: 'Three words share a meaning (or are all opposites of one word). Tap the one that does not belong.', kinds: ['vocab'] },
  { id: 'match', title: 'Match the Following', icon: '🔗', text: 'Five pairs a round: match each word with its meaning, picture, synonym or antonym, against the clock.' },
  { id: 'memory', title: 'Memory Flip', icon: '🃏', text: 'Flip the tiles two at a time to find each word and its picture or meaning, in as few moves as you can.' },
  { id: 'picture-recall', title: 'Picture Recall', icon: '🖼️', text: 'Only the picture is shown: type the word, idiom or phrase it stands for.' },
  { id: 'word-ladder', title: 'Word Ladder', icon: '🪜', text: 'A race against the clock: every right answer climbs a rung, a wrong one slides you down. Beat your best.' },
]

export const gameById = (id: string | undefined) => GAMES.find((g) => g.id === id)

/** How many rounds a game could make from these cards (0 = it cannot be played with them). */
export function playable(game: GameId, entries: BankEntry[]): number {
  switch (game) {
    case 'fill-blanks':
      return entries.filter((e) => blankFor(e)).length
    case 'odd-one-out':
      return entries.filter((e) => e.kind === 'vocab' && (e.synonyms.length >= 3 || e.antonyms.length >= 3)).length
    case 'match':
    case 'memory':
      return entries.filter((e) => e.meaning).length >= 3 ? entries.length : 0
    case 'picture-recall':
      return entries.filter((e) => canPair(e, 'picture')).length
    case 'word-ladder':
      return entries.length >= 4 ? entries.length : 0
  }
}

// ---- Word Ladder ----------------------------------------------------------------------------------------------------

export const LADDER_TIMES = [60, 90, 120]

/** `section`: each section keeps its own best scores. */
export const ladderGameId = (seconds: number, section = 'editorial') => `${section}-ladder-${seconds}`

/** The best score of a ladder length, from the game's history (which the account sync carries). */
export const ladderBest = (seconds: number, section = 'editorial') => getHistory(ladderGameId(seconds, section)).reduce((best, s) => Math.max(best, s.correct), 0)

/** "Editorial · Sat, 19 Dec 2026": where a card came from. */
export const sourceLabel = (e: BankEntry) => `${sourceName(e.date)} · ${formatDay(plainDay(e.date))}`
