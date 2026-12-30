// After an editorial is saved, its synonyms and antonyms go into the PrepBuddy Dictionary and everybody's favourites. The
// AI writes a few words per request, so this keeps asking until the day is done. It goes on while the user moves around
// the app; a day that was cut short is remembered on this device and continued when the editorial page next opens.
//   prepbuddy:editorial:to-dictionary   [{ uid, date }]
import { mergeShared } from '../dictionaryShared'
import { postJson } from '../qbank/addApi'

const KEY = 'prepbuddy:editorial:to-dictionary'
const TIMEOUT_MS = 90_000

export interface WordProgress {
  state: 'working' | 'done' | 'paused'
  total: number
  left: number
  /** The day's allowance of new words is used up. */
  limited: boolean
}
interface Job {
  uid: string
  date: string
}

function readJobs(): Job[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(data) ? (data as Job[]).filter((j) => typeof j?.uid === 'string' && typeof j.date === 'string') : []
  } catch {
    return []
  }
}
function writeJobs(jobs: Job[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(jobs))
  } catch {
    // storage unavailable: it is only not continued after a reload
  }
}
const others = (job: Job) => readJobs().filter((j) => j.uid !== job.uid || j.date !== job.date)

let progress: ReadonlyMap<string, WordProgress> = new Map()
const listeners = new Set<() => void>()
const report = (date: string, p: WordProgress) => {
  progress = new Map(progress).set(date, p)
  for (const fn of listeners) fn()
}
/** Progress per day, for useSyncExternalStore. */
export const getWordProgress = () => progress
export function onWordProgress(fn: () => void): () => void {
  listeners.add(fn)
  return () => void listeners.delete(fn)
}

type Reply = { total: number; left: number; added: Record<string, number>; limited: boolean }

/** Adds one day, request by request. `post` calls the server (a stand-in is passed in tests). */
export async function runJob(job: Job, post = postJson) {
  let last: WordProgress = { state: 'working', total: 0, left: 0, limited: false }
  report(job.date, last)
  let stuck = 0
  while (stuck < 2) {
    const { status, data } = await post('dictionary', { op: 'editorial', date: job.date }, TIMEOUT_MS)
    const reply = status === 200 ? (data as Reply | null) : null
    if (!reply) stuck++
    else {
      mergeShared(reply.added)
      stuck = last.total && reply.left >= last.left ? stuck + 1 : 0
      last = { state: reply.left ? 'working' : 'done', total: reply.total, left: reply.left, limited: reply.limited }
      report(job.date, last)
      if (!reply.left) return writeJobs(others(job))
      if (reply.limited) break
    }
    if (stuck) await new Promise((r) => setTimeout(r, 5000))
  }
  report(job.date, { ...last, state: 'paused' })
}

let queue: Promise<void> = Promise.resolve()
const active = new Set<string>()
function enqueue(job: Job) {
  const key = `${job.uid} ${job.date}`
  if (active.has(key)) return
  active.add(key)
  queue = queue.then(() => runJob(job)).finally(() => active.delete(key))
}

export function addEditorialToDictionary(uid: string, date: string) {
  const job = { uid, date }
  writeJobs([...others(job), job])
  enqueue(job)
}

/** Goes on with the days of this user that were cut short. */
export function resumeEditorialWords(uid: string) {
  for (const job of readJobs()) if (job.uid === uid) enqueue(job)
}
