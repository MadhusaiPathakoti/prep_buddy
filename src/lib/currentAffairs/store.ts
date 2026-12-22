// Day-wise current affairs: the days shipped with the app (src/data/currentAffairs/<date>.json, added with `npm run ca:add`)
// plus the days added in this browser from a YouTube link (kept in localStorage). A day added here replaces a bundled day
// with the same date. Also keeps, per topic, whether it was marked learnt and how often it was answered wrong.

export interface CaQuestion {
  q: string
  options: string[]
  /** 0-based index into options */
  answer: number
  explain: string
}

export interface CaItem {
  /** unique within its day; the topic's anchor on the day page */
  id: string
  category: string
  headline: string
  summary: string
  facts: string[]
  keywords: string[]
  /** where the teacher starts this topic in the video */
  startSec: number
  questions: CaQuestion[]
}

export interface CaDay {
  /** YYYY-MM-DD */
  date: string
  title: string
  videoId: string
  url: string
  sourceUrl?: string
  addedAt: string
  items: CaItem[]
  /** set when some parts of the video could not be read, so topics may be missing */
  warning?: string
  /** true for a day added in this browser (it can be removed) */
  local?: boolean
}

/** Category order on the day page, and each category's look. */
export const CATEGORY_STYLE: Record<string, { icon: string; tone: string }> = {
  National: { icon: '🇮🇳', tone: 'bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300' },
  International: { icon: '🌍', tone: 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300' },
  States: { icon: '🗺️', tone: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300' },
  'Economy & Banking': { icon: '🏦', tone: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300' },
  'Business & Corporate': { icon: '💼', tone: 'bg-teal-50 text-teal-700 dark:bg-teal-500/10 dark:text-teal-300' },
  'Schemes & Policies': { icon: '📜', tone: 'bg-lime-50 text-lime-700 dark:bg-lime-500/10 dark:text-lime-300' },
  'Appointments & Resignations': { icon: '🧑‍💼', tone: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300' },
  'Awards & Honours': { icon: '🏆', tone: 'bg-yellow-50 text-yellow-700 dark:bg-yellow-500/10 dark:text-yellow-300' },
  Sports: { icon: '🏅', tone: 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300' },
  'Science & Technology': { icon: '🔬', tone: 'bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300' },
  Defence: { icon: '🛡️', tone: 'bg-slate-100 text-slate-700 dark:bg-slate-500/10 dark:text-slate-300' },
  'Environment & Ecology': { icon: '🌿', tone: 'bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-300' },
  'Reports & Indices': { icon: '📊', tone: 'bg-cyan-50 text-cyan-700 dark:bg-cyan-500/10 dark:text-cyan-300' },
  'Summits & Agreements': { icon: '🤝', tone: 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300' },
  'Important Days': { icon: '📅', tone: 'bg-pink-50 text-pink-700 dark:bg-pink-500/10 dark:text-pink-300' },
  'Books & Authors': { icon: '📚', tone: 'bg-fuchsia-50 text-fuchsia-700 dark:bg-fuchsia-500/10 dark:text-fuchsia-300' },
  Obituaries: { icon: '🕯️', tone: 'bg-stone-100 text-stone-700 dark:bg-stone-500/10 dark:text-stone-300' },
  Miscellaneous: { icon: '📌', tone: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300' },
}
export const CATEGORY_ORDER = Object.keys(CATEGORY_STYLE)
export const categoryStyle = (c: string) => CATEGORY_STYLE[c] ?? CATEGORY_STYLE.Miscellaneous

const LOCAL_KEY = 'prepbuddy:current-affairs:days'
const PROGRESS_KEY = 'prepbuddy:current-affairs:progress'
export const GAME_ID = 'current-affairs'

const bundled = import.meta.glob<CaDay>('../../data/currentAffairs/*.json', { import: 'default' })

function readLocal(): Record<string, CaDay> {
  try {
    const parsed = JSON.parse(localStorage.getItem(LOCAL_KEY) ?? '{}')
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
  } catch {
    return {}
  }
}

/** Every day, newest first. */
export async function loadDays(): Promise<CaDay[]> {
  const shipped = await Promise.all(Object.values(bundled).map((load) => load().catch(() => null)))
  const byDate = new Map<string, CaDay>()
  for (const d of shipped) if (d?.date) byDate.set(d.date, d)
  for (const d of Object.values(readLocal())) if (d?.date && Array.isArray(d.items)) byDate.set(d.date, { ...d, local: true })
  return [...byDate.values()].sort((a, b) => b.date.localeCompare(a.date))
}

export async function loadDay(date: string): Promise<CaDay | null> {
  return (await loadDays()).find((d) => d.date === date) ?? null
}

/** Saves a day in this browser (replacing any day with the same date). Throws when the browser storage is full. */
export function saveLocalDay(day: CaDay) {
  const all = readLocal()
  const { local: _local, ...rest } = day
  all[day.date] = rest
  localStorage.setItem(LOCAL_KEY, JSON.stringify(all))
}

export function removeLocalDay(date: string) {
  const all = readLocal()
  delete all[date]
  localStorage.setItem(LOCAL_KEY, JSON.stringify(all))
}

/** Asks the server to read a YouTube class; resolves with the day or rejects with a message to show. */
export async function extractFromVideo(url: string, date: string, signal?: AbortSignal): Promise<CaDay> {
  const res = await fetch('/api/qb?action=current-affairs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, date }),
    signal,
  })
  const data = await res.json().catch(() => null)
  if (!res.ok || !data?.day) throw new Error(data?.error || `The server could not read the video (${res.status}).`)
  return data.day as CaDay
}

/** Same check the server makes, so a bad link is caught before the wait. */
export function youtubeId(url: string): string | null {
  let u: URL
  try {
    u = new URL(url.trim())
  } catch {
    return null
  }
  const host = u.hostname.replace(/^(www\.|m\.|music\.)/, '')
  let id: string | null = null
  if (host === 'youtu.be') id = u.pathname.slice(1).split('/')[0]
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    id = u.pathname === '/watch' ? u.searchParams.get('v') : (u.pathname.match(/^\/(?:shorts|live|embed|v)\/([^/?#]+)/)?.[1] ?? null)
  }
  return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null
}

// ---- per-topic progress -------------------------------------------------------------------------------------------

/** Key of a topic across days. */
export const topicKey = (date: string, itemId: string) => `${date}/${itemId}`

export interface TopicProgress {
  /** ISO time marked learnt */
  learnt?: string
  /** answers given in games */
  right?: number
  wrong?: number
  /** ISO time last answered wrong */
  lastWrong?: string
}

export function getProgress(): Record<string, TopicProgress> {
  try {
    const parsed = JSON.parse(localStorage.getItem(PROGRESS_KEY) ?? '{}')
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function writeProgress(all: Record<string, TopicProgress>) {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(all))
  } catch {
    /* storage full or unavailable: progress is a nicety */
  }
}

export function toggleLearnt(key: string): Record<string, TopicProgress> {
  const all = getProgress()
  const p = { ...all[key] }
  if (p.learnt) delete p.learnt
  else p.learnt = new Date().toISOString()
  all[key] = p
  writeProgress(all)
  return all
}

export function recordAnswer(key: string, correct: boolean) {
  const all = getProgress()
  const p = { ...all[key] }
  if (correct) p.right = (p.right ?? 0) + 1
  else {
    p.wrong = (p.wrong ?? 0) + 1
    p.lastWrong = new Date().toISOString()
  }
  all[key] = p
  writeProgress(all)
}

// ---- dates --------------------------------------------------------------------------------------------------------

/** Today in the visitor's own time zone, as YYYY-MM-DD. */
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

export const clock = (sec: number) => {
  const h = Math.floor(sec / 3600)
  const m = Math.floor((sec % 3600) / 60)
  const s = sec % 60
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`
}

export const videoAt = (day: Pick<CaDay, 'videoId'>, sec: number) => `https://www.youtube.com/watch?v=${day.videoId}&t=${Math.max(0, Math.floor(sec))}s`

/** Link to a topic on its day page. */
export const topicPath = (date: string, itemId: string) => `/general-awareness/current-affairs/day/${date}#${itemId}`
