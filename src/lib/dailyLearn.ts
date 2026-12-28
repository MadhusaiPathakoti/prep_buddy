// "Learn today" for a word bank: each day the player is given a few RANDOM words picked from the words they have not
// learned or starred yet (so a few weeks cover the whole A–Z range instead of working through the alphabet in order), and a word only
// counts as learned once the player marks it. One store per bank (`createLearnStore('mnemonic')`, `createLearnStore('hindu')`).
//
// The day's words are never drawn with Math.random: they are worked out from the date and from what was learned or starred before
// the day began, all of which is the same on every device of an account. So a phone and a laptop show the same words in the same
// order. Only the player's own choices (words per day, "10 more") are saved, under a key that lib/sync carries between devices:
//   prepbuddy:<bank>-today:stats   { plan: { at, date, size } }

export const DAILY_SIZES = [5, 10, 15, 20]
const DEFAULT_DAILY_SIZE = 10

/** What a learned word is filed under: the word's number (Mnemonic, The Hindu) or its entry id (Idioms, One Word Substitution, Phrasal Verbs). */
export type LearnKey = number | string

export interface LearnProgress {
  /** How many new words make up a day's set. */
  size: number
  /** Word number (or entry id) -> ISO time the player marked it learned. */
  learned: Record<string, string>
}

/** The bank's favourites by learn key -> ISO time starred (null when unknown). Starred words are revised, not given as new ones. */
export type StarredMap = ReadonlyMap<LearnKey, string | null>

const NONE_STARRED: StarredMap = new Map()

/** True for a word the player has not met yet: neither marked learned nor saved as a favourite. */
export function isNewWord(n: LearnKey, learned: Record<string, string>, starred: StarredMap = NONE_STARRED): boolean {
  return !learned[String(n)] && !starred.has(n)
}

/** The local calendar date, e.g. "2026-11-20" — a new "day" starts at the user's midnight. */
export function localDateKey(d = new Date()): string {
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mm}-${dd}`
}

/** A well-mixed number from a text (FNV-1a, then the murmur3 finish), the same on every device. */
function mix(text: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193)
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b)
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35)
  return (h ^ (h >>> 16)) >>> 0
}

/**
 * `count` ids of those that are not `known`, in an order that looks random but depends only on `seed`. Two devices that disagree
 * about one word still agree on all the others.
 */
export function pickForSeed<K extends LearnKey>(ids: readonly K[], seed: string, count: number, known: (id: K) => boolean): K[] {
  return ids
    .filter((id) => !known(id))
    .map((id) => ({ id, rank: mix(`${seed}|${id}`) }))
    .sort((a, b) => a.rank - b.rank || (String(a.id) < String(b.id) ? -1 : 1))
    .slice(0, Math.max(0, count))
    .map((x) => x.id)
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
    // localStorage unavailable (private mode, quota, etc.) — silently skip persistence
  }
}

interface Plan {
  /** ISO time of the choice. */
  at: string
  /** The local day it was made on: on that day the set is the one dealt at that moment. */
  date: string
  size: number
}

export interface DailyPlan {
  size(): number
  /** Saves how many a day, and deals a new set for today. */
  choose(size: number): void
  /** Today's ids. `markedAt` gives when an id was learned or starred ('' when that is unknown), or null when it is new. */
  today<K extends LearnKey>(ids: readonly K[], markedAt: (id: K) => string | null): K[]
}

/** The choices behind a bank's daily set, and the set they lead to. Used by the word banks and by Root Words. */
export function createDailyPlan(prefix: string, sizes: readonly number[], defaultSize: number): DailyPlan {
  const KEY = `prepbuddy:${prefix}-today:stats`
  const read = (): Plan | null => {
    const plan = readJson<{ plan?: Plan } | null>(KEY, null)?.plan
    return plan && typeof plan.date === 'string' && Number.isFinite(Date.parse(plan.at)) && sizes.includes(plan.size) ? plan : null
  }
  const size = () => read()?.size ?? defaultSize
  return {
    size,
    choose(next) {
      // always later than the last choice, so that each one deals another set
      const at = new Date(Math.max(Date.now(), Date.parse(read()?.at ?? '') + 1 || 0)).toISOString()
      writeJson(KEY, { plan: { at, date: localDateKey(), size: next } satisfies Plan })
    },
    today(ids, markedAt) {
      const plan = read()
      const date = localDateKey()
      const chosen = plan?.date === date ? plan.at : null
      const start = chosen ? Date.parse(chosen) : new Date().setHours(0, 0, 0, 0) - 1
      // marked before the set was dealt -> not new; marked since then -> the day's own work, which stays in the set
      const known = (at: string | null) => at !== null && !(Date.parse(at) > start)
      return pickForSeed(ids, `${prefix}|${chosen ?? date}`, size(), (id) => known(markedAt(id)))
    },
  }
}

export interface LearnStore {
  getProgress(): LearnProgress
  setDailySize(size: number): LearnProgress
  /** Marks a word learned (keeps the original time if it already was). */
  markLearned(n: LearnKey): LearnProgress
  /** Takes a word back out of "learned" (e.g. a mis-tap, or it needs another look). */
  unmarkLearned(n: LearnKey): LearnProgress
  /** How many words were marked learned on the given local date. */
  learnedOn(progress: LearnProgress, dateKey?: string): number
  /**
   * Today's words: the same set all day and on every device of the account, another one each day. It holds no word learned or
   * starred before today; those marked today are the day's own work and stay.
   */
  getTodaySet<K extends LearnKey>(allIds: readonly K[], progress?: LearnProgress, starred?: StarredMap): K[]
  /** Replaces today's set with `size` new words (not learned, not starred by now). */
  buildTodaySet<K extends LearnKey>(allIds: readonly K[], progress: LearnProgress, size: number, starred?: StarredMap): K[]
}

export function createLearnStore(prefix: string): LearnStore {
  const PROGRESS_KEY = `prepbuddy:${prefix}:learn`
  const plan = createDailyPlan(prefix, DAILY_SIZES, DEFAULT_DAILY_SIZE)

  function getProgress(): LearnProgress {
    const raw = readJson<Partial<LearnProgress>>(PROGRESS_KEY, {})
    const learned = raw.learned && typeof raw.learned === 'object' ? raw.learned : {}
    return { size: plan.size(), learned }
  }

  function save(p: LearnProgress): LearnProgress {
    writeJson(PROGRESS_KEY, { learned: p.learned })
    return p
  }

  function getTodaySet<K extends LearnKey>(allIds: readonly K[], progress = getProgress(), starred: StarredMap = NONE_STARRED): K[] {
    return plan.today(allIds, (n) => {
      const times = [progress.learned[String(n)], starred.has(n) ? (starred.get(n) ?? '') : undefined].filter((t) => t !== undefined)
      return times.length ? times.sort()[0] : null // the earlier of the two
    })
  }

  return {
    getProgress,
    setDailySize(size) {
      plan.choose(size)
      return getProgress()
    },
    markLearned(n) {
      const p = getProgress()
      if (p.learned[n]) return p
      return save({ ...p, learned: { ...p.learned, [n]: new Date().toISOString() } })
    },
    unmarkLearned(n) {
      const p = getProgress()
      if (!p.learned[n]) return p
      const learned = { ...p.learned }
      delete learned[n]
      return save({ ...p, learned })
    },
    learnedOn: (progress, dateKey = localDateKey()) => Object.values(progress.learned).filter((iso) => localDateKey(new Date(iso)) === dateKey).length,
    getTodaySet,
    buildTodaySet(allIds, progress, size, starred) {
      plan.choose(size)
      return getTodaySet(allIds, progress, starred)
    },
  }
}
