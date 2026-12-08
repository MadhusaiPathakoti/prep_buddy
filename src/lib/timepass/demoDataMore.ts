// Scripted sample plays for the second batch of Timepass games (Lights Out, Tower of Hanoi, Sliding Puzzle, Minesweeper, Logic Grid).
// Same idea as demoData.ts: plain data, with every claim a caption makes computed from the puzzle itself and checked by scripts/verify-demos2.ts.

import { press, pressMask } from './lightsout'
import { applyMove, initialPegs, optimalMoves, type HanoiMove, type Pegs } from './hanoi'
import { goalBoard, slideTo } from './sliding'
import { adjacentCounts, floodReveal, neighboursOf, type MineConfig } from './minesweeper'
import { clueText, type GridCategory, type GridClue } from './logicgrid'

/* ------------------------------------------------------------------------------------------------------------------------------ */
/* Lights Out: a 3x3 board, solved in two presses                                                                                   */
/* ------------------------------------------------------------------------------------------------------------------------------ */

export const LIGHTS_DEMO = { size: 3, presses: [0, 4] }

export interface LightsDemoStep {
  caption: string
  /** Lights on, as a bit mask (bit i = cell i). */
  board: number
  /** Cells outlined to show what a press would flip. */
  ring: number
  /** The cell that was just pressed. */
  pressed: number | null
  presses: number
  solved: boolean
}

function buildLightsSteps(): LightsDemoStep[] {
  const n = LIGHTS_DEMO.size
  const [first, second] = LIGHTS_DEMO.presses
  let start = 0
  for (const c of LIGHTS_DEMO.presses) start = press(start, n, c)
  const afterFirst = press(start, n, first)
  const afterSecond = press(afterFirst, n, second)
  return [
    { caption: 'Yellow lights are on, grey ones are off. Your job: switch every light off, using as few presses as you can.', board: start, ring: 0, pressed: null, presses: 0, solved: false },
    { caption: 'Pressing a light flips it and the lights directly above, below, left and right of it. The top-left light has only two neighbours, so a press there flips three lights.', board: start, ring: pressMask(n, first), pressed: null, presses: 0, solved: false },
    { caption: 'Work from the top: the top-left light is on, and only a press on it (or its neighbours) can change it. Press it: it goes dark, but its two neighbours flip.', board: afterFirst, ring: 0, pressed: first, presses: 1, solved: false },
    { caption: 'Now the middle light is off but the lights around it are on. Pressing the centre flips it and all four lights around it, exactly the ones we want.', board: afterFirst, ring: pressMask(n, second), pressed: null, presses: 1, solved: false },
    { caption: 'All dark! 🎉 Two presses, which is the fewest possible (the "par"). On bigger boards the same row-by-row thinking works.', board: afterSecond, ring: 0, pressed: second, presses: 2, solved: true },
  ]
}
export const LIGHTS_STEPS = buildLightsSteps()

/* ------------------------------------------------------------------------------------------------------------------------------ */
/* Tower of Hanoi: 3 discs, the shortest solution                                                                                   */
/* ------------------------------------------------------------------------------------------------------------------------------ */

export const HANOI_DEMO_DISCS = 3

export interface HanoiDemoStep {
  caption: string
  pegs: Pegs
  /** The move that was just made. */
  move: HanoiMove | null
  moves: number
  solved: boolean
}

function buildHanoiSteps(): HanoiDemoStep[] {
  const n = HANOI_DEMO_DISCS
  const plan = optimalMoves(initialPegs(n), n)
  const peg = (i: number) => 'ABC'[i]
  const steps: HanoiDemoStep[] = [
    { caption: `Move all ${n} discs from peg A to peg C, one at a time, never putting a bigger disc on a smaller one. The shortest way takes ${plan.length} moves (2^${n} − 1).`, pegs: initialPegs(n), move: null, moves: 0, solved: false },
  ]
  // the move that carries the biggest disc is the middle one: the moves before it clear the way, the moves after rebuild the small tower on top
  let pegs = initialPegs(n)
  const discs = plan.map((m) => {
    const d = pegs[m[0]][pegs[m[0]].length - 1]
    pegs = applyMove(pegs, m)
    return d
  })
  const bigAt = discs.indexOf(n)
  pegs = initialPegs(n)
  plan.forEach((m, i) => {
    pegs = applyMove(pegs, m)
    let why = ''
    if (i === 0) why = 'To free the biggest disc, first get the two small discs out of the way onto B. '
    if (i === bigAt) why = 'The way is clear, so the biggest disc goes straight to C. '
    if (i === bigAt + 1) why = 'Now rebuild the small tower on top of it, moving the two small discs from B to C. '
    steps.push({ caption: `${why}Move ${i + 1} of ${plan.length}: disc ${discs[i]} from ${peg(m[0])} to ${peg(m[1])}.`, pegs, move: m, moves: i + 1, solved: i === plan.length - 1 })
  })
  steps[steps.length - 1].caption += ' Done! 🎉 Each extra disc doubles the work and adds one move, so 8 discs take 255.'
  return steps
}
export const HANOI_STEPS = buildHanoiSteps()

/* ------------------------------------------------------------------------------------------------------------------------------ */
/* Sliding puzzle: a 3x3 board six moves from solved                                                                                */
/* ------------------------------------------------------------------------------------------------------------------------------ */

export const SLIDING_DEMO = { start: [1, 5, 2, 4, 3, 6, 7, 8, 0], taps: [5, 4, 1, 2, 5, 8] }

export interface SlidingDemoStep {
  caption: string
  board: number[]
  /** Where the tile that just moved ended up. */
  moved: number | null
  /** The tile about to be tapped (outlined). */
  next: number | null
  moves: number
  solved: boolean
}

function buildSlidingSteps(): SlidingDemoStep[] {
  const n = 3
  const { start, taps } = SLIDING_DEMO
  const steps: SlidingDemoStep[] = [
    { caption: 'Put the tiles in order, 1 to 8, with the empty space last. You can only slide a tile into the empty space.', board: start, moved: null, next: taps[0], moves: 0, solved: false },
  ]
  const captions = [
    'Tap a tile next to the gap: it slides in.',
    'Tiles that reach their final place turn green. Keep sliding towards the goal.',
    'Plan ahead: moving the 5 down lets it settle into the centre.',
    "The 2 slides left into the gap, out of the 3's way.",
    'The 3 climbs back up to the top row.',
    'The last tile slides up into place.',
  ]
  let board = start
  taps.forEach((t, i) => {
    const gapBefore = board.indexOf(0)
    board = slideTo(board, n, t)!.board
    steps.push({ caption: captions[i], board, moved: gapBefore, next: i + 1 < taps.length ? taps[i + 1] : null, moves: i + 1, solved: false })
  })
  const goal = goalBoard(n)
  steps[steps.length - 1] = {
    ...steps[steps.length - 1],
    solved: board.every((v, i) => v === goal[i]),
    caption: 'Solved in 6 moves, the fewest possible for this shuffle. 🎉 The 3×3 game shows this "par" and can hint the next move; the 4×4 board works the same way.',
  }
  return steps
}
export const SLIDING_STEPS = buildSlidingSteps()

/* ------------------------------------------------------------------------------------------------------------------------------ */
/* Minesweeper: a 5x5 field with three mines, cleared by logic alone                                                                */
/* ------------------------------------------------------------------------------------------------------------------------------ */

export const MINE_DEMO_CFG: MineConfig = { rows: 5, cols: 5, mines: 3 }
export const MINE_DEMO = { mines: [4, 5, 21], first: 24 }

export interface MineDemoStep {
  caption: string
  revealed: boolean[]
  flags: boolean[]
  /** The number being read. */
  focus: number | null
  /** The squares the number tells us about. */
  targets: number[]
  kind: 'mine' | 'safe' | null
  solved: boolean
}

function buildMineSteps(): MineDemoStep[] {
  const cfg = MINE_DEMO_CFG
  const total = cfg.rows * cfg.cols
  const mines = Array.from({ length: total }, (_, i) => MINE_DEMO.mines.includes(i))
  const counts = adjacentCounts(cfg, mines)
  const revealed = new Array<boolean>(total).fill(false)
  const flags = new Array<boolean>(total).fill(false)
  const steps: MineDemoStep[] = []
  const push = (caption: string, over: Partial<MineDemoStep> = {}) => steps.push({ caption, revealed: revealed.slice(), flags: flags.slice(), focus: null, targets: [], kind: null, solved: false, ...over })

  push(`Somewhere in this field hide ${cfg.mines} mines. Open every safe square without touching one.`)
  floodReveal(cfg, mines, counts, revealed, MINE_DEMO.first)
  push('Tap a square to start. The first tap is always safe, and a blank square opens its neighbours too. A number counts the mines touching that square.', { focus: MINE_DEMO.first })

  const safeTotal = total - cfg.mines
  for (let guard = 0; guard < 30 && revealed.filter(Boolean).length < safeTotal; guard++) {
    let acted = false
    for (let i = 0; i < total && !acted; i++) {
      if (!revealed[i] || counts[i] === 0) continue
      const around = neighboursOf(cfg, i)
      const covered = around.filter((x) => !revealed[x] && !flags[x])
      const placed = around.filter((x) => flags[x]).length
      const need = counts[i] - placed
      if (!covered.length) continue
      if (need === covered.length) {
        covered.forEach((x) => (flags[x] = true))
        const many = covered.length > 1
        push(`This ${counts[i]} still needs ${need} ${need === 1 ? 'mine' : 'mines'} and has only ${covered.length} covered ${many ? 'squares' : 'square'} beside it, so ${many ? 'all of them are mines' : 'that square is a mine'}. Flag ${many ? 'them' : 'it'} with 🚩.`, { focus: i, targets: covered, kind: 'mine' })
        acted = true
      } else if (need === 0) {
        covered.forEach((x) => floodReveal(cfg, mines, counts, revealed, x))
        push(`This ${counts[i]} already has its ${placed === 1 ? 'mine' : `${placed} mines`} flagged, so every other covered square next to it is safe. Open ${covered.length > 1 ? 'them' : 'it'}.`, { focus: i, targets: covered, kind: 'safe' })
        acted = true
      }
    }
    if (!acted) break
  }
  const cleared = revealed.filter(Boolean).length === safeTotal
  push('Every safe square is open: field cleared! 🎉 Real boards use the same two ideas, and when one number is not enough you compare two neighbouring numbers. Stuck? 💡 Hint finds a certain move.', { solved: cleared })
  return steps
}
export const MINE_STEPS = buildMineSteps()

/* ------------------------------------------------------------------------------------------------------------------------------ */
/* Logic Grid: three people, pets and drinks                                                                                        */
/* ------------------------------------------------------------------------------------------------------------------------------ */

const demoCat = (name: string, items: [string, string][], phrase: (x: string) => string): GridCategory => ({ name, items: items.map((i) => i[0]), emoji: items.map((i) => i[1]), phrase: items.map((i) => phrase(i[0])) })
export const GRID_DEMO_CATS: GridCategory[] = [
  demoCat('Person', [['Ann', ''], ['Ben', ''], ['Cara', '']], (x) => x),
  demoCat('Pet', [['cat', '🐱'], ['dog', '🐶'], ['rabbit', '🐰']], (x) => `the ${x} owner`),
  demoCat('Drink', [['coffee', '☕'], ['tea', '🍵'], ['milk', '🥛']], (x) => `the ${x} drinker`),
]
/** solution[cat][idx] = which person that item belongs to. */
export const GRID_DEMO_SOLUTION = [[0, 1, 2], [1, 2, 0], [1, 0, 2]]
export const GRID_DEMO_CLUES: GridClue[] = [
  { t: 'same', a: { cat: 0, idx: 1 }, b: { cat: 1, idx: 0 } },
  { t: 'diff', a: { cat: 1, idx: 1 }, b: { cat: 0, idx: 0 } },
  { t: 'same', a: { cat: 2, idx: 0 }, b: { cat: 1, idx: 0 } },
  { t: 'diff', a: { cat: 0, idx: 2 }, b: { cat: 2, idx: 1 } },
]
export const GRID_DEMO_TEXTS = GRID_DEMO_CLUES.map((c) => clueText(c, GRID_DEMO_CATS))

export interface GridDemoStep {
  caption: string
  /** The clue being used (earlier ones are ticked off). */
  clue: number | null
  /** Marks in the Person x Pet and Person x Drink grids: 0 blank, 1 cross, 2 tick. Rows are the pets/drinks, columns the people. */
  pet: number[]
  drink: number[]
  solved: boolean
}

function buildGridSteps(): GridDemoStep[] {
  const m = (xs: Record<number, number>) => {
    const a = new Array<number>(9).fill(0)
    for (const [k, v] of Object.entries(xs)) a[Number(k)] = v
    return a
  }
  const step = (caption: string, clue: number | null, pet: Record<number, number>, drink: Record<number, number>, solved = false): GridDemoStep => ({ caption, clue, pet: m(pet), drink: m(drink), solved })
  return [
    step('Three people each have one pet and one drink. Use the clues to fill the grids. Rows are pets and drinks, columns are people.', null, {}, {}),
    step('Clue 1: Ben owns the cat. Tap Ben × cat to put a ✓. A ✓ rules out the rest of its row and column for you (the dots): nobody else can have the cat, and Ben can have no other pet.', 0, { 1: 2 }, {}),
    step('Clue 2: the dog owner is not Ann. Tap Ann × dog to put a ✗.', 1, { 1: 2, 3: 1 }, {}),
    step('Ann cannot have the cat (Ben has it) or the dog (clue 2), so Ann has the rabbit. That leaves the dog for Cara.', null, { 1: 2, 3: 1, 6: 2, 5: 2 }, {}),
    step('Clue 3: the coffee drinker owns the cat. Ben owns the cat, so Ben drinks coffee. Linking two grids through a shared person is the heart of these puzzles.', 2, { 1: 2, 3: 1, 6: 2, 5: 2 }, { 1: 2 }),
    step('Clue 4: Cara does not drink tea. Put a ✗ there.', 3, { 1: 2, 3: 1, 6: 2, 5: 2 }, { 1: 2, 5: 1 }),
    step('Cara cannot have coffee (Ben) or tea (clue 4), so Cara drinks milk, and Ann gets the tea.', null, { 1: 2, 3: 1, 6: 2, 5: 2 }, { 1: 2, 5: 1, 8: 2, 3: 2 }),
    step('Everyone is matched: Ann has the rabbit and tea, Ben the cat and coffee, Cara the dog and milk. Solved! 🎉', null, { 1: 2, 3: 1, 6: 2, 5: 2 }, { 1: 2, 5: 1, 8: 2, 3: 2 }, true),
  ]
}
export const GRID_STEPS = buildGridSteps()
