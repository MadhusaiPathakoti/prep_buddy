import { postJson } from '../qbank/addApi'
import type { QuantQuestion, QuestionIndexEntry } from '../qbank/types'
import type { ChapterId, Level } from './chapters'

/** Which practice set a question belongs to: all the server needs to re-create it (see api/_lib/qbAddPractice.js). */
export interface PracticeSetRef {
  chapter: ChapterId
  level: Level
  count: number
  seed: number
}

export interface PracticePick {
  index: number
  /** The question text the browser is showing, so the server can notice a stale page. */
  stem: string
}

export type PracticeAddStatus = 'added' | 'duplicate' | 'similar' | 'outdated' | 'full'

export interface PracticeAddResult {
  index: number
  status: PracticeAddStatus
  /** The bank id: the new question, or the one already there (duplicate / similar). */
  id?: string
  entry?: QuestionIndexEntry
  question?: QuantQuestion
  listed?: boolean
}

export type PracticeAddOutcome =
  | { kind: 'ok'; results: PracticeAddResult[] }
  | { kind: 'auth'; code: 'sign-in' | 'verify-email'; message: string }
  | { kind: 'try-later'; message: string }
  | { kind: 'invalid'; message: string }

const STATUSES: PracticeAddStatus[] = ['added', 'duplicate', 'similar', 'outdated', 'full']
const text = (v: unknown, fallback: string) => (typeof v === 'string' && v ? v : fallback)

/** Asks the server to put the chosen practice questions into the shared bank (skipping any that are already there). */
export async function addPracticeToBank(set: PracticeSetRef, picks: PracticePick[]): Promise<PracticeAddOutcome> {
  const out = await postJson('addpractice', { ...set, picks }, 45_000)
  if (out.status === 0) return { kind: 'try-later', message: 'Could not reach the server, or it took too long. Check your connection and try again.' }
  const data = out.data ?? {}
  switch (out.status) {
    case 200: {
      const raw = Array.isArray(data.results) ? (data.results as Record<string, unknown>[]) : []
      const results = raw
        .filter((r) => typeof r.index === 'number' && STATUSES.includes(r.status as PracticeAddStatus))
        .map((r) => ({ index: r.index as number, status: r.status as PracticeAddStatus, id: typeof r.id === 'string' ? r.id : undefined, entry: r.entry as QuestionIndexEntry | undefined, question: r.question as QuantQuestion | undefined, listed: r.listed !== false }))
      return { kind: 'ok', results }
    }
    case 400:
      return { kind: 'invalid', message: text(data.message, 'Something about that request was not right.') }
    case 401:
      return { kind: 'auth', code: 'sign-in', message: text(data.message, 'Please sign in to add questions to the bank.') }
    case 403:
      return { kind: 'auth', code: 'verify-email', message: text(data.message, 'Verify your email address before adding questions.') }
    case 429:
      return { kind: 'try-later', message: 'You have added several sets in a short time. Please wait a while and try again.' }
    default:
      return { kind: 'try-later', message: text(data.message, 'Something went wrong. Please try again in a few minutes.') }
  }
}
