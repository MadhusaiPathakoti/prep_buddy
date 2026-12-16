// How each day's games went. Kept in localStorage under a key the account sync already carries (`stats:<bank>`, see
// src/lib/sync/collections.ts), one entry per day, so it follows the user and survives re-uploading the day's PDF.

const KEY = 'prepbuddy:checklist:stats'
/** A synced entry may hold 1,500 characters, so a day remembers at most this many missed items. */
const MAX_MISSED = 25

export interface DayResult {
  /** ISO time of the last game. */
  at: string
  /** Games of this day alone. Mixed and bank games only ask a question or two about a day, so they just update `missed`. */
  plays: number
  /** Questions answered right at the first try, in percent (the results screen's accuracy also counts later tries). */
  best: number
  last: number
  /** Item keys (see itemKey in questions.ts) missed the last time they were asked. */
  missed: string[]
}

export function getResults(): Record<string, DayResult> {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? '{}') as unknown
    return data && typeof data === 'object' && !Array.isArray(data) ? (data as Record<string, DayResult>) : {}
  } catch {
    return {}
  }
}

function save(results: Record<string, DayResult>) {
  try {
    localStorage.setItem(KEY, JSON.stringify(results))
  } catch {
    /* storage unavailable: the game still works, it is just not remembered */
  }
}

export interface AskedItem {
  date: string
  itemKey: string
  /** Answered right at the first try. */
  right: boolean
}

/** A day's numbers after one more game in which `asked` (all from that day) came up. `scored`: the game was about this day alone. */
export function nextResult(prev: DayResult | undefined, asked: AskedItem[], at: string, scored = true): DayResult {
  const wrong = new Set(asked.filter((a) => !a.right).map((a) => a.itemKey))
  const seen = new Set(asked.map((a) => a.itemKey))
  const score = Math.round((asked.filter((a) => a.right).length / asked.length) * 100)
  return {
    at,
    plays: (prev?.plays ?? 0) + (scored ? 1 : 0),
    best: Math.max(prev?.best ?? 0, scored ? score : 0),
    last: scored ? score : (prev?.last ?? 0),
    missed: [...wrong, ...(prev?.missed ?? []).filter((k) => !seen.has(k))].slice(0, MAX_MISSED),
  }
}

/** Records a finished game against every day it asked about. */
export function recordGame(asked: AskedItem[], scored: boolean, at = new Date().toISOString()) {
  const results = getResults()
  for (const date of new Set(asked.map((a) => a.date))) results[date] = nextResult(results[date], asked.filter((a) => a.date === date), at, scored)
  save(results)
}

export function forgetDay(date: string) {
  const results = getResults()
  delete results[date]
  save(results)
}
