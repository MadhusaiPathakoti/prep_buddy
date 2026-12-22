// Filtering the GA Previous Year Questions bank, and choosing the questions for a revision round. Pure functions (tested by
// scripts/verify-ga-pyq.ts).
import type { EntryStat } from '../bankStudy'
import type { FavoriteMap } from '../favorites'
import { gaTopic, type GaQuestion } from './types'

export type GaShow = '' | 'fav' | 'learnt' | 'unlearnt' | 'wrong'

export const GA_SHOW_OPTIONS: { id: GaShow; label: string }[] = [
  { id: '', label: 'All' },
  { id: 'unlearnt', label: 'Not learnt yet' },
  { id: 'fav', label: '★ Favourites' },
  { id: 'learnt', label: '✓ Learnt' },
  { id: 'wrong', label: '✕ Got wrong last time' },
]

/** Freshness windows, in calendar days counting today ("Last 5 days" = today and the 4 days before it). */
export const FRESHNESS_DAYS = [1, 2, 3, 5, 7, 15, 30]
export const freshnessLabel = (days: number | null) => (days === null ? 'Any time' : days === 1 ? 'Today' : `Last ${days} days`)

/** "YYYY-MM-DD" in local time. */
export function localDay(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** True when `iso` falls within the last `days` calendar days (today included); `null` = any time. An undated mark never matches a window. */
export function withinDays(iso: string | null | undefined, days: number | null, now: Date = new Date()): boolean {
  if (days === null) return true
  if (!iso) return false
  const at = new Date(iso)
  if (Number.isNaN(at.getTime())) return false
  const first = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (days - 1))
  return localDay(at) >= localDay(first) && at.getTime() <= now.getTime() + 60_000
}

export interface GaFilters {
  exam: string
  year: string
  topic: string
  show: GaShow
  search: string
  /** Favourited / learnt within this many calendar days; null = any time. */
  days: number | null
}

export interface GaMarks {
  favorites: FavoriteMap
  learned: Record<string, string>
  stats: Record<string, EntryStat>
}

/** `topic` is a topic id or a group id ('banking' | 'current' | 'static'). */
export const topicMatches = (q: Pick<GaQuestion, 'topic'>, topic: string) => !topic || q.topic === topic || gaTopic(q.topic).group === topic

export function filterGa(bank: readonly GaQuestion[], f: GaFilters, m: GaMarks, now: Date = new Date()): GaQuestion[] {
  const needle = f.search.trim().toLowerCase()
  const list = bank.filter(
    (q) =>
      (!f.exam || q.exam === f.exam) &&
      (!f.year || String(q.year) === f.year) &&
      topicMatches(q, f.topic) &&
      (f.show !== 'fav' || (m.favorites.has(q.id) && withinDays(m.favorites.get(q.id), f.days, now))) &&
      (f.show !== 'learnt' || (!!m.learned[q.id] && withinDays(m.learned[q.id], f.days, now))) &&
      (f.show !== 'unlearnt' || !m.learned[q.id]) &&
      (f.show !== 'wrong' || m.stats[q.id]?.last === 'wrong') &&
      (!needle || `${q.q}\n${q.options.join('\n')}\n${q.explain}`.toLowerCase().includes(needle)),
  )
  if (f.show === 'fav') list.sort((a, b) => (m.favorites.get(b.id) ?? '').localeCompare(m.favorites.get(a.id) ?? ''))
  if (f.show === 'learnt') list.sort((a, b) => m.learned[b.id].localeCompare(m.learned[a.id]))
  return list
}

/** Years present in the bank (optionally for one exam), newest first. */
export function yearsOf(bank: readonly GaQuestion[], exam = ''): number[] {
  return [...new Set(bank.filter((q) => !exam || q.exam === exam).map((q) => q.year))].sort((a, b) => b - a)
}

/* ------------------------------------------------------------------ */
/* Revision                                                            */
/* ------------------------------------------------------------------ */

export type RevisePool = 'fav' | 'learnt' | 'both' | 'wrong'

export const REVISE_POOLS: { id: RevisePool; label: string; hint: string }[] = [
  { id: 'fav', label: '★ Favourites', hint: 'questions you starred' },
  { id: 'learnt', label: '✓ Learnt', hint: 'questions you marked as learnt' },
  { id: 'both', label: '★ + ✓ Both', hint: 'starred or learnt' },
  { id: 'wrong', label: '✕ Got wrong', hint: 'last answer was wrong' },
]

export interface ReviseSetup {
  pool: RevisePool
  /** Calendar-day window on when the question was starred / learnt (or last answered, for 'wrong'); null = any time. */
  days: number | null
  exam: string
  year: string
  topic: string
}

/** The time that puts a question in the pool (the newest of its marks), or null when it is not in the pool. */
export function poolTime(q: GaQuestion, pool: RevisePool, m: GaMarks): string | null | undefined {
  const fav = m.favorites.has(q.id) ? (m.favorites.get(q.id) ?? '') : undefined
  const learnt = m.learned[q.id]
  if (pool === 'fav') return fav
  if (pool === 'learnt') return learnt
  if (pool === 'wrong') return m.stats[q.id]?.last === 'wrong' ? m.stats[q.id].at : undefined
  if (fav === undefined) return learnt
  if (learnt === undefined) return fav
  return fav > learnt ? fav : learnt
}

/** Every question that a revision round with this setup can ask. */
export function revisePool(bank: readonly GaQuestion[], s: ReviseSetup, m: GaMarks, now: Date = new Date()): GaQuestion[] {
  return bank.filter((q) => {
    if ((s.exam && q.exam !== s.exam) || (s.year && String(q.year) !== s.year) || !topicMatches(q, s.topic)) return false
    const t = poolTime(q, s.pool, m)
    if (t === undefined) return false
    if (s.pool === 'both' && s.days !== null) {
      const fav = m.favorites.has(q.id) ? m.favorites.get(q.id) : undefined
      return withinDays(fav, s.days, now) || withinDays(m.learned[q.id], s.days, now)
    }
    return withinDays(t, s.days, now)
  })
}

/**
 * Orders a round: questions answered wrong last time first, then the ones never answered in practice, then by fewest right
 * answers (the least habituated); ties broken by `rand` so each round is shuffled. `count` 0 = all.
 */
export function orderRound(pool: readonly GaQuestion[], stats: Record<string, EntryStat>, count: number, rand: () => number = Math.random): GaQuestion[] {
  const rank = (q: GaQuestion) => {
    const s = stats[q.id]
    if (s?.last === 'wrong') return 0
    if (!s) return 1
    return 2 + Math.min(s.right, 20)
  }
  const keyed = pool.map((q) => ({ q, r: rank(q), t: rand() }))
  keyed.sort((a, b) => a.r - b.r || a.t - b.t)
  const out = keyed.map((k) => k.q)
  return count > 0 ? out.slice(0, count) : out
}

/** The judgement of one answer: right only when the picked option is the keyed one (a timeout or no pick is wrong). */
export const isRight = (q: Pick<GaQuestion, 'answer' | 'options'>, pick: number | null | undefined) =>
  Number.isInteger(pick) && (pick as number) >= 0 && (pick as number) < q.options.length && pick === q.answer
