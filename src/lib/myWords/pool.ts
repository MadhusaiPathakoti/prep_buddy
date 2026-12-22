// "My Words": every word, idiom, phrasal verb and one-word substitute the player has marked as learnt or starred, from every
// English bank, gathered into one pool for the cross-bank revision games (Daily Mixed Review, Fill the Blank, Match Pairs,
// Use It Right). Nothing is copied: the pool is worked out from each bank's own learn / favourite marks every time, so
// un-starring a word in its bank takes it out here too.
import { examplesOf, explanationOf, headwordOf, type BankStudy } from '../bankStudy'
import { idiomsStudy, loadIdioms, loadOneWord, loadPhrasal, loadVocab, oneWordStudy, phrasalStudy, vocabStudy } from '../bankStudies'
import { bankWords } from '../checklist/banks'
import type { Checklist } from '../checklist/types'
import { createLearnStore } from '../dailyLearn'
import { getRootProgress, loadRoots, ROOT_FAV_KEY } from '../rootWords'
import { getFavorites } from '../favorites'
import { HINDU_BANK_KEY, hinduLearn, loadHinduBank } from '../hinduVocab'
import { loadMnemonicBank, MNEMONIC_BANK_KEY, mnemonicLearn } from '../mnemonicVocab'
import type { BankEntry, WordEntry } from '../types'
import { getFullWordBank } from '../wordBankStore'
import { USAGE_KEY, usageLearn } from '../wordUsage'
import { USAGE_WORDS } from '../../data/wordUsage'

export type SourceId = 'vocabulary' | 'synonyms' | 'mnemonic' | 'hindu' | 'idioms' | 'phrasal' | 'oneword' | 'usage' | 'roots' | 'checklist'

/** What kind of thing a word is: Match Pairs and the options of a question only mix words of the same kind. */
export type WordKind = 'word' | 'idiom' | 'phrasal' | 'oneword'

export const SOURCES: { id: SourceId; label: string; icon: string }[] = [
  { id: 'vocabulary', label: 'Vocabulary', icon: '📚' },
  { id: 'synonyms', label: 'Synonyms & Antonyms', icon: '🟰' },
  { id: 'mnemonic', label: 'Mnemonic', icon: '🧠' },
  { id: 'hindu', label: 'The Hindu', icon: '📰' },
  { id: 'idioms', label: 'Idioms', icon: '💬' },
  { id: 'phrasal', label: 'Phrasal Verbs', icon: '🔀' },
  { id: 'oneword', label: 'One Word', icon: '🔤' },
  { id: 'usage', label: 'Word Usage', icon: '✅' },
  { id: 'roots', label: 'Root Words', icon: '🌳' },
  { id: 'checklist', label: 'Daily Checklist', icon: '🗓️' },
]

export const sourceLabel = (id: SourceId) => SOURCES.find((s) => s.id === id)?.label ?? id

export interface MyWord {
  /** Unique across banks, and safe as a synced stats id: `<source>.<id>`. */
  key: string
  source: SourceId
  kind: WordKind
  /** The word, idiom or phrase itself. */
  word: string
  /** What it means (for a one-word substitute: the phrase it replaces). */
  meaning: string
  hindi?: string
  /** Sentences that use the word correctly. */
  examples: string[]
  synonyms: string[]
  antonyms: string[]
  learnt: boolean
  starred: boolean
  /** When it was learnt or starred, whichever is later (ISO), or null when unknown. */
  savedAt: string | null
}

/** Which of the player's words a game should use. */
export type Which = 'all' | 'starred' | 'learnt'

export interface PoolFilter {
  sources: SourceId[]
  which: Which
}

const keyOf = (source: SourceId, id: string | number) =>
  `${source}.${String(id)
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .slice(0, 100)}`

const later = (a: string | null | undefined, b: string | null | undefined) => {
  if (!a) return b ?? null
  if (!b) return a
  return a > b ? a : b
}

const cleanList = (list: readonly string[] | undefined) => [...new Set((list ?? []).map((s) => s.trim()).filter(Boolean))]

/** The marks of one bank: learnt (id -> time) and starred (id -> time or null). */
interface Marks {
  learned: Record<string, string>
  starred: ReadonlyMap<string, string | null>
}

const hasAny = (m: Marks) => Object.keys(m.learned).length > 0 || m.starred.size > 0

function marked<T>(items: readonly T[], marks: Marks, learnId: (t: T) => string, starId: (t: T) => string, make: (t: T, learnt: boolean, starred: boolean, savedAt: string | null) => MyWord): MyWord[] {
  const out: MyWord[] = []
  for (const item of items) {
    const learnedAt = marks.learned[learnId(item)]
    const starred = marks.starred.has(starId(item))
    if (!learnedAt && !starred) continue
    out.push(make(item, !!learnedAt, starred, later(learnedAt, marks.starred.get(starId(item)))))
  }
  return out
}

/** The Vocabulary / Idioms / One Word / Phrasal Verbs banks share one entry shape. */
async function fromStudy(source: SourceId, kind: WordKind, study: BankStudy, load: () => Promise<BankEntry[]>): Promise<MyWord[]> {
  const marks: Marks = { learned: study.learn.getProgress().learned, starred: getFavorites(study.bankKey) }
  if (!hasAny(marks)) return []
  const bank = await load()
  return marked(
    bank,
    marks,
    (e) => e.id,
    (e) => e.id,
    (e, learnt, starred, savedAt) => ({
      key: keyOf(source, e.id),
      source,
      kind,
      word: headwordOf(study, e),
      meaning: explanationOf(study, e),
      examples: examplesOf(e),
      synonyms: [],
      antonyms: [],
      learnt,
      starred,
      savedAt,
    }),
  )
}

async function fromWordBank(): Promise<MyWord[]> {
  // the Synonyms and Antonyms quizzes share one bank and one list of favourites; there is no "learnt" mark
  const marks: Marks = { learned: {}, starred: getFavorites('word-bank') }
  if (!hasAny(marks)) return []
  const bank = (await getFullWordBank()) as WordEntry[]
  return marked(
    bank,
    marks,
    (e) => e.id,
    (e) => e.id,
    (e, learnt, starred, savedAt) => ({
      key: keyOf('synonyms', e.id),
      source: 'synonyms',
      kind: 'word',
      word: e.word,
      meaning: e.meaning,
      examples: cleanList([e.example]),
      synonyms: cleanList(e.synonyms),
      antonyms: cleanList(e.antonyms),
      learnt,
      starred,
      savedAt,
    }),
  )
}

async function fromNumbered(source: 'mnemonic' | 'hindu'): Promise<MyWord[]> {
  const learn = source === 'mnemonic' ? mnemonicLearn : hinduLearn
  const marks: Marks = { learned: learn.getProgress().learned, starred: getFavorites(source === 'mnemonic' ? MNEMONIC_BANK_KEY : HINDU_BANK_KEY) }
  if (!hasAny(marks)) return []
  const bank = source === 'mnemonic' ? await loadMnemonicBank() : await loadHinduBank()
  return marked(
    bank,
    marks,
    (w) => String(w.n),
    (w) => w.id,
    (w, learnt, starred, savedAt) => ({
      key: keyOf(source, w.n),
      source,
      kind: 'word',
      word: w.word,
      meaning: w.meaning,
      hindi: w.hindi,
      examples: cleanList(w.examples),
      synonyms: cleanList(w.synonyms),
      antonyms: cleanList(w.antonyms),
      learnt,
      starred,
      savedAt,
    }),
  )
}

function fromUsage(): MyWord[] {
  const marks: Marks = { learned: usageLearn.getProgress().learned, starred: getFavorites(USAGE_KEY) }
  if (!hasAny(marks)) return []
  return marked(
    USAGE_WORDS,
    marks,
    (w) => w.id,
    (w) => w.id,
    (w, learnt, starred, savedAt) => ({
      key: keyOf('usage', w.id),
      source: 'usage',
      kind: 'word',
      word: w.word,
      meaning: w.meaning,
      examples: w.sentences.filter((s) => s.ok).map((s) => s.text),
      synonyms: cleanList(w.synonyms),
      antonyms: [],
      learnt,
      starred,
      savedAt,
    }),
  )
}

/** Root Words: every word of the roots completed or starred (the marks are per root, so a word takes its root's). */
async function fromRoots(): Promise<MyWord[]> {
  const marks: Marks = { learned: getRootProgress().learned, starred: getFavorites(ROOT_FAV_KEY) }
  if (!hasAny(marks)) return []
  const out = new Map<string, MyWord>()
  for (const root of await loadRoots()) {
    const learnt = !!marks.learned[root.id]
    const starred = marks.starred.has(root.id)
    if (!learnt && !starred) continue
    const times = [marks.learned[root.id], marks.starred.get(root.id)].filter((t): t is string => !!t).sort()
    for (const w of root.words) {
      const key = keyOf('roots', w.key)
      if (out.has(key)) continue
      out.set(key, {
        key,
        source: 'roots',
        kind: 'word',
        word: w.word,
        meaning: w.meaning,
        hindi: w.hindi,
        examples: cleanList(w.examples),
        synonyms: cleanList(w.synonyms),
        antonyms: cleanList(w.antonyms),
        learnt,
        starred,
        savedAt: times.at(-1) ?? null,
      })
    }
  }
  return [...out.values()]
}

const CHECKLIST_KIND = { vocab: 'word', idiom: 'idiom', phrasal: 'phrasal', oneword: 'oneword' } as const

/** The Daily Checklist's words: everything from the days marked as learnt (those checklists are loaded by the caller). */
export function fromChecklists(checklists: Checklist[]): MyWord[] {
  const learnt = createLearnStore('checklist').getProgress().learned
  const out = new Map<string, MyWord>()
  for (const bank of ['vocab', 'idiom', 'phrasal', 'oneword'] as const) {
    for (const w of bankWords(checklists, bank)) {
      const key = keyOf('checklist', `${bank}-${w.term}`)
      if (out.has(key)) continue
      const day = checklists.find((c) => c.date === w.date)
      const item = day?.items.find((i) => i.term.toLowerCase() === w.term.toLowerCase())
      const sentence = item && item.kind !== 'vocab' ? item.sentence : ''
      out.set(key, {
        key,
        source: 'checklist',
        kind: CHECKLIST_KIND[bank],
        word: w.term,
        meaning: w.meaning,
        examples: cleanList([sentence]),
        synonyms: item?.kind === 'vocab' ? cleanList(item.synonyms.map((s) => s.word)) : [],
        antonyms: item?.kind === 'vocab' ? cleanList(item.antonyms.map((s) => s.word)) : [],
        learnt: true,
        starred: false,
        savedAt: learnt[w.date] ?? null,
      })
    }
  }
  return [...out.values()]
}

/** True when the player has learnt or starred anything in the banks that live in this browser (the checklist needs the account). */
export function hasLocalMarks(): boolean {
  const any = (learned: Record<string, string>, starred: ReadonlyMap<string, unknown>) => Object.keys(learned).length > 0 || starred.size > 0
  return (
    [vocabStudy, idiomsStudy, oneWordStudy, phrasalStudy].some((s) => any(s.learn.getProgress().learned, getFavorites(s.bankKey))) ||
    getFavorites('word-bank').size > 0 ||
    any(mnemonicLearn.getProgress().learned, getFavorites(MNEMONIC_BANK_KEY)) ||
    any(hinduLearn.getProgress().learned, getFavorites(HINDU_BANK_KEY)) ||
    any(usageLearn.getProgress().learned, getFavorites(USAGE_KEY)) ||
    any(getRootProgress().learned, getFavorites(ROOT_FAV_KEY))
  )
}

export interface LoadedPool {
  words: MyWord[]
  /** Banks that could not be loaded (e.g. offline); their words are missing from `words`. */
  failed: SourceId[]
}

/** Every learnt or starred word in the banks kept in this browser. Banks with nothing marked are not even downloaded. */
export async function loadLocalPool(): Promise<LoadedPool> {
  const jobs: [SourceId, () => Promise<MyWord[]>][] = [
    ['vocabulary', () => fromStudy('vocabulary', 'word', vocabStudy, loadVocab)],
    ['synonyms', fromWordBank],
    ['mnemonic', () => fromNumbered('mnemonic')],
    ['hindu', () => fromNumbered('hindu')],
    ['idioms', () => fromStudy('idioms', 'idiom', idiomsStudy, loadIdioms)],
    ['phrasal', () => fromStudy('phrasal', 'phrasal', phrasalStudy, loadPhrasal)],
    ['oneword', () => fromStudy('oneword', 'oneword', oneWordStudy, loadOneWord)],
    ['usage', async () => fromUsage()],
    ['roots', fromRoots],
  ]
  const results = await Promise.allSettled(jobs.map(([, run]) => run()))
  const words: MyWord[] = []
  const failed: SourceId[] = []
  results.forEach((r, i) => {
    if (r.status === 'fulfilled') words.push(...r.value)
    else failed.push(jobs[i][0])
  })
  return { words, failed }
}

export function filterPool(words: readonly MyWord[], filter: PoolFilter): MyWord[] {
  const sources = new Set(filter.sources)
  return words.filter((w) => sources.has(w.source) && (filter.which === 'all' || (filter.which === 'starred' ? w.starred : w.learnt)))
}

export function countBySource(words: readonly MyWord[]): Record<SourceId, number> {
  const out = Object.fromEntries(SOURCES.map((s) => [s.id, 0])) as Record<SourceId, number>
  for (const w of words) out[w.source]++
  return out
}

/** Every bank the player has words in, learnt and starred alike. */
export const defaultFilter = (words: readonly MyWord[]): PoolFilter => ({ sources: [...new Set(words.map((w) => w.source))], which: 'all' })
