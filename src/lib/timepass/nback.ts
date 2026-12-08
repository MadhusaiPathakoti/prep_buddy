// N-back: squares (or letters) appear one at a time. Press "Match" whenever the one on screen is the same as the one N steps earlier.
// 1-back compares with the previous one, 2-back with the one before that, and so on. It trains working memory: holding, updating and
// comparing information at the same time.

export const NBACK_NS = [1, 2, 3] as const
export type NBackN = (typeof NBACK_NS)[number]
export const NBACK_STIMULI = ['squares', 'letters'] as const
export type NBackStimulus = (typeof NBACK_STIMULI)[number]
export const NBACK_PACES = ['relaxed', 'normal', 'fast'] as const
export type NBackPace = (typeof NBACK_PACES)[number]

/** How long each item is shown, and how long until the next one appears. */
export const NBACK_TIMING: Record<NBackPace, { showMs: number; stepMs: number }> = {
  relaxed: { showMs: 700, stepMs: 3000 },
  normal: { showMs: 600, stepMs: 2400 },
  fast: { showMs: 500, stepMs: 1800 },
}

export const NBACK_SYMBOLS = 9
export const NBACK_LETTERS = ['C', 'F', 'H', 'K', 'L', 'Q', 'R', 'S', 'T']
/** Items that are scored: the first N items have nothing to be compared with. */
export const NBACK_SCORED = 24
/** About three in ten scored items are matches. */
export const NBACK_MATCH_RATE = 0.3
/** Balanced accuracy at or above this is a good sign it is time to try N + 1. */
export const NBACK_PASS = 80

export const targetCount = (scored: number = NBACK_SCORED) => Math.round(scored * NBACK_MATCH_RATE)

/** A sequence of n + scored items (0-8) with exactly targetCount(scored) matches among the scored ones, at random places. */
export function generateSequence(n: number, scored: number = NBACK_SCORED, rng: () => number = Math.random): number[] {
  const total = n + scored
  const seq: number[] = []
  const slots = Array.from({ length: scored }, (_, i) => n + i)
  for (let i = 0; i < targetCount(scored); i++) {
    const j = i + Math.floor(rng() * (slots.length - i))
    ;[slots[i], slots[j]] = [slots[j], slots[i]]
  }
  const targets = new Set(slots.slice(0, targetCount(scored)))
  for (let i = 0; i < total; i++) {
    if (i < n) seq.push(Math.floor(rng() * NBACK_SYMBOLS))
    else if (targets.has(i)) seq.push(seq[i - n])
    else {
      // any item except the one N back, so that it is not a match
      const v = Math.floor(rng() * (NBACK_SYMBOLS - 1))
      seq.push(v >= seq[i - n] ? v + 1 : v)
    }
  }
  return seq
}

/** Is item i a match, that is, the same as the one n steps before it? */
export const isTarget = (seq: readonly number[], n: number, i: number) => i >= n && seq[i] === seq[i - n]

export interface NBackScore {
  hits: number
  misses: number
  falseAlarms: number
  correctRejections: number
  targets: number
  nonTargets: number
  /** Balanced accuracy, 0-100: the average of the share of matches caught and the share of non-matches left alone. Doing nothing scores 50. */
  accuracy: number
}

/** Scores a finished session. `pressed[i]` is whether Match was pressed while item i was the current one; the first n items are not scored. */
export function scoreSession(seq: readonly number[], n: number, pressed: readonly boolean[]): NBackScore {
  let hits = 0
  let misses = 0
  let falseAlarms = 0
  let correctRejections = 0
  for (let i = n; i < seq.length; i++) {
    const target = isTarget(seq, n, i)
    const press = !!pressed[i]
    if (target && press) hits++
    else if (target) misses++
    else if (press) falseAlarms++
    else correctRejections++
  }
  const targets = hits + misses
  const nonTargets = falseAlarms + correctRejections
  const hitRate = targets ? hits / targets : 1
  const rejectRate = nonTargets ? correctRejections / nonTargets : 1
  return { hits, misses, falseAlarms, correctRejections, targets, nonTargets, accuracy: Math.round(((hitRate + rejectRate) / 2) * 100) }
}

/** Per item: how the response to it was judged, for the row of dots (null while the item is not scored). */
export function judgeItem(seq: readonly number[], n: number, i: number, press: boolean): 'hit' | 'miss' | 'false-alarm' | 'rejection' | null {
  if (i < n) return null
  const target = isTarget(seq, n, i)
  return target ? (press ? 'hit' : 'miss') : press ? 'false-alarm' : 'rejection'
}
