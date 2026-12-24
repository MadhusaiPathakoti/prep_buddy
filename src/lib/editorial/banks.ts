import { getResults, recordGame, type AskedItem } from '../checklist/results'
import type { Checklist } from '../checklist/types'
import { cardKey, type EdTopic } from './questions'
import { getEdResults, recordEdGame } from './results'
import { getPvResults, recordPvGame } from '../perfection/results'
import type { PerfectionDay } from '../perfection/types'
import { ED_LABEL, type EditorialDay, type EdKind } from './types'

// The word banks of Daily Editorial Analysis: the cards of every editorial day marked as learnt, and, when asked for,
// those of every learnt Daily Checklist too, sorted by kind. Like the checklist's own banks they are worked out from the
// learnt days rather than stored again, so marking a day fills them and un-marking or deleting it takes its words back out.
//
// A checklist day is turned into the editorial shape so both sources play in one game. Its date is prefixed (`chk:`) so
// the two sources never mix up a day: a game's results go back to the source each question came from.

export type BankId = 'vocab' | 'synonyms' | 'antonyms' | 'oneword' | 'phrasal' | 'idiom'

export const BANKS: { id: BankId; label: string; icon: string; kinds: EdKind[]; topic?: EdTopic }[] = [
  { id: 'vocab', label: ED_LABEL.vocab, icon: '📚', kinds: ['vocab'] },
  { id: 'synonyms', label: 'Synonyms', icon: '🟰', kinds: ['vocab'], topic: 'synonyms' },
  { id: 'antonyms', label: 'Antonyms', icon: '↔️', kinds: ['vocab'], topic: 'antonyms' },
  { id: 'oneword', label: ED_LABEL.oneword, icon: '🔤', kinds: ['oneword'] },
  { id: 'phrasal', label: ED_LABEL.phrasal, icon: '🔀', kinds: ['phrasal'] },
  { id: 'idiom', label: ED_LABEL.idiom, icon: '💬', kinds: ['idiom'] },
]

export const bankById = (id: string | null | undefined) => BANKS.find((b) => b.id === id)

// ---- filters --------------------------------------------------------------------------------------------------------

export type Source = 'editorial' | 'checklist' | 'both'

export const SOURCES: { id: Source; label: string }[] = [
  { id: 'editorial', label: 'Editorials' },
  { id: 'checklist', label: 'Checklists' },
  { id: 'both', label: 'Both' },
]

export const LAST_DAYS = [3, 7, 15, 30]

export interface BankFilters {
  source: Source
  /** Only days within the last this many days (today counts); 0 = no limit. */
  last: number
  /** YYYY-MM-DD bounds, '' = open. Used when `last` is 0. */
  from: string
  to: string
  /** Only what was answered wrong (or marked "didn't know") the last time it came up. */
  missed: boolean
}

const isDay = (s: string | null): s is string => !!s && /^20\d{2}-\d{2}-\d{2}$/.test(s)

export function readFilters(params: URLSearchParams): BankFilters {
  const source = SOURCES.find((s) => s.id === params.get('source'))?.id ?? 'editorial'
  const last = Math.max(0, Math.min(3650, Math.floor(Number(params.get('last')) || 0)))
  const from = params.get('from')
  const to = params.get('to')
  return { source, last, from: !last && isDay(from) ? from : '', to: !last && isDay(to) ? to : '', missed: params.get('missed') === '1' }
}

/** The filters as a query string (without '?'), leaving out the defaults. `extra` is added first (e.g. bank=idiom). */
export function filterQuery(f: BankFilters, extra: Record<string, string> = {}): string {
  const p = new URLSearchParams(extra)
  if (f.source !== 'editorial') p.set('source', f.source)
  if (f.last) p.set('last', String(f.last))
  else {
    if (f.from) p.set('from', f.from)
    if (f.to) p.set('to', f.to)
  }
  if (f.missed) p.set('missed', '1')
  return p.toString()
}

/** Today as YYYY-MM-DD in the user's own time zone, optionally some days earlier. */
function localDay(daysAgo: number, now: Date): string {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** Does a day (YYYY-MM-DD) fall within the filters' period? */
export function inPeriod(date: string, f: BankFilters, now = new Date()): boolean {
  if (f.last) return date >= localDay(f.last - 1, now)
  return (!f.from || date >= f.from) && (!f.to || date <= f.to)
}

/** A short description of the period, e.g. "the last 7 days" or "1 Dec 2026 – 15 Dec 2026". */
export function describePeriod(f: BankFilters): string {
  const fmt = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  if (f.last) return f.last === 1 ? 'today' : `the last ${f.last} days`
  if (f.from && f.to) return `${fmt(f.from)} – ${fmt(f.to)}`
  if (f.from) return `from ${fmt(f.from)}`
  if (f.to) return `up to ${fmt(f.to)}`
  return 'all learnt days'
}

// ---- checklists in the editorial shape ------------------------------------------------------------------------------

export const CHECKLIST_PREFIX = 'chk:'
export const isChecklistDate = (date: string) => date.startsWith(CHECKLIST_PREFIX)
/** Perfection Vocab days (a section of its own, src/pages/perfection) play in the same games, marked the same way. */
export const PERFECTION_PREFIX = 'pv:'
export const isPerfectionDate = (date: string) => date.startsWith(PERFECTION_PREFIX)
/** The calendar day of a (possibly prefixed) date. */
export const plainDay = (date: string) => date.replace(/^(?:chk|pv):/, '')
/** Which section a (possibly prefixed) date belongs to. */
export const sourceName = (date: string) => (isChecklistDate(date) ? 'Checklist' : isPerfectionDate(date) ? 'Perfection Vocab' : 'Editorial')

export function perfectionAsDay(d: PerfectionDay): EditorialDay {
  return {
    date: `${PERFECTION_PREFIX}${d.date}`,
    vocab: d.words.map((w) => ({ word: w.word, pron: '', meaning: w.meaning, synonyms: w.synonyms, antonyms: w.antonyms, example: w.example, img: '' })),
    oneword: [],
    phrasal: [],
    idiom: [],
  }
}

export function checklistAsDay(c: Checklist): EditorialDay {
  const day: EditorialDay = { date: `${CHECKLIST_PREFIX}${c.date}`, vocab: [], oneword: [], phrasal: [], idiom: [] }
  for (const item of c.items) {
    if (item.kind === 'vocab')
      day.vocab.push({ word: item.term, pron: '', meaning: item.meaning, synonyms: item.synonyms.map((n) => n.word), antonyms: item.antonyms.map((n) => n.word), example: '', img: '' })
    else day[item.kind].push({ term: item.term, meaning: item.meaning, example: item.sentence, img: '' })
  }
  return day
}

/** Days newest first (an editorial before a checklist of the same day). */
export function sortDays(days: EditorialDay[]): EditorialDay[] {
  return [...days].sort((a, b) => plainDay(b.date).localeCompare(plainDay(a.date)) || Number(isChecklistDate(a.date)) - Number(isChecklistDate(b.date)))
}

/** The same days with a card that came up on several days kept only once: on the newest day (the first in the list). */
export function withoutRepeats(days: EditorialDay[]): EditorialDay[] {
  const seen = new Set<string>()
  const keep = (kind: EdKind, term: string) => {
    const key = cardKey(kind, term)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  }
  return days.map((d) => ({
    ...d,
    vocab: d.vocab.filter((v) => keep('vocab', v.word)),
    oneword: d.oneword.filter((p) => keep('oneword', p.term)),
    phrasal: d.phrasal.filter((p) => keep('phrasal', p.term)),
    idiom: d.idiom.filter((p) => keep('idiom', p.term)),
  }))
}

// ---- bank entries ---------------------------------------------------------------------------------------------------

export interface BankEntry {
  /** The (possibly prefixed) date of the day it came from, and its card key: together they name it in results. */
  date: string
  key: string
  kind: EdKind
  term: string
  pron: string
  meaning: string
  synonyms: string[]
  antonyms: string[]
  example: string
  img: string
}

/** A bank's entries in alphabetical order. Pass days through withoutRepeats first so each entry comes once. */
export function bankEntries(days: EditorialDay[], bank: BankId): BankEntry[] {
  const out: BankEntry[] = []
  for (const day of days) {
    if (bank === 'vocab' || bank === 'synonyms' || bank === 'antonyms')
      for (const v of day.vocab) {
        if (bank !== 'vocab' && v[bank].length === 0) continue
        out.push({ date: day.date, key: cardKey('vocab', v.word), kind: 'vocab', term: v.word, pron: v.pron, meaning: v.meaning, synonyms: v.synonyms, antonyms: v.antonyms, example: v.example, img: v.img })
      }
    else for (const p of day[bank]) out.push({ date: day.date, key: cardKey(bank, p.term), kind: bank, term: p.term, pron: '', meaning: p.meaning, synonyms: [], antonyms: [], example: p.example, img: p.img })
  }
  return out.sort((a, b) => a.term.localeCompare(b.term))
}

/** Every card of these days once: vocabulary, one-word substitutes, phrasal verbs and idioms. */
export function allEntries(days: EditorialDay[]): BankEntry[] {
  return (['vocab', 'oneword', 'phrasal', 'idiom'] as const).flatMap((k) => bankEntries(days, k))
}

// ---- results --------------------------------------------------------------------------------------------------------

/** Files what was asked in a bank game or revision under each source's own results (never as a scored play of a day). */
/** "<date>|<card key>" of everything missed the last time it came up, in any source (dates prefixed as above). */
export function missedKeys(): Set<string> {
  const out = new Set<string>()
  for (const [date, r] of Object.entries(getEdResults())) for (const key of r.missed) out.add(`${date}|${key}`)
  for (const [date, r] of Object.entries(getResults())) for (const key of r.missed) out.add(`${CHECKLIST_PREFIX}${date}|${key}`)
  for (const [date, r] of Object.entries(getPvResults())) for (const key of r.missed) out.add(`${PERFECTION_PREFIX}${date}|${key}`)
  return out
}

export function recordBankGame(asked: AskedItem[], at = new Date().toISOString()) {
  const editorial = asked.filter((a) => !isChecklistDate(a.date) && !isPerfectionDate(a.date))
  const checklist = asked.filter((a) => isChecklistDate(a.date)).map((a) => ({ ...a, date: plainDay(a.date) }))
  const perfection = asked.filter((a) => isPerfectionDate(a.date)).map((a) => ({ ...a, date: plainDay(a.date) }))
  if (editorial.length) recordEdGame(editorial, false, at)
  if (checklist.length) recordGame(checklist, false, at)
  if (perfection.length) recordPvGame(perfection, false, at)
}

