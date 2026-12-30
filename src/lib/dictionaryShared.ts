// Dictionary favourites as one user sees them: the words they starred plus the shared ones, which are the synonyms and
// antonyms of every uploaded editorial (api/_lib/dictionary.js). The shared list stays on the server, because it grows by
// some 60 words a day; the browser keeps only which of them this user removed:
//   prepbuddy:dictionary-hidden:stats   word id -> { at }   (synced)
import { useCallback, useEffect, useState } from 'react'
import { DICT_BANK, favouriteEntries, toggleWord, usable, wordId, type DictEntry } from './dictionary'
import { getFavorites, type FavoriteMap } from './favorites'
import { onUserDataApplied } from './sync/userDataSync'

const HIDDEN_KEY = `prepbuddy:${DICT_BANK}-hidden:stats`
const API = '/api/qb?action=dictionary'
const IDS_PER_REQUEST = 60

type Hidden = Record<string, { at: string }>
function getHidden(): Hidden {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(HIDDEN_KEY) ?? '{}')
    return data && typeof data === 'object' && !Array.isArray(data) ? (data as Hidden) : {}
  } catch {
    return {}
  }
}
function setHidden(hidden: Hidden) {
  try {
    localStorage.setItem(HIDDEN_KEY, JSON.stringify(hidden))
  } catch {
    // storage unavailable: the word is back after a reload
  }
}

let shared = new Map<string, string>()
let pending: Promise<void> | null = null
const listeners = new Set<() => void>()

/** Takes in shared words (id -> ms added), e.g. those an upload has just added. */
export function mergeShared(words: Record<string, number>) {
  if (!Object.keys(words).length) return
  shared = new Map([...shared, ...Object.entries(words).map(([id, at]): [string, string] => [id, new Date(at).toISOString()])])
  for (const fn of listeners) fn()
}

/** Loads the shared list, once per visit. Without it only the user's own favourites show. */
function loadShared(): Promise<void> {
  pending ??= fetch(API, { signal: AbortSignal.timeout(15_000) })
    .then(async (res) => {
      if (!res.ok) throw new Error()
      mergeShared(((await res.json()) as { words: Record<string, number> }).words)
    })
    .catch(() => {
      pending = null // tried again when the next page opens
    })
  return pending
}

/** The user's own stars, and the shared words they have not removed. */
export function allFavourites(own: FavoriteMap = getFavorites(DICT_BANK), words: ReadonlyMap<string, string> = shared, hidden: Hidden = getHidden()): FavoriteMap {
  return new Map([...[...words].filter(([id]) => !hidden[id]), ...own])
}

/** Adds a word to the favourites or removes it, for this user only. */
export function toggleFavourite(entry: DictEntry) {
  const id = wordId(entry.word)
  const own = getFavorites(DICT_BANK).has(id)
  const { [id]: removed, ...rest } = getHidden()
  if (allFavourites().has(id)) {
    if (own) toggleWord(entry)
    if (shared.has(id)) setHidden({ ...rest, [id]: { at: new Date().toISOString() } })
  } else {
    if (removed) setHidden(rest)
    if (!shared.has(id)) toggleWord(entry)
  }
  for (const fn of listeners) fn()
}

export function useDictionaryFavourites(): FavoriteMap {
  const [favourites, setFavourites] = useState(allFavourites)
  const refresh = useCallback(() => setFavourites(allFavourites()), [])
  useEffect(() => {
    listeners.add(refresh)
    const stop = onUserDataApplied(refresh)
    void loadShared()
    return () => {
      listeners.delete(refresh)
      stop()
    }
  }, [refresh])
  return favourites
}

const entries = new Map<string, DictEntry>()

/** The entries of these favourites, in this order. Own ones are on the device; the others come from the server. */
export async function loadEntries(ids: string[]): Promise<DictEntry[]> {
  for (const e of favouriteEntries(getFavorites(DICT_BANK))) entries.set(wordId(e.word), e)
  const missing = ids.filter((id) => !entries.has(id))
  const batches = Array.from({ length: Math.ceil(missing.length / IDS_PER_REQUEST) }, (_, i) => missing.slice(i * IDS_PER_REQUEST, (i + 1) * IDS_PER_REQUEST))
  await Promise.all(
    batches.map(async (batch) => {
      const res = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ op: 'entries', ids: batch }), signal: AbortSignal.timeout(20_000) })
      if (!res.ok) throw new Error('entries')
      for (const e of ((await res.json()) as { entries: DictEntry[] }).entries) if (usable(e)) entries.set(wordId(e.word), { ...e, note: '' })
    }),
  )
  return ids.map((id) => entries.get(id)).filter((e): e is DictEntry => !!e)
}
