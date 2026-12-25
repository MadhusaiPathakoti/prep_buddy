// What a learner has done in Learn English, kept in the browser and synced by lib/sync (both key shapes are already known to it):
//   prepbuddy:english-subject:learn     chapter id -> when it was marked as learnt
//   prepbuddy:english-subject-q:stats   question id -> its record below; an AI question carries its own text in `q`
import { ALL_TOPICS, topicById } from '../../data/englishSubject'
import type { Question } from '../../data/englishSubject/types'
import { createLearnStore } from '../dailyLearn'

export const GAME_ID = 'english-subject'
const STATS_KEY = 'prepbuddy:english-subject-q:stats'
/** AI questions kept per learner; the oldest ones not marked as learnt go first. */
export const MAX_AI_SAVED = 300

const store = createLearnStore(GAME_ID)

export interface QuestionRecord {
  /** ISO time of the last change (the sync compares it). */
  at: string
  /** Topic id. */
  t: string
  /** Times answered, and whether the last answer was right. */
  n: number
  ok: boolean
  /** Marked as learnt by the user. */
  m?: boolean
  /** The question itself, for AI-written ones. */
  q?: Question
}
export type Records = Record<string, QuestionRecord>

export const learntTopics = (): Record<string, string> => store.getProgress().learned
export function setTopicLearnt(id: string, on: boolean): Record<string, string> {
  return (on ? store.markLearned(id) : store.unmarkLearned(id)).learned
}

export function loadRecords(): Records {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(STATS_KEY) ?? '{}')
    return data && typeof data === 'object' && !Array.isArray(data) ? (data as Records) : {}
  } catch {
    return {}
  }
}

/** Drops the oldest AI questions over the limit: unmarked ones first. */
export function prune(records: Records): Records {
  const ai = Object.entries(records).filter(([, r]) => r.q)
  if (ai.length <= MAX_AI_SAVED) return records
  ai.sort(([, a], [, b]) => Number(!!a.m) - Number(!!b.m) || a.at.localeCompare(b.at))
  const drop = new Set(ai.slice(0, ai.length - MAX_AI_SAVED).map(([id]) => id))
  return Object.fromEntries(Object.entries(records).filter(([id]) => !drop.has(id)))
}

function save(records: Records): Records {
  const next = prune(records)
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(next))
  } catch {
    // storage unavailable or full: progress is just not kept
  }
  return next
}

const isAi = (id: string) => id.startsWith('ai-')

function change(q: Question, topicId: string, edit: (r: QuestionRecord) => QuestionRecord): Records {
  const records = loadRecords()
  const old = records[q.id] ?? { at: '', t: topicId, n: 0, ok: false, ...(isAi(q.id) ? { q } : {}) }
  return save({ ...records, [q.id]: { ...edit(old), at: new Date().toISOString() } })
}

export const recordAnswer = (q: Question, topicId: string, ok: boolean): Records => change(q, topicId, (r) => ({ ...r, n: r.n + 1, ok }))
export const setQuestionLearnt = (q: Question, topicId: string, on: boolean): Records => change(q, topicId, (r) => ({ ...r, m: on }))

export interface Practised {
  q: Question
  topicId: string
  record: QuestionRecord
}

/** Every question the learner has answered or marked and that still exists, newest first. */
export function practised(records: Records = loadRecords(), topicId?: string): Practised[] {
  return Object.entries(records)
    .flatMap(([id, record]) => {
      if (topicId && record.t !== topicId) return []
      const q = record.q ?? topicById(record.t)?.questions.find((x) => x.id === id)
      return q && topicById(record.t) ? [{ q, topicId: record.t, record }] : []
    })
    .sort((a, b) => b.record.at.localeCompare(a.record.at))
}

export interface TopicStats {
  done: number
  right: number
  marked: number
}

export function statsByTopic(records: Records = loadRecords()): Record<string, TopicStats> {
  const out: Record<string, TopicStats> = Object.fromEntries(ALL_TOPICS.map((t) => [t.id, { done: 0, right: 0, marked: 0 }]))
  for (const { topicId, record } of practised(records)) {
    const s = out[topicId]
    if (record.n > 0) s.done++
    if (record.n > 0 && record.ok) s.right++
    if (record.m) s.marked++
  }
  return out
}
