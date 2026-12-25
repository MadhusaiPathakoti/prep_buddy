// Editorial pictures kept on this device (IndexedDB), so a day that was opened once shows its pictures at once on every
// later visit, even after a reload. Each entry remembers when the day was saved (`savedAt`), so the server only has to
// say "unchanged" instead of sending the pictures again. Everything here fails quietly: without storage, pictures are
// simply fetched as before.

import type { EdImages } from './types'

const DB = 'prepbuddy-editorial'
const STORE = 'pictures'

export interface CachedPictures {
  savedAt: number
  images: EdImages
}

let opening: Promise<IDBDatabase | null> | null = null

function db(): Promise<IDBDatabase | null> {
  if (!opening)
    opening = new Promise((resolve) => {
      try {
        if (typeof indexedDB === 'undefined') return resolve(null)
        const req = indexedDB.open(DB, 1)
        req.onupgradeneeded = () => req.result.createObjectStore(STORE)
        req.onsuccess = () => resolve(req.result)
        req.onerror = () => resolve(null)
        req.onblocked = () => resolve(null)
      } catch {
        resolve(null)
      }
    })
  return opening
}

async function run<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T>): Promise<T | undefined> {
  const d = await db()
  if (!d) return undefined
  return new Promise((resolve) => {
    try {
      const req = work(d.transaction(STORE, mode).objectStore(STORE))
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => resolve(undefined)
    } catch {
      resolve(undefined)
    }
  })
}

const key = (uid: string, date: string) => `${uid}|${date}`
/** Where single pictures of a day are kept, when only a game's few were fetched and not the whole day. */
const someKey = (uid: string, date: string) => `${uid}|${date}|some`

export const getCachedPictures = (uid: string, date: string) => read(key(uid, date))
export const getSomeCachedPictures = (uid: string, date: string) => read(someKey(uid, date))

async function read(at: string): Promise<CachedPictures | null> {
  const got = await run('readonly', (s) => s.get(at) as IDBRequest<CachedPictures | undefined>)
  return got && typeof got.savedAt === 'number' && got.images && typeof got.images === 'object' ? got : null
}

export async function putCachedPictures(uid: string, date: string, value: CachedPictures): Promise<void> {
  await run('readwrite', (s) => s.put(value, key(uid, date)))
  await run('readwrite', (s) => s.delete(someKey(uid, date))) // the whole day has them all
}

/** Adds a few pictures of a day to the ones kept, or starts again when the day has been saved anew since. */
export async function addSomeCachedPictures(uid: string, date: string, value: CachedPictures): Promise<void> {
  const old = await getSomeCachedPictures(uid, date)
  const images = old?.savedAt === value.savedAt ? { ...old.images, ...value.images } : value.images
  await run('readwrite', (s) => s.put({ savedAt: value.savedAt, images }, someKey(uid, date)))
}

export async function deleteCachedPictures(uid: string, date: string): Promise<void> {
  await run('readwrite', (s) => s.delete(key(uid, date)))
  await run('readwrite', (s) => s.delete(someKey(uid, date)))
}

/** Forgets every stored picture (on sign-out, so the next person on this device never gets them). */
export async function clearCachedPictures(): Promise<void> {
  await run('readwrite', (s) => s.clear())
}
