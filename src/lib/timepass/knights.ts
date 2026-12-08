// Knights & Knaves engine for the Timepass section. On the island every person is a knight (always tells the truth) or a knave (always
// lies). Each person makes one statement; the player must work out who is who. A puzzle is only handed out when exactly one assignment of
// knights and knaves is consistent with everything that was said. Pure logic: no storage, no UI.

import type { Rng } from './sudoku'

export type KnightsSize = 3 | 4 | 5
export type KnightsLevel = 'easy' | 'medium' | 'hard'

export const KNIGHTS_SIZES: KnightsSize[] = [3, 4, 5]
export const KNIGHTS_LEVELS: KnightsLevel[] = ['easy', 'medium', 'hard']
export const KNIGHTS_LEVEL_LABEL: Record<KnightsLevel, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard' }
export const NAMES = ['A', 'B', 'C', 'D', 'E']

interface Claim {
  who: number
  knight: boolean
}

/** What a person says. In an assignment, `true` at a person's index means that person is a knight. */
export type Stmt =
  | ({ t: 'is' } & Claim)
  | { t: 'rel'; a: number; b: number; same: boolean }
  | { t: 'both'; a: number; b: number; knight: boolean }
  | { t: 'any'; a: number; b: number; knight: boolean }
  | { t: 'or'; x: Claim; y: Claim }
  | { t: 'if'; x: Claim; y: Claim }
  | { t: 'count'; scope: number[]; mode: 'exactly' | 'atleast' | 'atmost'; k: number; knight: boolean }

export interface Person {
  name: string
  stmt: Stmt
  /** The sentence this person speaks. */
  text: string
}

export interface KnightsPuzzle {
  size: KnightsSize
  level: KnightsLevel
  people: Person[]
  /** The one consistent assignment: true = knight. */
  solution: boolean[]
}

const holds = (c: Claim, assign: readonly boolean[]) => assign[c.who] === c.knight

export function evalStmt(s: Stmt, assign: readonly boolean[]): boolean {
  switch (s.t) {
    case 'is':
      return holds(s, assign)
    case 'rel':
      return (assign[s.a] === assign[s.b]) === s.same
    case 'both':
      return assign[s.a] === s.knight && assign[s.b] === s.knight
    case 'any':
      return assign[s.a] === s.knight || assign[s.b] === s.knight
    case 'or':
      return holds(s.x, assign) || holds(s.y, assign)
    case 'if':
      return !holds(s.x, assign) || holds(s.y, assign)
    case 'count': {
      const n = s.scope.filter((i) => assign[i] === s.knight).length
      return s.mode === 'exactly' ? n === s.k : s.mode === 'atleast' ? n >= s.k : n <= s.k
    }
  }
}

const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five']

function nameList(ids: number[]): string {
  const names = ids.map((i) => NAMES[i])
  return names.length === 2 ? `${names[0]} and ${names[1]}` : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
}

const kind = (knight: boolean) => (knight ? 'knight' : 'knave')
const claimText = (c: Claim) => `${NAMES[c.who]} is a ${kind(c.knight)}`

/** The English sentence for a statement said by one of `n` people ("us" means all n). */
export function describe(s: Stmt, n: number): string {
  switch (s.t) {
    case 'is':
      return `${claimText(s)}.`
    case 'rel':
      return s.same ? `${NAMES[s.a]} and ${NAMES[s.b]} are the same type.` : `${NAMES[s.a]} and ${NAMES[s.b]} are different types.`
    case 'both':
      return `${NAMES[s.a]} and ${NAMES[s.b]} are both ${kind(s.knight)}s.`
    case 'any':
      return `At least one of ${NAMES[s.a]} and ${NAMES[s.b]} is a ${kind(s.knight)}.`
    case 'or':
      return `Either ${claimText(s.x)} or ${claimText(s.y)}.`
    case 'if':
      return `If ${claimText(s.x)}, then ${claimText(s.y)}.`
    case 'count': {
      const scope = s.scope.length === n ? 'us' : nameList(s.scope)
      const len = s.scope.length
      if (s.mode === 'exactly' && s.k === 0) return `None of ${scope} is a ${kind(s.knight)}.`
      if (s.k === len && s.mode !== 'atmost') return `All of ${scope} are ${kind(s.knight)}s.`
      const lead = s.mode === 'exactly' ? 'Exactly' : s.mode === 'atleast' ? 'At least' : 'At most'
      return `${lead} ${NUMBER_WORDS[s.k]} of ${scope} ${s.k === 1 ? `is a ${kind(s.knight)}` : `are ${kind(s.knight)}s`}.`
    }
  }
}

/** Which kinds of statement each level may use. */
export const LEVEL_KINDS: Record<KnightsLevel, string[]> = {
  easy: ['is', 'rel', 'both', 'any', 'countUs'],
  medium: ['is', 'rel', 'both', 'any', 'countUs', 'or'],
  hard: ['is', 'rel', 'both', 'any', 'countUs', 'or', 'if', 'countOthers'],
}

function pick<T>(items: T[], rng: Rng): T {
  return items[Math.floor(rng() * items.length)]
}

/** A random statement of the given kind for `speaker`, or null if the kind does not fit this group size. */
function randomStmt(kindName: string, speaker: number, n: number, rng: Rng): Stmt | null {
  const others = Array.from({ length: n }, (_, i) => i).filter((i) => i !== speaker)
  const flip = () => rng() < 0.5
  const twoOthers = (): [number, number] | null => {
    if (others.length < 2) return null
    const a = pick(others, rng)
    const b = pick(others.filter((i) => i !== a), rng)
    return a < b ? [a, b] : [b, a]
  }
  switch (kindName) {
    case 'is':
      return { t: 'is', who: pick(others, rng), knight: flip() }
    case 'rel': {
      const p = twoOthers()
      return p && { t: 'rel', a: p[0], b: p[1], same: flip() }
    }
    case 'both': {
      const p = twoOthers()
      return p && { t: 'both', a: p[0], b: p[1], knight: flip() }
    }
    case 'any': {
      const p = twoOthers()
      return p && { t: 'any', a: p[0], b: p[1], knight: flip() }
    }
    case 'or':
    case 'if': {
      const p = twoOthers()
      if (!p) return null
      const [a, b] = flip() ? p : [p[1], p[0]]
      const x = { who: a, knight: flip() }
      const y = { who: b, knight: flip() }
      return kindName === 'or' ? { t: 'or', x, y } : { t: 'if', x, y }
    }
    case 'countUs':
    case 'countOthers': {
      const scope = kindName === 'countUs' ? Array.from({ length: n }, (_, i) => i) : others
      if (scope.length < 2) return null
      const mode = pick(['exactly', 'exactly', 'atleast', 'atmost'] as const, rng)
      const lo = mode === 'atmost' ? 1 : mode === 'atleast' ? 1 : 0
      const hi = mode === 'atmost' ? scope.length - 1 : scope.length
      return { t: 'count', scope, mode, k: lo + Math.floor(rng() * (hi - lo + 1)), knight: flip() }
    }
  }
  return null
}

/** How the people in `statements` could be arranged so that everything is consistent: a knight's statement is true, a knave's is false. */
export function consistentAssignments(statements: readonly Stmt[]): boolean[][] {
  const n = statements.length
  const out: boolean[][] = []
  for (let mask = 0; mask < 1 << n; mask++) {
    const assign = Array.from({ length: n }, (_, i) => (mask & (1 << i)) !== 0)
    if (statements.every((s, i) => evalStmt(s, assign) === assign[i])) out.push(assign)
  }
  return out
}

export interface ReasoningRow {
  assign: boolean[]
  /** For each person: does their statement fit their role in this arrangement? */
  fits: boolean[]
  ok: boolean
}

/** Every possible arrangement with, per person, whether their statement fits their role. Exactly one row is fully consistent. */
export function reasoningTable(puzzle: KnightsPuzzle): ReasoningRow[] {
  const n = puzzle.people.length
  const rows: ReasoningRow[] = []
  for (let mask = 0; mask < 1 << n; mask++) {
    const assign = Array.from({ length: n }, (_, i) => (mask & (1 << i)) !== 0)
    const fits = puzzle.people.map((p, i) => evalStmt(p.stmt, assign) === assign[i])
    rows.push({ assign, fits, ok: fits.every(Boolean) })
  }
  return rows
}

/** Builds a puzzle with exactly one consistent arrangement. */
export function generateKnights(size: KnightsSize, level: KnightsLevel, rng: Rng = Math.random): KnightsPuzzle {
  const kinds = LEVEL_KINDS[level]
  for (let attempt = 0; attempt < 20000; attempt++) {
    const truth = Array.from({ length: size }, () => rng() < 0.5)
    const stmts: Stmt[] = []
    for (let p = 0; p < size; p++) {
      let found: Stmt | null = null
      for (let tries = 0; tries < 60 && !found; tries++) {
        const s = randomStmt(pick(kinds, rng), p, size, rng)
        // a knight must speak a truth and a knave a lie, as seen from the hidden truth
        if (s && evalStmt(s, truth) === truth[p]) found = s
      }
      if (!found) break
      stmts.push(found)
    }
    if (stmts.length !== size) continue
    const texts = stmts.map((s) => describe(s, size))
    if (new Set(texts).size < size) continue // identical sentences would make the puzzle dull
    const sols = consistentAssignments(stmts)
    if (sols.length !== 1) continue
    return { size, level, people: stmts.map((stmt, i) => ({ name: NAMES[i], stmt, text: texts[i] })), solution: sols[0] }
  }
  throw new Error(`could not generate a ${size}-person ${level} puzzle`)
}
