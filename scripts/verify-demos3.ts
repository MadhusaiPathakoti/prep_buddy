// Verification harness for the third batch of animated how-to-play demos (Nonograms, Memory Matrix, N-back).  Run:  npx tsx scripts/verify-demos3.ts
// Every claim a demo makes is checked against the engines: each nonogram step only sets squares that follow from ONE highlighted line given
// what is already set, the clues the captions quote are the real clues, the final board is the picture, and it has exactly one solution;
// the Memory Matrix demo replays through the real tap rules; the N-back demo's "match / no match" answers agree with the real scorer.
import { isSolved, lineDone, solveByLines, solveLine, type Known } from '../src/lib/timepass/nonogram'
import { afterRound, newMatrixGame, roundConfig, tapCell } from '../src/lib/timepass/memorymatrix'
import { isTarget } from '../src/lib/timepass/nback'
import {
  MATRIX_DEMO, MATRIX_DEMO_LEVEL, MATRIX_STEPS, NBACK_DEMO, NBACK_STEPS, NONO_CLUES, NONO_PICTURE, NONO_SCRIPT, NONO_SOLUTION, NONO_STEPS, positionName,
} from '../src/lib/timepass/demoDataThree'

let failures = 0
const fail = (msg: string) => {
  failures++
  if (failures <= 25) console.error('FAIL', msg)
}
const eq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

const all: [string, string[]][] = [
  ['nonogram', NONO_STEPS.map((s) => s.caption)],
  ['memory matrix', MATRIX_STEPS.map((s) => s.caption)],
  ['n-back', NBACK_STEPS.map((s) => s.caption)],
]
for (const [name, caps] of all) {
  if (caps.length < 5) fail(`${name}: only ${caps.length} steps`)
  caps.forEach((c, i) => {
    if (c.length < 30) fail(`${name} step ${i + 1}: caption too short`)
    if (c.length > 330) fail(`${name} step ${i + 1}: caption is ${c.length} characters, too long to read in a few seconds`)
  })
}

/* Nonogram */
const N = 5
if (NONO_PICTURE.length !== N || NONO_PICTURE.some((r) => r.length !== N)) fail('nonogram: the picture is not 5x5')
if (NONO_SOLUTION.length !== N * N) fail('nonogram: solution size')
const { rowClues, colClues } = NONO_CLUES
// the clues the captions quote
if (!eq(rowClues[1], [5]) || !eq(rowClues[2], [5])) fail('nonogram: rows 2 and 3 should say 5')
if (!eq(colClues[0], [2]) || !eq(colClues[4], [2])) fail('nonogram: the first and last columns should say 2')
if (![1, 2, 3].every((c) => eq(colClues[c], [4]))) fail('nonogram: columns 2, 3 and 4 should say 4')
if (!eq(rowClues[0], [1, 1])) fail('nonogram: row 1 should say 1 1')
// the demo puzzle is solvable by line logic alone, with a single solution
const full = solveByLines(rowClues, colClues)
if (!full.solved || !eq(full.grid, NONO_SOLUTION)) fail('nonogram: the demo puzzle is not solved by line logic to the picture')

const lineIdx = (kind: 'row' | 'col', a: number) => Array.from({ length: N }, (_, t) => (kind === 'row' ? a * N + t : t * N + a))
let known: Known[] = new Array<Known>(N * N).fill(-1)
NONO_SCRIPT.forEach((s, si) => {
  const step = NONO_STEPS[si]
  const changes = [...s.fill.map((c) => [c, 1] as const), ...s.cross.map((c) => [c, 0] as const)]
  for (const [cell, v] of changes) {
    if (known[cell] !== -1) fail(`nonogram step ${si + 1}: square ${cell} was already set`)
    if (NONO_SOLUTION[cell] !== v) fail(`nonogram step ${si + 1}: square ${cell} is set to ${v}, the picture says ${NONO_SOLUTION[cell]}`)
    // must follow from one of the highlighted lines using only what was known BEFORE this step
    const proof = s.lines.some((l) => {
      const idx = lineIdx(l.kind, l.index)
      if (!idx.includes(cell)) return false
      const res = solveLine(l.kind === 'row' ? rowClues[l.index] : colClues[l.index], idx.map((i) => known[i]))
      return !!res && res[idx.indexOf(cell)] === v
    })
    if (!proof) fail(`nonogram step ${si + 1}: square ${cell} does not follow from the highlighted line(s)`)
  }
  for (const [cell, v] of changes) known[cell] = v as Known
  const shown = step.grid.map((g): Known => (g === 1 ? 1 : g === 2 ? 0 : -1))
  if (!eq(shown, known)) fail(`nonogram step ${si + 1}: the drawn board differs from the board the script builds`)
  if (!eq(step.fresh.slice().sort(), changes.map((c) => c[0]).sort())) fail(`nonogram step ${si + 1}: fresh squares do not match the changes`)
})
if (NONO_STEPS[0].grid.some((g) => g !== 0) || NONO_STEPS[0].lines.length === 0) fail('nonogram: step 1 should be an empty board with a line highlighted')
const lastN = NONO_STEPS[NONO_STEPS.length - 1]
if (!isSolved(NONO_SOLUTION, lastN.grid) || !lastN.solved) fail('nonogram: the last step is not the solved picture')
for (let a = 0; a < N; a++) {
  if (!lineDone(rowClues[a], lastN.grid.slice(a * N, a * N + N))) fail(`nonogram: row ${a + 1} not done at the end`)
  if (!lineDone(colClues[a], Array.from({ length: N }, (_, r) => lastN.grid[r * N + a]))) fail(`nonogram: column ${a + 1} not done at the end`)
}
if (NONO_STEPS.slice(0, -1).some((s) => s.solved)) fail('nonogram: solved flag set too early')
// claims about the state before certain steps
const before = (si: number) => (si === 0 ? new Array(N * N).fill(0) : NONO_STEPS[si - 1].grid)
const b2 = before(2)
if (!(b2[N * 1 + 0] === 1 && b2[N * 2 + 0] === 1 && b2[N * 1 + 4] === 1 && b2[N * 2 + 4] === 1)) fail('nonogram step 3: columns 1 and 5 should already hold rows 2 and 3')
if (!eq(NONO_SCRIPT[3].fill.map((c) => Math.floor(c / N)), [3, 3, 3])) fail('nonogram step 4: the three new fills should all be in row 4')
const b4 = before(4)
if (!(b4[0] === 2 && b4[4] === 2)) fail('nonogram step 5: the ends of row 1 should already be ✕')
if (!(before(5)[2] === 2)) fail('nonogram step 6: column 3 should have a ✕ at the top')
if (!NONO_SCRIPT.slice(0, -1).every((s) => s.lines.length > 0 && s.fill.length + s.cross.length >= 0)) fail('nonogram: a working step has no highlighted line')

/* Memory Matrix */
const c1 = roundConfig(1, MATRIX_DEMO_LEVEL)
const c2 = roundConfig(2, MATRIX_DEMO_LEVEL)
if (c1.side !== 3 || c1.tiles !== MATRIX_DEMO.round1.length) fail(`memory matrix: round 1 is ${c1.side}x${c1.side} with ${c1.tiles} squares, the demo pattern has ${MATRIX_DEMO.round1.length}`)
if (c2.side !== 3 || c2.tiles !== MATRIX_DEMO.round2.length) fail('memory matrix: round 2 pattern does not match the real round 2')
for (const p of [MATRIX_DEMO.round1, MATRIX_DEMO.round2]) if (new Set(p).size !== p.length || p.some((c) => c < 0 || c > 8)) fail('memory matrix: bad pattern')
if (MATRIX_DEMO.round2.includes(MATRIX_DEMO.wrongTap)) fail('memory matrix: the "wrong" tap is in the pattern')
if (MATRIX_STEPS.length !== 7) fail('memory matrix: the captions assume 7 steps')
// replay the taps through the real rules
{
  let r = tapCell(MATRIX_DEMO.round1, [], 5)
  if (r.kind !== 'hit' || r.done) fail('memory matrix: tapping 5 should be a hit, not done')
  else {
    r = tapCell(MATRIX_DEMO.round1, r.tapped, 1)
    if (r.kind !== 'hit' || r.done || !eq(r.tapped, [5, 1])) fail('memory matrix: after 5 and 1, one square should remain')
    else {
      r = tapCell(MATRIX_DEMO.round1, r.tapped, 6)
      if (r.kind !== 'hit' || !r.done) fail('memory matrix: tapping 6 should finish round 1')
    }
  }
  const p2 = tapCell(MATRIX_DEMO.round2, [], 0)
  const p3 = p2.kind === 'hit' ? tapCell(MATRIX_DEMO.round2, p2.tapped, 4) : p2
  if (p3.kind !== 'hit' || p3.done || !eq(p3.tapped, [0, 4])) fail('memory matrix: after 0 and 4 two squares should remain')
  else if (tapCell(MATRIX_DEMO.round2, p3.tapped, MATRIX_DEMO.wrongTap).kind !== 'miss') fail('memory matrix: the wrong tap should be a miss')
  let g = afterRound(newMatrixGame(), true)
  if (g.round !== 2 || g.lives !== 3) fail('memory matrix: clearing round 1 should reach round 2 with 3 lives')
  g = afterRound(g, false)
  if (g.round !== 2 || g.lives !== MATRIX_STEPS[6].lives) fail('memory matrix: a miss should cost one life and repeat round 2')
}
MATRIX_STEPS.forEach((s, i) => {
  const pat = s.round === 1 ? MATRIX_DEMO.round1 : MATRIX_DEMO.round2
  if (s.found.some((c) => !pat.includes(c))) fail(`memory matrix step ${i + 1}: a "found" square is not in the pattern`)
  if (s.lit.length && !eq(s.lit, pat)) fail(`memory matrix step ${i + 1}: lit squares differ from the round's pattern`)
  if (s.label === 'Memorise!' && (!eq(s.lit, pat) || s.found.length)) fail(`memory matrix step ${i + 1}: memorise step should show the whole pattern`)
  if (s.label === 'Cleared ✓' && !eq(s.found.slice().sort(), pat)) fail(`memory matrix step ${i + 1}: cleared step should have found everything`)
  if (s.missed !== null && pat.includes(s.missed)) fail(`memory matrix step ${i + 1}: missed square is in the pattern`)
  if (s.lives < 1 || s.lives > 3) fail(`memory matrix step ${i + 1}: lives`)
  if (s.side * s.side <= Math.max(...pat)) fail(`memory matrix step ${i + 1}: pattern does not fit the grid`)
})
if (!/\b3 squares\b/.test(MATRIX_STEPS[0].caption) || !/\b4 squares\b/.test(MATRIX_STEPS[4].caption)) fail('memory matrix: captions should quote 3 and 4 squares')

/* N-back */
const { n, sequence } = NBACK_DEMO
if (NBACK_STEPS.length !== sequence.length + 2) fail('n-back: expected an intro, one step per item and an outro')
if (sequence.some((v) => !Number.isInteger(v) || v < 0 || v > 8)) fail('n-back: item out of range')
NBACK_STEPS.forEach((s, k) => {
  if (s.index === null) {
    if (s.answer !== null) fail(`n-back step ${k + 1}: intro/outro has an answer`)
    return
  }
  const want = s.index < n ? 'nothing yet' : isTarget(sequence, n, s.index) ? 'match' : 'no match'
  if (s.answer !== want) fail(`n-back step ${k + 1}: answer ${s.answer}, the real rule says ${want}`)
  if (s.shown !== s.index + 1) fail(`n-back step ${k + 1}: shown count`)
  if (!s.caption.includes(positionName(sequence[s.index]))) fail(`n-back step ${k + 1}: caption does not name the lit square`)
  if (s.index >= n && !s.caption.includes(positionName(sequence[s.index - n]))) fail(`n-back step ${k + 1}: caption does not name the square ${n} back`)
  if (s.answer === 'match' && !/Press Match/.test(s.caption)) fail(`n-back step ${k + 1}: a match step should tell the player to press`)
  if (s.answer === 'no match' && !/Do nothing/.test(s.caption)) fail(`n-back step ${k + 1}: a non-match step should say do nothing`)
})
if (sequence.filter((_, i) => isTarget(sequence, n, i)).length < 1) fail('n-back: the demo has no match to show')
if (new Set(NBACK_STEPS.filter((s) => s.answer === 'no match').map((s) => s.index)).size < 1) fail('n-back: the demo has no non-match to show')
if (!/2-back/.test(NBACK_STEPS[0].caption) || n !== 2) fail('n-back: the intro assumes 2-back')
if (!eq(NBACK_STEPS[0].shown, 0)) fail('n-back: the intro should show no items')

if (failures) {
  console.error(`${failures} failure(s)`)
  process.exit(1)
}
console.log(`OK: third demo batch verified (${NONO_STEPS.length} + ${MATRIX_STEPS.length} + ${NBACK_STEPS.length} steps)`)
