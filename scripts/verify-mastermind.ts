// Verification harness for the Mastermind engine.  Run:  npx tsx scripts/verify-mastermind.ts
// Checks the feedback function against an independent definition (black = exact matches; black + white = sum over symbols of
// min(count in secret, count in guess)) on every pair of codes for the small config and on random pairs for the big one, checks known
// examples, secrets respect the config, the consistency check is exactly "could be the code", and that a player who always guesses a
// code consistent with the feedback so far finishes inside each level's guess limit.
import { CONFIGS, MASTERMIND_LEVELS, allCodes, feedback, firstConflict, randomSecret, type MastermindConfig, type PastGuess } from '../src/lib/timepass/mastermind'
import { seededRng } from '../src/lib/timepass/sudoku'

let failures = 0
const fail = (msg: string) => {
  failures++
  if (failures <= 25) console.error('FAIL', msg)
}

/** Independent definition of the score. */
function reference(secret: number[], guess: number[], symbols: number) {
  let black = 0
  for (let i = 0; i < secret.length; i++) if (secret[i] === guess[i]) black++
  let common = 0
  for (let s = 1; s <= symbols; s++) common += Math.min(secret.filter((x) => x === s).length, guess.filter((x) => x === s).length)
  return { black, white: common - black }
}

// known examples
const eq = (a: { black: number; white: number }, b: { black: number; white: number }) => a.black === b.black && a.white === b.white
if (!eq(feedback([1, 2, 3, 4], [1, 2, 3, 4]), { black: 4, white: 0 })) fail('exact match')
if (!eq(feedback([1, 2, 3, 4], [4, 3, 2, 1]), { black: 0, white: 4 })) fail('full reversal')
if (!eq(feedback([1, 1, 2, 3], [1, 2, 1, 1]), { black: 1, white: 2 })) fail('repeated pegs must be counted once each: got ' + JSON.stringify(feedback([1, 1, 2, 3], [1, 2, 1, 1])))
if (!eq(feedback([1, 2, 3, 4], [5, 5, 5, 5]), { black: 0, white: 0 })) fail('nothing in common')
if (!eq(feedback([1, 2, 3, 4], [1, 1, 1, 1]), { black: 1, white: 0 })) fail('one 1 in the secret scores a single black')
if (!eq(feedback([2, 2, 2, 2], [2, 1, 1, 1]), { black: 1, white: 0 })) fail('extra guess pegs of a used symbol score nothing')

// every pair on the small config (1296 x 1296)
const medium = allCodes(CONFIGS.medium)
if (medium.length !== 1296) fail(`medium has ${medium.length} codes, expected 1296`)
if (allCodes(CONFIGS.easy).length !== 360) fail(`easy has ${allCodes(CONFIGS.easy).length} codes, expected 360`)
if (allCodes(CONFIGS.hard).length !== 32768) fail(`hard has ${allCodes(CONFIGS.hard).length} codes, expected 32768`)
for (const s of medium) {
  for (const g of medium) {
    const a = feedback(s, g)
    const b = reference(s, g, 6)
    if (!eq(a, b)) {
      fail(`feedback(${s}, ${g}) = ${JSON.stringify(a)}, reference ${JSON.stringify(b)}`)
      break
    }
    // symmetric
    const c = feedback(g, s)
    if (!eq(a, c)) {
      fail(`feedback is not symmetric for ${s} / ${g}`)
      break
    }
  }
}
const rng = seededRng(99)
const hard = CONFIGS.hard
for (let i = 0; i < 20000; i++) {
  const s = randomSecret(hard, rng)
  const g = randomSecret(hard, rng)
  if (!eq(feedback(s, g), reference(s, g, 8))) fail(`hard feedback mismatch ${s} / ${g}`)
}

// secrets respect each config
for (const level of MASTERMIND_LEVELS) {
  const cfg: MastermindConfig = CONFIGS[level]
  const r = seededRng(7)
  for (let i = 0; i < 2000; i++) {
    const s = randomSecret(cfg, r)
    if (s.length !== cfg.length) fail(`${level}: secret length ${s.length}`)
    if (s.some((v) => !Number.isInteger(v) || v < 1 || v > cfg.symbols)) fail(`${level}: symbol out of range in ${s}`)
    if (!cfg.repeats && new Set(s).size !== s.length) fail(`${level}: repeated symbol in ${s} though repeats are off`)
  }
  // the secrets cover the whole space reasonably (no symbol is never used in any position)
  const seen = Array.from({ length: cfg.length }, () => new Set<number>())
  for (let i = 0; i < 3000; i++) randomSecret(cfg, r).forEach((v, p) => seen[p].add(v))
  if (seen.some((set) => set.size !== cfg.symbols)) fail(`${level}: some position never gets some symbol`)
}

// consistency check == "could be the secret"
{
  const cfg = CONFIGS.medium
  const codes = allCodes(cfg)
  const r = seededRng(5)
  for (let t = 0; t < 40; t++) {
    const secret = randomSecret(cfg, r)
    const history: PastGuess[] = []
    for (let k = 0; k < 3; k++) {
      const g = randomSecret(cfg, r)
      history.push({ guess: g, fb: feedback(secret, g) })
    }
    for (const c of codes) {
      const conflict = firstConflict(c, history)
      const couldBe = history.every((h) => eq(feedback(c, h.guess), h.fb))
      if ((conflict === -1) !== couldBe) {
        fail(`firstConflict disagrees for candidate ${c}`)
        break
      }
    }
    if (firstConflict(secret, history) !== -1) fail('the real secret must always be consistent')
  }
}

// a "play a consistent guess every time" strategy must finish inside the guess limit on every level
const worst: Record<string, number> = {}
const total: Record<string, number> = {}
const GAMES = 120
for (const level of MASTERMIND_LEVELS) {
  const cfg = CONFIGS[level]
  const codes = allCodes(cfg)
  const r = seededRng(2024)
  worst[level] = 0
  total[level] = 0
  for (let g = 0; g < GAMES; g++) {
    const secret = randomSecret(cfg, r)
    let pool = codes
    const history: PastGuess[] = []
    let guesses = 0
    for (;;) {
      const guess = pool[Math.floor(r() * pool.length)]
      guesses++
      const fb = feedback(secret, guess)
      history.push({ guess, fb })
      if (fb.black === cfg.length) break
      pool = pool.filter((c) => {
        const x = feedback(c, guess)
        return x.black === fb.black && x.white === fb.white
      })
      if (pool.length === 0) {
        fail(`${level}: candidate pool emptied for secret ${secret}`)
        break
      }
      if (guesses > 40) {
        fail(`${level}: did not converge`)
        break
      }
    }
    worst[level] = Math.max(worst[level], guesses)
    total[level] += guesses
    if (guesses > cfg.maxGuesses) fail(`${level}: consistent-guess strategy needed ${guesses} guesses, limit ${cfg.maxGuesses}`)
  }
}

console.log(
  'consistent-guess strategy (average / worst guesses, limit):',
  Object.fromEntries(MASTERMIND_LEVELS.map((l) => [l, `${(total[l] / GAMES).toFixed(1)} / ${worst[l]}, limit ${CONFIGS[l].maxGuesses}`])),
)
if (failures) {
  console.error(`${failures} failure(s)`)
  process.exit(1)
}
console.log('OK: mastermind engine verified')
