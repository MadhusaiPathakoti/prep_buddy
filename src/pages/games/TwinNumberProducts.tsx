import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import LearnShell, { LearnButton, LearnHeading } from '../../components/LearnShell'
import TwinProductQuizRunner from '../../components/TwinProductQuizRunner'
import { generateTwinProductQuestions, type TwinProductQuestion } from '../../lib/generators'

const QUESTION_COUNTS = [10, 15, 20, 30]
const NUMBERS = Array.from({ length: 99 }, (_, i) => i + 2) // 2..100

export default function TwinNumberProducts() {
  const [rangeFrom, setRangeFrom] = useState(2)
  const [rangeTo, setRangeTo] = useState(100)
  const [count, setCount] = useState(15)
  const [questions, setQuestions] = useState<TwinProductQuestion[] | null>(null)
  const [sessionKey, setSessionKey] = useState(0)
  const [showLearn, setShowLearn] = useState(false)

  const poolSize = useMemo(
    () => generateTwinProductQuestions(rangeFrom, rangeTo, Number.MAX_SAFE_INTEGER).length,
    [rangeFrom, rangeTo],
  )
  const canStart = poolSize > 0

  function changeFrom(value: number) {
    setRangeFrom(value)
    if (value > rangeTo) setRangeTo(value)
  }

  function changeTo(value: number) {
    setRangeTo(value)
    if (value < rangeFrom) setRangeFrom(value)
  }

  function generate() {
    return generateTwinProductQuestions(rangeFrom, rangeTo, count)
  }

  function start() {
    setQuestions(generate())
    setSessionKey((k) => k + 1)
  }

  if (questions) {
    return (
      <TwinProductQuizRunner
        key={sessionKey}
        gameId="twin-number-products"
        questions={questions}
        onExit={() => setQuestions(null)}
        onRestart={() => {
          setQuestions(generate())
          setSessionKey((k) => k + 1)
        }}
      />
    )
  }

  if (showLearn) {
    const rows = Array.from({ length: rangeTo - rangeFrom + 1 }, (_, i) => rangeFrom + i)
    return (
      <LearnShell
        title="Twin Number Products"
        intro="The product of two consecutive numbers, n × (n + 1). Know them well enough to go from the product back to the pair."
        onDone={() => setShowLearn(false)}
      >
        <LearnHeading>Tricks</LearnHeading>
        <ul className="mt-2 list-disc space-y-2 pl-5 text-sm text-slate-600 dark:text-slate-300">
          <li>
            <strong>Product from the pair:</strong> n × (n + 1) = n² + n. For 12 × 13: 144 + 12 = 156. Or take the square of the smaller number and add the number itself.
          </li>
          <li>
            <strong>Pair from the product:</strong> the product sits between two squares: n² &lt; n(n + 1) &lt; (n + 1)². Take the square root, round down, and that is the starting number. For 156: √156 is about 12.5, so 12 × 13.
          </li>
          <li>
            <strong>Last digit:</strong> a twin product always ends in <strong>0, 2 or 6</strong> (never 4 or 8), and it is always even. Product ending 6: the smaller number ends in 2 or 7 (2 × 3, 7 × 8). Ending 2: it ends in 1, 3, 6 or 8. Ending 0: it ends in 0, 4, 5 or 9.
          </li>
          <li>
            <strong>Check by differences:</strong> consecutive products rise by 2(n + 1): 56 → 72 is +16 = 2 × 8, then 72 → 90 is +18 = 2 × 9.
          </li>
          <li>
            Useful for factorising and for quadratic equations: x² + x − 156 = 0 has roots 12 and −13 because 12 × 13 = 156.
          </li>
        </ul>

        <LearnHeading>
          Your range: {rangeFrom} to {rangeTo} ({rows.length} product{rows.length === 1 ? '' : 's'})
        </LearnHeading>
        <div className="mt-3 grid max-h-96 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
          {rows.map((n) => (
            <div key={n} className="rounded-lg bg-slate-50 dark:bg-slate-900/40 px-2 py-1.5 text-center font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
              {n} × {n + 1} = <span className="text-indigo-600 dark:text-indigo-400">{n * (n + 1)}</span>
            </div>
          ))}
        </div>
      </LearnShell>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link to="/maths" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← Maths
      </Link>
      <div className="mt-2 flex items-start justify-between gap-3">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">Twin Number Products</h1>
        <LearnButton onClick={() => setShowLearn(true)} />
      </div>
      <p className="mt-2 text-slate-500 dark:text-slate-400">
        Products of consecutive numbers, e.g. <span className="font-mono">4 × 5 = 20</span>. Some questions give both
        numbers and ask for the product; others give only the product, e.g. <span className="font-mono">_ × _ = 56</span>,
        and ask for the starting number.
      </p>

      <div className="mt-8 rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
        <h2 className="font-semibold text-slate-800 dark:text-slate-200">Starting number range</h2>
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
          {poolSize} question{poolSize === 1 ? '' : 's'} available with starting number {rangeFrom}–{rangeTo}.
        </p>

        <button
          onClick={start}
          disabled={!canStart}
          className="mt-8 w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {canStart ? `Start · ${rangeFrom}–${rangeTo} · ${Math.min(count, poolSize)} questions` : 'No questions in this range'}
        </button>
      </div>
    </div>
  )
}
