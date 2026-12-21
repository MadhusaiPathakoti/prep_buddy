import { useEffect, useRef, useState } from 'react'
import Stat from '../../components/Stat'
import { formatTime } from '../../lib/format'
import { recordReview } from '../../lib/myWords/review'
import { ASK, type MyQuestion } from '../../lib/myWords/questions'
import { addSession } from '../../lib/storage'
import { primaryBtn, secondaryBtn, WordFacts } from './shared'

interface Answer {
  q: MyQuestion
  given: string
  right: boolean
}

interface MyQuizRunnerProps {
  gameId: string
  questions: MyQuestion[]
  /** Type the answer instead of picking it (Fill the Blank's "Type it" mode). */
  typing?: boolean
  title: string
  onExit: () => void
  onRestart: () => void
  /** Told once when the round is finished. */
  onFinish?: (answers: { right: boolean }[]) => void
  restartLabel?: string
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[^a-z' -]+/g, '')
    .replace(/\s+/g, ' ')
    .trim()

/** The sentence with the blank, or with the answer filled in (green when right, red when wrong). */
function Sentence({ q, filled, right }: { q: MyQuestion; filled?: string; right?: boolean }) {
  if (!q.blank) return <>{q.prompt}</>
  const fill = filled ?? '_____'
  const tone = filled === undefined ? 'text-indigo-500' : right ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-500/20' : 'text-rose-700 dark:text-rose-300 bg-rose-100 dark:bg-rose-500/20'
  return (
    <>
      {q.blank.before}
      <span className={`rounded px-1 font-bold ${tone}`}>{fill}</span>
      {q.blank.after}
    </>
  )
}

export default function MyQuizRunner({ gameId, questions, typing = false, title, onExit, onRestart, onFinish, restartLabel = 'Play again' }: MyQuizRunnerProps) {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Answer[]>([])
  const [typed, setTyped] = useState('')
  const [finished, setFinished] = useState(false)
  const [startedAt] = useState(() => Date.now())
  const [elapsedMs, setElapsedMs] = useState(0)
  const savedRef = useRef(false)
  const nextRef = useRef<HTMLButtonElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const q = questions[index]
  const current = answers[index]
  const score = answers.filter((a) => a.right).length

  useEffect(() => {
    if (current) nextRef.current?.focus()
    else inputRef.current?.focus()
  }, [current, index])

  function answer(given: string) {
    if (current || !q) return
    const right = typing ? [q.answer, q.blank?.surface ?? ''].some((a) => a && norm(a) === norm(given)) : given === q.answer
    recordReview(q.word.key, right)
    setAnswers((prev) => [...prev, { q, given, right }])
  }

  function next() {
    if (index + 1 >= questions.length) {
      setElapsedMs(Date.now() - startedAt)
      setFinished(true)
    } else {
      setIndex((i) => i + 1)
      setTyped('')
    }
  }

  useEffect(() => {
    if (!finished || savedRef.current || answers.length === 0) return
    savedRef.current = true
    addSession(gameId, { date: new Date().toISOString(), correct: score, wrongAttempts: answers.length - score, skipped: 0, total: answers.length, timeMs: elapsedMs })
    onFinish?.(answers)
  }, [finished, answers, score, elapsedMs, gameId, onFinish])

  if (finished) {
    const accuracy = Math.round((score / answers.length) * 100)
    const missed = answers.filter((a) => !a.right)
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <div className="rounded-3xl bg-white dark:bg-slate-800 p-6 sm:p-8 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{title} done</h2>
          <div className="mt-6 grid grid-cols-3 gap-3">
            <Stat label="Right first try" value={`${score} / ${answers.length}`} accent="text-indigo-600 dark:text-indigo-400" />
            <Stat label="Accuracy" value={`${accuracy}%`} accent="text-emerald-600 dark:text-emerald-400" />
            <Stat label="Time" value={formatTime(elapsedMs)} accent="text-slate-900 dark:text-slate-100" />
          </div>
          <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">Words you got right come back after a longer gap; the ones you missed come back tomorrow in Daily Mixed Review.</p>
          {missed.length > 0 && (
            <div className="mt-6">
              <h3 className="font-semibold text-slate-800 dark:text-slate-200">Review what you missed ({missed.length})</h3>
              <ul className="mt-3 space-y-3">
                {missed.map((a) => (
                  <li key={a.q.id}>
                    <p className="mb-1 text-xs text-rose-600 dark:text-rose-400">
                      You answered "{a.given || '(nothing)'}" · answer: <span className="font-semibold">{a.q.answer}</span>
                    </p>
                    <WordFacts word={a.q.word} />
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="mt-8 flex flex-col gap-3">
            <button onClick={onRestart} className={primaryBtn}>
              {restartLabel}
            </button>
            <button onClick={onExit} className={secondaryBtn}>
              Back
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (!q) return null
  const isWordPrompt = q.type === 'meaning' || q.type === 'synonym' || q.type === 'antonym'

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <div className="mb-3 flex items-center justify-between text-sm">
        <button onClick={onExit} className="text-slate-400 dark:text-slate-500 hover:text-slate-600">
          ← Quit
        </button>
        <span className="font-semibold text-slate-700 dark:text-slate-300">
          {index + 1} / {questions.length}
        </span>
        <span className="text-slate-500 dark:text-slate-400">
          Score <span className="font-bold text-indigo-600 dark:text-indigo-400">{score}</span>
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-600">
        <div className="h-full rounded-full bg-indigo-500 transition-all" style={{ width: `${((index + (current ? 1 : 0)) / questions.length) * 100}%` }} />
      </div>

      <div className={['mt-5 rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-2 transition-colors', !current ? 'ring-slate-200 dark:ring-slate-700' : current.right ? 'ring-emerald-400' : 'ring-rose-400'].join(' ')}>
        <span className="text-xs font-semibold uppercase tracking-wide text-indigo-500">{ASK[q.type]}</span>
        <p className={['mt-3 rounded-2xl bg-slate-50 dark:bg-slate-900/40 px-4 py-4 leading-relaxed text-slate-900 dark:text-slate-100', isWordPrompt ? 'text-center text-2xl font-extrabold' : 'text-lg'].join(' ')}>
          {q.blank ? <Sentence q={q} filled={current ? (current.right ? q.blank.surface : current.given || '?') : undefined} right={current?.right} /> : q.prompt}
        </p>

        {!current &&
          (typing ? (
            <form
              className="mt-5 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                if (typed.trim()) answer(typed)
              }}
            >
              <input
                ref={inputRef}
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                placeholder={`Starts with "${q.answer[0].toUpperCase()}" · ${q.answer.split(/\s+/).length > 1 ? `${q.answer.split(/\s+/).length} words` : `${q.answer.length} letters`}`}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                aria-label="Your answer"
                className="min-w-0 flex-1 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-4 py-3 text-slate-900 dark:text-slate-100"
              />
              <button type="submit" disabled={!typed.trim()} className="rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50">
                Check
              </button>
            </form>
          ) : (
            <div className="mt-5 grid gap-2.5">
              {q.options.map((o) => (
                <button key={o} onClick={() => answer(o)} className="rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900/30 px-4 py-3 text-left text-slate-800 dark:text-slate-200 transition hover:border-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10">
                  {o}
                </button>
              ))}
            </div>
          ))}

        {current && (
          <div className="mt-5 space-y-3">
            {!typing && (
              <div className="grid gap-2.5">
                {q.options.map((o) => (
                  <div
                    key={o}
                    className={[
                      'rounded-xl border px-4 py-3 text-left',
                      o === q.answer ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-200 font-semibold' : o === current.given ? 'border-rose-400 bg-rose-50 dark:bg-rose-500/10 text-rose-800 dark:text-rose-200' : 'border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500',
                    ].join(' ')}
                  >
                    {o === q.answer ? '✓ ' : o === current.given ? '✗ ' : ''}
                    {o}
                  </div>
                ))}
              </div>
            )}
            <p className={['text-xl font-extrabold', current.right ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'].join(' ')} role="status">
              {current.right ? '✓ Correct!' : '✗ Wrong'}
              {!current.right && <span className="ml-2 text-sm font-medium text-slate-600 dark:text-slate-300">Answer: {q.blank && typing ? q.blank.surface : q.answer}</span>}
            </p>
            <WordFacts word={q.word} />
            <button ref={nextRef} onClick={next} className={primaryBtn}>
              {index + 1 >= questions.length ? 'See results' : 'Next →'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
