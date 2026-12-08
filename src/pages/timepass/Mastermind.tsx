import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import HowToPlay from '../../components/timepass/HowToPlay'
import MastermindDemo from '../../components/timepass/demos/MastermindDemo'
import { CONFIGS, MASTERMIND_LEVELS, MASTERMIND_LEVEL_LABEL, PEG_CLASSES, feedback, firstConflict, randomSecret, type Feedback, type MastermindLevel, type PastGuess } from '../../lib/timepass/mastermind'
import { getBestGuesses, recordCracked } from '../../lib/timepass/mastermindStore'

const LEVEL_HINT: Record<MastermindLevel, string> = {
  easy: '4 pegs, 6 numbers, none repeat',
  medium: '4 pegs, 6 numbers, repeats allowed',
  hard: '5 pegs, 8 numbers, repeats allowed',
}

export default function Mastermind() {
  const [level, setLevel] = useState<MastermindLevel | null>(null)
  const [round, setRound] = useState(0)
  const [pick, setPick] = useState<MastermindLevel>('easy')

  // `round` makes every Start a fresh game, even at the same level
  if (level) return <Game key={round} level={level} onExit={() => setLevel(null)} />

  const cfg = CONFIGS[pick]
  const best = getBestGuesses(cfg.length, pick)
  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <Link to="/timepass" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← Timepass
      </Link>
      <h1 className="mb-1 mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Mastermind</h1>
      <p className="mb-4 text-slate-500 dark:text-slate-400">Crack the secret code. Every guess tells you how close you are, and careful deduction beats lucky guessing.</p>

      <div className="mb-6">
        <h2 className="mb-2 font-bold text-slate-900 dark:text-slate-100">Watch a sample play</h2>
        <MastermindDemo />
      </div>

      <div className="mb-6 rounded-3xl bg-white p-5 text-sm text-slate-600 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700">
        <h2 className="mb-2 font-bold text-slate-900 dark:text-slate-100">How to play</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>The computer hides a code of numbered pegs. Fill a row with your guess and submit it.</li>
          <li className="flex flex-wrap items-center gap-x-1">
            <span className="inline-block h-3 w-3 rounded-full bg-slate-900 ring-1 ring-slate-400 dark:bg-black dark:ring-slate-300" aria-hidden="true" /> <b>black</b> = right number in the right place.
          </li>
          <li className="flex flex-wrap items-center gap-x-1">
            <span className="inline-block h-3 w-3 rounded-full bg-white ring-1 ring-slate-400" aria-hidden="true" /> <b>white</b> = a right number, but in the wrong place. The pegs are not in any particular order.
          </li>
          <li>Use the feedback from every earlier row to rule codes out. Crack it before you run out of rows.</li>
        </ul>
      </div>

      <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">Difficulty</h2>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {MASTERMIND_LEVELS.map((l) => (
            <button
              key={l}
              onClick={() => setPick(l)}
              className={`rounded-2xl px-3 py-3 text-center transition ${
                pick === l ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600'
              }`}
            >
              <span className="block text-lg font-bold">{MASTERMIND_LEVEL_LABEL[l]}</span>
              <span className={`text-xs ${pick === l ? 'text-indigo-100' : 'text-slate-400 dark:text-slate-400'}`}>{LEVEL_HINT[l]}</span>
            </button>
          ))}
        </div>
        <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
          {cfg.maxGuesses} guesses. {best !== null ? `Your best here: ${best} ${best === 1 ? 'guess' : 'guesses'}.` : 'No best score here yet.'}
        </p>
        <button
          onClick={() => {
            setRound((r) => r + 1)
            setLevel(pick)
          }}
          className="mt-4 w-full rounded-2xl bg-indigo-600 py-3 text-lg font-bold text-white transition hover:bg-indigo-700">
          Start
        </button>
      </div>
    </div>
  )
}

function Peg({ n, size = 'h-8 w-8 text-base sm:h-10 sm:w-10 sm:text-lg', onClick, label }: { n: number; size?: string; onClick?: () => void; label?: string }) {
  const cls = `flex ${size} shrink-0 items-center justify-center rounded-full font-bold shadow-sm ${PEG_CLASSES[n - 1]}`
  return onClick ? (
    <button onClick={onClick} aria-label={label ?? `Peg ${n}`} className={`${cls} transition hover:scale-105`}>
      {n}
    </button>
  ) : (
    <span className={cls} aria-label={label ?? `Peg ${n}`}>
      {n}
    </span>
  )
}

function Score({ fb, length }: { fb: Feedback | null; length: number }) {
  const dots = Array.from({ length }, (_, i) => (fb === null ? 'none' : i < fb.black ? 'black' : i < fb.black + fb.white ? 'white' : 'none'))
  return (
    <span className={`grid shrink-0 gap-1 ${length === 4 ? 'w-[1.6rem] grid-cols-2' : 'w-[3.4rem] grid-cols-3'}`} role="img" aria-label={fb ? `${fb.black} right place, ${fb.white} wrong place` : 'no score yet'}>
      {dots.map((d, i) => (
        <span
          key={i}
          className={`h-2.5 w-2.5 rounded-full ${d === 'black' ? 'bg-slate-900 ring-1 ring-slate-500 dark:bg-black dark:ring-slate-300' : d === 'white' ? 'bg-white ring-1 ring-slate-400' : 'ring-1 ring-slate-300 dark:ring-slate-600'}`}
        />
      ))}
    </span>
  )
}

function Game({ level, onExit }: { level: MastermindLevel; onExit: () => void }) {
  const cfg = CONFIGS[level]
  const secret = useMemo(() => randomSecret(cfg), [cfg])
  const [guesses, setGuesses] = useState<PastGuess[]>([])
  const [slots, setSlots] = useState<number[]>(() => new Array(cfg.length).fill(0))
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing')
  const [revealed, setRevealed] = useState<Record<number, number>>({})
  const [check, setCheck] = useState(false)
  const [newBest, setNewBest] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)

  const full = slots.every((v) => v !== 0)
  const playing = status === 'playing'

  const addPeg = useCallback(
    (n: number) => {
      if (!playing) return
      setSlots((s) => {
        const at = s.indexOf(0)
        if (at === -1 || (!cfg.repeats && s.includes(n))) return s
        const next = s.slice()
        next[at] = n
        return next
      })
    },
    [playing, cfg.repeats],
  )
  const clearSlot = useCallback(
    (i: number) => {
      if (!playing) return
      setSlots((s) => {
        const next = s.slice()
        next[i] = 0
        return next
      })
    },
    [playing],
  )
  const backspace = useCallback(() => {
    if (!playing) return
    setSlots((s) => {
      const last = s.map((v) => v !== 0).lastIndexOf(true)
      if (last === -1) return s
      const next = s.slice()
      next[last] = 0
      return next
    })
  }, [playing])

  const submit = useCallback(() => {
    if (!playing || !full) return
    const fb = feedback(secret, slots)
    const next = [...guesses, { guess: slots, fb }]
    setGuesses(next)
    setSlots(new Array(cfg.length).fill(0))
    if (fb.black === cfg.length) {
      setStatus('won')
      setNewBest(recordCracked(cfg.length, level, next.length))
    } else if (next.length >= cfg.maxGuesses) {
      setStatus('lost')
    }
  }, [playing, full, secret, slots, guesses, cfg, level])

  const hint = () => {
    if (!playing) return
    const open = secret.map((_, i) => i).filter((i) => revealed[i] === undefined)
    if (open.length === 0) return
    const at = open[Math.floor(Math.random() * open.length)]
    setRevealed((r) => ({ ...r, [at]: secret[at] }))
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (helpOpen || e.ctrlKey || e.metaKey || e.altKey) return
      if (/^[1-9]$/.test(e.key) && Number(e.key) <= cfg.symbols) addPeg(Number(e.key))
      else if (e.key === 'Backspace') backspace()
      else if (e.key === 'Enter') submit()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [cfg.symbols, addPeg, backspace, submit, helpOpen])

  const conflict = check && full && playing ? firstConflict(slots, guesses) : null
  const hintsUsed = Object.keys(revealed).length

  return (
    <div className="mx-auto max-w-xl px-4 py-6">
      <div className="flex items-center justify-between">
        <button onClick={onExit} className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
          ← Mastermind menu
        </button>
        <span className="flex items-center gap-3">
          <HowToPlay title="How to play Mastermind" onOpenChange={setHelpOpen}>
            <MastermindDemo />
          </HowToPlay>
          <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">{MASTERMIND_LEVEL_LABEL[level]}</span>
        </span>
      </div>

      <div className="mb-3 mt-3 flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
        <span>
          Guess <b className="text-slate-700 dark:text-slate-200">{Math.min(guesses.length + (playing ? 1 : 0), cfg.maxGuesses)}</b> of {cfg.maxGuesses}
        </span>
        <span>
          Hints <b className="text-slate-700 dark:text-slate-200">{hintsUsed}</b>
        </span>
      </div>

      {hintsUsed > 0 && (
        <p className="mb-3 flex flex-wrap items-center gap-2 rounded-2xl bg-white px-4 py-2 text-sm text-slate-600 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700">
          Revealed:
          {Object.entries(revealed)
            .sort((a, b) => Number(a[0]) - Number(b[0]))
            .map(([pos, n]) => (
              <span key={pos} className="inline-flex items-center gap-1">
                place {Number(pos) + 1} <Peg n={n} size="h-6 w-6 text-xs" />
              </span>
            ))}
        </p>
      )}

      <div className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
        <ol className="space-y-2">
          {Array.from({ length: cfg.maxGuesses }, (_, row) => {
            const past = guesses[row]
            const isCurrent = playing && row === guesses.length
            return (
              <li key={row} className={`flex items-center gap-2 rounded-2xl px-1.5 py-1 sm:gap-3 sm:px-2 ${isCurrent ? 'bg-indigo-50 ring-1 ring-indigo-200 dark:bg-indigo-500/10 dark:ring-indigo-500/30' : ''}`}>
                <span className="w-5 text-right text-xs font-semibold text-slate-400 dark:text-slate-500">{row + 1}</span>
                <span className="flex flex-1 items-center gap-1.5 sm:gap-2">
                  {Array.from({ length: cfg.length }, (_, i) => {
                    if (past) return <Peg key={i} n={past.guess[i]} />
                    if (isCurrent) {
                      return slots[i] !== 0 ? (
                        <Peg key={i} n={slots[i]} onClick={() => clearSlot(i)} label={`Peg ${slots[i]}, tap to remove`} />
                      ) : (
                        <span key={i} className="h-8 w-8 shrink-0 rounded-full border-2 border-dashed border-indigo-300 sm:h-10 sm:w-10 dark:border-indigo-500/50" aria-label="empty slot" />
                      )
                    }
                    return <span key={i} className="h-8 w-8 shrink-0 rounded-full border border-slate-200 sm:h-10 sm:w-10 dark:border-slate-700" />
                  })}
                </span>
                <Score fb={past ? past.fb : null} length={cfg.length} />
              </li>
            )
          })}
        </ol>
      </div>

      {status !== 'playing' ? (
        <div
          className={`mx-auto mt-5 rounded-3xl p-6 text-center ring-1 ${
            status === 'won' ? 'bg-emerald-50 ring-emerald-200 dark:bg-emerald-500/10 dark:ring-emerald-500/30' : 'bg-rose-50 ring-rose-200 dark:bg-rose-500/10 dark:ring-rose-500/30'
          }`}
        >
          <p className={`text-2xl font-extrabold ${status === 'won' ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}`}>
            {status === 'won' ? `Code cracked in ${guesses.length} ${guesses.length === 1 ? 'guess' : 'guesses'}! 🎉` : 'Out of guesses'}
          </p>
          {status === 'lost' && <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">The code was:</p>}
          <div className="mt-2 flex justify-center gap-2">
            {secret.map((n, i) => (
              <Peg key={i} n={n} />
            ))}
          </div>
          {status === 'won' && (
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              {hintsUsed} {hintsUsed === 1 ? 'hint' : 'hints'} used{newBest ? ' · ' : ''}
              {newBest && <span className="font-semibold text-amber-600 dark:text-amber-400">New best for {MASTERMIND_LEVEL_LABEL[level]}!</span>}
            </p>
          )}
          <button onClick={onExit} className="mt-4 rounded-2xl bg-indigo-600 px-6 py-2.5 font-bold text-white hover:bg-indigo-700">
            Play again
          </button>
        </div>
      ) : (
        <div className="mt-4">
          {conflict !== null && conflict >= 0 && (
            <p className="mb-3 rounded-2xl bg-amber-50 px-4 py-2 text-center text-sm text-amber-800 ring-1 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-200 dark:ring-amber-500/30">
              {`This can't be the code: guess ${conflict + 1} would not have scored like that.`}
            </p>
          )}
          {check && full && conflict === -1 && (
            <p className="mb-3 rounded-2xl bg-emerald-50 px-4 py-2 text-center text-sm text-emerald-800 ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-200 dark:ring-emerald-500/30">
              This could be the code: it agrees with every score so far.
            </p>
          )}
          <div className="flex flex-wrap justify-center gap-2">
            {Array.from({ length: cfg.symbols }, (_, i) => i + 1).map((n) => (
              <Peg key={n} n={n} size="h-11 w-11 text-xl" onClick={!cfg.repeats && slots.includes(n) ? undefined : () => addPeg(n)} label={`Add ${n}`} />
            ))}
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-sm font-semibold">
            <button onClick={backspace} className="rounded-xl bg-white py-2.5 text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700 dark:hover:bg-slate-700">
              ⌫ Undo peg
            </button>
            <button onClick={hint} className="rounded-xl bg-white py-2.5 text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700 dark:hover:bg-slate-700">
              💡 Hint
            </button>
            <button
              onClick={() => setCheck((c) => !c)}
              aria-pressed={check}
              className={`rounded-xl py-2.5 ring-1 ${check ? 'bg-indigo-600 text-white ring-indigo-600' : 'bg-white text-slate-700 ring-slate-200 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700 dark:hover:bg-slate-700'}`}
            >
              ✓ Check {check ? 'on' : 'off'}
            </button>
          </div>
          <button
            onClick={submit}
            disabled={!full}
            className="mt-3 w-full rounded-2xl bg-indigo-600 py-3 text-lg font-bold text-white transition hover:bg-indigo-700 disabled:opacity-40"
          >
            Submit guess
          </button>
          <p className="mt-3 text-center text-xs text-slate-400 dark:text-slate-500">
            Keys: 1–{cfg.symbols} add a peg · Backspace removes · Enter submits. &quot;Check&quot; warns when a guess contradicts earlier scores.
          </p>
        </div>
      )}
    </div>
  )
}
