import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import QuizRunner from '../../components/QuizRunner'
import { generatePercentDegreeQuestions, getPercentDegreeConversions, type PercentDegreeDirection, type PercentDegreeRange } from '../../lib/generators'
import { validateDecimal } from '../../lib/validators'
import type { Question } from '../../lib/types'

const QUESTION_COUNTS = [10, 15, 20, 30]

const DIRECTIONS: { id: PercentDegreeDirection; label: string }[] = [
  { id: 'percent-to-degree', label: 'Percentage → Degree' },
  { id: 'degree-to-percent', label: 'Degree → Percentage' },
  { id: 'mixed', label: 'Mixed' },
]

/** Every conversion the game can ask about — the same pool generatePercentDegreeQuestions draws from. */
const CONVERSIONS = getPercentDegreeConversions()

type RangeBy = PercentDegreeRange['by']

const RANGE_BY: { id: RangeBy; label: string; unit: string }[] = [
  { id: 'percent', label: 'Percentage', unit: '%' },
  { id: 'degrees', label: 'Degrees', unit: '°' },
]

/** Quick ranges; '' means no limit on that side. */
const PRESETS: Record<RangeBy, { label: string; from: string; to: string }[]> = {
  percent: [
    { label: 'All', from: '', to: '' },
    { label: '1 to 10', from: '1', to: '10' },
    { label: '5 to 50', from: '5', to: '50' },
    { label: '10 to 25', from: '10', to: '25' },
    { label: '25 to 50', from: '25', to: '50' },
    { label: '50 to 100', from: '50', to: '100' },
  ],
  degrees: [
    { label: 'All', from: '', to: '' },
    { label: '1 to 36', from: '1', to: '36' },
    { label: '36 to 90', from: '36', to: '90' },
    { label: '90 to 180', from: '90', to: '180' },
    { label: '180 to 360', from: '180', to: '360' },
  ],
}

/** A number typed into a limit box: null when empty (no limit), NaN when it is not a plain non-negative number. */
const limitOf = (text: string): number | null => {
  const t = text.trim()
  if (t === '') return null
  return /^\d+(\.\d+)?$/.test(t) ? Number(t) : NaN
}

const trim2 = (n: number) => String(Math.round(n * 100) / 100)

export default function PercentDegree() {
  const [direction, setDirection] = useState<PercentDegreeDirection>('mixed')
  const [count, setCount] = useState(15)
  const [questions, setQuestions] = useState<Question[] | null>(null)
  const [sessionKey, setSessionKey] = useState(0)
  const [showLearn, setShowLearn] = useState(false)
  const [rangeBy, setRangeBy] = useState<RangeBy>('percent')
  const [fromText, setFromText] = useState('')
  const [toText, setToText] = useState('')

  const from = limitOf(fromText)
  const to = limitOf(toText)
  const rangeError =
    Number.isNaN(from) || Number.isNaN(to) ? 'Type plain numbers like 5 and 50, or leave a box empty.' : from !== null && to !== null && from > to ? 'The first number must not be bigger than the second.' : null
  const range: PercentDegreeRange | undefined = rangeError ? undefined : { by: rangeBy, from, to }

  const poolSize = useMemo(
    () => (rangeError ? 0 : generatePercentDegreeQuestions(direction, Number.MAX_SAFE_INTEGER, { by: rangeBy, from, to }).length),
    [direction, rangeBy, from, to, rangeError],
  )
  const canStart = poolSize > 0
  const unit = RANGE_BY.find((r) => r.id === rangeBy)?.unit ?? ''
  const otherUnit = rangeBy === 'percent' ? '°' : '%'
  const convert = (n: number) => (rangeBy === 'percent' ? n * 3.6 : n / 3.6)
  const limited = !rangeError && (from !== null || to !== null)

  function generate() {
    return generatePercentDegreeQuestions(direction, count, range)
  }

  function applyPreset(p: { from: string; to: string }) {
    setFromText(p.from)
    setToText(p.to)
  }

  function changeRangeBy(by: RangeBy) {
    if (by === rangeBy) return
    setRangeBy(by)
    setFromText('')
    setToText('')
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
        gameId="percent-degree"
        questions={questions}
        validate={validateDecimal}
        inputMode="decimal"
        answerHint="e.g. 3.6"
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
      <div className="mx-auto max-w-2xl px-4 py-10">
        <Link to="/maths" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
          ← Maths
        </Link>
        <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Percentage ↔ Degree</h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">Every conversion the game can ask about. Learn these, then practice.</p>

        <div className="mt-8 rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {CONVERSIONS.map((c) => (
              <div key={c.percentLabel} className="rounded-xl bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-center">
                <div className="font-mono text-sm font-bold text-slate-800 dark:text-slate-200">{c.percentLabel}%</div>
                <div className="text-xs text-slate-300 dark:text-slate-600">=</div>
                <div className="font-mono text-sm font-bold text-indigo-600 dark:text-indigo-400">{c.degreesLabel}°</div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-slate-400 dark:text-slate-500">
            42° and 48° are the odd ones out: 42° = 11⅔% and 48° = 13⅓%, which are not whole numbers. When the question gives the degrees, type the percentage to
            2 decimals (11.67 or 13.33).
          </p>

          <button
            onClick={() => setShowLearn(false)}
            className="mt-8 w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99]"
          >
            Done · Start practicing
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link to="/maths" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← Maths
      </Link>
      <div className="mt-2 flex items-start justify-between gap-3">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">Percentage ↔ Degree</h1>
        <button
          onClick={() => setShowLearn(true)}
          className="shrink-0 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 px-3 py-1.5 text-sm font-semibold text-indigo-600 dark:text-indigo-400 transition hover:bg-indigo-100"
        >
          📖 Learn
        </button>
      </div>
      <p className="mt-2 text-slate-500 dark:text-slate-400">
        A full circle is 360° = 100%, so 1% = 3.6°. Convert between the two, e.g.{' '}
        <span className="font-mono">10% = 36°</span> or <span className="font-mono">108° = 30%</span> — handy for
        pie-chart data interpretation questions. Includes 42° = 11⅔% and 48° = 13⅓% (type those to 2 decimals).
      </p>

      <div className="mt-8 rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
        <h2 className="font-semibold text-slate-800 dark:text-slate-200">Direction</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {DIRECTIONS.map((d) => (
            <button
              key={d.id}
              onClick={() => setDirection(d.id)}
              className={[
                'rounded-lg px-4 py-2 text-sm font-semibold transition',
                direction === d.id ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200',
              ].join(' ')}
            >
              {d.label}
            </button>
          ))}
        </div>

        <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">Range</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Only conversions inside this range are asked, e.g. 1 to 10 or 5 to 50. With a range set, every whole and half percentage in it is asked (1 to 10 includes 4%, 7%, 8.5% …). Leave a box empty for no limit.</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-sm text-slate-600 dark:text-slate-300">Range of the</span>
          {RANGE_BY.map((r) => (
            <button
              key={r.id}
              onClick={() => changeRangeBy(r.id)}
              aria-pressed={rangeBy === r.id}
              className={[
                'rounded-lg px-4 py-2 text-sm font-semibold transition',
                rangeBy === r.id ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200',
              ].join(' ')}
            >
              {r.label}
            </button>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
          <label className="flex items-center gap-2">
            From
            <input
              value={fromText}
              onChange={(e) => setFromText(e.target.value.replace(/[^0-9.]/g, '').slice(0, 6))}
              inputMode="decimal"
              placeholder="any"
              aria-label={`Range from, in ${rangeBy === 'percent' ? 'percent' : 'degrees'}`}
              className="w-24 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-center font-semibold text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-400"
            />
          </label>
          <label className="flex items-center gap-2">
            to
            <input
              value={toText}
              onChange={(e) => setToText(e.target.value.replace(/[^0-9.]/g, '').slice(0, 6))}
              inputMode="decimal"
              placeholder="any"
              aria-label={`Range to, in ${rangeBy === 'percent' ? 'percent' : 'degrees'}`}
              className="w-24 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-center font-semibold text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-400"
            />
          </label>
          <span className="font-mono font-bold">{unit}</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {PRESETS[rangeBy].map((p) => (
            <button
              key={p.label}
              onClick={() => applyPreset(p)}
              className={[
                'rounded-lg px-3 py-1.5 text-sm font-semibold transition',
                fromText === p.from && toText === p.to ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200',
              ].join(' ')}
            >
              {p.label}
            </button>
          ))}
        </div>
        {limited && (
          <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">
            {from !== null ? trim2(from) : 'any'}
            {unit} to {to !== null ? trim2(to) : 'any'}
            {unit} is {from !== null ? trim2(convert(from)) : 'any'}
            {otherUnit} to {to !== null ? trim2(convert(to)) : 'any'}
            {otherUnit}.
          </p>
        )}
        {rangeError && <p className="mt-2 text-sm font-medium text-rose-600 dark:text-rose-400">{rangeError}</p>}

        <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">Number of questions</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {QUESTION_COUNTS.map((c) => (
            <button
              key={c}
              onClick={() => setCount(c)}
              disabled={poolSize === 0}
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
          {rangeError ? 'Fix the range to see how many questions it has.' : poolSize === 0 ? 'No conversions fall in this range. Try a wider one.' : `${poolSize} question${poolSize === 1 ? '' : 's'} available${limited ? ' in this range' : ' for this direction'}.${count > poolSize ? ` Only ${poolSize} will be asked.` : ''}`}
        </p>

        <button
          onClick={start}
          disabled={!canStart}
          className="mt-8 w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {canStart ? `Start · ${Math.min(count, poolSize)} question${Math.min(count, poolSize) === 1 ? '' : 's'}` : 'No questions in this range'}
        </button>
      </div>
    </div>
  )
}
