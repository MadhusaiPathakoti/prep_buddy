import { useState } from 'react'
import { Link } from 'react-router-dom'
import QuizRunner from '../../components/QuizRunner'
import { generateRatioQuestions, type RatioDifficulty } from '../../lib/generators'
import { validateDecimal } from '../../lib/validators'
import type { Question } from '../../lib/types'

const QUESTION_COUNTS = [10, 15, 20, 30]
const MAX_DENOMINATORS = [10, 15, 20, 30]

export default function RatioPercent() {
  const [difficulty, setDifficulty] = useState<RatioDifficulty>('basic')
  const [maxDenominator, setMaxDenominator] = useState(20)
  const [count, setCount] = useState(15)
  const [questions, setQuestions] = useState<Question[] | null>(null)
  const [sessionKey, setSessionKey] = useState(0)

  function generate() {
    return generateRatioQuestions(maxDenominator, difficulty, count)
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

        <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">Denominators up to</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {MAX_DENOMINATORS.map((d) => (
            <button
              key={d}
              onClick={() => setMaxDenominator(d)}
              className={[
                'rounded-lg px-4 py-2 text-sm font-semibold transition',
                maxDenominator === d ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200',
              ].join(' ')}
            >
              {d}
            </button>
          ))}
        </div>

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
          className="mt-8 w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99]"
        >
          Start · {count} questions
        </button>
      </div>
    </div>
  )
}
