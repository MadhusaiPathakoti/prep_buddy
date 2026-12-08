// Verification harness for the two memory games, Memory Matrix and N-back.  Run:  npx tsx scripts/verify-memory.ts
// Memory Matrix: round configs grow without bound problems (monotone, in range, never more than 45% of the grid), patterns are distinct and
// in range, the tap state machine is exercised by random play and compared with a direct model, and life/round bookkeeping is checked.
// N-back: every generated sequence has EXACTLY the right number of matches, in the right places, no accidental matches, and the scorer
// agrees with a hand-rolled count for random responses (and gives 50 for doing nothing, 100 for perfect play).
import {
  MATRIX_LEVELS, MATRIX_LIVES, afterRound, generatePattern, isOver, maxTiles, newMatrixGame, roundConfig, roundsCleared, tapCell,
} from '../src/lib/timepass/memorymatrix'
import { NBACK_NS, NBACK_PACES, NBACK_SCORED, NBACK_SYMBOLS, NBACK_TIMING, generateSequence, isTarget, judgeItem, scoreSession, targetCount } from '../src/lib/timepass/nback'

let failures = 0
const fail = (msg: string) => {
  failures++
  if (failures <= 25) console.error('FAIL', msg)
}
let seed = 987
const rng = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0
  return seed / 4294967296
}

/* Memory Matrix */
for (const level of MATRIX_LEVELS) {
  let prev = roundConfig(1, level)
  for (let r = 1; r <= 60; r++) {
    const c = roundConfig(r, level)
    if (c.side < 3 || c.side > 8) fail(`${level} round ${r}: side ${c.side} out of range`)
    if (c.tiles < 3) fail(`${level} round ${r}: only ${c.tiles} tiles`)
    if (c.tiles > maxTiles(c.side)) fail(`${level} round ${r}: ${c.tiles} tiles is more than 45% of a ${c.side}x${c.side} grid`)
    if (c.showMs < 600 || c.showMs > 3500) fail(`${level} round ${r}: show time ${c.showMs}ms`)
    if (r > 1 && (c.tiles < prev.tiles || c.side < prev.side || c.showMs < prev.showMs)) fail(`${level} round ${r}: went backwards (${JSON.stringify(prev)} -> ${JSON.stringify(c)})`)
    if (r > 1 && c.tiles > prev.tiles + 1) fail(`${level} round ${r}: jumped by more than one tile`)
    prev = c
    const p = generatePattern(c.side, c.tiles, rng)
    if (p.length !== c.tiles) fail(`${level} round ${r}: pattern has ${p.length} squares, wanted ${c.tiles}`)
    if (new Set(p).size !== p.length) fail(`${level} round ${r}: repeated square in the pattern`)
    if (p.some((x, i) => x < 0 || x >= c.side * c.side || (i > 0 && x <= p[i - 1]))) fail(`${level} round ${r}: pattern out of range or not ascending`)
  }
}
if (roundConfig(1, 'easy').side !== 3 || roundConfig(1, 'easy').tiles !== 3) fail('easy round 1 should be 3 squares on a 3x3 grid')
if (roundConfig(0, 'easy').tiles !== 3) fail('round 0 is treated like round 1')
// the pattern really is random: over many draws every square of a 3x3 grid gets used
const used = new Set<number>()
for (let i = 0; i < 200; i++) generatePattern(3, 3, rng).forEach((c) => used.add(c))
if (used.size !== 9) fail(`patterns never used every square (${used.size}/9)`)

// random play against a direct model of the rules
for (let t = 0; t < 400; t++) {
  const c = roundConfig(1 + Math.floor(rng() * 12), MATRIX_LEVELS[t % 3])
  const pattern = generatePattern(c.side, c.tiles, rng)
  let tapped: number[] = []
  const model = new Set<number>()
  for (let k = 0; k < 4 * c.side * c.side; k++) {
    const cell = Math.floor(rng() * c.side * c.side)
    const r = tapCell(pattern, tapped, cell)
    if (model.has(cell)) {
      if (r.kind !== 'ignore') fail(`re-tapping ${cell} should be ignored, got ${r.kind}`)
    } else if (!pattern.includes(cell)) {
      if (r.kind !== 'miss') fail(`tapping ${cell} outside the pattern should miss, got ${r.kind}`)
      break // a miss ends the round
    } else {
      model.add(cell)
      if (r.kind !== 'hit') fail(`tapping ${cell} inside the pattern should hit, got ${r.kind}`)
      else {
        tapped = r.tapped
        if (r.done !== (model.size === pattern.length)) fail(`done flag wrong after ${model.size}/${pattern.length} hits`)
        if (r.done) break
      }
    }
  }
}

// lives and rounds
let g = newMatrixGame()
if (g.round !== 1 || g.lives !== MATRIX_LIVES || isOver(g)) fail('a new game starts at round 1 with full lives')
g = afterRound(g, true)
g = afterRound(g, true)
if (g.round !== 3 || g.lives !== MATRIX_LIVES || roundsCleared(g) !== 2) fail('two cleared rounds leave round 3 with full lives and a score of 2')
g = afterRound(g, false)
if (g.round !== 3 || g.lives !== MATRIX_LIVES - 1) fail('a failed round costs one life and repeats the round')
g = afterRound(afterRound(g, false), false)
if (!isOver(g) || roundsCleared(g) !== 2) fail('three failures end the game, keeping the score')

/* N-back */
for (const n of NBACK_NS) {
  for (let t = 0; t < 300; t++) {
    const seq = generateSequence(n, NBACK_SCORED, rng)
    if (seq.length !== n + NBACK_SCORED) fail(`n=${n}: length ${seq.length}`)
    if (seq.some((v) => !Number.isInteger(v) || v < 0 || v >= NBACK_SYMBOLS)) fail(`n=${n}: symbol out of range`)
    let matches = 0
    for (let i = n; i < seq.length; i++) if (seq[i] === seq[i - n]) matches++
    if (matches !== targetCount()) fail(`n=${n}: ${matches} matches, expected exactly ${targetCount()}`)
    if (targetCount() !== 7) fail('24 scored items should have 7 matches')
    for (let i = 0; i < seq.length; i++) if (isTarget(seq, n, i) !== (i >= n && seq[i] === seq[i - n])) fail(`n=${n}: isTarget disagrees at ${i}`)
    if (Array.from({ length: n }, (_, i) => isTarget(seq, n, i)).some(Boolean)) fail(`n=${n}: one of the first n items counted as a match`)

    // scorer vs a direct count, for random responses
    const pressed = seq.map(() => rng() < 0.4)
    const s = scoreSession(seq, n, pressed)
    let hits = 0, misses = 0, fa = 0, cr = 0
    for (let i = n; i < seq.length; i++) {
      const m = seq[i] === seq[i - n]
      if (m && pressed[i]) hits++
      else if (m) misses++
      else if (pressed[i]) fa++
      else cr++
    }
    if (s.hits !== hits || s.misses !== misses || s.falseAlarms !== fa || s.correctRejections !== cr) fail(`n=${n}: scorer counts differ`)
    if (s.targets + s.nonTargets !== NBACK_SCORED) fail(`n=${n}: scored ${s.targets + s.nonTargets} items`)
    const want = Math.round(((hits / (hits + misses) + cr / (cr + fa)) / 2) * 100)
    if (s.accuracy !== want) fail(`n=${n}: accuracy ${s.accuracy}, expected ${want}`)

    // presses during the first n items are ignored
    const early = pressed.map((p, i) => (i < n ? true : p))
    if (scoreSession(seq, n, early).accuracy !== s.accuracy) fail(`n=${n}: early presses changed the score`)
    // doing nothing = 50, perfect = 100, pressing everything = 50
    if (scoreSession(seq, n, seq.map(() => false)).accuracy !== 50) fail(`n=${n}: never pressing should score 50`)
    if (scoreSession(seq, n, seq.map(() => true)).accuracy !== 50) fail(`n=${n}: always pressing should score 50`)
    const perfect = seq.map((_, i) => isTarget(seq, n, i))
    const ps = scoreSession(seq, n, perfect)
    if (ps.accuracy !== 100 || ps.misses || ps.falseAlarms) fail(`n=${n}: perfect play should score 100`)
    // judgeItem agrees with the counts
    const kinds = seq.map((_, i) => judgeItem(seq, n, i, pressed[i]))
    if (kinds.filter((k) => k === 'hit').length !== hits || kinds.filter((k) => k === 'false-alarm').length !== fa || kinds.slice(0, n).some((k) => k !== null)) fail(`n=${n}: judgeItem disagrees`)
  }
}
// matches should not all bunch up: over many sequences every scored position is a match sometimes
{
  const n = 2
  const hit = new Array<number>(NBACK_SCORED).fill(0)
  for (let t = 0; t < 600; t++) {
    const s = generateSequence(n, NBACK_SCORED, rng)
    for (let i = n; i < s.length; i++) if (isTarget(s, n, i)) hit[i - n]++
  }
  if (hit.some((h) => h < 600 * 0.15 || h > 600 * 0.45)) fail(`match positions are not spread evenly: ${hit}`)
}
for (const p of NBACK_PACES) {
  const t = NBACK_TIMING[p]
  if (!(t.showMs < t.stepMs && t.showMs >= 400 && t.stepMs >= 1500)) fail(`pace ${p}: odd timing ${JSON.stringify(t)}`)
}
if (!(NBACK_TIMING.relaxed.stepMs > NBACK_TIMING.normal.stepMs && NBACK_TIMING.normal.stepMs > NBACK_TIMING.fast.stepMs)) fail('paces should get faster')

if (failures) {
  console.error(`${failures} failure(s)`)
  process.exit(1)
}
console.log('OK: Memory Matrix and N-back engines verified')
