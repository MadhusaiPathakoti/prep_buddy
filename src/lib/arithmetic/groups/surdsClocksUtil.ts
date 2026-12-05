// Small helpers shared by the Surds & Indices, Clocks, Calendars and Data Sufficiency templates.
import type { Rng } from '../../mocks/rng'
import type { MockDifficulty, QuestionDraft } from '../../mocks/types'
import { F, gcd, type Frac } from '../../mocks/quant/util'
import type { Drafted } from '../boats'

export interface Tpl {
  name: string
  gen: (rng: Rng, d: MockDifficulty) => Drafted
}

/** A question together with the method to solve it fast. */
export const withShortcut = (q: QuestionDraft, value: number | string, ...lines: string[]): Drafted => ({ ...q, shortcut: { value, lines } })

/** The topic the drafts carry (generatePractice files every question under its chapter's own bank topic anyway). */
export const TOPIC = 'simplification' as const

export const pad2 = (n: number): string => String(n).padStart(2, '0')
/** A true minus sign for negative numbers. */
export const minus = (n: number): string => (n < 0 ? `−${-n}` : String(n))

/** 21 9/11, 7, 9/11 (positive fractions only). */
export function mixed(f: Frac): string {
  const w = Math.trunc(f.n / f.d)
  const r = f.n - w * f.d
  if (r === 0) return String(w)
  return w === 0 ? `${r}/${f.d}` : `${w} ${r}/${f.d}`
}
/** 3/4 or 5, with a true minus sign. */
export const fracText = (f: Frac): string => `${f.n < 0 ? '−' : ''}${Math.abs(f.n)}${f.d === 1 ? '' : `/${f.d}`}`

export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

/** The distinct, non-empty strings of `list` that differ from `correct`. */
export function others(correct: string, list: string[]): string[] {
  const out: string[] = []
  const seen = new Set<string>([correct.trim()])
  for (const s of list) {
    const k = s.trim()
    if (!k || seen.has(k)) continue
    seen.add(k)
    out.push(k)
  }
  return out
}

/** 2x+3, x−4, 3x, x: a linear expression in v. */
export function linStr(p: number, q: number, v = 'x'): string {
  const a = p === 1 ? v : p === -1 ? `−${v}` : `${p}${v}`
  return q === 0 ? a : q > 0 ? `${a}+${q}` : `${a}−${-q}`
}

export const isSquare = (n: number): boolean => {
  if (n < 0) return false
  const s = Math.round(Math.sqrt(n))
  return s * s === n
}
/** n = c² × r with r free of square factors: returns [c, r]. */
export function sqfree(n: number): [number, number] {
  let c = 1
  let r = n
  for (let p = 2; p * p <= r; p++) {
    while (r % (p * p) === 0) {
      r /= p * p
      c *= p
    }
  }
  return [c, r]
}

export const reduceFrac = (n: number, d: number): Frac => F(n, d)
export { gcd }
