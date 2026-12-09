import type { MCQQuestion } from './generators'
import { qid } from './mentalMath'
import { createRng, randomSeed } from './mocks/rng'
import { missingNumber, wrongNumber, type SeriesLevel } from './mocks/quant/series'
import { Reject } from './mocks/quant/util'

/**
 * Missing Number Series and Wrong Number Series (SBI / IBPS Prelims and Mains): five options, one answer.
 *
 * Both games reuse the Mocks series engine, which builds every series from an explicit rule and then re-checks it against an
 * independent library of ~1000 candidate rules: the question is only kept when exactly one value fits the gap (missing) or when
 * exactly one term can be the odd one out (wrong). So every question has a single, provable answer.
 */

export type SeriesGameKind = 'missing' | 'wrong'
export type SeriesGameDifficulty = 'easy' | 'medium' | 'hard' | 'mixed'
type Level = Exclude<SeriesGameDifficulty, 'mixed'>

const INSTRUCTION: Record<SeriesGameKind, string> = {
  missing: 'Find the missing number (?)',
  wrong: 'Find the wrong number',
}

const HINT: Record<SeriesGameKind, string> = {
  missing: 'Write the differences between the terms next to each other. If they are not obvious, check ratios, squares / cubes, then ask whether each term uses the one (or two) before it.',
  wrong: 'Find where the pattern first breaks: the odd term is usually the one the differences (or ratios) stop making sense around. Test the rule on the terms you trust.',
}

function toMcq(kind: SeriesGameKind, level: Level, stem: string, options: string[], answer: number, explanation: string): MCQQuestion {
  const lines = stem.split('\n')
  return {
    id: qid(kind === 'missing' ? 'msn' : 'wsn'),
    instruction: `${INSTRUCTION[kind]} · ${level}`,
    // the series is the last line of the stem; the first line is the standard exam wording
    term: lines[lines.length - 1].trim().split(/\s+/).join(',  '),
    correctMeaning: options[answer],
    options,
    hint: HINT[kind],
    explanation,
  }
}

export function generateSeriesGameQuestions(kind: SeriesGameKind, difficulty: SeriesGameDifficulty, count: number): MCQQuestion[] {
  const rng = createRng(randomSeed())
  const out: MCQQuestion[] = []
  const seen = new Set<string>()
  const levels: Level[] = ['easy', 'medium', 'hard']
  const make = kind === 'missing' ? missingNumber : wrongNumber
  for (let guard = 0; out.length < count && guard < count * 400; guard++) {
    const level: Level = difficulty === 'mixed' ? levels[out.length % 3] : difficulty
    try {
      const d = make(rng, level as SeriesLevel)
      if (seen.has(d.stem)) continue
      seen.add(d.stem)
      out.push(toMcq(kind, level, d.stem, d.options, d.answer, d.explanation))
    } catch (e) {
      if (!(e instanceof Reject)) throw e
    }
  }
  return out
}
