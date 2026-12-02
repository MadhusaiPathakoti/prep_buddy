// Study tools for the shared word banks of Idioms, One Word Substitution and Phrasal Verbs — the same flow as Mnemonic
// Vocabulary: "Learn today" (a few random unlearned entries a day, marked learned by the player), the library with learned
// filters, and "Revise favourites" (a game over the starred entries, with per-entry stats). Pure logic lives here; the screens
// are src/components/BankStudyHub.tsx, BankLearn.tsx, BankRevise.tsx and BankLibrary.tsx.
//
// Where the data lives (all in this browser's localStorage, and mirrored to the account by src/lib/sync once someone signs in):
//   prepbuddy:favorites:<bankKey>   favourites        (unchanged: the same key the library has always used)
//   prepbuddy:<bankKey>:learn       learned entries   (entry id -> ISO time)
//   prepbuddy:<bankKey>:stats       revise stats      (entry id -> right / wrong / last / at)
//   prepbuddy:<bankKey>-revise:history   revise sessions
import { createLearnStore, type LearnStore } from './dailyLearn'
import { isFavoritedWithin, type FavoriteMap } from './favorites'
import type { BankEntry } from './types'

/** The two sentences shown for an entry (the second is missing on entries added before it existed). */
export function examplesOf(entry: Pick<BankEntry, 'example' | 'example2'>): string[] {
  return [entry.example, entry.example2].map((s) => (s ?? '').trim()).filter((s, i, all) => s !== '' && all.indexOf(s) === i)
}

/* ------------------------------------------------------------------ */
/* Per-entry revision stats                                            */
/* ------------------------------------------------------------------ */

export interface EntryStat {
  right: number
  wrong: number
  last: 'right' | 'wrong'
  /** ISO time of the most recent answer. */
  at: string
}

export interface StatsStore {
  getStats(): Record<string, EntryStat>
  /** Logs one revision answer for an entry (`right` = correct on the first try). */
  recordAnswer(id: string, right: boolean): void
}

export function createStatsStore(bankKey: string): StatsStore {
  const KEY = `prepbuddy:${bankKey}:stats`
  const read = (): Record<string, EntryStat> => {
    try {
      const raw = localStorage.getItem(KEY)
      const parsed = raw ? JSON.parse(raw) : {}
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
    } catch {
      return {}
    }
  }
  return {
    getStats: read,
    recordAnswer(id, right) {
      const stats = read()
      const prev = stats[id]
      stats[id] = {
        right: (prev?.right ?? 0) + (right ? 1 : 0),
        wrong: (prev?.wrong ?? 0) + (right ? 0 : 1),
        last: right ? 'right' : 'wrong',
        at: new Date().toISOString(),
      }
      try {
        localStorage.setItem(KEY, JSON.stringify(stats))
      } catch {
        // localStorage unavailable (private mode, quota, etc.) — silently skip persistence
      }
    },
  }
}

/* ------------------------------------------------------------------ */
/* One bank's study set-up                                             */
/* ------------------------------------------------------------------ */

export interface BankStudy {
  /** Favourites key, and the stem of the learn / stats keys. */
  bankKey: string
  /** Game id of the revise game (its sessions are kept under this id). */
  reviseGameId: string
  /** e.g. "/english/idioms" — the hub; /learn, /library, /revise and /quiz hang off it. */
  basePath: string
  /** "Idioms" */
  title: string
  noun: string
  nounPlural: string
  /** One Word Substitution keeps the descriptive phrase in `term` and the single word in `meaning`; the cards put the word first. */
  swapped: boolean
  /** Speaker button next to this field of the card (single words only). */
  pronounce: 'term' | 'meaning' | null
  /** What the game asks in each direction. */
  forward: { label: string; hint: string; ask: string }
  reverse: { label: string; hint: string; ask: string }
  learn: LearnStore
  stats: StatsStore
}

export function createBankStudy(
  def: Omit<BankStudy, 'learn' | 'stats' | 'reviseGameId'> & { reviseGameId?: string },
): BankStudy {
  return {
    ...def,
    reviseGameId: def.reviseGameId ?? `${def.bankKey}-revise`,
    learn: createLearnStore(def.bankKey),
    stats: createStatsStore(def.bankKey),
  }
}

/** The headword of an entry: what the A–Z strip files it under and the card shows first. */
export function headwordOf(study: Pick<BankStudy, 'swapped'>, entry: BankEntry): string {
  return study.swapped ? entry.meaning : entry.term
}

/** The explanation shown with the headword: the entry's meaning, or (One Word Substitution) its descriptive phrase. */
export function explanationOf(study: Pick<BankStudy, 'swapped'>, entry: BankEntry): string {
  return study.swapped ? entry.term : entry.meaning
}

/* ------------------------------------------------------------------ */
/* Revision game                                                       */
/* ------------------------------------------------------------------ */

/** forward = see the term, pick its meaning; reverse = see the meaning, pick the term; mixed flips a coin per entry. */
export type ReviseMode = 'forward' | 'reverse' | 'mixed'
/** Which favourites to ask first when there are more than fit in the session. */
export type ReviseOrder = 'fresh' | 'weak' | 'random'
export type QuestionKind = 'forward' | 'reverse'

export interface ReviseQuestion {
  entry: BankEntry
  kind: QuestionKind
  /** What the player is shown: the term for a forward question, the meaning for a reverse one. */
  prompt: string
  options: string[]
  answer: string
}

function shuffle<T>(arr: readonly T[]): T[] {
  const out = [...arr]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ')
const tokens = (s: string) => new Set(norm(s).split(/[^a-z0-9']+/).filter((t) => t.length > 2))

/** Two option texts that share most of their words could both be defensible answers ("To leave" / "To leave quickly"). */
export function tooSimilar(a: string, b: string): boolean {
  if (norm(a) === norm(b)) return true
  const ta = tokens(a)
  const tb = tokens(b)
  if (ta.size === 0 || tb.size === 0) return false
  let shared = 0
  for (const t of ta) if (tb.has(t)) shared++
  return shared / Math.min(ta.size, tb.size) >= 0.6
}

function timeOf(iso: string | null | undefined): number {
  return iso ? new Date(iso).getTime() : 0
}

/** Favourites inside the freshness window, ordered by what the player asked to see first, then cut to `count`. */
export function pickRevisionEntries(
  bank: BankEntry[],
  favorites: FavoriteMap,
  windowDays: number | null,
  order: ReviseOrder,
  count: number,
  stats: Record<string, EntryStat>,
): BankEntry[] {
  const pool = bank.filter((w) => isFavoritedWithin(favorites, w.id, windowDays))
  const favouritedAt = (w: BankEntry) => timeOf(favorites.get(w.id))
  let ordered: BankEntry[]
  if (order === 'fresh') {
    ordered = [...pool].sort((a, b) => favouritedAt(b) - favouritedAt(a))
  } else if (order === 'weak') {
    // missed last time -> never asked -> asked longest ago; ties go to the freshest favourite
    const tier = (w: BankEntry) => {
      const s = stats[w.id]
      return !s ? 1 : s.last === 'wrong' ? 0 : 2
    }
    ordered = [...pool].sort((a, b) => {
      const t = tier(a) - tier(b)
      if (t !== 0) return t
      if (tier(a) === 2) {
        const age = timeOf(stats[a.id]?.at) - timeOf(stats[b.id]?.at)
        if (age !== 0) return age
      }
      return favouritedAt(b) - favouritedAt(a)
    })
  } else {
    ordered = shuffle(pool)
  }
  return ordered.slice(0, Math.max(0, count))
}

/** Three wrong options for `entry`: same difficulty first, never one that could also be right. */
function distractorsFor(bank: BankEntry[], entry: BankEntry, optionOf: (e: BankEntry) => string): string[] {
  const correct = optionOf(entry)
  const candidates = bank.filter((x) => x.id !== entry.id && !tooSimilar(optionOf(x), correct))
  const ranked = [...shuffle(candidates.filter((x) => x.difficulty === entry.difficulty)), ...shuffle(candidates.filter((x) => x.difficulty !== entry.difficulty))]
  const out: string[] = []
  for (const x of ranked) {
    const o = optionOf(x)
    if (out.some((p) => tooSimilar(p, o))) continue
    out.push(o)
    if (out.length === 3) break
  }
  return out
}

/** One question per entry (shuffled). Mixed mode flips a coin per entry between the two directions. */
export function buildReviseQuestions(bank: BankEntry[], entries: BankEntry[], mode: ReviseMode): ReviseQuestion[] {
  return shuffle(entries).map((entry) => {
    const kind: QuestionKind = mode === 'mixed' ? (Math.random() < 0.5 ? 'forward' : 'reverse') : mode
    const optionOf = (e: BankEntry) => (kind === 'forward' ? e.meaning : e.term)
    const answer = optionOf(entry)
    return {
      entry,
      kind,
      prompt: kind === 'forward' ? entry.term : entry.meaning,
      answer,
      options: shuffle([answer, ...distractorsFor(bank, entry, optionOf)]),
    }
  })
}
