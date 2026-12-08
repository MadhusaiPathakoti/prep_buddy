// Verification harness for the Tower of Hanoi engine.  Run:  npx tsx scripts/verify-hanoi.ts
// The key check is independent: a breadth-first search over every legal position (3^n of them) gives the true shortest distance to the goal,
// and optimalMoves must match it from EVERY position for n up to 7, while only ever making legal moves. Also checks par = 2^n - 1.
import { GOAL_PEG, HANOI_SIZES, applyMove, canMove, initialPegs, isSolved, optimalMoves, parMoves, type HanoiMove, type Pegs } from '../src/lib/timepass/hanoi'

let failures = 0
const fail = (msg: string) => {
  failures++
  if (failures <= 25) console.error('FAIL', msg)
}

const keyOf = (p: Pegs) => p.map((x) => x.join('')).join('|')
const legalMoves = (p: Pegs): HanoiMove[] => {
  const out: HanoiMove[] = []
  for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if (a !== b && canMove(p, a, b)) out.push([a, b])
  return out
}

for (let n = 1; n <= 7; n++) {
  // BFS backwards from the goal (moves are reversible, so distances are symmetric)
  const goal: Pegs = [[], [], []]
  goal[GOAL_PEG] = Array.from({ length: n }, (_, i) => n - i)
  const dist = new Map<string, number>([[keyOf(goal), 0]])
  const states = new Map<string, Pegs>([[keyOf(goal), goal]])
  let frontier = [goal]
  while (frontier.length) {
    const next: Pegs[] = []
    for (const s of frontier) {
      for (const m of legalMoves(s)) {
        const t = applyMove(s, m)
        const k = keyOf(t)
        if (!dist.has(k)) {
          dist.set(k, dist.get(keyOf(s))! + 1)
          states.set(k, t)
          next.push(t)
        }
      }
    }
    frontier = next
  }
  if (dist.size !== 3 ** n) fail(`n=${n}: ${dist.size} positions, expected ${3 ** n}`)

  for (const [k, s] of states) {
    const moves = optimalMoves(s, n)
    if (moves.length !== dist.get(k)) fail(`n=${n} position ${k}: optimalMoves has ${moves.length} moves, shortest is ${dist.get(k)}`)
    let cur = s
    for (const m of moves) {
      if (!canMove(cur, m[0], m[1])) {
        fail(`n=${n} position ${k}: illegal move ${m}`)
        break
      }
      cur = applyMove(cur, m)
    }
    if (!isSolved(cur, n)) fail(`n=${n} position ${k}: moves do not finish the puzzle`)
  }
  // the start position needs exactly 2^n - 1 moves
  if (dist.get(keyOf(initialPegs(n))) !== parMoves(n)) fail(`n=${n}: par ${parMoves(n)} but the shortest solution is ${dist.get(keyOf(initialPegs(n)))}`)
}

for (const n of HANOI_SIZES) {
  if (optimalMoves(initialPegs(n), n).length !== 2 ** n - 1) fail(`n=${n}: start-position solution is not 2^n - 1`)
  const done: Pegs = [[], [], Array.from({ length: n }, (_, i) => n - i)]
  if (optimalMoves(done, n).length !== 0 || !isSolved(done, n)) fail(`n=${n}: a finished tower needs no moves`)
}
if (canMove(initialPegs(3), 1, 0) || canMove(initialPegs(3), 0, 0)) fail('cannot move from an empty peg or onto itself')
if (canMove([[3, 2], [1], []], 0, 1) !== false || canMove([[3, 2], [1], []], 1, 0) !== true) fail('a larger disc may never sit on a smaller one')

if (failures) {
  console.error(`${failures} failure(s)`)
  process.exit(1)
}
console.log('OK: tower of hanoi engine verified (every position for n up to 7)')
