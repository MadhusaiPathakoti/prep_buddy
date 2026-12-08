// Best accuracy (0-100, higher is better) and finished-sessions counter for N-back, local to this browser (see scoreStore.ts).
import { createScoreStore } from './scoreStore'
import type { NBackN, NBackStimulus } from './nback'

const scores = createScoreStore('nback', { higherIsBetter: true })

export const getBestAccuracy = (n: NBackN, stimulus: NBackStimulus): number | null => scores.getBest(n, stimulus)

export const getSolvedCount = (): number => scores.getSolved()

/** Records a finished session. Returns true when its accuracy is a new best for that N and kind of item. */
export const recordSession = (n: NBackN, stimulus: NBackStimulus, accuracy: number): boolean => (accuracy > 0 ? scores.record(n, stimulus, accuracy) : false)
