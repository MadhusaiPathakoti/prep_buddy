import { getFavorites, toggleFavorite } from '../favorites'
import { generateSet } from './generate'
import type { DiRecipe, DiSet } from './types'

/**
 * What a person keeps in the DI section, all in this browser's localStorage (so it works signed out), with the parts that
 * matter mirrored to their account by the generic sync (src/lib/sync): 
 *  - favourites       prepbuddy:favorites:di-sets  ->  collection fav:di-sets  (set id -> when starred)
 *  - My bank recipes  prepbuddy:di-mine:stats      ->  collection stats:di-mine (set id -> the seed recipe, tiny)
 *  - attempts         prepbuddy:di-played:stats    ->  collection stats:di-played (set id -> last result)
 * A kept set's full text is stored in this browser only (prepbuddy:di-mine:sets); on another device the set is rebuilt
 * from its recipe, because the generators are seeded.
 */

export const FAV_BANK = 'di-sets'
const MINE_RECIPES = 'prepbuddy:di-mine:stats'
const MINE_SETS = 'prepbuddy:di-mine:sets'
const PLAYED = 'prepbuddy:di-played:stats'
export const DI_STORE_EVENT = 'prepbuddy:di-store'
const MAX_MINE = 300

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // storage full or unavailable: the change lasts for this visit only
  }
  window.dispatchEvent(new Event(DI_STORE_EVENT))
}

/* ---------------------------------------------------------------- favourites */

export function getFavouriteSetIds(): Map<string, string | null> {
  return getFavorites(FAV_BANK)
}

/** Stars or un-stars a set. A generated set that is starred is kept in My bank too, so it can be opened again. */
export function toggleFavouriteSet(set: DiSet): boolean {
  const current = getFavorites(FAV_BANK)
  const next = toggleFavorite(FAV_BANK, set.id, current)
  window.dispatchEvent(new Event(DI_STORE_EVENT))
  if (next.has(set.id) && set.origin === 'generated') addToMine(set)
  return next.has(set.id)
}

/** Stars or un-stars a set that is already stored (a bank set, or one kept in My bank) by its id. */
export function toggleFavouriteId(id: string): boolean {
  const next = toggleFavorite(FAV_BANK, id, getFavorites(FAV_BANK))
  window.dispatchEvent(new Event(DI_STORE_EVENT))
  return next.has(id)
}

/* ---------------------------------------------------------------- My bank */

type RecipeEntry = DiRecipe & { at: string }

function minePack(): { recipes: Record<string, RecipeEntry>; sets: Record<string, DiSet> } {
  return { recipes: read(MINE_RECIPES, {}), sets: read(MINE_SETS, {}) }
}

export function isInMine(id: string): boolean {
  return id in read<Record<string, RecipeEntry>>(MINE_RECIPES, {})
}

/** Keeps a generated set in My bank. Returns false when it cannot be kept (not generated, or the bank is full). */
export function addToMine(set: DiSet): boolean {
  if (!set.recipe) return false
  const { recipes, sets } = minePack()
  if (recipes[set.id]) return true
  if (Object.keys(recipes).length >= MAX_MINE) return false
  const at = new Date().toISOString()
  recipes[set.id] = { ...set.recipe, at }
  sets[set.id] = { ...set, origin: 'mine', addedAt: at }
  write(MINE_SETS, sets)
  write(MINE_RECIPES, recipes)
  return true
}

export function removeFromMine(id: string) {
  const { recipes, sets } = minePack()
  delete recipes[id]
  delete sets[id]
  write(MINE_SETS, sets)
  write(MINE_RECIPES, recipes)
}

/** Every kept set, newest first. A set synced from another device is rebuilt from its recipe the first time it is read. */
export function listMine(): DiSet[] {
  const { recipes, sets } = minePack()
  let rebuilt = false
  const out: DiSet[] = []
  for (const [id, r] of Object.entries(recipes)) {
    let set = sets[id]
    if (!set) {
      const made = generateSet({ tag: r.tag, difficulty: r.difficulty, perSet: r.perSet, seed: r.seed, v: r.v, exam: r.exam })
      if (!made) continue
      set = { ...made, origin: 'mine', addedAt: r.at }
      sets[id] = set
      rebuilt = true
    }
    out.push(set)
  }
  if (rebuilt) {
    try {
      localStorage.setItem(MINE_SETS, JSON.stringify(sets))
    } catch {
      // keep going with the in-memory copy
    }
  }
  return out.sort((a, b) => (b.addedAt ?? '').localeCompare(a.addedAt ?? ''))
}

/* ---------------------------------------------------------------- attempts */

export interface PlayedRecord {
  at: string
  correct: number
  total: number
}

export function getPlayed(): Record<string, PlayedRecord> {
  return read(PLAYED, {})
}

export function recordPlayed(id: string, correct: number, total: number) {
  const played = getPlayed()
  played[id] = { at: new Date().toISOString(), correct, total }
  // keep the newest 1500 attempts so the stored list stays small
  const keys = Object.keys(played)
  if (keys.length > 1500) {
    keys.sort((a, b) => played[a].at.localeCompare(played[b].at))
    for (const k of keys.slice(0, keys.length - 1500)) delete played[k]
  }
  write(PLAYED, played)
}
