// AI-written sets for Match the Columns, made and checked by api/_lib/columnMatch.js. The newest MAX_SAVED are kept, so that
// they can be played again and show up under "Missed last time":
//   prepbuddy:column-match-ai:stats   set id -> { at, rows }   (the ":stats" name makes lib/sync carry it to the account)
import type { ColumnSet } from '../data/columnMatch'
import { COLUMN_KEY } from './columnMatch'

const SETS_KEY = 'prepbuddy:column-match-ai:stats'
const PLAYED_KEY = `prepbuddy:${COLUMN_KEY}:stats`
export const MAX_SAVED = 100
const AI_ID = /^ai-[a-f0-9]{12}$/

type Saved = Record<string, { at: string; rows: ColumnSet['rows'] }>

function read<T extends object>(key: string): T {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(key) ?? '{}')
    return (data && typeof data === 'object' && !Array.isArray(data) ? data : {}) as T
  } catch {
    return {} as T
  }
}

const isSet = (x: unknown): x is ColumnSet => {
  const s = x as ColumnSet | null
  return !!s && AI_ID.test(s.id) && Array.isArray(s.rows) && s.rows.length === 3 && s.rows.every((r) => typeof r?.first === 'string' && typeof r.second === 'string' && typeof r.why === 'string' && typeof r.matches === 'boolean') && s.rows.some((r) => r.matches)
}

/** Newest first. */
export function savedAiSets(): ColumnSet[] {
  return Object.entries(read<Saved>(SETS_KEY))
    .sort((a, b) => String(b[1]?.at).localeCompare(String(a[1]?.at)))
    .map(([id, s]) => ({ id, rows: s?.rows }))
    .filter(isSet)
}

export function saveAiSets(sets: ColumnSet[], at = new Date().toISOString()): void {
  const all: Saved = { ...read<Saved>(SETS_KEY), ...Object.fromEntries(sets.map((s) => [s.id, { at, rows: s.rows }])) }
  const kept = Object.fromEntries(
    Object.entries(all)
      .sort((a, b) => b[1].at.localeCompare(a[1].at))
      .slice(0, MAX_SAVED),
  )
  // results of sets that are gone are of no use
  const played = Object.fromEntries(Object.entries(read<Record<string, unknown>>(PLAYED_KEY)).filter(([id]) => !AI_ID.test(id) || id in kept))
  try {
    localStorage.setItem(SETS_KEY, JSON.stringify(kept))
    localStorage.setItem(PLAYED_KEY, JSON.stringify(played))
  } catch {
    // storage unavailable or full: the new sets can be played now but are not kept
  }
}

/** New sets this player does not have yet; they are saved before they are returned. */
export async function fetchAiSets(): Promise<ColumnSet[]> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 90_000)
  try {
    const res = await fetch('/api/qb?action=column-match', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ have: savedAiSets().map((s) => s.id) }),
      signal: controller.signal,
    })
    const data = (await res.json().catch(() => null)) as { sets?: unknown[]; error?: string } | null
    const sets = (data?.sets ?? []).filter(isSet)
    if (!res.ok || !sets.length) throw new Error(data?.error ?? 'Could not get new questions right now. Please try again.')
    saveAiSets(sets)
    return sets
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw new Error('The AI took too long. Please try again.')
    if (err instanceof TypeError) throw new Error('Could not reach the server. Please check your connection.')
    throw err
  } finally {
    clearTimeout(timer)
  }
}
