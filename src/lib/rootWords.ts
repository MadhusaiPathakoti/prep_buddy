// Root Words: the vocabulary of every English bank grouped by the Latin / Greek root each word comes from. The data is built
// by scripts/root-words/build.mts (an AI names the roots, a second model checks every root -> word claim against the word's
// real etymology) into src/data/rootWords.json, which is loaded on demand so it stays out of the app's first download.
//
// What the player does is saved per root, in the same shapes as the other banks so it syncs to their account:
//   prepbuddy:root-words:learn         {size, learned: {rootId: ISO time marked completed}}
//   prepbuddy:favorites:root-words     {rootId: ISO time starred}
//   prepbuddy:root-words:learn-today   {date, ids}  today's roots (this browser only)

import { getFavorites } from './favorites'
import { localDateKey } from './dailyLearn'

export const ROOT_FAV_KEY = 'root-words'
const LEARN_KEY = 'prepbuddy:root-words:learn'
const TODAY_KEY = 'prepbuddy:root-words:learn-today'

export const ROOT_DAILY_SIZES = [1, 2, 3, 4, 5]
const DEFAULT_SIZE = 3

export type SourceId = 'mnemonic' | 'hindu' | 'vocabulary' | 'wordbank' | 'usage'
export const SOURCE_LABEL: Record<SourceId, string> = {
  mnemonic: 'Mnemonic Vocab',
  hindu: 'The Hindu',
  vocabulary: 'Vocabulary',
  wordbank: 'Synonyms & Antonyms',
  usage: 'Word Usage',
}

export interface RootWord {
  key: string
  word: string
  pos: string
  meaning: string
  hindi?: string
  pronunciation: string
  usage: string
  /** rootId -> how the word breaks into that root and the rest, e.g. "bene (well) + vol (wish) + -ent". */
  parts: Record<string, string>
  examples: string[]
  synonyms: string[]
  antonyms: string[]
  sources: SourceId[]
}

export interface Root {
  id: string
  /** The spellings it takes inside words; the first is its name. */
  forms: string[]
  meaning: string
  origin: 'Latin' | 'Greek'
  words: RootWord[]
}

interface RawData {
  roots: { id: string; forms: string[]; meaning: string; origin: 'Latin' | 'Greek'; words: string[] }[]
  words: Record<string, Omit<RootWord, 'key'>>
}

let loading: Promise<Root[]> | null = null

/** Every root with its words, alphabetical by root. Loaded once and shared. */
export function loadRoots(): Promise<Root[]> {
  loading ??= import('../data/rootWords.json')
    .then((m) => {
      const data = m.default as unknown as RawData
      return data.roots
        .map((r) => ({ ...r, words: r.words.map((k) => ({ key: k, ...data.words[k] })).filter((w) => w.word) }))
        .filter((r) => r.words.length > 0)
        .sort((a, b) => a.forms[0].localeCompare(b.forms[0]))
    })
    .catch((err: unknown) => {
      loading = null
      throw err
    })
  return loading
}

/** How the word is built from `rootId`; a word whose breakdown was written under another root shows that one instead. */
export const partFor = (w: Pick<RootWord, 'parts'>, rootId: string): string | undefined => w.parts[rootId] ?? Object.values(w.parts)[0]

/** "spec / spect / spic" */
export const rootLabel = (r: Pick<Root, 'forms'>) => r.forms.slice(0, 3).join(' / ')

// ─── completed roots ──────────────────────────────────────────────────────────

export interface RootProgress {
  size: number
  learned: Record<string, string>
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function writeJson(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // localStorage unavailable (private mode, quota): nothing is saved
  }
}

export function getRootProgress(): RootProgress {
  const raw = readJson<Partial<RootProgress>>(LEARN_KEY, {})
  const size = ROOT_DAILY_SIZES.includes(Number(raw.size)) ? Number(raw.size) : DEFAULT_SIZE
  const learned = raw.learned && typeof raw.learned === 'object' ? raw.learned : {}
  return { size, learned }
}

function saveProgress(p: RootProgress): RootProgress {
  // keep anything else the record holds (the account sync stores the whole object)
  writeJson(LEARN_KEY, { ...readJson<object>(LEARN_KEY, {}), ...p })
  return p
}

export function setRootCompleted(id: string, done: boolean): RootProgress {
  const p = getRootProgress()
  if (!!p.learned[id] === done) return p
  const learned = { ...p.learned }
  if (done) learned[id] = new Date().toISOString()
  else delete learned[id]
  return saveProgress({ ...p, learned })
}

export const setRootDailySize = (size: number) => saveProgress({ ...getRootProgress(), size })

// ─── today's roots ────────────────────────────────────────────────────────────

const isToday = (iso: string | null | undefined) => !!iso && localDateKey(new Date(iso)) === localDateKey()

function shuffle<T>(items: readonly T[]): T[] {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Roots neither completed nor starred (before today), in random order. */
function freshRoots(roots: readonly Root[], progress: RootProgress, exclude: ReadonlySet<string> = new Set()): string[] {
  const favs = getFavorites(ROOT_FAV_KEY)
  return shuffle(roots.filter((r) => !exclude.has(r.id) && !progress.learned[r.id] && !favs.has(r.id)).map((r) => r.id))
}

/**
 * Today's roots: the same set all day, a new random set (of roots not yet completed or starred) each day. A root of the set
 * completed or starred before today is swapped for a new one; those marked today are the day's own work and stay.
 */
export function getTodayRoots(roots: readonly Root[], progress = getRootProgress()): string[] {
  const valid = new Set(roots.map((r) => r.id))
  const stored = readJson<{ date?: string; ids?: string[] } | null>(TODAY_KEY, null)
  if (stored && stored.date === localDateKey() && Array.isArray(stored.ids) && stored.ids.length > 0) {
    const favs = getFavorites(ROOT_FAV_KEY)
    const known = (id: string) => (!!progress.learned[id] && !isToday(progress.learned[id])) || (favs.has(id) && !isToday(favs.get(id)))
    const ids = stored.ids.filter((id) => valid.has(id))
    const keep = ids.filter((id) => !known(id))
    if (keep.length === ids.length && ids.length > 0) return ids
    const fill = freshRoots(roots, progress, new Set(ids)).slice(0, ids.length - keep.length)
    return saveToday([...keep, ...fill])
  }
  return newTodayRoots(roots, progress.size, progress)
}

/** Replaces today's set with `size` new random roots. */
export function newTodayRoots(roots: readonly Root[], size: number, progress = getRootProgress()): string[] {
  return saveToday(freshRoots(roots, progress).slice(0, size))
}

function saveToday(ids: string[]): string[] {
  writeJson(TODAY_KEY, { date: localDateKey(), ids })
  return ids
}

export const completedOn = (progress: RootProgress, day = localDateKey()) => Object.values(progress.learned).filter((iso) => localDateKey(new Date(iso)) === day).length
