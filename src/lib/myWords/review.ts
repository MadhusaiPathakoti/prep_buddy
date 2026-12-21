// The review schedule behind Daily Mixed Review: a Leitner box per word. A word answered right moves up a box and comes back
// after a longer gap (1, 2, 4, 7, 15, 30 days); a word missed drops to the first box and comes back tomorrow. Every game in
// My Words records its answers here, so a word practised in Fill the Blank or Match Pairs also counts.
//
// Kept under prepbuddy:my-words:stats, which the account sync already carries (collection stats:my-words, versioned by `at`).
import { localDateKey } from '../dailyLearn'
import type { MyWord, SourceId } from './pool'

const KEY = 'prepbuddy:my-words:stats'
const GAPS = [1, 2, 4, 7, 15, 30]
export const TOP_BOX = GAPS.length

export interface WordReview {
  right: number
  wrong: number
  last: 'right' | 'wrong'
  /** ISO time of the last answer (the sync's version). */
  at: string
  /** 1..TOP_BOX: how well it is known. */
  box: number
  /** Local date (YYYY-MM-DD) it is next due. */
  due: string
}

export function getReviews(): Record<string, WordReview> {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
  } catch {
    return {}
  }
}

const addDays = (days: number, from = new Date()) => {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + days)
  return localDateKey(d)
}

/** The review a word gets after one more answer. */
export function nextReview(prev: WordReview | undefined, right: boolean, now = new Date()): WordReview {
  const box = right ? Math.min(TOP_BOX, (prev?.box ?? 0) + 1) : 1
  return {
    right: (prev?.right ?? 0) + (right ? 1 : 0),
    wrong: (prev?.wrong ?? 0) + (right ? 0 : 1),
    last: right ? 'right' : 'wrong',
    at: now.toISOString(),
    box,
    due: addDays(right ? GAPS[box - 1] : 1, now),
  }
}

/** Logs one answer (`right` = right at the first try). */
export function recordReview(key: string, right: boolean) {
  const all = getReviews()
  all[key] = nextReview(all[key], right)
  try {
    localStorage.setItem(KEY, JSON.stringify(all))
  } catch {
    // storage unavailable: the game still works, the schedule is just not kept
  }
}

export const isDue = (r: WordReview | undefined, today = localDateKey()) => !r || r.due <= today

/** Words in the order to review them today: missed or overdue first (oldest due date first), then never reviewed (newest saved first). */
export function dueWords(words: readonly MyWord[], reviews: Record<string, WordReview>, today = localDateKey()): { due: MyWord[]; fresh: MyWord[] } {
  const due = words
    .filter((w) => reviews[w.key] && reviews[w.key].due <= today)
    .sort((a, b) => {
      const ra = reviews[a.key]
      const rb = reviews[b.key]
      return ra.due.localeCompare(rb.due) || ra.box - rb.box
    })
  const fresh = words.filter((w) => !reviews[w.key]).sort((a, b) => (b.savedAt ?? '').localeCompare(a.savedAt ?? ''))
  return { due, fresh }
}

/** Interleaves the list so consecutive questions come from different banks where possible (order within a bank is kept). */
export function mixSources(words: readonly MyWord[]): MyWord[] {
  const bySource = new Map<SourceId, MyWord[]>()
  for (const w of words) bySource.set(w.source, [...(bySource.get(w.source) ?? []), w])
  const queues = [...bySource.values()]
  const out: MyWord[] = []
  while (out.length < words.length) for (const q of queues) if (q.length > 0) out.push(q.shift()!)
  return out
}

/** Today's set: due words first, topped up with new ones, at most `size`. */
export function pickDaily(words: readonly MyWord[], size: number, reviews = getReviews()): MyWord[] {
  const { due, fresh } = dueWords(words, reviews)
  // new words take turns across banks before the cut, so a big bank cannot fill the whole day
  return mixSources([...due, ...mixSources(fresh)].slice(0, size))
}

/** Words not due today, least recently reviewed first: for "review anyway" once today's set is done. */
export function pickExtra(words: readonly MyWord[], size: number, reviews = getReviews()): MyWord[] {
  const today = localDateKey()
  const rest = words.filter((w) => reviews[w.key] && reviews[w.key].due > today).sort((a, b) => reviews[a.key].at.localeCompare(reviews[b.key].at))
  return mixSources(rest.slice(0, size))
}

// ─── "Done today" ────────────────────────────────────────────────────────────

const DONE_KEY = 'prepbuddy:my-words:daily-done'

export const dailyDoneToday = () => {
  try {
    return localStorage.getItem(DONE_KEY) === localDateKey()
  } catch {
    return false
  }
}

export function markDailyDone() {
  try {
    localStorage.setItem(DONE_KEY, localDateKey())
  } catch {
    // ignore
  }
}
