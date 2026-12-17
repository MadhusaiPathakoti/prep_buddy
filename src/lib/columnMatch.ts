// Match the Columns game: join first parts (A, B, C) to second parts (D, E, F) and choose the right combination.
import type { ColumnSet } from '../data/columnMatch'
import { createStatsStore } from './bankStudy'
import { shuffle } from './comboOptions'

export const COLUMN_KEY = 'column-match'
export const columnStats = createStatsStore(COLUMN_KEY)
export const NONE = 'None of the above'
export const FIRST_LABELS = ['A', 'B', 'C']
export const SECOND_LABELS = ['D', 'E', 'F']
/** How often the right combination is left out, so that "None of the above" is the answer. */
const NONE_RATE = 1 / 8

/** Pairs of [position in Column I, position in Column II], in the order of Column I. */
export type Combo = [number, number][]

/** Every way to join one, two or three first parts to different second parts. */
export const ALL_COMBOS: Combo[] = (function build(row: number, used: number[]): Combo[] {
  if (row === 3) return [[]]
  const skip = build(row + 1, used)
  const joined = [0, 1, 2].filter((s) => !used.includes(s)).flatMap((s) => build(row + 1, [...used, s]).map((rest): Combo => [[row, s], ...rest]))
  return [...joined, ...skip]
})(0, []).filter((c) => c.length > 0)

const pairLabel = ([f, s]: [number, number]) => `${FIRST_LABELS[f]}-${SECOND_LABELS[s]}`

/** "Only C-F", "Both A-E and C-F", "A-F, B-D and C-E". */
export function comboText(combo: Combo): string {
  const [a, b, c] = combo.map(pairLabel)
  if (combo.length === 1) return `Only ${a}`
  return combo.length === 2 ? `Both ${a} and ${b}` : `${a}, ${b} and ${c}`
}

export interface ColumnQuestion {
  id: string
  first: string[]
  second: string[]
  /** The right combination, whether or not it is among the options. */
  key: Combo
  matched: { label: string; sentence: string; why: string }[]
  /** Parts that fit nothing. */
  unmatched: { first: string; second: string; why: string }[]
  options: string[]
  correctIndex: number
}

export function buildColumnQuestion(set: ColumnSet, random: () => number = Math.random): ColumnQuestion {
  const firstOrder = shuffle([0, 1, 2], random)
  const secondOrder = shuffle([0, 1, 2], random)
  const key: Combo = firstOrder.flatMap((row, i): Combo => (set.rows[row].matches ? [[i, secondOrder.indexOf(row)]] : []))
  const keyText = comboText(key)
  const isRight = ([f, s]: [number, number]) => key.some(([kf, ks]) => kf === f && ks === s)

  const noneIsRight = random() < NONE_RATE
  // With the key left out, an option made only of right pairs ("Only C-F") could be defended, so it is not offered.
  const wrong = shuffle(ALL_COMBOS, random).filter((c) => comboText(c) !== keyText && (!noneIsRight || !c.every(isRight)))
  const chosen: Combo[] = []
  const take = (test: (c: Combo) => boolean) => {
    const found = wrong.find((c) => !chosen.includes(c) && test(c))
    if (found) chosen.push(found)
  }
  // One option close to the key, then at least one full and one partial, so the form of an option gives nothing away.
  take((c) => c.length === key.length && (c.length === 1 || c.some(isRight)))
  take((c) => c.length === 3)
  take((c) => c.length < 3 && (c.some(isRight) || key.length === 1))
  if (noneIsRight) take((c) => c.length > 1)

  const combos = shuffle([...(noneIsRight ? [] : [key]), ...chosen], random).map(comboText)
  const options = [...combos, NONE]
  return {
    id: set.id,
    first: firstOrder.map((row) => set.rows[row].first),
    second: secondOrder.map((row) => set.rows[row].second),
    key,
    matched: key.map((pair) => {
      const row = set.rows[firstOrder[pair[0]]]
      return { label: pairLabel(pair), sentence: `${row.first} ${row.second}`, why: row.why }
    }),
    unmatched: firstOrder.flatMap((row, i) =>
      set.rows[row].matches ? [] : [{ first: FIRST_LABELS[i], second: SECOND_LABELS[secondOrder.indexOf(row)], why: set.rows[row].why }],
    ),
    options,
    correctIndex: noneIsRight ? 4 : options.indexOf(keyText),
  }
}
