// Root Words: the vocabulary of every English bank grouped by the Latin / Greek root each word comes from. The data is built
// by scripts/root-words/build.mts (an AI names the roots, a second model checks every root -> word claim against the word's
// real etymology) into src/data/rootWords.json, which is loaded on demand so it stays out of the app's first download.
//
// What the player does is saved per root, in the same shapes as the other banks so it syncs to their account:
//   prepbuddy:root-words:learn         {learned: {rootId: ISO time marked completed}}
//   prepbuddy:favorites:root-words     {rootId: ISO time starred}
//   prepbuddy:root-words-today:stats   the player's choices behind today's roots (see createDailyPlan in lib/dailyLearn)

import { getFavorites } from './favorites'
import { createDailyPlan, localDateKey } from './dailyLearn'

export const ROOT_FAV_KEY = 'root-words'
const LEARN_KEY = 'prepbuddy:root-words:learn'

export const ROOT_DAILY_SIZES = [1, 2, 3, 4, 5]
const plan = createDailyPlan(ROOT_FAV_KEY, ROOT_DAILY_SIZES, 3)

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
  const learned = raw.learned && typeof raw.learned === 'object' ? raw.learned : {}
  return { size: plan.size(), learned }
}

function saveProgress(p: RootProgress): RootProgress {
  // keep anything else the record holds (the account sync stores the whole object)
  writeJson(LEARN_KEY, { ...readJson<object>(LEARN_KEY, {}), learned: p.learned })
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

// ─── today's roots ────────────────────────────────────────────────────────────

/**
 * Today's roots: the same set all day and on every device of the account, another one each day. It holds no root completed or
 * starred before today; those marked today are the day's own work and stay.
 */
export function getTodayRoots(roots: readonly Root[], progress = getRootProgress()): string[] {
  const favs = getFavorites(ROOT_FAV_KEY)
  return plan.today(
    roots.map((r) => r.id),
    (id) => {
      const times = [progress.learned[id], favs.has(id) ? (favs.get(id) ?? '') : undefined].filter((t) => t !== undefined)
      return times.length ? times.sort()[0] : null // the earlier of the two
    },
  )
}

/** Replaces today's set with `size` new roots, and keeps that size for the days to come. */
export function newTodayRoots(roots: readonly Root[], size: number): string[] {
  plan.choose(size)
  return getTodayRoots(roots)
}

export const completedOn = (progress: RootProgress, day = localDateKey()) => Object.values(progress.learned).filter((iso) => localDateKey(new Date(iso)) === day).length
