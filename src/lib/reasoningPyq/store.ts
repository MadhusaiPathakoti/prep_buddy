// Loading, filtering and the learner's own marks for the Reasoning Previous Year Questions bank.
//
//   prepbuddy:favorites:reasoning-pyq   { questionId: ISO time starred }          (favorites.ts; synced as fav:reasoning-pyq)
//   prepbuddy:reasoning-pyq:learn       { learned: { questionId: ISO time } }     (synced as learn:reasoning-pyq)
//   prepbuddy:reasoning-pyq:stats       { questionId: { right, wrong, last, at } } (synced as stats:reasoning-pyq)
// All three are written through localStorage, so the user-data sync picks them up for signed-in users.

import { getFavorites, toggleFavorite } from '../favorites'
import { isRPyqExam, RPYQ_EXAM_IDS, RPYQ_TOPIC_IDS, type RPyqExam, type RPyqQuestion, type RPyqStage } from './types'

export const RPYQ_BANK = 'reasoning-pyq'
const LEARN_KEY = `prepbuddy:${RPYQ_BANK}:learn`
const STATS_KEY = `prepbuddy:${RPYQ_BANK}:stats`
/** Fired on window whenever a star, learnt mark or answer is saved. */
export const RPYQ_EVENT = 'prepbuddy:reasoning-pyq-change'

// ─── data ───────────────────────────────────────────────────────────────────

const files = import.meta.glob<{ default: RPyqQuestion[] }>('../../data/reasoningPyq/*.json')
const cache = new Map<RPyqExam, Promise<RPyqQuestion[]>>()

function loadExam(exam: RPyqExam): Promise<RPyqQuestion[]> {
  const path = `../../data/reasoningPyq/${exam}.json`
  let p = cache.get(exam)
  if (!p) {
    const load = files[path]
    p = load ? load().then((m) => m.default) : Promise.resolve([])
    p.catch(() => cache.delete(exam))
    cache.set(exam, p)
  }
  return p
}

/** Every question of the bank, newest paper first. */
export async function loadAll(): Promise<RPyqQuestion[]> {
  const lists = await Promise.all(RPYQ_EXAM_IDS.map(loadExam))
  return lists.flat()
}

// ─── filters (kept in the URL) ───────────────────────────────────────────────

export type ShowFilter = 'all' | 'favourites' | 'learnt' | 'not-learnt' | 'wrong'
export const SHOW_FILTERS: { id: ShowFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'not-learnt', label: 'Not learnt' },
  { id: 'favourites', label: '★ Favourites' },
  { id: 'learnt', label: '✓ Learnt' },
  { id: 'wrong', label: '✗ Got wrong' },
]

export interface RPyqFilters {
  exams: RPyqExam[]
  years: number[]
  stage: RPyqStage | null
  topics: string[]
  show: ShowFilter
}

export const EMPTY_FILTERS: RPyqFilters = { exams: [], years: [], stage: null, topics: [], show: 'all' }

const list = (v: string | null) => (v ? v.split(',').filter(Boolean) : [])

export function parseFilters(params: URLSearchParams): RPyqFilters {
  const show = params.get('show')
  const stage = params.get('stage')
  return {
    exams: list(params.get('exam')).filter(isRPyqExam),
    years: list(params.get('year')).map(Number).filter((n) => Number.isInteger(n)),
    stage: stage === 'prelims' || stage === 'mains' ? stage : null,
    topics: list(params.get('topic')).filter((t) => RPYQ_TOPIC_IDS.includes(t)),
    show: SHOW_FILTERS.some((s) => s.id === show) ? (show as ShowFilter) : 'all',
  }
}

export function filtersToParams(f: RPyqFilters): URLSearchParams {
  const p = new URLSearchParams()
  if (f.exams.length) p.set('exam', f.exams.join(','))
  if (f.years.length) p.set('year', f.years.join(','))
  if (f.stage) p.set('stage', f.stage)
  if (f.topics.length) p.set('topic', f.topics.join(','))
  if (f.show !== 'all') p.set('show', f.show)
  return p
}

export interface Marks {
  favourites: ReadonlyMap<string, string | null>
  learnt: Readonly<Record<string, string>>
  stats: Readonly<Record<string, QStats>>
}

export function readMarks(): Marks {
  return { favourites: getFavorites(RPYQ_BANK), learnt: getLearnt(), stats: getStats() }
}

/** The questions that pass every filter except `show`, then `show` itself. */
export function applyFilters(all: RPyqQuestion[], f: RPyqFilters, m: Marks): RPyqQuestion[] {
  return all.filter((q) => {
    if (f.exams.length && !f.exams.includes(q.exam)) return false
    if (f.years.length && !f.years.includes(q.year)) return false
    if (f.stage && q.stage !== f.stage) return false
    if (f.topics.length && !f.topics.includes(q.topic)) return false
    switch (f.show) {
      case 'favourites':
        return m.favourites.has(q.id)
      case 'learnt':
        return !!m.learnt[q.id]
      case 'not-learnt':
        return !m.learnt[q.id]
      case 'wrong':
        return (m.stats[q.id]?.wrong ?? 0) > 0
      default:
        return true
    }
  })
}

// ─── the learner's marks ─────────────────────────────────────────────────────

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function writeJson(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // storage unavailable — marks simply are not kept
  }
  window.dispatchEvent(new Event(RPYQ_EVENT))
}

export function getLearnt(): Record<string, string> {
  const raw = readJson<{ learned?: unknown }>(LEARN_KEY, {})
  return raw.learned && typeof raw.learned === 'object' ? { ...(raw.learned as Record<string, string>) } : {}
}

export function setLearnt(id: string, done: boolean): Record<string, string> {
  const learned = getLearnt()
  if (done) learned[id] = new Date().toISOString()
  else delete learned[id]
  writeJson(LEARN_KEY, { ...readJson<object>(LEARN_KEY, {}), learned })
  return learned
}

export function toggleFavourite(id: string) {
  const next = toggleFavorite(RPYQ_BANK, id)
  window.dispatchEvent(new Event(RPYQ_EVENT))
  return next
}

export interface QStats {
  right: number
  wrong: number
  /** Was the latest attempt right? */
  last: boolean
  /** ISO time of the latest attempt. */
  at: string
}

export function getStats(): Record<string, QStats> {
  const raw = readJson<Record<string, QStats>>(STATS_KEY, {})
  return raw && typeof raw === 'object' ? raw : {}
}

export function recordAttempt(id: string, correct: boolean) {
  const stats = getStats()
  const s = stats[id] ?? { right: 0, wrong: 0, last: correct, at: '' }
  stats[id] = { right: s.right + (correct ? 1 : 0), wrong: s.wrong + (correct ? 0 : 1), last: correct, at: new Date().toISOString() }
  writeJson(STATS_KEY, stats)
}

// ─── ordering for practice ───────────────────────────────────────────────────

/** Shuffles while keeping the questions of one puzzle set together and in order. */
export function shuffleKeepingSets(qs: RPyqQuestion[]): RPyqQuestion[] {
  const groups = new Map<string, RPyqQuestion[]>()
  for (const q of qs) {
    const key = q.set ?? q.id
    ;(groups.get(key) ?? groups.set(key, []).get(key)!).push(q)
  }
  const arr = [...groups.values()]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr.flat()
}

export interface SolutionLine {
  kind: 'step' | 'bullet' | 'tip'
  text: string
}

/** One solution line per step; "• " bullets and "Tip:" / "Shortcut:" lines are told apart. */
export function solutionLines(text: string): SolutionLine[] {
  return text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l): SolutionLine => {
      if (/^(tip|shortcut)\s*:/i.test(l)) return { kind: 'tip', text: l.replace(/^(tip|shortcut)\s*:\s*/i, '') }
      if (/^[•\-*]\s+/.test(l)) return { kind: 'bullet', text: l.replace(/^[•\-*]\s+/, '') }
      return { kind: 'step', text: l }
    })
}
