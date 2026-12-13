import type { StudyDoc } from '../types'
import alphaNumericTest from './guides/alpha-numeric-test'
import alphaNumSeries from './guides/alpha-num-series'
import elementFinder from './guides/element-finder'
import letterArrangement from './guides/letter-arrangement'
import letterPairs from './guides/letter-pairs'
import wordRearrangement from './guides/word-rearrangement'
import meaningfulWords from './guides/meaningful-words'
import wordSet from './guides/word-set'
import numberArrangement from './guides/number-arrangement'
import digitOperations from './guides/digit-operations'
import digitPositions from './guides/digit-positions'
import familyTree from './guides/family-tree'
import statementConclusions from './guides/statement-conclusions'
import statementArguments from './guides/statement-arguments'
import statementEffect from './guides/statement-effect'
import courseOfAction from './guides/course-of-action'
import statementInference from './guides/statement-inference'
import numberLetterSeries from './guides/number-letter-series'
import codingDecoding from './guides/coding-decoding'
import syllogism from './guides/syllogism'
import bloodRelations from './guides/blood-relations'
import directionSense from './guides/direction-sense'
import rankingOrder from './guides/ranking-order'
import inputOutput from './guides/input-output'
import puzzleSolver from './guides/puzzle-solver'
import syllogismSolver from './guides/syllogism-solver'

export interface ReasoningGroup {
  id: string
  title: string
  blurb: string
  icon: string
  docs: StudyDoc[]
}

/** One guide per Reasoning game; ids match the game ids in pages/Reasoning.tsx. */
export const REASONING_GROUPS: ReasoningGroup[] = [
  {
    id: 'letters-words',
    title: 'Letters & words',
    blurb: 'Alphabet positions, letter pairs, rearranged and meaningful words.',
    icon: 'ABC',
    docs: [alphaNumericTest, alphaNumSeries, elementFinder, letterArrangement, letterPairs, wordRearrangement, meaningfulWords, wordSet],
  },
  {
    id: 'numbers',
    title: 'Numbers & digits',
    blurb: 'Number arrangement, digit operations and positions, series.',
    icon: '123',
    docs: [numberArrangement, digitOperations, digitPositions, numberLetterSeries],
  },
  {
    id: 'logic',
    title: 'Logic & statements',
    blurb: 'Coding, inequalities, syllogisms and input-output machines.',
    icon: '◐',
    docs: [codingDecoding, statementConclusions, statementArguments, statementEffect, courseOfAction, statementInference, syllogism, inputOutput],
  },
  {
    id: 'people-places',
    title: 'People, places & order',
    blurb: 'Family trees, blood relations, directions, ranking and puzzles.',
    icon: '🌳',
    docs: [familyTree, bloodRelations, directionSense, rankingOrder, puzzleSolver, syllogismSolver],
  },
]

export const ALL_REASONING_DOCS: StudyDoc[] = REASONING_GROUPS.flatMap((g) => g.docs)

export const reasoningDocById = (id: string): StudyDoc | undefined => ALL_REASONING_DOCS.find((d) => d.id === id)
