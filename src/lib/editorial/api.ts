import { postJson } from '../qbank/addApi'
import type { EditorialContent, EditorialDay, EditorialSummary, EdImages } from './types'

/**
 * The signed-in user's saved editorial days, kept on the server so they are the same on every device. Days and pictures
 * that were opened are remembered until the page is reloaded; the memory is per user, so switching accounts never shows
 * somebody else's words.
 */

const TIMEOUT_MS = 30_000
const MAX_DATES_PER_GET = 31

let owner = ''
let days = new Map<string, EditorialDay>()
let pictures = new Map<string, Promise<EdImages>>()

function forUser(uid: string) {
  if (owner !== uid) {
    owner = uid
    days = new Map()
    pictures = new Map()
  }
}

async function call(body: object): Promise<Record<string, unknown>> {
  const { status, data } = await postJson('editorial', body, TIMEOUT_MS)
  if (status === 200 && data) return data
  if (status === 0) throw new Error('Could not reach the server. Check your connection and try again.')
  if (status === 401) throw new Error('Please sign in again to use your editorial days.')
  if (status === 413) throw new Error(typeof data?.error === 'string' ? data.error : 'This is too large to save.')
  throw new Error(typeof data?.error === 'string' ? data.error : 'Something went wrong. Please try again.')
}

/** Every saved day, newest first. */
export async function listEditorials(): Promise<EditorialSummary[]> {
  const { days: list } = await call({ op: 'list' })
  return Array.isArray(list) ? (list as EditorialSummary[]) : []
}

/** The given days, in that order. Days with nothing saved are left out. */
export async function loadEditorials(uid: string, dates: string[]): Promise<EditorialDay[]> {
  forUser(uid)
  const missing = dates.filter((d) => !days.has(d))
  for (let i = 0; i < missing.length; i += MAX_DATES_PER_GET) {
    const { days: got } = await call({ op: 'get', dates: missing.slice(i, i + MAX_DATES_PER_GET) })
    for (const d of (got as EditorialDay[] | undefined) ?? []) days.set(d.date, d)
  }
  return dates.map((d) => days.get(d)).filter((d): d is EditorialDay => !!d)
}

/** A day's pictures (id -> data URL). A day whose pictures could not be loaded gives none, so its cards just show no picture. */
export function loadPictures(uid: string, date: string): Promise<EdImages> {
  forUser(uid)
  let p = pictures.get(date)
  if (!p) {
    p = call({ op: 'images', date })
      .then(({ images }) => (images && typeof images === 'object' ? (images as EdImages) : {}))
      .catch(() => {
        pictures.delete(date) // tried again next time
        return {}
      })
    pictures.set(date, p)
  }
  return p
}

/** Saves a day with its pictures. If that day was saved before, the new one takes its place (`replaced`). */
export async function saveEditorial(uid: string, date: string, content: EditorialContent, images: EdImages, file: string): Promise<{ day: EditorialSummary; replaced: boolean; imagesSaved: boolean }> {
  const out = await call({ op: 'save', date, file, content, images })
  forUser(uid)
  days.set(date, { date, ...content })
  pictures.set(date, Promise.resolve(out.imagesSaved === true ? images : {}))
  return { day: out.day as EditorialSummary, replaced: out.replaced === true, imagesSaved: out.imagesSaved === true }
}

export async function deleteEditorial(uid: string, date: string): Promise<void> {
  await call({ op: 'delete', date })
  forUser(uid)
  days.delete(date)
  pictures.delete(date)
}
