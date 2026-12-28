// Verifies "Learn today" (src/lib/dailyLearn.ts): each day's words are random picks from the not-yet-learned words (spread
// over the whole alphabet, not the next ones in order), a word only counts once marked learned, the day's set is stable
// until tomorrow, and separate banks keep separate progress.
// Run: npx tsx scripts/verify-daily-learn.ts

import { createLearnStore, localDateKey, pickForSeed, type LearnKey, type StarredMap } from '../src/lib/dailyLearn'
import { getFavorites } from '../src/lib/favorites'
import { getTodayRoots, newTodayRoots, type Root } from '../src/lib/rootWords'
import { createUserDataSync, type SyncStorage } from '../src/lib/sync/userDataSync'
// @ts-expect-error plain JS module without types
import { parseUserSyncBody, syncUserData } from '../api/_lib/userSync.js'

// minimal in-memory localStorage
const mem = new Map<string, string>()
;(globalThis as { localStorage?: unknown }).localStorage = {
  getItem: (k: string) => (mem.has(k) ? (mem.get(k) as string) : null),
  setItem: (k: string, v: string) => void mem.set(k, String(v)),
  removeItem: (k: string) => void mem.delete(k),
}

// a different seed for every draw, standing for different days
let draw = 0
const pickRandomUnlearned = (from: number[], learned: Record<string, string>, count: number, starred: StarredMap = new Map()) => pickForSeed(from, `draw-${draw++}`, count, (n) => !!learned[n] || starred.has(n))

let failures = 0
const fail = (msg: string) => {
  failures++
  console.error(`  FAIL ${msg}`)
}
const check = (name: string, ok: boolean) => (ok ? console.log(`  ok   ${name}`) : fail(name))

const ids = Array.from({ length: 200 }, (_, i) => i + 1) // 1..200 stand for the alphabetical bank

console.log('== random pick')
{
  const picked = pickRandomUnlearned(ids, {}, 10)
  check('returns the requested number', picked.length === 10)
  check('all distinct and from the bank', new Set(picked).size === 10 && picked.every((n) => n >= 1 && n <= 200))

  const learned: Record<string, string> = {}
  for (let n = 1; n <= 150; n++) learned[n] = 'x'
  let leaked = false
  for (let t = 0; t < 300; t++) if (pickRandomUnlearned(ids, learned, 10).some((n) => learned[n])) leaked = true
  check('never picks a learned word', !leaked)
  check('picks come only from the 50 unlearned words', pickRandomUnlearned(ids, learned, 10).every((n) => n > 150))
  check('fewer left than asked -> returns what is left', pickRandomUnlearned(ids, learned, 80).length === 50)
  check('nothing left -> empty', pickRandomUnlearned(ids, Object.fromEntries(ids.map((n) => [n, 'x'])), 10).length === 0)

  // random, not alphabetical: over many days the picks cover the whole range and rarely equal "the next 10 in order"
  const seen = new Set<number>()
  let sequentialDays = 0
  const quartiles = new Set<number>()
  for (let t = 0; t < 200; t++) {
    const p = pickRandomUnlearned(ids, {}, 10)
    p.forEach((n) => {
      seen.add(n)
      quartiles.add(Math.floor((n - 1) / 50))
    })
    if ([...p].sort((a, b) => a - b).every((n, i) => n === i + 1)) sequentialDays++
  }
  check('over 200 days, picks cover nearly the whole range', seen.size >= 190)
  check('every quarter of the alphabet is reached', quartiles.size === 4)
  check('a day is essentially never just the first 10 in order', sequentialDays === 0)
  const first = pickRandomUnlearned(ids, {}, 10).join()
  let differs = false
  for (let t = 0; t < 20; t++) if (pickRandomUnlearned(ids, {}, 10).join() !== first) differs = true
  check('different picks on different draws', differs)
}

console.log('== store')
{
  const store = createLearnStore('verify-a')
  const p0 = store.getProgress()
  check('defaults: 10 words a day, nothing learned', p0.size === 10 && Object.keys(p0.learned).length === 0)
  check('setDailySize is saved', store.setDailySize(5).size === 5 && store.getProgress().size === 5)
  mem.set('prepbuddy:verify-a-today:stats', JSON.stringify({ plan: { at: new Date().toISOString(), date: localDateKey(), size: 7 } }))
  check('an invalid saved size falls back to the default', store.getProgress().size === 10)
  store.setDailySize(10)

  const set1 = store.getTodaySet(ids)
  check('a day has 10 new words', set1.length === 10 && new Set(set1).size === 10)
  check('the same set all day (stable on reload)', store.getTodaySet(ids).join() === set1.join())

  // opening/viewing does nothing; only marking counts
  check('nothing is learned until marked', Object.keys(store.getProgress().learned).length === 0)
  const p1 = store.markLearned(set1[0])
  check('markLearned records the word', !!p1.learned[set1[0]])
  const stamp = p1.learned[set1[0]]
  check('marking again keeps the original time', store.markLearned(set1[0]).learned[set1[0]] === stamp)
  check('learnedOn counts today', store.learnedOn(store.getProgress()) === 1)
  check('learnedOn ignores other days', store.learnedOn(store.getProgress(), '2000-01-01') === 0)
  check('the set stays the same after marking a word', store.getTodaySet(ids).join() === set1.join())
  check('unmarkLearned takes it back', !store.unmarkLearned(set1[0]).learned[set1[0]])
  check('unmarking a word that is not learned is harmless', Object.keys(store.unmarkLearned(999).learned).length === 0)

  // mark half, ask for a fresh set: learned words are excluded
  set1.slice(0, 5).forEach((n) => store.markLearned(n))
  const set2 = store.buildTodaySet(ids, store.getProgress(), 10)
  check('a fresh set excludes learned words', set2.every((n) => !set1.slice(0, 5).includes(n)))
  check('the fresh set is remembered for the day', store.getTodaySet(ids).join() === set2.join())

  // the choice of an earlier day only sets the size
  const setPlan = (bank: string, plan: object) => mem.set(`prepbuddy:${bank}-today:stats`, JSON.stringify({ plan }))
  setPlan('verify-a', { at: '2000-01-01T10:00:00.000Z', date: '2000-01-01', size: 5 })
  const fresh = store.getTodaySet(ids)
  check('a new day has a new set of the chosen size', fresh.length === 5 && !fresh.every((n) => set2.includes(n)))
  store.setDailySize(10)
  check('ids that left the bank are not dealt', store.getTodaySet(ids.slice(0, 50)).every((n) => n <= 50))

  // favourites are never given as new words
  const DAY = 24 * 60 * 60 * 1000
  const old = new Date(Date.now() - 3 * DAY).toISOString()
  const now = new Date().toISOString()
  const starred = new Map<number | string, string | null>(ids.slice(0, 150).map((n) => [n, n % 2 ? old : null]))
  let leaked = false
  for (let t = 0; t < 300; t++) if (pickRandomUnlearned(ids, { 151: old }, 10, starred).some((n) => n <= 151)) leaked = true
  check('never picks a favourite or a learned word', !leaked)
  mem.set('prepbuddy:verify-f:learn', JSON.stringify({ size: 10, learned: { 151: old, 152: now } }))
  const fav = createLearnStore('verify-f')
  check('a new day has no favourites and no word learned before it', fav.getTodaySet(ids, undefined, starred).every((n) => n > 151)) // 152 was learned today
  // words marked today are the day's own work: they stay; older marks never show up
  const today = fav.getTodaySet(ids, undefined, starred)
  const later = new Map(starred).set(today[1], now)
  fav.markLearned(today[0])
  check('marking or starring a word of the set does not change the set', fav.getTodaySet(ids, undefined, later).join() === today.join())
  const swapped = fav.getTodaySet(ids, undefined, new Map(starred).set(today[2], old))
  check('a mark from an earlier day (synced late) swaps only that word', !swapped.includes(today[2]) && today.filter((n) => swapped.includes(n)).length === 9)
  check('all starred -> nothing to learn', fav.buildTodaySet(ids, fav.getProgress(), 10, new Map(ids.map((n) => [n, null]))).length === 0)

  // learning the whole bank leaves nothing to pick
  mem.set('prepbuddy:verify-a:learn', JSON.stringify({ learned: Object.fromEntries(ids.map((n) => [n, old])) }))
  check('everything learned -> an empty set', store.getTodaySet(ids).length === 0)

  // banks are independent
  const other = createLearnStore('verify-b')
  other.markLearned(42)
  check('each bank keeps its own progress', !!other.getProgress().learned[42] && Object.keys(createLearnStore('verify-c').getProgress().learned).length === 0)
}

// Two devices of one account, with the real sync engine and the real server code around an in-memory database
console.log('== two devices')
{
  const server = new Map<string, string>()
  const db = {
    read: async (_: string, fields: string[]) => new Map(fields.filter((f) => server.has(f)).map((f) => [f, server.get(f)])),
    commit: async (_: string, pairs: [string, string][], all: boolean) => {
      for (const [f, v] of pairs) server.set(f, v)
      return { all: all ? new Map(server) : null, size: server.size }
    },
    remove: async (_: string, fields: string[]) => fields.forEach((f) => server.delete(f)),
  }
  const device = () => {
    const data = new Map<string, string>()
    const storage: SyncStorage = {
      get length() {
        return data.size
      },
      key: (i) => [...data.keys()][i] ?? null,
      getItem: (k) => data.get(k) ?? null,
      setItem: (k, v) => void data.set(k, String(v)),
      removeItem: (k) => void data.delete(k),
    }
    const sync = createUserDataSync({
      storage,
      timers: false,
      getToken: async () => 'token',
      fetch: (async (_: string, init: RequestInit) => new Response(JSON.stringify(await syncUserData('u', parseUserSyncBody(JSON.parse(String(init.body))), db)))) as typeof fetch,
    })
    return { sync, storage }
  }
  const on = <T>(d: { storage: SyncStorage }, run: () => T): T => {
    const g = globalThis as { localStorage?: unknown }
    const before = g.localStorage
    g.localStorage = d.storage
    try {
      return run()
    } finally {
      g.localStorage = before
    }
  }
  const words: LearnKey[] = Array.from({ length: 60 }, (_, i) => `idiom-${i}`)
  const roots = Array.from({ length: 40 }, (_, i) => ({ id: `r${i}` })) as Root[]
  const show = (bank: string) => {
    const store = createLearnStore(bank)
    return store.getTodaySet(words, store.getProgress(), getFavorites(bank)).join()
  }
  const yesterday = new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString()
  const [laptop, phone] = [device(), device()]
  // what each had saved before they ever met: different learned words and stars, and the old per-device settings
  on(laptop, () => {
    localStorage.setItem('prepbuddy:idioms:learn', JSON.stringify({ size: 5, learned: Object.fromEntries(words.slice(0, 20).map((w) => [w, yesterday])) }))
    localStorage.setItem('prepbuddy:idioms:learn-today', JSON.stringify({ date: localDateKey(), ids: words.slice(20, 25) }))
  })
  on(phone, () => localStorage.setItem('prepbuddy:favorites:idioms', JSON.stringify({ [words[30]]: yesterday, [words[31]]: null })))
  const bothSync = async () => {
    for (const d of [laptop, phone, laptop]) await d.sync.syncNow(true)
  }
  await laptop.sync.setUser('u')
  await phone.sync.setUser('u')
  await bothSync()
  const same = (bank: string) => on(laptop, () => show(bank)) === on(phone, () => show(bank))
  for (const bank of ['idioms', 'mnemonic', 'one-word-sub', 'hindu', 'confusing-words']) check(`${bank}: the same 10 words in the same order`, same(bank) && on(phone, () => show(bank)).split(',').length === 10)
  check('banks do not share one order', on(phone, () => show('mnemonic')) !== on(phone, () => show('hindu')))

  const first = on(phone, () => show('idioms'))
  on(phone, () => createLearnStore('idioms').markLearned(first.split(',')[0]))
  check('marking a word on the phone changes neither set, even before a sync', same('idioms'))
  await bothSync()
  check('... nor after it, and the laptop has the mark', same('idioms') && on(laptop, () => show('idioms')) === first && on(laptop, () => !!createLearnStore('idioms').getProgress().learned[first.split(',')[0]]))

  on(laptop, () => createLearnStore('idioms').buildTodaySet(words, createLearnStore('idioms').getProgress(), 15))
  await bothSync()
  check('"15 more" on the laptop is dealt on the phone too', same('idioms') && on(phone, () => show('idioms')) !== first && on(phone, () => show('idioms')).split(',').length === 15)
  check('... without the word already learned', !on(phone, () => show('idioms')).split(',').includes(first.split(',')[0]))

  const rootsShown = (d: { storage: SyncStorage }) => on(d, () => getTodayRoots(roots).join())
  check('Root Words: the same roots', rootsShown(laptop) === rootsShown(phone) && rootsShown(phone).split(',').length === 3)
  on(phone, () => newTodayRoots(roots, 5))
  await bothSync()
  check('Root Words: a new choice reaches the other device', rootsShown(laptop) === rootsShown(phone) && rootsShown(laptop).split(',').length === 5)
}

console.log(failures === 0 ? '\nAll Learn today checks passed.' : `\n${failures} check(s) FAILED.`)
process.exit(failures === 0 ? 0 : 1)
