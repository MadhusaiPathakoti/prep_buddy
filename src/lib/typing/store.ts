// Typing progress kept in this browser only: recent sessions, best result per lesson, and per-key totals across sessions (for weak keys).
// Keys are `prepbuddy:typing:*`, which do not match lib/sync/collections.ts, so nothing here syncs to the account.
import type { KeyStat, SessionMetrics } from './metrics'

const HISTORY = 'prepbuddy:typing:history'
const LESSONS = 'prepbuddy:typing:lessons'
const KEYS = 'prepbuddy:typing:keys'

export interface TypingSessionRecord {
  date: string
  id: string
  title: string
  kind: 'lesson' | 'drill' | 'replay'
  wpm: number
  accuracy: number
  seconds: number
  errors: number
}

export interface LessonBest {
  wpm: number
  accuracy: number
  stars: number
  plays: number
}

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // storage unavailable: progress just isn't kept
  }
}

export const getHistory = (): TypingSessionRecord[] => {
  const h = load<TypingSessionRecord[]>(HISTORY, [])
  return Array.isArray(h) ? h : []
}

export const getLessonBests = (): Record<string, LessonBest> => load(LESSONS, {})

export const getKeyTotals = (): Record<string, KeyStat> => load(KEYS, {})

/** Stars for a lesson result: 1 for finishing at 90%+ accuracy, 2 at 95%+, 3 at 97%+ and the target speed. */
export function starsFor(m: Pick<SessionMetrics, 'accuracy' | 'netWpm'>, targetWpm: number): number {
  if (m.accuracy >= 97 && m.netWpm >= targetWpm) return 3
  if (m.accuracy >= 95) return 2
  if (m.accuracy >= 90) return 1
  return 0
}

export function recordSession(rec: TypingSessionRecord, m: SessionMetrics, lesson?: { id: string; stars: number }): { newBest: boolean } {
  save(HISTORY, [rec, ...getHistory()].slice(0, 60))

  // Per-key totals decay a little each session so recent typing counts most.
  const totals = getKeyTotals()
  for (const s of Object.values(totals)) { s.n *= 0.9; s.err *= 0.9; s.lat *= 0.9; s.latN *= 0.9 }
  for (const [k, s] of Object.entries(m.perKey)) {
    const t = (totals[k] ??= { n: 0, err: 0, lat: 0, latN: 0 })
    t.n += s.n; t.err += s.err; t.lat += s.lat; t.latN += s.latN
  }
  save(KEYS, totals)

  let newBest = false
  if (lesson) {
    const bests = getLessonBests()
    const prev = bests[lesson.id]
    newBest = !prev || m.netWpm > prev.wpm
    bests[lesson.id] = {
      wpm: Math.max(prev?.wpm ?? 0, m.netWpm),
      accuracy: Math.max(prev?.accuracy ?? 0, m.accuracy),
      stars: Math.max(prev?.stars ?? 0, lesson.stars),
      plays: (prev?.plays ?? 0) + 1,
    }
    save(LESSONS, bests)
  }
  return { newBest }
}

// ---- Hand guide ----
// Keys the learner has typed correctly at least once with the hand guide on. Once a key is here, lessons stop showing the hands for it.
const GUIDED = 'prepbuddy:typing:guided'

export const getGuidedKeys = (): Set<string> => {
  const a = load<string[]>(GUIDED, [])
  return new Set(Array.isArray(a) ? a : [])
}

export function markGuided(keys: string[]) {
  const s = getGuidedKeys()
  const before = s.size
  for (const k of keys) s.add(k)
  if (s.size !== before) save(GUIDED, [...s])
}

export const resetGuided = () => save(GUIDED, [])
