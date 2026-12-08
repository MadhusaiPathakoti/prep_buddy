// Logic Grid engine for the Timepass section: the classic "who owns what" puzzle. A few people each have one item from every other
// category (a pet, a drink, ...), and a list of clues must be enough to pin down exactly who has what. A puzzle is only handed out when
// exactly one arrangement satisfies all the clues, and no clue is redundant. Pure logic: no storage, no UI.

import type { Rng } from './sudoku'

export type GridSize = 3 | 4 | 5
export type GridLevel = 'easy' | 'medium' | 'hard'

export const GRID_SIZES: GridSize[] = [3, 4, 5]
export const GRID_LEVELS: GridLevel[] = ['easy', 'medium', 'hard']
export const GRID_LEVEL_LABEL: Record<GridLevel, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard' }
/** People plus this many other categories. */
export const CATEGORY_COUNT = 3

export interface GridItem {
  /** Category index; 0 is the people. */
  cat: number
  idx: number
}

/** What a clue says. A person's "slot" is who they end up with, so two items match when they share a slot. */
export type GridClue =
  | { t: 'same'; a: GridItem; b: GridItem }
  | { t: 'diff'; a: GridItem; b: GridItem }
  | { t: 'either'; a: GridItem; b1: GridItem; b2: GridItem }
  | { t: 'xor'; a1: GridItem; a2: GridItem; b: GridItem }

export interface GridCategory {
  name: string
  items: string[]
  emoji: string[]
  /** How a clue refers to each item, e.g. "the cat owner" (or just the name for people). */
  phrase: string[]
}

export interface GridPuzzle {
  size: GridSize
  level: GridLevel
  cats: GridCategory[]
  /** solution[cat][idx] = the person (slot) that item belongs to; solution[0][i] = i. */
  solution: number[][]
  clues: GridClue[]
  texts: string[]
}

// ---- words ---------------------------------------------------------------------------------------------------------------------------

const NAMES = ['Ann', 'Ben', 'Cara', 'Dev', 'Esha', 'Farah', 'Gus', 'Hari']

interface Theme {
  name: string
  items: [string, string][]
  phrase: (item: string) => string
}

const THEMES: Theme[] = [
  { name: 'Pet', items: [['cat', '🐱'], ['dog', '🐶'], ['rabbit', '🐰'], ['parrot', '🦜'], ['fish', '🐟'], ['turtle', '🐢']], phrase: (x) => `the ${x} owner` },
  { name: 'Drink', items: [['coffee', '☕'], ['tea', '🍵'], ['juice', '🧃'], ['milk', '🥛'], ['soda', '🥤'], ['water', '💧']], phrase: (x) => `the ${x} drinker` },
  { name: 'Fruit', items: [['apple', '🍎'], ['banana', '🍌'], ['grape', '🍇'], ['mango', '🥭'], ['orange', '🍊'], ['strawberry', '🍓']], phrase: (x) => `the ${x} eater` },
  { name: 'Colour', items: [['red', '🔴'], ['blue', '🔵'], ['green', '🟢'], ['yellow', '🟡'], ['purple', '🟣'], ['white', '⚪']], phrase: (x) => `the person in ${x}` },
  { name: 'Sport', items: [['football', '⚽'], ['cricket', '🏏'], ['badminton', '🏸'], ['tennis', '🎾'], ['hockey', '🏑'], ['basketball', '🏀']], phrase: (x) => `the ${x} player` },
]

function shuffle<T>(items: T[], rng: Rng): T[] {
  const a = items.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function buildCategories(size: number, rng: Rng): GridCategory[] {
  const people = shuffle(NAMES, rng).slice(0, size)
  const cats: GridCategory[] = [{ name: 'Person', items: people, emoji: people.map(() => ''), phrase: people }]
  for (const theme of shuffle(THEMES, rng).slice(0, CATEGORY_COUNT - 1)) {
    const picked = shuffle(theme.items, rng).slice(0, size)
    cats.push({ name: theme.name, items: picked.map((p) => p[0]), emoji: picked.map((p) => p[1]), phrase: picked.map((p) => theme.phrase(p[0])) })
  }
  return cats
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** The sentence for a clue. */
export function clueText(clue: GridClue, cats: readonly GridCategory[]): string {
  const p = (it: GridItem) => cats[it.cat].phrase[it.idx]
  switch (clue.t) {
    case 'same':
      return `${cap(p(clue.a))} is ${p(clue.b)}.`
    case 'diff':
      return `${cap(p(clue.a))} is not ${p(clue.b)}.`
    case 'either':
      return `${cap(p(clue.a))} is either ${p(clue.b1)} or ${p(clue.b2)}.`
    case 'xor':
      return `Exactly one of ${p(clue.a1)} and ${p(clue.a2)} is ${p(clue.b)}.`
  }
}

// ---- logic ---------------------------------------------------------------------------------------------------------------------------

const slotOf = (sol: readonly number[][], it: GridItem) => sol[it.cat][it.idx]

export function clueHolds(clue: GridClue, sol: readonly number[][]): boolean {
  switch (clue.t) {
    case 'same':
      return slotOf(sol, clue.a) === slotOf(sol, clue.b)
    case 'diff':
      return slotOf(sol, clue.a) !== slotOf(sol, clue.b)
    case 'either':
      return slotOf(sol, clue.a) === slotOf(sol, clue.b1) || slotOf(sol, clue.a) === slotOf(sol, clue.b2)
    case 'xor':
      return (slotOf(sol, clue.a1) === slotOf(sol, clue.b)) !== (slotOf(sol, clue.a2) === slotOf(sol, clue.b))
  }
}

const maxCat = (c: GridClue): number => {
  switch (c.t) {
    case 'same':
    case 'diff':
      return Math.max(c.a.cat, c.b.cat)
    case 'either':
      return Math.max(c.a.cat, c.b1.cat, c.b2.cat)
    case 'xor':
      return Math.max(c.a1.cat, c.a2.cat, c.b.cat)
  }
}

function permutations(n: number): number[][] {
  const out: number[][] = []
  const rec = (cur: number[], used: boolean[]) => {
    if (cur.length === n) return void out.push(cur.slice())
    for (let i = 0; i < n; i++) {
      if (used[i]) continue
      used[i] = true
      cur.push(i)
      rec(cur, used)
      cur.pop()
      used[i] = false
    }
  }
  rec([], new Array<boolean>(n).fill(false))
  return out
}

/** How many arrangements satisfy every clue (counting stops at `limit`). */
export function countArrangements(n: number, catCount: number, clues: readonly GridClue[], limit = Infinity): number {
  const perms = permutations(n)
  const sol: number[][] = [Array.from({ length: n }, (_, i) => i)]
  // clues become checkable as soon as all their categories are placed
  const byLevel: GridClue[][] = Array.from({ length: catCount }, () => [])
  for (const c of clues) byLevel[maxCat(c)].push(c)
  let count = 0
  const place = (cat: number) => {
    if (count >= limit) return
    if (cat === catCount) {
      count++
      return
    }
    for (const perm of perms) {
      sol[cat] = perm
      if (byLevel[cat].every((c) => clueHolds(c, sol))) place(cat + 1)
      if (count >= limit) return
    }
  }
  if (!byLevel[0].every((c) => clueHolds(c, sol))) return 0
  place(1)
  return count
}

/** Every arrangement that satisfies the clues (for tests and for the "show answer" screen). */
export function allArrangements(n: number, catCount: number, clues: readonly GridClue[]): number[][][] {
  const perms = permutations(n)
  const found: number[][][] = []
  const sol: number[][] = [Array.from({ length: n }, (_, i) => i)]
  const place = (cat: number) => {
    if (cat === catCount) return void found.push(sol.map((r) => r.slice()))
    for (const perm of perms) {
      sol[cat] = perm
      if (clues.filter((c) => maxCat(c) === cat).every((c) => clueHolds(c, sol))) place(cat + 1)
    }
  }
  place(1)
  return found
}

// ---- generation ----------------------------------------------------------------------------------------------------------------------

type Kind = GridClue['t']
const KIND_WEIGHTS: Record<GridLevel, [Kind, number][]> = {
  easy: [['same', 4], ['diff', 6]],
  medium: [['same', 3], ['diff', 4], ['either', 3]],
  hard: [['same', 1.5], ['diff', 2.5], ['either', 3], ['xor', 3]],
}
export const LEVEL_KINDS: Record<GridLevel, Kind[]> = { easy: ['same', 'diff'], medium: ['same', 'diff', 'either'], hard: ['same', 'diff', 'either', 'xor'] }

function randomClue(kind: Kind, n: number, rng: Rng): GridClue {
  const pick = (k: number) => Math.floor(rng() * k)
  const item = (cat: number): GridItem => ({ cat, idx: pick(n) })
  const two = (): [number, number] => {
    const a = pick(CATEGORY_COUNT)
    let b = pick(CATEGORY_COUNT - 1)
    if (b >= a) b++
    return [a, b]
  }
  switch (kind) {
    case 'same':
    case 'diff': {
      const [ca, cb] = two()
      return { t: kind, a: item(ca), b: item(cb) }
    }
    case 'either': {
      const [ca, cb] = two()
      const b1 = item(cb)
      let j = pick(n - 1)
      if (j >= b1.idx) j++
      return { t: 'either', a: item(ca), b1, b2: { cat: cb, idx: j } }
    }
    case 'xor': {
      const [ca, cb] = two()
      const a1 = item(ca)
      let j = pick(n - 1)
      if (j >= a1.idx) j++
      return { t: 'xor', a1, a2: { cat: ca, idx: j }, b: item(cb) }
    }
  }
}

const keyOf = (c: GridClue) => JSON.stringify(c.t === 'same' || c.t === 'diff' ? [c.t, [c.a.cat, c.a.idx], [c.b.cat, c.b.idx]] : c)

/** Builds a puzzle with exactly one arrangement and no redundant clue. */
export function generateGrid(size: GridSize, level: GridLevel, rng: Rng = Math.random): GridPuzzle {
  const weights = KIND_WEIGHTS[level]
  const totalWeight = weights.reduce((s, [, w]) => s + w, 0)
  const pickKind = (): Kind => {
    let r = rng() * totalWeight
    for (const [k, w] of weights) {
      if ((r -= w) < 0) return k
    }
    return weights[0][0]
  }

  for (let attempt = 0; attempt < 200; attempt++) {
    const cats = buildCategories(size, rng)
    const perms = permutations(size)
    const solution: number[][] = [Array.from({ length: size }, (_, i) => i)]
    for (let c = 1; c < CATEGORY_COUNT; c++) solution.push(perms[Math.floor(rng() * perms.length)])

    let clues: GridClue[] = []
    const seen = new Set<string>()
    let count = countArrangements(size, CATEGORY_COUNT, clues)
    let stalls = 0
    while (count > 1 && clues.length < 40 && stalls < 60) {
      const clue = randomClue(pickKind(), size, rng)
      if (!clueHolds(clue, solution) || seen.has(keyOf(clue))) {
        stalls++
        continue
      }
      const next = countArrangements(size, CATEGORY_COUNT, [...clues, clue])
      if (next < count) {
        clues.push(clue)
        seen.add(keyOf(clue))
        count = next
        stalls = 0
      } else stalls++
    }
    if (count !== 1) continue

    // drop any clue the others make unnecessary (checking the most specific ones last)
    for (const clue of shuffle(clues, rng)) {
      const trial = clues.filter((c) => c !== clue)
      if (countArrangements(size, CATEGORY_COUNT, trial, 2) === 1) clues = trial
    }
    // each level must really use its hardest kind at least once
    const kinds = new Set(clues.map((c) => c.t))
    if (level === 'medium' && !kinds.has('either')) continue
    if (level === 'hard' && (!kinds.has('either') || !kinds.has('xor'))) continue
    if (countArrangements(size, CATEGORY_COUNT, clues, 2) !== 1) continue

    const ordered = shuffle(clues, rng)
    return { size, level, cats, solution, clues: ordered, texts: ordered.map((c) => clueText(c, cats)) }
  }
  throw new Error(`could not generate a ${size}-person ${level} logic grid`)
}

/** In one n x n grid of marks (2 = a tick), which blank cells are ruled out for free because a tick sits elsewhere in their row or column. */
export function autoCrossed(marks: readonly number[], n: number): boolean[] {
  return marks.map((v, k) => {
    if (v !== 0) return false
    const r = Math.floor(k / n)
    const c = k % n
    for (let i = 0; i < n; i++) if ((i !== c && marks[r * n + i] === 2) || (i !== r && marks[i * n + c] === 2)) return true
    return false
  })
}
