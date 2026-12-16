// The Banking Awareness "exam question bank": MCQs imported from question-bank PDFs (scripts/bank-import), kept apart from
// the chapter questions of the Banking book because they have five options, a topic instead of a chapter, and mix
// current affairs with banking. Questions recalled from past papers (src/data/awareness-bank/past-papers) are part of it too.
// This file holds the pure logic; the screens are src/pages/awareness/exam/*.
//
// Saved in this browser (the first three also follow a signed-in user, see src/lib/sync/collections.ts):
//   prepbuddy:favorites:banking-exam-bank   favourites (id -> ISO time)
//   prepbuddy:banking-exam-bank:learn       learnt questions (id -> ISO time)
//   prepbuddy:banking-exam-bank:stats       right / wrong counts per question
//   prepbuddy:banking-exam-bank:daily       the daily quizzes' answers (this device only)
import { createStatsStore, type EntryStat } from '../bankStudy'
import { createLearnStore, localDateKey } from '../dailyLearn'
import { createRng } from '../mocks/rng'
import type { CaTheme } from './types'

export const EXAM_BANK_PATH = '/general-awareness/banking/exam-bank'
export const EXAM_BANK_KEY = 'banking-exam-bank'
export const DAILY_GAME_ID = 'banking-exam-daily'
export const PRACTICE_GAME_ID = 'banking-exam-practice'

export const examLearn = createLearnStore(EXAM_BANK_KEY)
export const examStats = createStatsStore(EXAM_BANK_KEY)

export type ExamSource = 'ibps1' | 'ibps2' | 'sbi1' | 'sbi2' | 'digital' | 'terms' | 'pyq'

export const SOURCE_LABEL: Record<ExamSource, string> = {
  ibps1: 'IBPS PO Mains · Part 1',
  ibps2: 'IBPS PO Mains · Part 2',
  sbi1: 'SBI Clerk Mains 2026 · Part 1',
  sbi2: 'SBI Clerk Mains 2026 · Part 2',
  digital: 'Digital Awareness · IBPS PO Mains',
  terms: 'Banking terminology',
  pyq: 'Previous-year papers 2016–2026',
}

export interface ExamQuestion {
  id: string
  /** May hold several lines (numbered statements). */
  q: string
  /** Four or five options, in the source's order (some refer to each other, so they are never shuffled). */
  options: string[]
  answer: number
  /** Lines starting with "• " are bullets; empty when the source gives no explanation. */
  explain: string
  src: ExamSource
  /** Page of the source PDF (every source but 'pyq'). */
  page?: number
  /** The paper a 'pyq' question was recalled from, e.g. "SBI PO Mains 2019". */
  exam?: string
  topic: string
}

/** Where a question comes from, as shown under it. */
export const sourceText = (q: Pick<ExamQuestion, 'src' | 'page' | 'exam'>): string =>
  q.src === 'pyq' ? `Asked in ${q.exam} (memory-based)` : `${SOURCE_LABEL[q.src]}, p. ${q.page}`

/** Recorded as the pick when the per-question clock runs out. */
export const TIMED_OUT = -1

export interface ExamTopic {
  id: string
  label: string
  icon: string
  theme: CaTheme
  /** Banking & finance topics are the default everywhere; the rest is general awareness. */
  group: 'banking' | 'general'
}

export const EXAM_TOPICS: ExamTopic[] = [
  { id: 'rbi', label: 'RBI & Monetary Policy', icon: '🏛️', theme: 'rose', group: 'banking' },
  { id: 'banks', label: 'Banks & NBFCs', icon: '🏦', theme: 'indigo', group: 'banking' },
  { id: 'digital', label: 'Digital Banking & Payments', icon: '📲', theme: 'cyan', group: 'banking' },
  { id: 'markets', label: 'Capital Markets & SEBI', icon: '📈', theme: 'emerald', group: 'banking' },
  { id: 'insurance', label: 'Insurance & Pension', icon: '🛡️', theme: 'sky', group: 'banking' },
  { id: 'schemes', label: 'Government Schemes', icon: '🇮🇳', theme: 'orange', group: 'banking' },
  { id: 'economy', label: 'Economy & Indices', icon: '📊', theme: 'amber', group: 'banking' },
  { id: 'intlfin', label: 'World Financial Bodies', icon: '🌐', theme: 'teal', group: 'banking' },
  { id: 'terms', label: 'Banking Terms', icon: '📖', theme: 'violet', group: 'banking' },
  { id: 'appointments', label: 'Appointments & People', icon: '👔', theme: 'slate', group: 'general' },
  { id: 'awards', label: 'Awards & Books', icon: '🏆', theme: 'amber', group: 'general' },
  { id: 'sports', label: 'Sports', icon: '🏅', theme: 'lime', group: 'general' },
  { id: 'defence', label: 'Defence', icon: '🪖', theme: 'emerald', group: 'general' },
  { id: 'science', label: 'Science & Technology', icon: '🚀', theme: 'violet', group: 'general' },
  { id: 'environment', label: 'Environment & Energy', icon: '🌿', theme: 'teal', group: 'general' },
  { id: 'national', label: 'National & States', icon: '🗺️', theme: 'orange', group: 'general' },
  { id: 'world', label: 'World & Miscellaneous', icon: '🌍', theme: 'sky', group: 'general' },
]

const TOPIC_BY_ID = new Map(EXAM_TOPICS.map((t) => [t.id, t]))
export const topicOf = (id: string): ExamTopic => TOPIC_BY_ID.get(id) ?? EXAM_TOPICS[EXAM_TOPICS.length - 1]

/** 'banking' = banking & finance topics only; 'all' adds the general current affairs. */
export type ExamScope = 'banking' | 'all'
export const inScope = (q: Pick<ExamQuestion, 'topic'>, scope: ExamScope) => scope === 'all' || topicOf(q.topic).group === 'banking'

/* ------------------------------------------------------------------ */
/* Small storage helpers                                               */
/* ------------------------------------------------------------------ */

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

const SCOPE_KEY = `prepbuddy:${EXAM_BANK_KEY}:scope`
export const getScope = (): ExamScope => (readJson<string>(SCOPE_KEY, 'banking') === 'all' ? 'all' : 'banking')
export const setScope = (scope: ExamScope) => writeJson(SCOPE_KEY, scope)

/* ------------------------------------------------------------------ */
/* Daily quiz                                                          */
/* ------------------------------------------------------------------ */

export const DAILY_COUNT = 20
const DAILY_KEY = `prepbuddy:${EXAM_BANK_KEY}:daily`
const DAILY_KEEP = 120
/** Day 0 of the rotation; only its being fixed matters. */
const EPOCH_DAY = Date.UTC(2026, 11, 1) / 86_400_000

function dayNumber(dateKey: string): number {
  const [y, m, d] = dateKey.split('-').map(Number)
  return Date.UTC(y, m - 1, d) / 86_400_000 - EPOCH_DAY
}

/** The date `offset` days from `dateKey` (both "YYYY-MM-DD"). */
export function shiftDate(dateKey: string, offset: number): string {
  const [y, m, d] = dateKey.split('-').map(Number)
  return localDateKey(new Date(y, m - 1, d + offset))
}

/**
 * The quiz the system sets for a date: the same for everyone, with no repeats until the whole pool has been used. The pool
 * is shuffled once per cycle (seeded by the cycle number) and each day takes the next DAILY_COUNT questions.
 */
export function dailyQuestions(bank: readonly ExamQuestion[], dateKey: string, scope: ExamScope): ExamQuestion[] {
  const pool = bank.filter((q) => inScope(q, scope)).sort((a, b) => (a.id < b.id ? -1 : 1))
  const days = Math.floor(pool.length / DAILY_COUNT)
  if (days === 0) return pool
  const n = dayNumber(dateKey)
  const cycle = Math.floor(n / days)
  const day = n - cycle * days
  const order = createRng(7919 * (cycle + 1000) + (scope === 'all' ? 1 : 0)).shuffle(pool)
  return order.slice(day * DAILY_COUNT, (day + 1) * DAILY_COUNT)
}

export interface DailyRecord {
  /** The day's questions, fixed when it is first opened (so an update to the bank cannot change a quiz in progress). */
  ids: string[]
  /** Question id -> picked option index. */
  picks: Record<string, number>
  /** Set when every question has been answered. */
  done?: { correct: number; total: number; at: string }
}

type DailyStore = Record<string, DailyRecord>
const dailyId = (dateKey: string, scope: ExamScope) => `${dateKey}|${scope}`

const readDaily = (): DailyStore => {
  const s = readJson<unknown>(DAILY_KEY, {})
  return s && typeof s === 'object' && !Array.isArray(s) ? (s as DailyStore) : {}
}

export const getDaily = (dateKey: string, scope: ExamScope): DailyRecord | null => readDaily()[dailyId(dateKey, scope)] ?? null

export function saveDaily(dateKey: string, scope: ExamScope, record: DailyRecord) {
  const all = { ...readDaily(), [dailyId(dateKey, scope)]: record }
  writeJson(DAILY_KEY, Object.fromEntries(Object.entries(all).sort(([a], [b]) => (a < b ? 1 : -1)).slice(0, DAILY_KEEP)))
}

/** The saved record for a date, or a fresh one; its questions come back in order. */
export function openDaily(bank: readonly ExamQuestion[], dateKey: string, scope: ExamScope): { record: DailyRecord; questions: ExamQuestion[] } {
  const saved = getDaily(dateKey, scope)
  if (saved) {
    const byId = new Map(bank.map((q) => [q.id, q]))
    const questions = saved.ids.map((id) => byId.get(id)).filter((q): q is ExamQuestion => !!q)
    if (questions.length > 0) return { record: saved, questions }
  }
  const questions = dailyQuestions(bank, dateKey, scope)
  return { record: { ids: questions.map((q) => q.id), picks: {} }, questions }
}

/**
 * Days in a row with a finished daily quiz, up to today (a day not played yet today does not break it). A quiz counts for
 * the day it was played, so catching up on an old one cannot repair a broken streak.
 */
export function dailyStreak(finishedAt: readonly string[], today = localDateKey()): number {
  const days = new Set(finishedAt.map((iso) => localDateKey(new Date(iso))))
  let day = days.has(today) ? today : shiftDate(today, -1)
  let n = 0
  while (days.has(day)) {
    n++
    day = shiftDate(day, -1)
  }
  return n
}

/** When each daily quiz kept on this device was finished. */
export const dailyFinishTimes = (): string[] => Object.values(readDaily()).flatMap((r) => (r.done ? [r.done.at] : []))

/* ------------------------------------------------------------------ */
/* Practice game                                                       */
/* ------------------------------------------------------------------ */

/** Where a practice question comes from. */
export type PracticeSource = 'fav' | 'learnt' | 'new'
export const PRACTICE_SOURCES: PracticeSource[] = ['fav', 'learnt', 'new']

export interface PracticeItem {
  q: ExamQuestion
  from?: PracticeSource
}

const DAY_MS = 86_400_000
export function isLearntWithin(learned: Record<string, string>, id: string, days: number | null): boolean {
  const at = learned[id]
  return !!at && (days === null || Date.now() - new Date(at).getTime() <= days * DAY_MS)
}

export interface Progress {
  favorites: ReadonlyMap<string, string | null>
  learned: Record<string, string>
  stats: Record<string, EntryStat>
}

/** Favourites, recently learnt, and new (never starred, learnt or answered). A starred question can also be a learnt one. */
export function practiceBuckets(pool: readonly ExamQuestion[], p: Progress, learntDays: number | null): Record<PracticeSource, ExamQuestion[]> {
  const out: Record<PracticeSource, ExamQuestion[]> = { fav: [], learnt: [], new: [] }
  for (const q of pool) {
    const fav = p.favorites.has(q.id)
    if (fav) out.fav.push(q)
    if (isLearntWithin(p.learned, q.id, learntDays)) out.learnt.push(q)
    if (!fav && !p.learned[q.id] && !p.stats[q.id]) out.new.push(q)
  }
  return out
}

/** New questions added when a practice game plays everything saved. */
export const NEW_WITH_ALL = 20

function shuffle<T>(items: readonly T[]): T[] {
  return createRng(Math.floor(Math.random() * 2 ** 32)).shuffle(items)
}

/** The chosen sources with every question in one of them only: the first it belongs to. */
function chosenPools(buckets: Record<PracticeSource, ExamQuestion[]>, sources: readonly PracticeSource[]) {
  const seen = new Set<string>()
  return PRACTICE_SOURCES.filter((s) => sources.includes(s)).map((from) => {
    const questions = buckets[from].filter((q) => !seen.has(q.id))
    questions.forEach((q) => seen.add(q.id))
    return { from, questions }
  })
}

/** How many questions buildPractice will return. */
export function practiceSize(buckets: Record<PracticeSource, ExamQuestion[]>, sources: readonly PracticeSource[], count: number): number {
  const available = chosenPools(buckets, sources).reduce((n, p) => n + (count === 0 && p.from === 'new' ? Math.min(NEW_WITH_ALL, p.questions.length) : p.questions.length), 0)
  return count === 0 ? available : Math.min(count, available)
}

/**
 * `count` questions shared evenly between the chosen sources; a source that runs short passes its places to the others.
 * A count of 0 plays everything saved: every favourite and recently learnt question, plus up to NEW_WITH_ALL new ones.
 */
export function buildPractice(buckets: Record<PracticeSource, ExamQuestion[]>, sources: readonly PracticeSource[], count: number): PracticeItem[] {
  const queues = chosenPools(buckets, sources).map(({ from, questions }) => {
    const items = shuffle(questions).map((q): PracticeItem => ({ q, from }))
    return count === 0 && from === 'new' ? items.slice(0, NEW_WITH_ALL) : items
  })
  const limit = count === 0 ? Infinity : count
  const picked: PracticeItem[] = []
  while (picked.length < limit && queues.some((q) => q.length > 0)) {
    for (const queue of queues) {
      const item = queue.shift()
      if (item && picked.length < limit) picked.push(item)
    }
  }
  return shuffle(picked)
}

/** Points for a right answer: 10, plus 2 for each one already in a row (at most +10). */
export const pointsFor = (streakBefore: number) => 10 + Math.min(10, streakBefore * 2)
