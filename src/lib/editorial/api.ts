import { postJson } from '../qbank/addApi'
import { deleteCachedPictures, getCachedPictures, putCachedPictures } from './pictureCache'
import type { EditorialContent, EditorialDay, EditorialSummary, EdImages } from './types'

/**
 * The signed-in user's saved editorial days, kept on the server so they are the same on every device. Days that were
 * opened are remembered until the page is reloaded; pictures are also kept on this device (pictureCache), so they show
 * at once on later visits. The memory is per user, so switching accounts never shows somebody else's words.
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

type PicturesListener = (date: string, images: EdImages) => void
const listeners = new Set<PicturesListener>()

/** Called when a day's pictures turn out to have changed on the server after its stored copy was shown (re-uploaded on another device). */
export function onPicturesChanged(fn: PicturesListener): () => void {
  listeners.add(fn)
  return () => void listeners.delete(fn)
}

/** Asks the server for a day's pictures, or only whether they changed when this device has the copy saved at `have`. */
async function fetchPictures(uid: string, date: string, have?: number): Promise<{ images: EdImages; savedAt: number } | 'unchanged'> {
  const out = await call({ op: 'images', date, ...(have ? { have } : {}) })
  if (out.unchanged === true) return 'unchanged'
  const images = out.images && typeof out.images === 'object' ? (out.images as EdImages) : {}
  const savedAt = typeof out.savedAt === 'number' ? out.savedAt : 0
  if (savedAt && Object.keys(images).length) void putCachedPictures(uid, date, { savedAt, images })
  return { images, savedAt }
}

/**
 * A day's pictures (id -> data URL). A copy kept on this device is given at once, and checked against the server in the
 * background; otherwise they are fetched. A day whose pictures could not be loaded gives none, so its cards just show no
 * picture.
 */
export function loadPictures(uid: string, date: string): Promise<EdImages> {
  forUser(uid)
  let p = pictures.get(date)
  if (!p) {
    const forget = () => {
      if (owner === uid) pictures.delete(date) // tried again next time
    }
    p = getCachedPictures(uid, date).then((cached) => {
      if (!cached)
        return fetchPictures(uid, date).then(
          (got) => (got === 'unchanged' ? {} : got.images),
          () => {
            forget()
            return {}
          },
        )
      void fetchPictures(uid, date, cached.savedAt)
        .then((got) => {
          if (got === 'unchanged' || owner !== uid) return
          pictures.set(date, Promise.resolve(got.images))
          if (!got.savedAt) void deleteCachedPictures(uid, date) // the day's pictures are gone from the server
          for (const fn of listeners) fn(date, got.images)
        })
        .catch(() => undefined) // offline: the stored copy is still right as far as we know
      return cached.images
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
  const savedAt = (out.day as EditorialSummary | undefined)?.savedAt
  if (out.imagesSaved === true && typeof savedAt === 'number') void putCachedPictures(uid, date, { savedAt, images })
  else void deleteCachedPictures(uid, date)
  return { day: out.day as EditorialSummary, replaced: out.replaced === true, imagesSaved: out.imagesSaved === true }
}

export async function deleteEditorial(uid: string, date: string): Promise<void> {
  await call({ op: 'delete', date })
  forUser(uid)
  days.delete(date)
  pictures.delete(date)
  void deleteCachedPictures(uid, date)
}
