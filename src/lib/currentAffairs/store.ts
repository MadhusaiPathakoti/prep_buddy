// Day-wise current affairs from the daily PDFs. A signed-in user's days live on the server (api/_lib/caPdf.js), so they
// are the same on every device; their infographics are also kept on this device (IndexedDB) once seen, so they show at
// once next time. Which topics and days are learnt, and how each topic went in games, are kept in localStorage under keys
// the account sync already carries (prepbuddy:current-affairs:learn / :stats), so they follow the user too.

import { postJson } from '../qbank/addApi'
import { createLearnStore } from '../dailyLearn'
import type { CaPoint, CaTopic as ParsedTopic } from './pdfParse'

export type { CaPoint }

export interface CaQuestion {
  q: string
  options: string[]
  /** 0-based index into options */
  answer: number
  explain: string
}

export interface CaTopic extends ParsedTopic {
  questions?: CaQuestion[]
  /** facts the AI read off the topic's infographic */
  picFacts?: string[]
}

export interface CaDay {
  /** YYYY-MM-DD */
  date: string
  title: string
  file: string
  topics: CaTopic[]
}

export interface CaSummary {
  date: string
  title: string
  file: string
  topics: number
  questions: number
  images: string[]
  savedAt: number
}

export type CaImages = Record<string, string>

export const CA_BASE = '/general-awareness/current-affairs'

// ---- look -------------------------------------------------------------------------------------------------------------

const STYLE: Record<string, { icon: string; tone: string }> = {
  'Banking & Finance': { icon: '🏦', tone: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300' },
  Economy: { icon: '📈', tone: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300' },
  Business: { icon: '💼', tone: 'bg-teal-50 text-teal-700 dark:bg-teal-500/10 dark:text-teal-300' },
  Insurance: { icon: '🛡️', tone: 'bg-cyan-50 text-cyan-700 dark:bg-cyan-500/10 dark:text-cyan-300' },
  National: { icon: '🏛️', tone: 'bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300' },
  International: { icon: '🌍', tone: 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300' },
  States: { icon: '🗺️', tone: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300' },
  Appointments: { icon: '🧑‍💼', tone: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300' },
  Awards: { icon: '🏆', tone: 'bg-yellow-50 text-yellow-700 dark:bg-yellow-500/10 dark:text-yellow-300' },
  Sports: { icon: '🏅', tone: 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300' },
  Schemes: { icon: '📜', tone: 'bg-lime-50 text-lime-700 dark:bg-lime-500/10 dark:text-lime-300' },
  'Ranks & Reports': { icon: '📊', tone: 'bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300' },
  'Important Days': { icon: '📅', tone: 'bg-pink-50 text-pink-700 dark:bg-pink-500/10 dark:text-pink-300' },
  Defence: { icon: '🎖️', tone: 'bg-slate-100 text-slate-700 dark:bg-slate-500/10 dark:text-slate-300' },
  Obituary: { icon: '🕯️', tone: 'bg-stone-100 text-stone-700 dark:bg-stone-500/10 dark:text-stone-300' },
  'Science & Tech': { icon: '🔬', tone: 'bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300' },
  Environment: { icon: '🌿', tone: 'bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-300' },
  'Summits & Agreements': { icon: '🤝', tone: 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300' },
  'Books & Authors': { icon: '📚', tone: 'bg-fuchsia-50 text-fuchsia-700 dark:bg-fuchsia-500/10 dark:text-fuchsia-300' },
}
const OTHER = { icon: '📌', tone: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300' }
export const categoryStyle = (c: string) => STYLE[c] ?? OTHER

/** Sections in the order they appear across the given days (the PDFs' own order). */
export function categoriesOf(days: CaDay[]): string[] {
  return [...new Set(days.flatMap((d) => d.topics.map((t) => t.category)))]
}

// ---- server -----------------------------------------------------------------------------------------------------------

const TIMEOUT_MS = 60_000
const QUESTIONS_TIMEOUT_MS = 290_000

async function call(body: object, timeoutMs = TIMEOUT_MS): Promise<Record<string, unknown>> {
  const { status, data } = await postJson('ca-pdf', body, timeoutMs)
  if (status === 200 && data) return data
  if (status === 0) throw new Error('Could not reach the server. Check your connection and try again.')
  if (status === 401) throw new Error('Please sign in again to use your current affairs.')
  if (status === 429) throw new Error('Too many requests. Please wait a little and try again.')
  throw new Error(typeof data?.error === 'string' ? data.error : 'Something went wrong. Please try again.')
}

let owner = ''
let dayCache = new Map<string, CaDay>()
let pictureCache = new Map<string, Promise<CaImages>>()
function forUser(uid: string) {
  if (owner !== uid) {
    owner = uid
    dayCache = new Map()
    pictureCache = new Map()
  }
}

export async function listDays(): Promise<CaSummary[]> {
  const { days } = await call({ op: 'list' })
  return Array.isArray(days) ? (days as CaSummary[]) : []
}

/** The given days (those that exist), in the order asked. */
export async function loadDays(uid: string, dates: string[]): Promise<CaDay[]> {
  forUser(uid)
  const missing = dates.filter((d) => !dayCache.has(d))
  for (let i = 0; i < missing.length; i += 31) {
    const { days } = await call({ op: 'get', dates: missing.slice(i, i + 31) })
    for (const d of (days as CaDay[] | undefined) ?? []) dayCache.set(d.date, d)
  }
  return dates.map((d) => dayCache.get(d)).filter((d): d is CaDay => !!d)
}

/** A day's infographics: from this device when it has them for this version, else from the server. Never rejects. */
export function loadPictures(uid: string, date: string, savedAt: number): Promise<CaImages> {
  forUser(uid)
  const key = `${date}@${savedAt}`
  let p = pictureCache.get(key)
  if (!p) {
    p = (async () => {
      const cached = await idbGet(`${uid}|${date}`)
      if (cached && cached.savedAt === savedAt) return cached.images
      const { images, savedAt: at } = await call({ op: 'images', date })
      const imgs = (images && typeof images === 'object' ? images : {}) as CaImages
      if (Object.keys(imgs).length) void idbPut(`${uid}|${date}`, { savedAt: typeof at === 'number' ? at : savedAt, images: imgs })
      return imgs
    })().catch(() => ({}))
    pictureCache.set(key, p)
  }
  return p
}

export async function saveDay(uid: string, day: CaDay, images: CaImages): Promise<CaSummary> {
  forUser(uid)
  const { day: summary } = await call({ op: 'save', date: day.date, file: day.file, title: day.title, topics: day.topics, images })
  const s = summary as CaSummary
  dayCache.set(day.date, day)
  pictureCache.set(`${day.date}@${s.savedAt}`, Promise.resolve(images))
  void idbPut(`${uid}|${day.date}`, { savedAt: s.savedAt, images })
  return s
}

/** Has the AI write the quiz for every topic of the day that has none yet (can take a minute or two). */
export async function writeQuestions(uid: string, date: string): Promise<{ written: number; failed: number }> {
  forUser(uid)
  const out = await call({ op: 'questions', date }, QUESTIONS_TIMEOUT_MS)
  const day = dayCache.get(date)
  const questions = (out.questions ?? {}) as Record<string, CaQuestion[]>
  const picFacts = (out.picFacts ?? {}) as Record<string, string[]>
  if (day) dayCache.set(date, { ...day, topics: day.topics.map((t) => ({ ...t, questions: questions[t.id] ?? t.questions, picFacts: picFacts[t.id] ?? t.picFacts })) })
  return { written: Number(out.written) || 0, failed: Number(out.failed) || 0 }
}

export async function deleteDay(uid: string, date: string): Promise<void> {
  forUser(uid)
  await call({ op: 'delete', date })
  dayCache.delete(date)
  void idbDelete(`${uid}|${date}`)
}

// ---- pictures on this device (IndexedDB); everything fails quietly --------------------------------------------------

interface CachedPictures {
  savedAt: number
  images: CaImages
}
let opening: Promise<IDBDatabase | null> | null = null
function idb(): Promise<IDBDatabase | null> {
  opening ??= new Promise((resolve) => {
    try {
      if (typeof indexedDB === 'undefined') return resolve(null)
      const req = indexedDB.open('prepbuddy-current-affairs', 1)
      req.onupgradeneeded = () => req.result.createObjectStore('pictures')
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => resolve(null)
      req.onblocked = () => resolve(null)
    } catch {
      resolve(null)
    }
  })
  return opening
}
async function idbRun<T>(mode: IDBTransactionMode, work: (s: IDBObjectStore) => IDBRequest<T>): Promise<T | undefined> {
  const d = await idb()
  if (!d) return undefined
  return new Promise((resolve) => {
    try {
      const req = work(d.transaction('pictures', mode).objectStore('pictures'))
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => resolve(undefined)
    } catch {
      resolve(undefined)
    }
  })
}
const idbGet = (key: string) => idbRun<CachedPictures | undefined>('readonly', (s) => s.get(key))
const idbPut = (key: string, v: CachedPictures) => idbRun('readwrite', (s) => s.put(v, key))
const idbDelete = (key: string) => idbRun('readwrite', (s) => s.delete(key))

// ---- learnt and game stats (synced with the account) -------------------------------------------------------------------

const learn = createLearnStore('current-affairs')
const STATS_KEY = 'prepbuddy:current-affairs:stats'
export const GAME_ID = 'current-affairs'

/** Key of a topic across days (also its id in the synced learnt/stats maps). */
export const topicKey = (date: string, topicId: string) => `${date}.${topicId}`.slice(0, 128)

/** date or topicKey -> ISO time marked learnt */
export const getLearnt = (): Record<string, string> => learn.getProgress().learned
export const setLearnt = (id: string, on: boolean): Record<string, string> => (on ? learn.markLearned(id) : learn.unmarkLearned(id)).learned

/** Marks a whole day and every topic in it. */
export function setDayLearnt(day: CaDay, on: boolean): Record<string, string> {
  let out = getLearnt()
  for (const id of [day.date, ...day.topics.map((t) => topicKey(day.date, t.id))]) if (!!out[id] !== on) out = setLearnt(id, on)
  return out
}

export interface TopicStats {
  right: number
  wrong: number
  /** ISO time of the last answer (the sync keeps the newer one) */
  at: string
  lastWrong?: string
}

export function getStats(): Record<string, TopicStats> {
  try {
    const v = JSON.parse(localStorage.getItem(STATS_KEY) ?? '{}') as unknown
    return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, TopicStats>) : {}
  } catch {
    return {}
  }
}

export function recordAnswer(key: string, correct: boolean) {
  const all = getStats()
  const now = new Date().toISOString()
  const s = all[key] ?? { right: 0, wrong: 0, at: now }
  all[key] = correct ? { ...s, right: s.right + 1, at: now } : { ...s, wrong: s.wrong + 1, at: now, lastWrong: now }
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(all))
  } catch {
    /* storage full: stats are a nicety */
  }
}

export function forgetDay(date: string) {
  for (const id of Object.keys(getLearnt())) if (id === date || id.startsWith(`${date}.`)) setLearnt(id, false)
  const all = getStats()
  for (const id of Object.keys(all)) if (id.startsWith(`${date}.`)) delete all[id]
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(all))
  } catch {
    /* ignore */
  }
}

// ---- dates ------------------------------------------------------------------------------------------------------------

export function todayIso(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function shiftIso(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number)
  const t = new Date(y, m - 1, d + days)
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`
}

export function formatDay(iso: string, opts: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }): string {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', opts)
}

/** Link to a topic on its day page. */
export const topicPath = (date: string, topicId: string) => `${CA_BASE}/day/${date}#${topicId}`
