import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import LearnShell, { LearnButton, LearnHeading } from '../../components/LearnShell'
import QuizRunner from '../../components/QuizRunner'
import { generatePythagoreanQuestions } from '../../lib/generators'
import { validateInteger } from '../../lib/validators'
import type { Question } from '../../lib/types'

const QUESTION_COUNTS = [10, 15, 20, 30]
const NUMBERS = Array.from({ length: 50 }, (_, i) => i + 1)

/** The triplets worth knowing by heart: the primitive ones (no common factor) and the multiples used most often. */
const PRIMITIVES: [number, number, number][] = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
  [20, 21, 29],
  [12, 35, 37],
  [9, 40, 41],
  [28, 45, 53],
  [11, 60, 61],
  [16, 63, 65],
  [33, 56, 65],
  [48, 55, 73],
  [13, 84, 85],
  [36, 77, 85],
  [39, 80, 89],
  [65, 72, 97],
]

export default function PythagoreanTriplets() {
  const [rangeFrom, setRangeFrom] = useState(1)
  const [rangeTo, setRangeTo] = useState(50)
  const [count, setCount] = useState(15)
  const [questions, setQuestions] = useState<Question[] | null>(null)
  const [sessionKey, setSessionKey] = useState(0)
  const [showLearn, setShowLearn] = useState(false)

  const poolSize = useMemo(
    () => generatePythagoreanQuestions(rangeFrom, rangeTo, Number.MAX_SAFE_INTEGER).length,
    [rangeFrom, rangeTo],
  )
  const canStart = poolSize > 0
  // every triplet the game can ask about with the chosen range, as (smallest, middle, largest)
  const inRange = useMemo(() => {
    const seen = new Set<string>()
    const out: [number, number, number][] = []
    for (let a = rangeFrom; a <= rangeTo; a++) {
      for (let b = a + 1; b < 500; b++) {
        const c = Math.sqrt(a * a + b * b)
        if (c >= 500) break
        if (Number.isInteger(c) && !seen.has(`${a},${b}`)) {
          seen.add(`${a},${b}`)
          out.push([a, b, c])
        }
      }
    }
    return out
  }, [rangeFrom, rangeTo])

  function changeFrom(value: number) {
    setRangeFrom(value)
    if (value > rangeTo) setRangeTo(value)
  }

  function changeTo(value: number) {
    setRangeTo(value)
    if (value < rangeFrom) setRangeFrom(value)
  }

  function generate() {
    return generatePythagoreanQuestions(rangeFrom, rangeTo, count)
  }

  function start() {
    setQuestions(generate())
    setSessionKey((k) => k + 1)
  }

  if (questions) {
    return (
      <QuizRunner
        key={sessionKey}
        replayWrong
        gameId="pythagorean-triplets"
        questions={questions}
        validate={validateInteger}
        onExit={() => setQuestions(null)}
        onRestart={() => {
          setQuestions(generate())
          setSessionKey((k) => k + 1)
        }}
      />
    )
  }

  if (showLearn) {
    return (
      <LearnShell
        title="Pythagorean Triplets"
        intro="Three whole numbers with a² + b² = c². Learn the families below, then spot the missing number in a blink."
        onDone={() => setShowLearn(false)}
      >
        <LearnHeading>Learn these first</LearnHeading>
        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {PRIMITIVES.map(([a, b, c]) => (
            <div key={`${a}-${b}`} className="rounded-xl bg-slate-50 dark:bg-slate-900/40 px-3 py-2.5 text-center font-mono text-sm font-bold text-slate-800 dark:text-slate-200">
              ({a}, {b}, {c})
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">
          These sixteen have no common factor. Every other triplet is one of them multiplied: (3, 4, 5) × 2 = (6, 8, 10), × 3 = (9, 12, 15), × 4 = (12, 16, 20) and so on.
        </p>

        <LearnHeading>Tricks</LearnHeading>
        <ul className="mt-2 list-disc space-y-2 pl-5 text-sm text-slate-600 dark:text-slate-300">
          <li>
            <strong>Odd number n</strong> as the smallest: (n, (n² − 1) ÷ 2, (n² + 1) ÷ 2). For 9: (81 − 1) ÷ 2 = 40 and (81 + 1) ÷ 2 = 41, so (9, 40, 41).
          </li>
          <li>
            <strong>Even number n</strong> as the smallest: (n, (n ÷ 2)² − 1, (n ÷ 2)² + 1). For 8: 4² = 16, so (8, 15, 17); for 12: 6² = 36, so (12, 35, 37).
          </li>
          <li>
            <strong>Missing hypotenuse:</strong> it is the largest, so it is bigger than both legs. Add the squares of the legs and take the root, or recognise the family: legs 5 and 12 give 13.
          </li>
          <li>
            <strong>Missing leg:</strong> divide the two known numbers by a common factor to see which family it is: (_, 24, 40) → ÷ 8 → (_, 3, 5) → the blank is 4 × 8 = 32.
          </li>
          <li>
            In every triplet one leg is a multiple of 3, one number is a multiple of 4 and one is a multiple of 5.
          </li>
        </ul>

        <LearnHeading>Your range: smallest number {rangeFrom} to {rangeTo} ({inRange.length} triplet{inRange.length === 1 ? '' : 's'})</LearnHeading>
        <div className="mt-3 grid max-h-80 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
          {inRange.map(([a, b, c]) => (
            <div key={`${a}-${b}`} className="rounded-lg bg-slate-50 dark:bg-slate-900/40 px-2 py-1.5 text-center font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
              ({a}, {b}, {c})
            </div>
          ))}
          {inRange.length === 0 && <p className="col-span-full text-sm text-slate-400">No triplets in this range. Widen it on the previous screen.</p>}
        </div>
        <p className="mt-4 text-xs text-slate-400 dark:text-slate-500">
          The full chapter, with the Euclid formula and worked examples, is in the{' '}
          <Link to="/study/math/pythagorean-triplets" className="font-semibold text-indigo-600 dark:text-indigo-400 underline">
            Formulae Book
          </Link>
          .
        </p>
      </LearnShell>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link to="/maths" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← Maths
      </Link>
      <div className="mt-2 flex items-start justify-between gap-3">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">Pythagorean Triplets</h1>
        <LearnButton onClick={() => setShowLearn(true)} />
      </div>
      <p className="mt-2 text-slate-500 dark:text-slate-400">
        One number in a triplet is missing, e.g. <span className="font-mono">(3, 4, _)</span> or{' '}
        <span className="font-mono">(_, 4, 5)</span> — figure out which position and fill in the blank. Pick a range
        for the smallest number in the triplet.
      </p>

      <div className="mt-8 rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
        <h2 className="font-semibold text-slate-800 dark:text-slate-200">Smallest number in the triplet</h2>
        <div className="mt-3 flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
            From
            <select
              value={rangeFrom}
              onChange={(e) => changeFrom(Number(e.target.value))}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 font-semibold text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-400"
            >
              {NUMBERS.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
            To
            <select
              value={rangeTo}
              onChange={(e) => changeTo(Number(e.target.value))}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 font-semibold text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-400"
            >
              {NUMBERS.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
        </div>

        <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">Number of questions</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {QUESTION_COUNTS.map((c) => (
            <button
              key={c}
              onClick={() => setCount(c)}
              disabled={c > poolSize}
              className={[
                'rounded-lg px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40',
                count === c ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200',
              ].join(' ')}
            >
              {c}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">
          {poolSize} triplet{poolSize === 1 ? '' : 's'} available with smallest number {rangeFrom}–{rangeTo}.
        </p>

        <button
          onClick={start}
          disabled={!canStart}
          className="mt-8 w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {canStart ? `Start · ${rangeFrom}–${rangeTo} · ${Math.min(count, poolSize)} questions` : 'No triplets in this range'}
        </button>
      </div>
    </div>
  )
}
