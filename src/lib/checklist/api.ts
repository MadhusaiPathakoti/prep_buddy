import { postJson } from '../qbank/addApi'
import type { Checklist, ChecklistItem, ChecklistSummary } from './types'

/**
 * The signed-in user's saved checklists, kept on the server so they are the same on every device. A day that was opened is
 * remembered until the page is reloaded; the memory is per user, so switching accounts never shows somebody else's words.
 */

const TIMEOUT_MS = 20_000
const MAX_DATES_PER_GET = 31

let cacheOwner = ''
let cache = new Map<string, Checklist>()

function cacheFor(uid: string): Map<string, Checklist> {
  if (cacheOwner !== uid) {
    cacheOwner = uid
    cache = new Map()
  }
  return cache
}

async function call(body: object): Promise<Record<string, unknown>> {
  const { status, data } = await postJson('checklist', body, TIMEOUT_MS)
  if (status === 200 && data) return data
  if (status === 0) throw new Error('Could not reach the server. Check your connection and try again.')
  if (status === 401) throw new Error('Please sign in again to use your checklists.')
  throw new Error(typeof data?.error === 'string' ? data.error : 'Something went wrong. Please try again.')
}

/** Every saved day, newest first. */
export async function listChecklists(): Promise<ChecklistSummary[]> {
  const { days } = await call({ op: 'list' })
  return Array.isArray(days) ? (days as ChecklistSummary[]) : []
}

/** The checklists of the given days, in that order. Days with nothing saved are left out. */
export async function loadChecklists(uid: string, dates: string[]): Promise<Checklist[]> {
  const known = cacheFor(uid)
  const missing = dates.filter((d) => !known.has(d))
  for (let i = 0; i < missing.length; i += MAX_DATES_PER_GET) {
    const { checklists } = await call({ op: 'get', dates: missing.slice(i, i + MAX_DATES_PER_GET) })
    for (const c of (checklists as Checklist[] | undefined) ?? []) known.set(c.date, c)
  }
  return dates.map((d) => known.get(d)).filter((c): c is Checklist => !!c)
}

/** Saves a day. If that day was saved before, the new one takes its place (`replaced`). */
export async function saveChecklist(uid: string, date: string, items: ChecklistItem[], file: string): Promise<{ day: ChecklistSummary; replaced: boolean }> {
  const out = await call({ op: 'save', date, items, file })
  cacheFor(uid).delete(date)
  return { day: out.day as ChecklistSummary, replaced: out.replaced === true }
}

export async function deleteChecklist(uid: string, date: string): Promise<void> {
  await call({ op: 'delete', date })
  cacheFor(uid).delete(date)
}
