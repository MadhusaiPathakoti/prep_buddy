// Shared helpers for the Permutation & Combination and Probability chapters: counting text, fraction answers, brute-force helpers.
import type { Rng } from '../../mocks/rng'
import type { QuestionDraft } from '../../mocks/types'
import { F, choose, fact, feq, fmul, fracStr, fsub, need, strQ, type Frac } from '../../mocks/quant/util'
import type { Drafted } from '../boats'

export const TOPIC = 'probability-pnc' as const
export const VOWELS = 'AEIOU'
export const isVowel = (c: string) => VOWELS.includes(c)

export const withSc = (q: QuestionDraft, value: number | string, ...lines: string[]): Drafted => ({ ...q, shortcut: { value, lines: fit(lines) } })

/** A shortcut may have at most 6 lines: merge the tail when there are more. */
export function fit(lines: string[]): string[] {
  const out = lines.slice()
  while (out.length > 6) out.splice(out.length - 2, 2, `${out[out.length - 2]} ${out[out.length - 1]}`)
  return out
}

/** The reduced fraction text exactly as the options show it ("3/10"). */
export const fq = (n: number, d: number): string => fracStr(F(n, d))
/** "P = 6/36 = 1/6" (or "P = 3/10" when already reduced). */
export const pLine = (n: number, d: number, label = 'P'): string => (fq(n, d) === `${n}/${d}` ? `${label} = ${n}/${d}` : `${label} = ${n}/${d} = ${fq(n, d)}`)

export const perms = (n: number, r: number): number => (r < 0 || r > n ? 0 : fact(n) / fact(n - r))
/** 7 × 6 × 5 (k factors from n downwards). */
export const downText = (n: number, k: number): string => Array.from({ length: k }, (_, i) => n - i).join(' × ')
export const downProd = (n: number, k: number): number => Array.from({ length: k }, (_, i) => n - i).reduce((a, b) => a * b, 1)
/** 3 × 2 × 1 */
export const factText = (k: number): string => (k <= 1 ? '1' : Array.from({ length: k }, (_, i) => k - i).join(' × '))

/** "16C14 = 16C2 = (16 × 15)/(2 × 1) = 120": nCr through the smaller of r and n − r. */
export function cShort(n: number, r: number): string {
  if (r < 0 || r > n) return `${n}C${r} = 0`
  const s = Math.min(r, n - r)
  const sym = s === r ? '' : `${n}C${s} = `
  if (s === 0) return `${n}C${r} = 1`
  if (s === 1) return `${n}C${r} = ${sym}${n}`
  return `${n}C${r} = ${sym}(${downText(n, s)})/(${factText(s)}) = ${choose(n, r)}`
}

/** Multiset counts of a word's letters. */
export type Counts = Record<string, number>
export function countsOf(word: string, keep: (c: string) => boolean = () => true): Counts {
  const m: Counts = {}
  for (const ch of word) if (keep(ch)) m[ch] = (m[ch] ?? 0) + 1
  return m
}
export const total = (m: Counts): number => Object.values(m).reduce((a, b) => a + b, 0)
/** n! / (c1! c2! ...) */
export function arr(m: Counts): number {
  return Object.values(m).reduce((a, c) => a / fact(c), fact(total(m)))
}
/** "6!/(2! × 2!)" */
export function arrText(m: Counts): string {
  const reps = Object.values(m).filter((c) => c > 1)
  const n = total(m)
  if (!reps.length) return `${n}!`
  return reps.length === 1 ? `${n}!/${reps[0]}!` : `${n}!/(${reps.map((c) => `${c}!`).join(' × ')})`
}
/** "6!/(2! × 2!) = 720/4 = 180" */
export function arrFull(m: Counts): string {
  const reps = Object.values(m).filter((c) => c > 1)
  const n = total(m)
  const v = arr(m)
  if (!reps.length) return `${n}! = ${v}`
  return `${arrText(m)} = ${fact(n)}/${reps.reduce((a, c) => a * fact(c), 1)} = ${v}`
}
export const without = (m: Counts, ...letters: string[]): Counts => {
  const o: Counts = { ...m }
  for (const l of letters) o[l] -= 1
  return o
}
/** "A, E, O" in the order first met. */
export const distinct = (word: string, keep: (c: string) => boolean): string[] => [...new Set([...word].filter(keep))]

/** All distinct arrangements of a multiset of letters, as strings (cached per word). */
const permCache = new Map<string, string[]>()
export function distinctPerms(word: string): string[] {
  const hit = permCache.get(word)
  if (hit) return hit
  const left = countsOf(word)
  const keys = Object.keys(left).sort()
  const out: string[] = []
  const cur: string[] = []
  const n = word.length
  const rec = (): void => {
    if (cur.length === n) {
      out.push(cur.join(''))
      return
    }
    for (const k of keys) {
      if (!left[k]) continue
      left[k]--
      cur.push(k)
      rec()
      cur.pop()
      left[k]++
    }
  }
  rec()
  permCache.set(word, out)
  return out
}

/** A probability answer as options: the correct fraction plus the wrong ones a slip would give. */
export function probDraft(rng: Rng, stem: string, p: Frac, extra: Frac[], why: string, ...lines: string[]): Drafted {
  need(p.n > 0 && p.n < p.d, 'degenerate probability')
  const correct = fracStr(p)
  const w = new Set<string>()
  const add = (x: Frac): void => {
    if (x.n > 0 && x.n < x.d && !feq(x, p)) w.add(fracStr(x))
  }
  extra.forEach(add)
  add(fsub(F(1), p))
  for (const dl of [1, 2, -1, 3, -2]) add(F(p.n + dl, p.d))
  add(fmul(p, F(2)))
  add(F(p.n, p.d + 1))
  add(F(p.n + 1, p.d + 1))
  add(F(p.n * 2 + 1, p.d * 2))
  need(w.size >= 4, 'not enough fraction distractors')
  const q = strQ(rng, { topic: TOPIC, stem, correct, wrong: [...w], why: `${why}\nProbability = ${correct}.`, none: 0.1 })
  return withSc(q, correct, ...lines)
}
export const probCount = (rng: Rng, stem: string, fav: number, tot: number, extra: Frac[], why: string, ...lines: string[]): Drafted => probDraft(rng, stem, F(fav, tot), extra, why, ...lines)

/** The quoted word in a stem: 'LETTER'. */
export const wordOf = (stem: string): string => /'([A-Z]+)'/.exec(stem)?.[1] ?? ''

/** Every k-subset of 0..n-1 (calls fn with the index list). */
export function eachSubset(n: number, k: number, fn: (idx: number[]) => void): void {
  const idx: number[] = []
  const rec = (start: number): void => {
    if (idx.length === k) {
      fn(idx)
      return
    }
    for (let i = start; i < n; i++) {
      idx.push(i)
      rec(i + 1)
      idx.pop()
    }
  }
  rec(0)
}

/** Every ordered selection of k distinct items out of n (calls fn with the index list). */
export function eachOrdered(n: number, k: number, fn: (idx: number[]) => void): void {
  const used: boolean[] = new Array(n).fill(false)
  const cur: number[] = []
  const rec = (): void => {
    if (cur.length === k) {
      fn(cur)
      return
    }
    for (let i = 0; i < n; i++) {
      if (used[i]) continue
      used[i] = true
      cur.push(i)
      rec()
      cur.pop()
      used[i] = false
    }
  }
  rec()
}

/** Common fractions used as event probabilities. */
export const PROB_FRACS: [number, number][] = [[1, 2], [1, 3], [1, 4], [1, 5], [2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [1, 6], [5, 6], [3, 8], [5, 8], [1, 8], [7, 10], [3, 10]]
