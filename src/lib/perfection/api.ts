import { postJson } from '../qbank/addApi'
import type { PerfectionDay, PerfectionSummary, PvWord } from './types'

/**
 * The signed-in user's saved Perfection Vocab days, kept on the server so they are the same on every device. A day that was
 * opened is remembered until the page is reloaded; the memory is per user, so switching accounts never shows somebody else's words.
 */

const TIMEOUT_MS = 20_000
const MAX_DATES_PER_GET = 31

let cacheOwner = ''
let cache = new Map<string, PerfectionDay>()

function cacheFor(uid: string): Map<string, PerfectionDay> {
  if (cacheOwner !== uid) {
    cacheOwner = uid
    cache = new Map()
  }
  return cache
}

async function call(body: object): Promise<Record<string, unknown>> {
  const { status, data } = await postJson('perfection', body, TIMEOUT_MS)
  if (status === 200 && data) return data
  if (status === 0) throw new Error('Could not reach the server. Check your connection and try again.')
  if (status === 401) throw new Error('Please sign in again to use your Perfection Vocab days.')
  throw new Error(typeof data?.error === 'string' ? data.error : 'Something went wrong. Please try again.')
}

/** Every saved day, newest first. */
export async function listPerfection(): Promise<PerfectionSummary[]> {
  const { days } = await call({ op: 'list' })
  return Array.isArray(days) ? (days as PerfectionSummary[]) : []
}

/** The given days, in that order. Days with nothing saved are left out. */
export async function loadPerfection(uid: string, dates: string[]): Promise<PerfectionDay[]> {
  const known = cacheFor(uid)
  const missing = dates.filter((d) => !known.has(d))
  for (let i = 0; i < missing.length; i += MAX_DATES_PER_GET) {
    const { days } = await call({ op: 'get', dates: missing.slice(i, i + MAX_DATES_PER_GET) })
    for (const d of (days as PerfectionDay[] | undefined) ?? []) known.set(d.date, d)
  }
  return dates.map((d) => known.get(d)).filter((d): d is PerfectionDay => !!d)
}

/** Saves a day. If that day was saved before, the new one takes its place (`replaced`). */
export async function savePerfection(uid: string, date: string, words: PvWord[], file: string): Promise<{ day: PerfectionSummary; replaced: boolean }> {
  const out = await call({ op: 'save', date, words, file })
  cacheFor(uid).delete(date)
  return { day: out.day as PerfectionSummary, replaced: out.replaced === true }
}

export async function deletePerfection(uid: string, date: string): Promise<void> {
  await call({ op: 'delete', date })
  cacheFor(uid).delete(date)
}
