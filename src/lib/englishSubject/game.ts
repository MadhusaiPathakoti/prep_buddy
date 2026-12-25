// The revision game: rounds built from chapters marked as learnt, or from questions already practised.
//   judge  a sentence from a lesson: correct or incorrect?
//   tap    a wrong sentence: tap a word that must change
//   exam   an exam-style question
import { topicById } from '../../data/englishSubject'
import type { Pair, Topic } from '../../data/englishSubject/types'
import type { Practised, Records } from './progress'
import { diffWords, prepare, shuffle, type Prepared } from './session'

export type Mode = 'mixed' | 'quick' | 'exam'

export type Round =
  | { kind: 'judge'; id: string; topicId: string; ruleId: string; sentence: string; isRight: boolean; pair: Pair }
  | { kind: 'tap'; id: string; topicId: string; ruleId: string; words: { word: string; changed: boolean }[]; pair: Pair }
  /** `generated` questions are made for one game and not kept in the learner's records. */
  | { kind: 'exam'; id: string; topicId: string; item: Prepared; ruleId?: string; generated?: boolean }

export const LIVES = 3
/** Seconds allowed for each kind of round. */
export function secondsFor(round: Round): number {
  if (round.kind === 'judge') return 15
  if (round.kind === 'tap') return 20
  if (round.generated) return 20
  return round.item.q.passage ? 90 : 45
}

/** 10 points, plus 2 for each right answer in a row before it (at most +10), plus up to 5 for speed. */
export function pointsFor(streak: number, secondsLeft: number, secondsTotal: number): number {
  return 10 + Math.min(10, streak * 2) + (secondsTotal > 0 ? Math.round((5 * Math.max(0, secondsLeft)) / secondsTotal) : 0)
}

/** A pair can be a "tap" round when one to three words of the wrong sentence are to be changed (not only a missing word). */
export function tappable(pair: Pair): boolean {
  const { wrong } = diffWords(pair)
  const changed = wrong.filter((w) => w.changed).length
  return changed >= 1 && changed <= 3 && wrong.length >= 5
}

function sentenceRounds(topic: Topic): Round[] {
  if (topic.group !== 'grammar') return []
  // an unbalanced sentence can be repaired from either side, so no single word in it is "the wrong one"
  const canTap = topic.id !== 'parallelism'
  return topic.rules.flatMap((rule) =>
    rule.pairs.map((pair, i): Round => {
      const base = { id: `${topic.id}/${rule.id}/${i}`, topicId: topic.id, ruleId: rule.id, pair }
      if (canTap && tappable(pair) && Math.random() < 0.5) return { kind: 'tap', ...base, words: diffWords(pair).wrong }
      const isRight = Math.random() < 0.5
      return { kind: 'judge', ...base, isRight, sentence: isRight ? pair[1] : pair[0] }
    }),
  )
}

/** Takes turns between topics, so one big chapter cannot fill the whole game. */
export function interleave(rounds: Round[], count: number): Round[] {
  const byTopic = new Map<string, Round[]>()
  for (const r of rounds) byTopic.set(r.topicId, [...(byTopic.get(r.topicId) ?? []), r])
  const out: Round[] = []
  while (out.length < count) {
    const lists = shuffle([...byTopic.values()].filter((l) => l.length))
    if (!lists.length) break
    for (const l of lists) if (out.length < count) out.push(l.shift() as Round)
  }
  return out
}

/** Missed last time first, then never answered, then answered right. */
const rank = (records: Records, id: string) => (!records[id]?.n ? 1 : records[id].ok ? 2 : 0)

export function buildFromTopics(topicIds: string[], mode: Mode, count: number, records: Records): Round[] {
  const topics = topicIds.map(topicById).filter((t): t is Topic => !!t)
  const quick = shuffle(topics.flatMap(sentenceRounds))
  const saved = Object.entries(records).flatMap(([, r]) => (r.q ? [{ q: r.q, topicId: r.t }] : []))
  const exam = shuffle([...topics.flatMap((t) => t.questions.map((q) => ({ q, topicId: t.id }))), ...saved.filter((s) => topicIds.includes(s.topicId))])
    .sort((a, b) => rank(records, a.q.id) - rank(records, b.q.id))
    .map((x): Round => ({ kind: 'exam', id: x.q.id, topicId: x.topicId, item: prepare(x.q, x.topicId) }))
  if (mode === 'quick') return interleave(quick, count)
  if (mode === 'exam') return interleave(exam, count)
  // about half and half; whichever runs short is topped up by the other
  const examPart = interleave(exam, Math.max(Math.ceil(count / 2), count - quick.length))
  return shuffle([...examPart, ...interleave(quick, count - examPart.length)])
}

export function buildFromPractised(items: Practised[], count: number): Round[] {
  const sorted = shuffle(items).sort((a, b) => Number(a.record.ok) - Number(b.record.ok))
  return interleave(
    sorted.map((x) => ({ kind: 'exam', id: x.q.id, topicId: x.topicId, item: prepare(x.q, x.topicId) })),
    count,
  )
}
