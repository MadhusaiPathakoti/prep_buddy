import { useState } from 'react'
import { Link } from 'react-router-dom'
import QuizRunner from '../../components/QuizRunner'
import { generateRatioQuestions, type RatioDifficulty } from '../../lib/generators'
import { validateDecimal } from '../../lib/validators'
import type { Question } from '../../lib/types'

const QUESTION_COUNTS = [10, 15, 20, 30]
const DEN_LIMIT = 100
const RANGE_PRESETS: [number, number][] = [
  [2, 10],
  [2, 20],
  [11, 19],
  [2, 30],
]
const INPUT_CLS =
  'w-24 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-center font-mono text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500'

export default function RatioPercent() {
  const [difficulty, setDifficulty] = useState<RatioDifficulty>('basic')
  const [minText, setMinText] = useState('2')
  const [maxText, setMaxText] = useState('20')
  const [numMinText, setNumMinText] = useState('1')
  const [numMaxText, setNumMaxText] = useState('')
  const [count, setCount] = useState(15)
  const [questions, setQuestions] = useState<Question[] | null>(null)
  const [sessionKey, setSessionKey] = useState(0)

  const parse = (t: string): number | null => (/^\d+$/.test(t.trim()) ? Number(t) : null)
  const lo = parse(minText)
  const hi = parse(maxText)
  const rangeError =
    lo === null || hi === null
      ? 'Enter whole numbers in both boxes.'
      : lo < 1 || hi > DEN_LIMIT
        ? `Use denominators from 1 to ${DEN_LIMIT}.`
        : hi < 2
          ? 'The largest denominator must be at least 2.'
          : lo > hi
            ? 'The smallest denominator cannot be above the largest.'
            : null
  // numerator range (n/d questions only): empty upper box = no limit
  const nLo = parse(numMinText)
  const nHi = numMaxText.trim() === '' ? Infinity : parse(numMaxText)
  const numError =
    difficulty !== 'advanced'
      ? null
      : nLo === null || nHi === null
        ? 'Enter whole numbers for the numerator range (leave the second box empty for no upper limit).'
        : nLo < 1
          ? 'The smallest numerator is 1.'
          : nLo > nHi
            ? 'The smallest numerator cannot be above the largest.'
            : null
  const poolSize = rangeError || numError || lo === null || hi === null ? 0 : generateRatioQuestions(hi, difficulty, 100000, lo, nLo ?? 1, nHi ?? Infinity).length
  const asked = Math.min(count, poolSize)

  function generate() {
    return generateRatioQuestions(hi as number, difficulty, count, lo as number, nLo ?? 1, nHi ?? Infinity)
  }

  function start() {
    if (rangeError || numError || poolSize === 0) return
    setQuestions(generate())
    setSessionKey((k) => k + 1)
  }

  if (questions) {
    return (
      <QuizRunner
        key={sessionKey}
        replayWrong
        gameId="ratios"
        questions={questions}
        validate={validateDecimal}
        inputMode="decimal"
        answerHint="0.00"
        onExit={() => setQuestions(null)}
        onRestart={() => {
          setQuestions(generate())
          setSessionKey((k) => k + 1)
        }}
      />
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link to="/maths" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← Maths
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Ratios to Percentage</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">
        Convert a fraction to a percentage, rounded to 2 decimals. e.g. 1/9 → <span className="font-mono">11.11</span>
      </p>

      <div className="mt-8 rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
        <h2 className="font-semibold text-slate-800 dark:text-slate-200">Difficulty</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            onClick={() => setDifficulty('basic')}
            className={[
              'rounded-lg px-4 py-2 text-sm font-semibold transition',
              difficulty === 'basic' ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200',
            ].join(' ')}
          >
            Basic (1/n)
          </button>
          <button
            onClick={() => setDifficulty('advanced')}
            className={[
              'rounded-lg px-4 py-2 text-sm font-semibold transition',
              difficulty === 'advanced' ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200',
            ].join(' ')}
          >
            Advanced (n/d)
          </button>
        </div>

        <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">Denominator range</h2>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            From
            <input
              type="text"
              inputMode="numeric"
              value={minText}
              onChange={(e) => setMinText(e.target.value.replace(/\D/g, '').slice(0, 3))}
              aria-label="Smallest denominator"
              className={INPUT_CLS}
            />
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            to
            <input
              type="text"
              inputMode="numeric"
              value={maxText}
              onChange={(e) => setMaxText(e.target.value.replace(/\D/g, '').slice(0, 3))}
              aria-label="Largest denominator"
              className={INPUT_CLS}
            />
          </label>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {RANGE_PRESETS.map(([a, b]) => {
            const on = lo === a && hi === b
            return (
              <button
                key={`${a}-${b}`}
                onClick={() => {
                  setMinText(String(a))
                  setMaxText(String(b))
                }}
                className={[
                  'rounded-lg px-3 py-1.5 text-xs font-semibold transition',
                  on ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200',
                ].join(' ')}
              >
                {a}–{b}
              </button>
            )
          })}
        </div>
        <p className={['mt-2 text-xs', rangeError ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400 dark:text-slate-500'].join(' ')}>
          {rangeError ??
            `Fractions whose denominator is from ${lo} to ${hi}${(lo as number) < 2 ? ' (1 counts as 2, since a fraction below 1 needs at least 2)' : ''}. ${poolSize} different question${poolSize === 1 ? '' : 's'} in this range${poolSize < count ? ', so the session will have ' + poolSize : ''}.`}
        </p>

        {difficulty === 'advanced' && (
          <>
            <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">Numerator range</h2>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                From
                <input
                  type="text"
                  inputMode="numeric"
                  value={numMinText}
                  onChange={(e) => setNumMinText(e.target.value.replace(/\D/g, '').slice(0, 3))}
                  aria-label="Smallest numerator"
                  className={INPUT_CLS}
                />
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                to
                <input
                  type="text"
                  inputMode="numeric"
                  value={numMaxText}
                  onChange={(e) => setNumMaxText(e.target.value.replace(/\D/g, '').slice(0, 3))}
                  placeholder="any"
                  aria-label="Largest numerator"
                  className={INPUT_CLS}
                />
              </label>
            </div>
            <p className={['mt-2 text-xs', numError ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400 dark:text-slate-500'].join(' ')}>
              {numError ?? 'Only fractions n/d with the numerator n in this range are asked, e.g. 3 to 5 gives 3/7, 4/9, 5/11 … (fractions stay below 1).'}
            </p>
          </>
        )}

        <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">Number of questions</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {QUESTION_COUNTS.map((c) => (
            <button
              key={c}
              onClick={() => setCount(c)}
              className={[
                'rounded-lg px-4 py-2 text-sm font-semibold transition',
                count === c ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200',
              ].join(' ')}
            >
              {c}
            </button>
          ))}
        </div>

        <button
          onClick={start}
          disabled={!!rangeError || !!numError || poolSize === 0}
          className="mt-8 w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Start · {asked} questions
        </button>
      </div>
    </div>
  )
}
