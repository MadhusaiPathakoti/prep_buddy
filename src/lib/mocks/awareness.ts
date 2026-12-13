// Mains-only awareness questions: Banking & Economy Awareness comes from the Banking Awareness question bank,
// Static GK from the Geography, Polity, International Organisations and Static GK books together, and Computer
// Aptitude / Knowledge from the Computer Awareness bank (the same reviewed
// MCQs as the General Awareness books). Mock questions need five options, so each four-option bank
// question gets "None of these" as option E. Questions whose options depend on their order or on each
// other ("All of the above", "Both A and B", "I and II only") are left out, since options are shuffled.
// Questions a student has already met in a mock are skipped until the bank runs out.

import type { Rng } from './rng'
import type { AwarenessTopicId, Group, QuestionDraft, TopicGenerator } from './types'

export interface AwarenessBankQuestion {
  id: string
  q: string
  options: string[]
  answer: number
  explain: string
  chapterId?: string
}

/** The General Awareness books each topic draws from. */
const BOOKS_OF: Record<AwarenessTopicId, string[]> = {
  'banking-awareness': ['banking'],
  'static-gk': ['geography', 'polity', 'international', 'static-gk'],
  'computer-aptitude': ['computer'],
}
const bankName = (topic: AwarenessTopicId) => BOOKS_OF[topic].join(' + ')

export const AWARENESS_TOPICS = Object.keys(BOOKS_OF) as AwarenessTopicId[]

const banks: Partial<Record<AwarenessTopicId, AwarenessBankQuestion[]>> = {}

/** Supplies the bank directly (scripts and tests; the app loads it with preloadAwarenessBanks). */
export function setAwarenessBank(topic: AwarenessTopicId, questions: AwarenessBankQuestion[]): void {
  banks[topic] = questions
}

/** Loads the question banks the paper needs. Call (and await) before generating awareness questions in the app. */
export async function preloadAwarenessBanks(topics: AwarenessTopicId[]): Promise<void> {
  const wanted = [...new Set(topics)].filter((t) => !banks[t])
  if (wanted.length === 0) return
  const [{ getBook }, { loadAllQuestions }] = await Promise.all([import('../awareness/books'), import('../awareness/data')])
  await Promise.all(
    wanted.map(async (t) => {
      const lists = await Promise.all(
        BOOKS_OF[t].map(async (id) => {
          const book = getBook(id)
          if (!book) throw new Error(`No ${id} question bank`)
          // Chapter ids are only unique within a book, so the book is part of the round-robin key.
          return (await loadAllQuestions(book)).map((q) => ({ ...q, chapterId: `${book.id}/${q.chapterId}` }))
        }),
      )
      const all = lists.flat()
      if (all.length === 0) throw new Error(`The ${bankName(t)} question bank is empty`)
      banks[t] = all
    }),
  )
}

/** Order- or option-dependent wording that breaks when options are shuffled or a fifth option is added. */
const DEPENDENT = /\b(all|none|both|neither|either|any)\b[^,;]{0,12}\b(of )?(the )?(above|these|them|followin)|\b(a|b|c|d|i|ii|iii|iv)\s*(,|and|&|or)\s*(a|b|c|d|i|ii|iii|iv)\b|^\s*(only\s+)?(i|ii|iii|iv)\b|\bnone\b|\bboth\b|\bneither\b|\bnot given\b|\bcannot be determined\b/i
const ORDER_DEPENDENT_STEM = /\b(above|following statements?|statement[s]? (i|1)\b|option[s]? (a|b|c|d))\b.*\b(correct|true|false|incorrect)\b.*\b(i and ii|i, ii|only)\b/i

function usable(q: AwarenessBankQuestion): boolean {
  if (!q || typeof q.q !== 'string' || q.q.trim().length < 12) return false
  if (!Array.isArray(q.options) || q.options.length !== 4) return false
  if (!q.options.every((o) => typeof o === 'string' && o.trim() !== '')) return false
  if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 3) return false
  if (typeof q.explain !== 'string' || q.explain.trim().length < 5) return false
  if (q.options.some((o) => DEPENDENT.test(o))) return false
  if (ORDER_DEPENDENT_STEM.test(q.q)) return false
  const norm = q.options.map((o) => o.trim().toLowerCase().replace(/\s+/g, ' '))
  return new Set(norm).size === 4
}

const hash = (s: string): string => {
  let h = 5381
  const t = s.toLowerCase().replace(/\s+/g, ' ').trim()
  for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0
  return (h >>> 0).toString(36)
}

const SEEN_KEY = 'prepbuddy:mocks:awareness-seen'
const SEEN_CAP = 4000

function readSeen(): Set<string> {
  try {
    const raw = typeof localStorage === 'undefined' ? null : localStorage.getItem(SEEN_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return new Set(Array.isArray(parsed) ? parsed.map(String) : [])
  } catch {
    return new Set()
  }
}

/** Records the awareness questions of a finished paper so later papers prefer questions the student has not seen. */
export function rememberAwarenessQuestions(questions: { stem: string; topic: string }[]): void {
  const mine = questions.filter((q) => (AWARENESS_TOPICS as string[]).includes(q.topic))
  if (mine.length === 0) return
  try {
    if (typeof localStorage === 'undefined') return
    const seen = [...readSeen(), ...mine.map((q) => hash(q.stem))]
    localStorage.setItem(SEEN_KEY, JSON.stringify([...new Set(seen)].slice(-SEEN_CAP)))
  } catch {
    // storage unavailable or full: the questions just may repeat sooner
  }
}

export const NONE_OF_THESE = 'None of these'

function toDraft(q: AwarenessBankQuestion, topic: AwarenessTopicId, rng: Rng): QuestionDraft {
  const order = rng.shuffle([0, 1, 2, 3])
  const options = [...order.map((i) => q.options[i].trim()), NONE_OF_THESE]
  const answer = order.indexOf(q.answer)
  const letter = 'ABCDE'[answer]
  return { topic, stem: q.q.trim(), options, answer, explanation: `Correct answer: (${letter}) ${options[answer]}. ${q.explain.trim()}` }
}

/** `count` questions spread over as many different chapters as the bank has, unseen ones first. */
function make(topic: AwarenessTopicId): TopicGenerator {
  return (rng, _difficulty, count): Group[] => {
    const all = banks[topic]
    if (!all) throw new Error(`The ${bankName(topic)} question bank has not been loaded`)
    const pool = all.filter(usable)
    if (pool.length < count) throw new Error(`The ${bankName(topic)} question bank has only ${pool.length} usable questions`)
    const seen = readSeen()
    const chosen: AwarenessBankQuestion[] = []
    const taken = new Set<string>()
    const take = (candidates: AwarenessBankQuestion[]) => {
      // Round-robin over chapters, in random order, so a paper covers the whole syllabus instead of one chapter.
      const byChapter = new Map<string, AwarenessBankQuestion[]>()
      for (const q of rng.shuffle(candidates)) byChapter.set(q.chapterId ?? 'x', [...(byChapter.get(q.chapterId ?? 'x') ?? []), q])
      const queues = rng.shuffle([...byChapter.values()])
      for (let i = 0; chosen.length < count && queues.some((qs) => qs.length > 0); i++) {
        const next = queues[i % queues.length].shift()
        if (!next || taken.has(hash(next.q))) continue
        taken.add(hash(next.q))
        chosen.push(next)
      }
    }
    take(pool.filter((q) => !seen.has(hash(q.q))))
    if (chosen.length < count) take(pool)
    if (chosen.length < count) throw new Error(`Could not pick ${count} ${topic} questions`)
    return chosen.map((q) => ({ questions: [toDraft(q, topic, rng)] }))
  }
}

export const AWARENESS_GENERATORS: Record<AwarenessTopicId, TopicGenerator> = {
  'banking-awareness': make('banking-awareness'),
  'static-gk': make('static-gk'),
  'computer-aptitude': make('computer-aptitude'),
}
