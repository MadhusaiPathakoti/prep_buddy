// The games over saved current-affairs days. "Quiz" uses the questions the AI wrote for each topic; the other three are
// built here from the notes themselves, so they work for every topic, even one the AI wrote nothing for:
//   Fact Fill    "NaBFID loan — Lead Arranger?"  four values of the same kind from the day(s), one right
//   Which News?  a fact from the notes            four headlines, pick the one it belongs to
//   Flashcards   "Lead Arranger" for a headline   think of it, reveal, say whether you knew it

import { factsOf, flatPoints } from './pdfParse'
import type { CaDay, CaQuestion, CaTopic } from './store'

export type GameId = 'quiz' | 'facts' | 'which' | 'flash'

export const GAMES: { id: GameId; name: string; icon: string; blurb: string }[] = [
  { id: 'quiz', name: 'Quiz', icon: '🎯', blurb: 'Exam-style MCQs on every topic, including what the infographics show.' },
  { id: 'facts', name: 'Fact Fill', icon: '🧩', blurb: 'A fact with its value hidden: pick the right one of four.' },
  { id: 'which', name: 'Which News?', icon: '🔎', blurb: 'Read a fact, pick the headline it belongs to.' },
  { id: 'flash', name: 'Flashcards', icon: '🃏', blurb: 'Recall each fact, flip, and mark whether you knew it.' },
]

export interface Mcq {
  kind: 'mcq'
  date: string
  topic: CaTopic
  prompt: string
  /** a short label above the prompt (the headline, for fact questions) */
  context?: string
  options: string[]
  answer: number
  explain: string
}

export interface Flash {
  kind: 'flash'
  date: string
  topic: CaTopic
  front: string
  back: string
}

export type Round = Mcq | Flash

export function shuffle<T>(items: readonly T[]): T[] {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9₹%]+/g, ' ').trim()

interface Item {
  date: string
  topic: CaTopic
}

function topicsOf(days: CaDay[]): Item[] {
  return days.flatMap((d) => d.topics.map((topic) => ({ date: d.date, topic })))
}

function mcqFromAi(date: string, topic: CaTopic, q: CaQuestion): Mcq {
  const options = shuffle(q.options)
  return { kind: 'mcq', date, topic, prompt: q.q, options, answer: options.indexOf(q.options[q.answer]), explain: q.explain }
}

const MONTH = /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b/i
const ORG = /\b(bank|agency|authority|corporation|council|organi[sz]ation|association|board|institute|foundation|fund|trust|limited|ltd|commission|federation|group|company|university|department|committee|mission)\b/i

/** What sort of value a fact has, so wrong options are of the same sort (amounts with amounts, ministries with ministries). */
export function kindOf(value: string): string {
  const v = value.trim()
  if (/^ministry\b/i.test(v)) return 'ministry'
  if (/%/.test(v)) return 'percent'
  if (/₹|\brs\.?\s?\d|\busd\b|\$|\bcrore\b|\blakh\b|\bmillion\b|\bbillion\b/i.test(v)) return 'money'
  if (MONTH.test(v) && /\d/.test(v)) return 'date'
  if (/^\d{4}$/.test(v)) return 'year'
  if (/^[\d.,\s]+(\w+)?$/.test(v) && /\d/.test(v)) return 'count'
  if (/\d/.test(v)) return 'other-number'
  if (ORG.test(v) || /\([A-Z]{2,}\)/.test(v)) return 'org'
  if (/,/.test(v) && v.split(/\s+/).length <= 8) return 'place'
  if (/^([A-Z][a-z.]+\s){1,3}[A-Z][a-z.]+$/.test(v)) return 'person'
  return v.split(/\s+/).length <= 4 ? 'short' : 'text'
}

/** Three wrong values for a fact: the same key elsewhere first, then values of the same kind. Null when there are not three. */
function distractors(value: string, key: string, pool: { key: string; value: string }[]): string[] | null {
  const v = norm(value)
  const k = norm(key)
  const kind = kindOf(value)
  if (kind === 'text') return null // a whole sentence: Which News? asks about those
  const seen = new Set([v])
  const pick = (list: { value: string }[]) => {
    const out: string[] = []
    for (const f of shuffle(list)) {
      const n = norm(f.value)
      if (!n || seen.has(n) || n.includes(v) || v.includes(n)) continue
      seen.add(n)
      out.push(f.value)
    }
    return out
  }
  const sameKey = pick(pool.filter((f) => norm(f.key) === k && kindOf(f.value) === kind))
  const sameKind = pick(pool.filter((f) => kindOf(f.value) === kind))
  const all = [...sameKey, ...sameKind].slice(0, 3)
  return all.length === 3 ? all : null
}

function factMcqs(items: Item[]): Mcq[] {
  const facts = items.flatMap(({ date, topic }) => factsOf(topic).map((f) => ({ ...f, date, topic })))
  const out: Mcq[] = []
  for (const f of facts) {
    const wrong = distractors(f.value, f.key, facts)
    if (!wrong) continue
    const options = shuffle([f.value, ...wrong])
    out.push({
      kind: 'mcq',
      date: f.date,
      topic: f.topic,
      context: f.topic.headline,
      prompt: `${f.key}?`,
      options,
      answer: options.indexOf(f.value),
      explain: `${f.key}: ${f.value}.`,
    })
  }
  return out
}

/** Lines that say something on their own (not "About NaBFID" or "Key Features"). */
function factLines(topic: CaTopic): string[] {
  const lines = [...flatPoints(topic.points).map((p) => p.t), ...(topic.picFacts ?? [])]
  return lines.filter((t) => t.length >= 25 && t.length <= 220 && !/:$/.test(t) && /\d|:|\b(is|was|are|has|have|will|by|in|to)\b/i.test(t))
}

function whichMcqs(items: Item[]): Mcq[] {
  if (items.length < 4) return []
  const out: Mcq[] = []
  for (const it of items) {
    const others = items.filter((o) => o.topic !== it.topic)
    // headlines from the same section first: the harder, more useful choice
    const same = shuffle(others.filter((o) => o.topic.category === it.topic.category))
    const rest = shuffle(others.filter((o) => o.topic.category !== it.topic.category))
    const wrong = [...same, ...rest].slice(0, 3).map((o) => o.topic.headline)
    for (const line of factLines(it.topic)) {
      const options = shuffle([it.topic.headline, ...wrong])
      out.push({ kind: 'mcq', date: it.date, topic: it.topic, context: 'Which news is this fact from?', prompt: line, options, answer: options.indexOf(it.topic.headline), explain: `From “${it.topic.headline}”.` })
    }
  }
  return out
}

function flashes(items: Item[]): Flash[] {
  return items.flatMap(({ date, topic }) => [
    ...factsOf(topic).map((f) => ({ kind: 'flash' as const, date, topic, front: `${f.key}?`, back: f.value })),
    ...(topic.picFacts ?? []).flatMap((line) => {
      const m = line.match(/^([^:]{2,60}):\s*(.+)$/)
      return m ? [{ kind: 'flash' as const, date, topic, front: `${m[1].trim()}?`, back: m[2].trim() }] : []
    }),
  ])
}

/**
 * The rounds of one game over some days, spread across topics (one per topic before a second from any), at most `n`
 * (0 = all). `onlyTopics`: restrict to these topic keys (e.g. the ones answered wrong before).
 */
export function buildRounds(game: GameId, days: CaDay[], n: number, keep: (date: string, topic: CaTopic) => boolean = () => true): Round[] {
  const items = topicsOf(days).filter((i) => keep(i.date, i.topic))
  const all = topicsOf(days)
  let rounds: Round[]
  if (game === 'quiz') {
    const ai = items.flatMap(({ date, topic }) => (topic.questions ?? []).map((q) => mcqFromAi(date, topic, q)))
    // a topic the AI wrote nothing for still gets its fact questions
    const covered = new Set(ai.map((r) => r.topic))
    rounds = [...ai, ...factMcqs(all).filter((r) => !covered.has(r.topic) && items.some((i) => i.topic === r.topic))]
  } else if (game === 'facts') rounds = factMcqs(all).filter((r) => items.some((i) => i.topic === r.topic))
  else if (game === 'which') rounds = whichMcqs(all).filter((r) => items.some((i) => i.topic === r.topic))
  else rounds = flashes(items)

  // round-robin over topics so one long topic does not take the whole game
  const byTopic = new Map<CaTopic, Round[]>()
  for (const r of shuffle(rounds)) byTopic.set(r.topic, [...(byTopic.get(r.topic) ?? []), r])
  const queues = shuffle([...byTopic.values()])
  const picked: Round[] = []
  for (let pass = 0; queues.some((q) => q.length > pass); pass++) for (const q of queues) if (q[pass]) picked.push(q[pass])
  return n > 0 ? picked.slice(0, n) : picked
}

/** How many rounds each game would have, for the game picker. */
export function countRounds(days: CaDay[], keep?: (date: string, topic: CaTopic) => boolean): Record<GameId, number> {
  return Object.fromEntries(GAMES.map((g) => [g.id, buildRounds(g.id, days, 0, keep).length])) as Record<GameId, number>
}
