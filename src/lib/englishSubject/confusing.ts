// Daily 10, favourites and revision for homophones and confusing words. Saved in the browser and synced by lib/sync:
//   prepbuddy:confusing-words:learn       set id -> when it was marked as learnt (today's set itself stays on the device)
//   prepbuddy:favorites:confusing-words   set id -> when it was starred
//   prepbuddy:confusing-words:stats       set id -> how the last quiz answer went
import type { ConfusingSet } from '../../data/confusingWords'
import { createLearnStore, localDateKey } from '../dailyLearn'
import type { FavoriteMap } from '../favorites'
import type { MCQQuestion } from '../generators'
import { shuffle } from './session'

export const CONFUSING_TOPIC = 'confusing-words'
/** The section's home page. */
export const CONFUSING_BASE = '/english/confusing-words'
export const CONFUSING_BANK = 'confusing-words'
const STATS_KEY = `prepbuddy:${CONFUSING_BANK}:stats`
export const confusingStore = createLearnStore(CONFUSING_BANK)

/** Local calendar days, both ends included; an empty end is open. */
export interface DateRange {
  from: string
  to: string
}

/** The range "last n days", today included. */
export function lastDays(n: number, now = new Date()): DateRange {
  return { from: localDateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - (n - 1))), to: localDateKey(now) }
}

/** Was it starred inside the range? A favourite without a date only counts when the range is open at both ends. */
export function starredWithin(at: string | null | undefined, { from, to }: DateRange): boolean {
  if (at === undefined) return false
  if (!from && !to) return true
  if (!at) return false
  const day = localDateKey(new Date(at))
  return (!from || day >= from) && (!to || day <= to)
}

/** The starred sets of a date range, newest star first. */
export function favouriteSets(sets: ConfusingSet[], favourites: FavoriteMap, range: DateRange): ConfusingSet[] {
  return sets.filter((s) => starredWithin(favourites.get(s.id), range)).sort((a, b) => (favourites.get(b.id) ?? '').localeCompare(favourites.get(a.id) ?? ''))
}

interface SetStat {
  at: string
  ok: boolean
}
type Stats = Record<string, SetStat>

export function loadStats(): Stats {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(STATS_KEY) ?? '{}')
    return data && typeof data === 'object' && !Array.isArray(data) ? (data as Stats) : {}
  } catch {
    return {}
  }
}

/** Remembers a finished quiz: a set is weak when any of its questions was missed. */
export function recordQuiz(questions: MCQQuestion[], missedIds: string[]): void {
  const missed = new Set(missedIds)
  const stats = loadStats()
  const at = new Date().toISOString()
  const setOf = (q: MCQQuestion) => q.id.split('|')[0]
  const weak = new Set(questions.filter((q) => missed.has(q.id)).map(setOf))
  for (const q of questions) stats[setOf(q)] = { at, ok: !weak.has(setOf(q)) }
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats))
  } catch {
    // storage unavailable or full: the order of the next quiz is just not adjusted
  }
}

/** "He gave me [advice]." -> the sentence with a gap. */
export const withGap = (example: string) => example.replace(/\[[^\]]+\]/, '______')
const capital = (s: string) => s[0].toUpperCase() + s.slice(1)

/** Every question a set can give: one gap sentence and one meaning for each of its words. */
function questionsOf(set: ConfusingSet): MCQQuestion[] {
  return set.words.flatMap((w, i) => {
    const base = {
      correctMeaning: w.word,
      options: shuffle(set.words.map((x) => x.word)),
      noPronounce: true,
      termSmall: true,
      explanation: `${set.words.map((x) => `${capital(x.word)} (${x.pos}): ${x.meaning}.`).join(' ')} Trick: ${set.trick}`,
    }
    return [
      { ...base, id: `${set.id}|gap${i}`, instruction: 'Which word fits?', term: withGap(w.example), hint: `It means: ${w.meaning}.` },
      { ...base, id: `${set.id}|mean${i}`, instruction: 'Which word has this meaning?', term: capital(w.meaning), hint: withGap(w.example) },
    ]
  })
}

/** A quiz over these sets: each set comes up once before any comes up twice; missed ones first, then never asked. */
export function buildConfusingQuiz(sets: ConfusingSet[], count: number, stats: Stats = loadStats()): MCQQuestion[] {
  const rank = (id: string) => (!stats[id] ? 1 : stats[id].ok ? 2 : 0)
  const queues = shuffle(sets)
    .sort((a, b) => rank(a.id) - rank(b.id))
    .map((s) => shuffle(questionsOf(s)))
  const out: MCQQuestion[] = []
  while (out.length < count && queues.some((q) => q.length)) for (const q of queues) if (q.length && out.length < count) out.push(q.pop()!)
  return shuffle(out)
}
