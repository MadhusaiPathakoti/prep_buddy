// Picks the generator for a topic at the level of the exam being built. Everything in Quant except DI, and
// everything in Reasoning except seating and puzzles, is drawn from the Mains-level generators (multi-step
// arithmetic, layered series and equations, long syllogisms, coded inequalities and so on) in every mock,
// prelims included. DI and seating/puzzles follow the exam's own level (see ExamLevel).
import { isDiTopic, type ExamConfig } from './blueprints'
import { QUANT_GENERATORS } from './quant'
import { QUANT_MAINS_GENERATORS } from './quant/mains'
import { REASONING_GENERATORS } from './reasoning'
import { REASONING_MAINS_GENERATORS, REASONING_MEDIUM_GENERATORS } from './reasoning/mains'
import { AWARENESS_GENERATORS } from './awareness'
import type { AwarenessTopicId, MockDifficulty, MockTopicId, TopicGenerator } from './types'

const PUZZLE_TOPICS: MockTopicId[] = ['seating-linear', 'seating-circular', 'puzzle-floor', 'puzzle-schedule', 'puzzle-box', 'puzzle-comparison']
export const isPuzzleTopic = (t: MockTopicId): boolean => PUZZLE_TOPICS.includes(t)
export const isAwarenessTopic = (t: MockTopicId): t is AwarenessTopicId => t === 'banking-awareness' || t === 'static-gk' || t === 'computer-aptitude'

const quant = QUANT_GENERATORS as Record<string, TopicGenerator>
const quantMains = QUANT_MAINS_GENERATORS as Record<string, TopicGenerator | undefined>
const reasoning = REASONING_GENERATORS as Record<string, TopicGenerator>
const reasoningMains = REASONING_MAINS_GENERATORS as Record<string, TopicGenerator | undefined>
const reasoningMedium = REASONING_MEDIUM_GENERATORS as Record<string, TopicGenerator | undefined>

export interface Resolved {
  gen: TopicGenerator
  /** Argument for the generator: the prelims-style generators scale with it, the Mains-level ones ignore it. */
  difficulty: MockDifficulty
}

export function resolveGenerator(topic: MockTopicId, exam: ExamConfig): Resolved {
  // Prelims-style generators: a Mains paper never drops below the PO-prelims standard.
  const difficulty: MockDifficulty = exam.stage === 'mains' ? 'hard' : exam.difficulty
  let gen: TopicGenerator | undefined

  if (isAwarenessTopic(topic)) gen = AWARENESS_GENERATORS[topic]
  else if (isDiTopic(topic)) gen = exam.level.di === 'mains' ? quantMains[topic] : quant[topic]
  else if (isPuzzleTopic(topic)) {
    if (exam.level.puzzle === 'mains') gen = reasoningMains[topic]
    else if (exam.level.puzzle === 'medium') gen = reasoningMedium[topic]
    gen ??= reasoning[topic]
  } else gen = quantMains[topic] ?? reasoningMains[topic] ?? quant[topic] ?? reasoning[topic]

  gen ??= quant[topic] ?? reasoning[topic]
  if (!gen) throw new Error(`No generator for topic: ${topic}`)
  return { gen, difficulty }
}
