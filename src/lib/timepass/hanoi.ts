// Tower of Hanoi engine for the Timepass section: move the whole stack from the first peg to the last, one disc at a time, never putting a
// bigger disc on a smaller one. `optimalMoves` gives the shortest way home from ANY legal position, which powers the hint and the demo.
// Pure logic: no storage, no UI.

export type HanoiSize = 3 | 4 | 5 | 6 | 7 | 8
export const HANOI_SIZES: HanoiSize[] = [3, 4, 5, 6, 7, 8]
/** The peg the stack must end on. */
export const GOAL_PEG = 2

/** Pegs listed bottom to top; discs are numbered by size (1 = smallest). */
export type Pegs = [number[], number[], number[]]
export type HanoiMove = [from: number, to: number]

export const initialPegs = (n: number): Pegs => [Array.from({ length: n }, (_, i) => n - i), [], []]

export const parMoves = (n: number): number => 2 ** n - 1

export function canMove(pegs: Pegs, from: number, to: number): boolean {
  if (from === to) return false
  const a = pegs[from]
  if (!a.length) return false
  const b = pegs[to]
  return !b.length || a[a.length - 1] < b[b.length - 1]
}

export function applyMove(pegs: Pegs, [from, to]: HanoiMove): Pegs {
  const next = pegs.map((p) => p.slice()) as Pegs
  next[to].push(next[from].pop() as number)
  return next
}

export const isSolved = (pegs: Pegs, n: number): boolean => pegs[GOAL_PEG].length === n

/** The shortest sequence of moves that takes a legal position to "all discs on the last peg". */
export function optimalMoves(pegs: Pegs, n: number): HanoiMove[] {
  const where = new Array<number>(n + 1).fill(0)
  pegs.forEach((p, i) => p.forEach((d) => (where[d] = i)))
  const out: HanoiMove[] = []
  // bring discs 1..k onto `target`
  const bring = (k: number, target: number) => {
    if (k === 0) return
    if (where[k] === target) return bring(k - 1, target)
    const other = 3 - where[k] - target
    bring(k - 1, other)
    out.push([where[k], target])
    where[k] = target
    bring(k - 1, target)
  }
  bring(n, GOAL_PEG)
  return out
}
