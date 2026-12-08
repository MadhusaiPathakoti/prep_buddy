// Verification harness for the sliding-tile engine.  Run:  npx tsx scripts/verify-sliding.ts
// Checks the 3x3 distance table (181,440 reachable positions, hardest needs 31 moves, exactly two such positions), that the solvability
// test agrees with reachability, that tile slides behave, that the hint always steps closer, and that generated puzzles are solvable
// and sit in their difficulty band.
import { PAR_BAND, SLIDING_LEVELS, SLIDING_SIZES, bestTap3, distance3, generateSliding, goalBoard, isGoal, isSolvable, neighbours, slideTo, stepsFrom } from '../src/lib/timepass/sliding'
import { seededRng } from '../src/lib/timepass/sudoku'

let failures = 0
const fail = (msg: string) => {
  failures++
  if (failures <= 25) console.error('FAIL', msg)
}

// ---- 3x3 reachability by an independent search (forward from the goal), compared with the solvability formula
{
  const key = (b: number[]) => b.join('')
  const seen = new Map<string, number>()
  const goal = goalBoard(3)
  seen.set(key(goal), 0)
  let frontier = [goal]
  let d = 0
  let max = 0
  let atMax = 0
  while (frontier.length) {
    d++
    const next: number[][] = []
    for (const b of frontier) {
      for (const nb of stepsFrom(b, 3)) {
        if (!seen.has(key(nb))) {
          seen.set(key(nb), d)
          next.push(nb)
          if (d > max) {
            max = d
            atMax = 0
          }
          if (d === max) atMax++
        }
      }
    }
    frontier = next
  }
  if (seen.size !== 181440) fail(`3x3: ${seen.size} reachable positions, expected 181440`)
  if (max !== 31 || atMax !== 2) fail(`3x3: hardest position needs ${max} moves (${atMax} of them), expected 31 (2 of them)`)
  const rng = seededRng(3)
  for (let t = 0; t < 3000; t++) {
    const b = goalBoard(3)
    for (let i = 8; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1))
      ;[b[i], b[j]] = [b[j], b[i]]
    }
    const reachable = seen.has(key(b))
    if (reachable !== isSolvable(b, 3)) fail(`3x3 ${key(b)}: isSolvable says ${isSolvable(b, 3)}, search says ${reachable}`)
    if ((distance3(b) ?? -1) !== (seen.get(key(b)) ?? -1)) fail(`3x3 ${key(b)}: distance3 ${distance3(b)} vs search ${seen.get(key(b))}`)
    // the hint always moves one step closer
    const tap = bestTap3(b)
    if (reachable && !isGoal(b)) {
      const r = tap === null ? null : slideTo(b, 3, tap)
      if (!r || r.steps !== 1 || distance3(r.board) !== distance3(b)! - 1) fail(`3x3 ${key(b)}: hint ${tap} does not step closer`)
    }
  }
}

// ---- 4x4 solvability: any scramble by legal moves stays solvable; a swap of two tiles does not
{
  const rng = seededRng(4)
  for (let t = 0; t < 300; t++) {
    let b = goalBoard(4)
    for (let i = 0; i < 60; i++) {
      const opts = stepsFrom(b, 4)
      b = opts[Math.floor(rng() * opts.length)]
    }
    if (!isSolvable(b, 4)) fail(`4x4 reached by legal moves but isSolvable is false: ${b}`)
    const swapped = b.slice()
    const [i, j] = [swapped.findIndex((v) => v === 1), swapped.findIndex((v) => v === 2)]
    ;[swapped[i], swapped[j]] = [swapped[j], swapped[i]]
    if (isSolvable(swapped, 4)) fail('4x4: swapping two tiles must make the board unsolvable')
  }
  // the classic unsolvable 15-puzzle: tiles 14 and 15 swapped
  const classic = goalBoard(4)
  ;[classic[13], classic[14]] = [classic[14], classic[13]]
  if (isSolvable(classic, 4)) fail('the 14-15 swap must be unsolvable')
  const flipped3 = [2, 1, 3, 4, 5, 6, 7, 8, 0]
  if (isSolvable(flipped3, 3)) fail('3x3 with 1 and 2 swapped must be unsolvable')
}

// ---- slides
{
  const b = [1, 2, 3, 4, 5, 6, 7, 8, 0]
  if (slideTo(b, 3, 0) !== null) fail('a tile that shares no row or column with the gap cannot move')
  if (slideTo(b, 3, 8) !== null) fail('tapping the gap does nothing')
  const one = slideTo(b, 3, 7)!
  if (one.steps !== 1 || one.board.join('') !== '123456708') fail(`single slide wrong: ${one.board}`)
  const row = slideTo(b, 3, 6)!
  if (row.steps !== 2 || row.board.join('') !== '123456078') fail(`row slide wrong: ${row.board}`)
  const col = slideTo(b, 3, 2)!
  if (col.steps !== 2 || col.board.join('') !== '120453786') fail(`column slide wrong: ${col.board}`)
  if (neighbours(4, 0).length !== 2 || neighbours(4, 5).length !== 4) fail('neighbour counts')
  const four = goalBoard(4)
  const r4 = slideTo(four, 4, 12)!
  if (r4.steps !== 3 || r4.board.indexOf(0) !== 12 || r4.board[15] !== 15) fail(`4x4 slide wrong: ${r4.board}`)
}

// ---- generated puzzles
let total = 0
const t0 = Date.now()
for (const size of SLIDING_SIZES) {
  for (const level of SLIDING_LEVELS) {
    for (let run = 0; run < 60; run++) {
      const p = generateSliding(size, level, seededRng(run * 313 + size * 7 + SLIDING_LEVELS.indexOf(level)))
      total++
      const tag = `${size}x${size} ${level} run ${run}`
      if (!isSolvable(p.board, size)) fail(`${tag}: unsolvable`)
      if (isGoal(p.board)) fail(`${tag}: already solved`)
      if (new Set(p.board).size !== size * size) fail(`${tag}: not a permutation`)
      if (size === 3) {
        const [lo, hi] = PAR_BAND[level]
        if (p.par === null || p.par < lo || p.par > hi || p.par !== distance3(p.board)) fail(`${tag}: par ${p.par} not in ${lo}-${hi} or not the true distance`)
      } else if (p.par !== null) fail(`${tag}: 4x4 should have no par`)
    }
  }
}

if (failures) {
  console.error(`${failures} failure(s)`)
  process.exit(1)
}
console.log(`OK: sliding puzzle engine verified (${total} puzzles in ${Date.now() - t0} ms)`)
