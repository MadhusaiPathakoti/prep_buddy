// The small toolkit every shortcut rule file uses: the Shortcut and Rule types, number formatting, and a few helpers.
// Kept apart from shortcuts.ts so each chapter group can keep its rules in its own file without import cycles.

export interface Shortcut {
  /** The method, one short line per step, ending with the answer. */
  lines: string[]
  /** The final answer this shortcut reaches (a number, or a ratio like "3 : 2"), so it can be checked against the real one. */
  value: number | string
}

/** Recognises a question by its wording (`re`), reads its numbers back out of the text, and computes the quick method. */
export type Rule = { re: RegExp; make: (n: number[], stem: string) => Shortcut }

export const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b))
export const lcm = (a: number, b: number) => (a / gcd(a, b)) * b
export const lcmAll = (xs: number[]) => xs.reduce(lcm, 1)

/** 12000 → "12,000"; at most 2 decimals, no trailing zeros. */
export const f = (x: number): string => {
  const r = Math.round(x * 100) / 100
  return r.toLocaleString('en-IN', { maximumFractionDigits: 2 })
}
export const rs = (x: number) => `₹${f(x)}`
export const ratio = (...xs: number[]) => {
  const g = xs.reduce(gcd, 0) || 1
  return xs.map((x) => f(x / g)).join(' : ')
}

/** Every number in a question's text, in order. "₹12,000" is one number, "12.5%" is 12.5. */
export function numbersIn(stem: string): number[] {
  return (stem.replace(/(?<=\d),(?=\d)/g, '').match(/\d+(?:\.\d+)?/g) ?? []).map(Number)
}

export const sc = (value: number | string, ...lines: string[]): Shortcut => ({ lines, value })

/** Percentage chain: "10% each year: 20000 → 22000 → 24200". */
export function chain(start: number, factors: number[]): number[] {
  const out = [start]
  for (const k of factors) out.push(out[out.length - 1] * k)
  return out
}
