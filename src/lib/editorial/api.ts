import { postJson } from '../qbank/addApi'
import { addSomeCachedPictures, deleteCachedPictures, getCachedPictures, getSomeCachedPictures, putCachedPictures } from './pictureCache'
import type { Story } from './story'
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
let stories = new Map<string, Promise<Story>>()
/** When each day was last saved, from the latest list: tells whether a copy on this device is still right. Null until listed. */
let versions: Map<string, number> | null = null

function forUser(uid: string) {
  if (owner !== uid) {
    owner = uid
    days = new Map()
    pictures = new Map()
    stories = new Map()
    versions = null
  }
}

async function call(body: object, timeoutMs = TIMEOUT_MS): Promise<Record<string, unknown>> {
  const { status, data } = await postJson('editorial', body, timeoutMs)
  if (status === 200 && data) return data
  if (status === 0) throw new Error('Could not reach the server. Check your connection and try again.')
  if (status === 401) throw new Error('Please sign in again to use your editorial days.')
  if (status === 413) throw new Error(typeof data?.error === 'string' ? data.error : 'This is too large to save.')
  throw new Error(typeof data?.error === 'string' ? data.error : 'Something went wrong. Please try again.')
}

/** Every saved day, newest first. */
export async function listEditorials(): Promise<EditorialSummary[]> {
  const { days: list } = await call({ op: 'list' })
  const all = Array.isArray(list) ? (list as EditorialSummary[]) : []
  versions = new Map(all.map((d) => [d.date, d.savedAt]))
  return all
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

/** The day's fairy tale. The first time, or with `again`, the AI writes it, which takes about a minute. */
export function loadStory(uid: string, date: string, again = false): Promise<Story> {
  forUser(uid)
  let p = again ? undefined : stories.get(date)
  if (!p) {
    const before = stories.get(date)
    p = call({ op: 'story', date, ...(again ? { again } : {}) }, 200_000).then((out) => out.story as Story)
    stories.set(date, p)
    // a failed try is not remembered, and an earlier story stays
    p.catch(() => {
      if (owner !== uid || stories.get(date) !== p) return
      if (before) stories.set(date, before)
      else stories.delete(date)
    })
  }
  return p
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

/** The server's limits for one request (MAX_DATES_PER_GET and MAX_WANTED in api/_lib/editorial.js). */
const MAX_WANTED = 40

/** Splits the wanted pictures into requests the server accepts. */
export function wantedBatches(want: Record<string, string[]>): Record<string, string[]>[] {
  const out: Record<string, string[]>[] = []
  let left = 0
  for (const [date, ids] of Object.entries(want))
    for (const id of ids) {
      const last = out[out.length - 1]
      if (!last || left === 0 || (!last[date] && Object.keys(last).length >= MAX_DATES_PER_GET)) {
        out.push({ [date]: [id] })
        left = MAX_WANTED - 1
      } else {
        ;(last[date] ??= []).push(id)
        left--
      }
    }
  return out
}

/**
 * Just these pictures (date -> picture ids), for a game that draws on many days: a whole day is about 400 KB, one picture
 * about 20 KB. Copies on this device are used when the day has not been saved again since; the rest come in one request.
 * Pictures that cannot be loaded are left out.
 */
export async function loadSomePictures(uid: string, want: Record<string, string[]>): Promise<Record<string, EdImages>> {
  forUser(uid)
  if (!versions) await listEditorials().catch(() => undefined)
  const known = versions
  const out: Record<string, EdImages> = {}
  const missing: Record<string, string[]> = {}
  await Promise.all(
    Object.entries(want).map(async ([date, ids]) => {
      // without a list (offline) the stored copies are the best there is
      const right = (c: { savedAt: number } | null) => !!c && (!known || known.get(date) === c.savedAt)
      const [day, some] = await Promise.all([getCachedPictures(uid, date), getSomeCachedPictures(uid, date)])
      const have: EdImages = { ...(right(some) ? some?.images : {}), ...(right(day) ? day?.images : {}) }
      out[date] = Object.fromEntries(ids.filter((id) => have[id]).map((id) => [id, have[id]]))
      const rest = ids.filter((id) => !have[id])
      if (rest.length) missing[date] = rest
    }),
  )
  await Promise.all(
    wantedBatches(missing).map(async (batch) => {
      const reply = await call({ op: 'pictures', want: batch }).catch(() => null)
      const got = (reply?.days ?? {}) as Record<string, { savedAt: number; images: EdImages }>
      for (const [date, { savedAt, images }] of Object.entries(got)) {
        out[date] = { ...out[date], ...images }
        if (savedAt && Object.keys(images).length) void addSomeCachedPictures(uid, date, { savedAt, images })
      }
    }),
  )
  return out
}

/** Saves a day with its pictures. If that day was saved before, the new one takes its place (`replaced`). */
export async function saveEditorial(uid: string, date: string, content: EditorialContent, images: EdImages, file: string): Promise<{ day: EditorialSummary; replaced: boolean; imagesSaved: boolean }> {
  const out = await call({ op: 'save', date, file, content, images })
  forUser(uid)
  days.set(date, { date, ...content })
  stories.delete(date)
  pictures.set(date, Promise.resolve(out.imagesSaved === true ? images : {}))
  const savedAt = (out.day as EditorialSummary | undefined)?.savedAt
  if (typeof savedAt === 'number') versions?.set(date, savedAt)
  if (out.imagesSaved === true && typeof savedAt === 'number') void putCachedPictures(uid, date, { savedAt, images })
  else void deleteCachedPictures(uid, date)
  return { day: out.day as EditorialSummary, replaced: out.replaced === true, imagesSaved: out.imagesSaved === true }
}

export async function deleteEditorial(uid: string, date: string): Promise<void> {
  await call({ op: 'delete', date })
  forUser(uid)
  days.delete(date)
  stories.delete(date)
  pictures.delete(date)
  versions?.delete(date)
  void deleteCachedPictures(uid, date)
}
