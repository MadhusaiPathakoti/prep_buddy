// Small helpers shared by the Ratio / Partnership / Averages / Ages template files.
import type { Rng } from '../../mocks/rng'
import type { MockDifficulty, QuestionDraft } from '../../mocks/types'
import type { Drafted } from '../boats'

export type Gen = (rng: Rng, d: MockDifficulty) => Drafted
export interface Template {
  name: string
  gen: Gen
}

/** A question together with the method to solve it fast. */
export const withShortcut = (q: QuestionDraft, value: number | string, ...lines: string[]): Drafted => ({ ...q, shortcut: { value, lines } })

export const sum = (xs: number[]): number => xs.reduce((a, b) => a + b, 0)

/** n positive whole numbers that add up to `total` (random split). */
export function composition(rng: Rng, total: number, parts: number): number[] {
  const out = Array<number>(parts).fill(1)
  for (let left = total - parts; left > 0; left--) out[rng.int(0, parts - 1)]++
  return out
}

/** n = s × q² with s square-free (so 200 = 2 × 10²). */
export function squareSplit(n: number): [number, number] {
  let s = n
  let q = 1
  for (let k = 2; k * k <= s; k++) {
    while (s % (k * k) === 0) {
      s /= k * k
      q *= k
    }
  }
  return [s, q]
}
