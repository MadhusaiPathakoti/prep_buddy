import { shuffle } from './generators'
import type { PhraseDifficulty, PhraseSentenceSeed } from './phraseRearrangementApi'

const LETTERS = ['A', 'B', 'C', 'D', 'E'] as const
export const NO_REARRANGEMENT = 'No rearrangement required'

export interface PhraseSegment {
  label: string
  text: string
}

export interface PhraseRearrangementQuestion {
  id: string
  topic: string
  /** The 5 parts in the order they're shown to the player, each labeled A-E positionally. */
  segments: PhraseSegment[]
  /** 5 choices: 4 letter-permutation strings plus the fixed "No rearrangement required", in that order. */
  options: string[]
  correctOption: string
  correctSentence: string
  timeLimitSec: number
  /** The parts in their right order, and the level: enough to build the question again. */
  parts: string[]
  difficulty: PhraseDifficulty
}

function randomPermutationKey(): string {
  const arr: string[] = [...LETTERS]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr.join('')
}

/** A random permutation of [0..4] that is NOT the identity (so the stem is always visibly shuffled when one is needed). */
function randomDisplayOrder(): number[] {
  const arr = [0, 1, 2, 3, 4]
  do {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[arr[i], arr[j]] = [arr[j], arr[i]]
    }
  } while (arr.every((v, i) => v === i))
  return arr
}

function allPermutations(items: string[]): string[] {
  if (items.length <= 1) return [items.join('')]
  return items.flatMap((item, i) => allPermutations([...items.slice(0, i), ...items.slice(i + 1)]).map((rest) => item + rest))
}

const ALL_PERMUTATIONS = allPermutations([...LETTERS])

/**
 * Hard-level wrong options: "near misses" of the right order instead of random ones. The opening
 * part (capital letter) and the closing part (full stop) are easy to spot, so a random option is
 * usually ruled out at a glance. Here every wrong option starts with the same part as the right
 * order, and as many as possible also end with the same part, so the player has to work out the
 * middle of the sentence to choose.
 */
function nearMissPermutations(correct: string, needed: number): string[] {
  const usable = ALL_PERMUTATIONS.filter((p) => p !== 'ABCDE' && p !== correct)
  const sameEnds = shuffle(usable.filter((p) => p[0] === correct[0] && p[4] === correct[4]))
  const sameStart = shuffle(usable.filter((p) => p[0] === correct[0] && p[4] !== correct[4]))
  const rest = shuffle(usable.filter((p) => p[0] !== correct[0]))
  return [...sameEnds, ...sameStart, ...rest].slice(0, needed)
}

function buildQuestion(seed: PhraseSentenceSeed, timeLimitSec: number, index: number, difficulty: PhraseDifficulty): PhraseRearrangementQuestion {
  const parts = seed.parts
  // About 1 in 5 questions is already in correct order, making "No rearrangement required" the answer.
  const noRearrangementNeeded = Math.random() < 0.2
  const displayOrder = noRearrangementNeeded ? [0, 1, 2, 3, 4] : randomDisplayOrder()

  const segments: PhraseSegment[] = displayOrder.map((origIndex, pos) => ({ label: LETTERS[pos], text: parts[origIndex] }))

  // The correct reading order is original parts 0,1,2,3,4 in sequence — find which label each one landed on.
  const labelForOrigIndex: string[] = []
  displayOrder.forEach((origIndex, pos) => {
    labelForOrigIndex[origIndex] = LETTERS[pos]
  })
  const correctPermutation = labelForOrigIndex.join('')

  // "ABCDE" is excluded from the lettered pool either way — when it IS the correct answer, that
  // meaning is already covered by the fixed "No rearrangement required" choice.
  const neededWrongCount = noRearrangementNeeded ? 4 : 3
  // When the sentence is already in order, the right order is ABCDE, so the near misses are close to that.
  const wrongPermutations = new Set<string>(
    difficulty === 'hard' ? nearMissPermutations(noRearrangementNeeded ? 'ABCDE' : correctPermutation, neededWrongCount) : [],
  )
  let guard = 0
  while (wrongPermutations.size < neededWrongCount && guard < 300) {
    guard += 1
    const candidate = randomPermutationKey()
    if (candidate === 'ABCDE' || candidate === correctPermutation) continue
    wrongPermutations.add(candidate)
  }

  const letteredPool = noRearrangementNeeded ? [...wrongPermutations] : [correctPermutation, ...wrongPermutations]
  const options = [...shuffle(letteredPool), NO_REARRANGEMENT]
  const correctOption = noRearrangementNeeded ? NO_REARRANGEMENT : correctPermutation

  return {
    id: `phrase-${index}-${Math.random().toString(36).slice(2, 8)}`,
    topic: seed.topic,
    segments,
    options,
    correctOption,
    correctSentence: parts.join(' '),
    timeLimitSec,
    parts,
    difficulty,
  }
}

export function buildPhraseRearrangementQuestions(
  seeds: PhraseSentenceSeed[],
  timeLimitSec: number,
  difficulty: PhraseDifficulty = 'medium',
): PhraseRearrangementQuestion[] {
  return seeds.map((seed, index) => buildQuestion(seed, timeLimitSec, index, difficulty))
}

/** Reconstructs the sentence text that a given option (a letter-permutation or "No rearrangement required") produces. */
export function sentenceFromOption(question: PhraseRearrangementQuestion, option: string): string {
  if (option === NO_REARRANGEMENT) return question.segments.map((s) => s.text).join(' ')
  const textByLabel = new Map(question.segments.map((s) => [s.label, s.text]))
  return option
    .split('')
    .map((letter) => textByLabel.get(letter) ?? '')
    .join(' ')
}
