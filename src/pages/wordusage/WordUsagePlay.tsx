import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import FavoriteRecencyChips from '../../components/FavoriteRecencyChips'
import { highlight } from '../../components/highlightWord'
import { SpeakerButton } from '../../components/Pronounce'
import Stat from '../../components/Stat'
import type { UsageWord } from '../../data/wordUsage'
import { addSession } from '../../lib/storage'
import { buildUsageQuestion, pickUsageWords, SENTENCE_LABELS, USAGE_KEY, USAGE_SOURCES, usagePool, usageStats, type UsageQuestion, type UsageSource } from '../../lib/wordUsage'
import { UsageActions, UsageSolution } from './UsageSolution'
import { useUsageMarks, type UsageMarksState } from './useUsageMarks'

const COUNTS = [5, 10, 15, 20, 30]
const TIMES = [0, 30, 45, 60, 90]
const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E']

const chip = (on: boolean) =>
  [
    'rounded-lg px-4 py-2 text-sm font-semibold transition',
    on ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200',
  ].join(' ')
const primary = 'w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50'
const secondary = 'w-full rounded-xl bg-slate-100 dark:bg-slate-700 px-4 py-3 font-semibold text-slate-700 dark:text-slate-300 transition hover:bg-slate-200 active:scale-[0.99]'

export default function WordUsagePlay() {
  const [params, setParams] = useSearchParams()
  const marks = useUsageMarks()
  const [count, setCount] = useState(10)
  const [timeLimit, setTimeLimit] = useState(0)
  const [recency, setRecency] = useState<number | null>(null)
  const [session, setSession] = useState<{ questions: UsageQuestion[]; key: number } | null>(null)

  const source = USAGE_SOURCES.find((s) => s.id === params.get('from')) ?? USAGE_SOURCES[0]
  // read on every render, so a finished session is counted when the player comes back to this screen
  const stats = usageStats.getStats()
  const poolSize = (id: UsageSource) => usagePool(id, { ...marks, stats, recency: id === 'favourites' ? recency : null }).length
  const available = poolSize(source.id)

  const begin = (words: UsageWord[]) => {
    if (words.length === 0) return setSession(null)
    setSession((s) => ({ questions: words.map((w) => buildUsageQuestion(w)), key: (s?.key ?? 0) + 1 }))
    window.scrollTo(0, 0)
  }
  const start = () => begin(pickUsageWords(source.id, { ...marks, stats: usageStats.getStats(), recency }, count))

  if (session) {
    return <Runner key={session.key} questions={session.questions} timeLimit={timeLimit} marks={marks} onRestart={start} onReplay={begin} onExit={() => setSession(null)} />
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link to="/english/word-usage" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← Word Usage
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Play Word Usage</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">Read the word and the three sentences, then choose the option that names every sentence using it properly.</p>

      <div className="mt-8 rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
        <h2 className="font-semibold text-slate-800 dark:text-slate-200">Which words</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {USAGE_SOURCES.map((s) => (
            <button key={s.id} onClick={() => setParams({ from: s.id }, { replace: true })} aria-pressed={source.id === s.id} className={chip(source.id === s.id)}>
              {s.label} ({poolSize(s.id)})
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{source.hint}</p>

        {source.id === 'favourites' && marks.favorites.size > 0 && (
          <>
            <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">Starred</h2>
            <div className="mt-3">
              <FavoriteRecencyChips value={recency} onChange={setRecency} />
            </div>
          </>
        )}

        <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">Number of questions</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {COUNTS.map((c) => (
            <button key={c} onClick={() => setCount(c)} aria-pressed={count === c} className={chip(count === c)}>
              {c}
            </button>
          ))}
        </div>

        <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">Time per question</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {TIMES.map((t) => (
            <button key={t} onClick={() => setTimeLimit(t)} aria-pressed={timeLimit === t} className={chip(timeLimit === t)}>
              {t === 0 ? 'No limit' : `${t}s`}
            </button>
          ))}
        </div>

        {available === 0 && (
          <p className="mt-6 rounded-lg bg-amber-50 dark:bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-300">
            {source.id === 'favourites' && marks.favorites.size > 0 ? 'You starred nothing in that time. Choose a longer one.' : source.empty}
          </p>
        )}
        <button onClick={start} disabled={available === 0} className={`mt-8 ${primary}`}>
          {available === 0 ? 'No words to play' : `Start · ${Math.min(count, available)} ${Math.min(count, available) === 1 ? 'question' : 'questions'}`}
        </button>
      </div>
    </div>
  )
}

interface Result {
  question: UsageQuestion
  /** Chosen option, or null when the time ran out. */
  picked: number | null
  /** Time taken to answer; reading the solution is not counted. */
  ms: number
}

const totalMs = (results: Result[]) => results.reduce((sum, r) => sum + r.ms, 0)

interface RunnerProps {
  questions: UsageQuestion[]
  /** Seconds per question; 0 = no limit. */
  timeLimit: number
  marks: UsageMarksState
  onRestart: () => void
  onReplay: (words: UsageWord[]) => void
  onExit: () => void
}

function Runner({ questions, timeLimit, marks, onRestart, onReplay, onExit }: RunnerProps) {
  const [results, setResults] = useState<Result[]>([])
  const [index, setIndex] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(timeLimit)
  const shownAt = useRef(0)

  const finished = index >= questions.length
  const question = questions[Math.min(index, questions.length - 1)]
  const answered: Result | undefined = results[index]
  const waiting = !finished && !answered

  function answer(picked: number | null) {
    if (!waiting) return
    const right = picked === question.correctIndex
    usageStats.recordAnswer(question.word.id, right)
    const next = [...results, { question, picked, ms: Date.now() - shownAt.current }]
    setResults(next)
    if (next.length === questions.length) {
      const correct = next.filter((r) => r.picked === r.question.correctIndex).length
      const skipped = next.filter((r) => r.picked === null).length
      addSession(USAGE_KEY, { date: new Date().toISOString(), correct, wrongAttempts: next.length - correct - skipped, skipped, total: next.length, timeMs: totalMs(next) })
    }
  }

  const answerRef = useRef(answer)
  useEffect(() => {
    answerRef.current = answer
  })

  useEffect(() => {
    if (!waiting) return
    shownAt.current = Date.now()
    if (timeLimit === 0) return
    const id = setInterval(() => {
      const left = timeLimit - (Date.now() - shownAt.current) / 1000
      setSecondsLeft(Math.max(0, Math.ceil(left)))
      if (left <= 0) {
        clearInterval(id)
        answerRef.current(null)
      }
    }, 200)
    return () => clearInterval(id)
  }, [index, waiting, timeLimit])

  function next() {
    setIndex((i) => i + 1)
    setSecondsLeft(timeLimit)
    window.scrollTo(0, 0)
  }

  if (finished) {
    const missed = results.filter((r) => r.picked !== r.question.correctIndex)
    const correct = results.length - missed.length
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <div className="rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Session complete</h1>
          <div className="mt-4 grid grid-cols-3 gap-3">
            <Stat label="Correct" value={`${correct} / ${results.length}`} accent="text-emerald-600 dark:text-emerald-400" />
            <Stat label="Accuracy" value={`${Math.round((correct / results.length) * 100)}%`} accent="text-slate-900 dark:text-slate-100" />
            <Stat label="Avg / question" value={`${(totalMs(results) / results.length / 1000).toFixed(1)}s`} accent="text-slate-900 dark:text-slate-100" />
          </div>
          <div className="mt-6 flex flex-col gap-3">
            {missed.length > 0 && (
              <button onClick={() => onReplay(missed.map((r) => r.question.word))} className={primary}>
                Replay the {missed.length} you missed
              </button>
            )}
            <button onClick={onRestart} className={missed.length > 0 ? secondary : primary}>
              Play again
            </button>
            <button onClick={onExit} className={secondary}>
              Change settings
            </button>
          </div>
        </div>

        <h2 className="mt-8 font-semibold text-slate-800 dark:text-slate-200">Review the words</h2>
        <div className="mt-3 grid gap-4">
          {[...missed, ...results.filter((r) => !missed.includes(r))].map((r) => {
            const right = r.picked === r.question.correctIndex
            const { word, options, correctIndex } = r.question
            return (
              <div key={word.id} className="rounded-2xl bg-white dark:bg-slate-800 p-5 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
                <p className={['mb-2 text-sm font-semibold', right ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'].join(' ')}>
                  {right ? '✓ You got it right' : r.picked === null ? '✗ Time ran out' : `✗ You chose: ${options[r.picked]}`}
                </p>
                <UsageSolution word={word} answer={options[correctIndex]} withSentences />
                <div className="mt-4">
                  <UsageActions word={word} marks={marks} />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  const { word, options, correctIndex } = question
  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <div className="mb-3 flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
        <span>
          Question <span className="font-semibold text-slate-700 dark:text-slate-300">{index + 1}</span> / {questions.length}
        </span>
        {timeLimit > 0 && waiting && (
          <span className={['font-semibold tabular-nums', secondsLeft <= timeLimit * 0.2 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-700 dark:text-slate-300'].join(' ')}>{secondsLeft}s</span>
        )}
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-600">
        <div className="h-full rounded-full bg-indigo-500 transition-all duration-300" style={{ width: `${(results.length / questions.length) * 100}%` }} />
      </div>

      <div className="mt-6 rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
        <p className="text-sm text-slate-500 dark:text-slate-400">In which of these sentences is the word used properly?</p>
        <div className="mt-2 flex items-center gap-2">
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">{word.word}</h1>
          <SpeakerButton word={word.word} />
        </div>
        <ol className="mt-4 space-y-3 leading-relaxed text-slate-700 dark:text-slate-300">
          {word.sentences.map((s, i) => (
            <li key={s.text} className="flex gap-2">
              <span className="font-semibold">{SENTENCE_LABELS[i]}.</span>
              <span>{highlight(s.text, word.word)}</span>
            </li>
          ))}
        </ol>

        <div className="mt-6 flex flex-col gap-2.5">
          {options.map((option, i) => {
            const isKey = !!answered && i === correctIndex
            const isWrongPick = !!answered && i === answered.picked && i !== correctIndex
            return (
              <button
                key={option}
                onClick={() => answer(i)}
                disabled={!!answered}
                className={[
                  'rounded-xl border-2 px-4 py-3 text-left text-sm font-medium transition-colors',
                  isKey ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-300' : '',
                  isWrongPick ? 'border-rose-400 bg-rose-50 dark:bg-rose-500/10 text-rose-800 dark:text-rose-300' : '',
                  !isKey && !isWrongPick ? 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300' : '',
                  !answered ? 'hover:border-indigo-400' : !isKey && !isWrongPick ? 'opacity-50' : '',
                ].join(' ')}
              >
                <span className="mr-1 font-semibold">({OPTION_LETTERS[i]})</span> {option}
              </button>
            )
          })}
        </div>

        {answered && (
          <div className="mt-5">
            {answered.picked === null && <p className="mb-2 text-sm font-semibold text-amber-700 dark:text-amber-400">Time ran out on this one.</p>}
            <div className="rounded-xl bg-indigo-50 dark:bg-indigo-500/10 px-4 py-3">
              <UsageSolution word={word} answer={`(${OPTION_LETTERS[correctIndex]}) ${options[correctIndex]}`} />
            </div>
            <div className="mt-3">
              <UsageActions word={word} marks={marks} />
            </div>
            <button onClick={next} className={`mt-4 ${primary}`}>
              {index + 1 === questions.length ? 'See results' : 'Next question'}
            </button>
          </div>
        )}
      </div>

      <div className="mt-6 text-center">
        <button onClick={onExit} className="text-sm text-slate-500 dark:text-slate-400 underline-offset-2 hover:underline">
          End session
        </button>
      </div>
    </div>
  )
}
