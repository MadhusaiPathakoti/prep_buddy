import { useEffect, useRef, useState } from 'react'
import Stat from '../../components/Stat'
import { formatTime } from '../../lib/format'
import { defaultFilter, filterPool, type PoolFilter } from '../../lib/myWords/pool'
import { blankOut, shuffle } from '../../lib/myWords/questions'
import { getReviews, recordReview } from '../../lib/myWords/review'
import { generateUsageQuestions, type UsageQuestion } from '../../lib/myWords/usageApi'
import { addSession } from '../../lib/storage'
import { CountPicker, FailedNote, Loading, NoWords, Page, PoolPicker, card, primaryBtn, secondaryBtn, WordFacts } from './shared'
import { useMyWords } from './useMyWords'

const GAME_ID = 'my-words-usage'
const COUNTS = [5, 10, 15, 20]

/** The sentence with the word picked out. */
function Marked({ q, tone }: { q: UsageQuestion; tone: string }) {
  const b = blankOut(q.sentence, q.word.word)
  if (!b) return <>{q.sentence}</>
  return (
    <>
      {b.before}
      <span className={`rounded px-1 font-bold ${tone}`}>{b.surface}</span>
      {b.after}
    </>
  )
}

interface Answer {
  q: UsageQuestion
  saidRight: boolean
  right: boolean
}

function Runner({ questions, onExit, onRestart }: { questions: UsageQuestion[]; onExit: () => void; onRestart: () => void }) {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Answer[]>([])
  const [finished, setFinished] = useState(false)
  const [startedAt] = useState(() => Date.now())
  const [elapsedMs, setElapsedMs] = useState(0)
  const savedRef = useRef(false)
  const nextRef = useRef<HTMLButtonElement>(null)
  const q = questions[index]
  const current = answers[index]
  const score = answers.filter((a) => a.right).length
  const fromBook = questions.filter((x) => !x.fromAi).length

  function answer(saidRight: boolean) {
    if (current || !q) return
    const right = saidRight === q.correct
    recordReview(q.word.key, right)
    setAnswers((a) => [...a, { q, saidRight, right }])
  }

  function next() {
    if (index + 1 >= questions.length) {
      setElapsedMs(Date.now() - startedAt)
      setFinished(true)
    } else setIndex((i) => i + 1)
  }

  useEffect(() => {
    if (current) nextRef.current?.focus()
  }, [current])

  // ← misused, → used right
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (finished || current) return
      if (e.key === 'ArrowLeft') answer(false)
      else if (e.key === 'ArrowRight') answer(true)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  useEffect(() => {
    if (!finished || savedRef.current || answers.length === 0) return
    savedRef.current = true
    addSession(GAME_ID, { date: new Date().toISOString(), correct: score, wrongAttempts: answers.length - score, skipped: 0, total: answers.length, timeMs: elapsedMs })
  }, [finished, answers, score, elapsedMs])

  if (finished) {
    const missed = answers.filter((a) => !a.right)
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <div className={card}>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Use It Right done</h2>
          <div className="mt-6 grid grid-cols-3 gap-3">
            <Stat label="Score" value={`${score} / ${answers.length}`} accent="text-indigo-600 dark:text-indigo-400" />
            <Stat label="Accuracy" value={`${Math.round((score / answers.length) * 100)}%`} accent="text-emerald-600 dark:text-emerald-400" />
            <Stat label="Time" value={formatTime(elapsedMs)} accent="text-slate-900 dark:text-slate-100" />
          </div>
          {missed.length > 0 && (
            <div className="mt-6">
              <h3 className="font-semibold text-slate-800 dark:text-slate-200">Review what you missed ({missed.length})</h3>
              <ul className="mt-3 space-y-4">
                {missed.map((a) => (
                  <li key={a.q.id} className="rounded-2xl p-4 ring-1 ring-slate-200 dark:ring-slate-700">
                    <p className="text-slate-900 dark:text-slate-100">{a.q.sentence}</p>
                    <p className="mt-1 text-xs font-semibold text-rose-600 dark:text-rose-400">{a.q.correct ? 'The word was used correctly here.' : 'The word was misused here.'}</p>
                    {a.q.fix && <p className="mt-1 text-sm text-emerald-700 dark:text-emerald-300">✓ {a.q.fix}</p>}
                    <p className="mt-1 mb-3 text-sm text-slate-600 dark:text-slate-400">{a.q.note}</p>
                    <WordFacts word={a.q.word} />
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="mt-8 flex flex-col gap-3">
            <button onClick={onRestart} className={primaryBtn}>
              Play again · new sentences
            </button>
            <button onClick={onExit} className={secondaryBtn}>
              Change settings
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (!q) return null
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
      {fromBook > 0 && index === 0 && !current && (
        <p className="mt-3 rounded-lg bg-amber-50 dark:bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-300">
          The AI was short of sentences, so {fromBook} {fromBook === 1 ? 'comes' : 'come'} from your words' own examples.
        </p>
      )}

      <div className={['mt-5 rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-2 transition-colors', !current ? 'ring-slate-200 dark:ring-slate-700' : current.right ? 'ring-emerald-400' : 'ring-rose-400'].join(' ')}>
        <span className="text-xs font-semibold uppercase tracking-wide text-indigo-500">Is “{q.word.word}” used correctly?</span>
        <p className="mt-3 rounded-2xl bg-slate-50 dark:bg-slate-900/40 px-4 py-4 text-lg leading-relaxed text-slate-900 dark:text-slate-100">
          <Marked q={q} tone={!current ? 'text-indigo-700 dark:text-indigo-300 bg-indigo-100 dark:bg-indigo-500/20' : q.correct ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-500/20' : 'text-rose-700 dark:text-rose-300 bg-rose-100 dark:bg-rose-500/20 line-through'} />
        </p>

        {!current ? (
          <div className="mt-5 grid grid-cols-2 gap-3">
            <button onClick={() => answer(false)} className="rounded-xl border-2 border-rose-300 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-500/10 px-4 py-4 text-base font-bold text-rose-700 dark:text-rose-300 transition hover:bg-rose-100 active:scale-[0.98]">
              ✗ Misused
              <span className="block text-xs font-normal opacity-70">← key</span>
            </button>
            <button onClick={() => answer(true)} className="rounded-xl border-2 border-emerald-300 dark:border-emerald-500/40 bg-emerald-50 dark:bg-emerald-500/10 px-4 py-4 text-base font-bold text-emerald-700 dark:text-emerald-300 transition hover:bg-emerald-100 active:scale-[0.98]">
              ✓ Used right
              <span className="block text-xs font-normal opacity-70">→ key</span>
            </button>
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            <p className={['text-xl font-extrabold', current.right ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'].join(' ')} role="status">
              {current.right ? '✓ Correct!' : '✗ Wrong'}
              <span className="ml-2 text-sm font-medium text-slate-500 dark:text-slate-400">{q.correct ? 'The word is used correctly.' : 'The word is misused.'}</span>
            </p>
            {q.fix && (
              <p className="rounded-xl bg-emerald-50 dark:bg-emerald-500/10 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-200">
                <span className="font-semibold">✓ Better: </span>
                {q.fix}
              </p>
            )}
            <p className="text-sm text-slate-700 dark:text-slate-300">
              <span className="font-semibold">Why: </span>
              {q.note}
            </p>
            <WordFacts word={q.word} />
            <button ref={nextRef} onClick={next} className={primaryBtn}>
              {index + 1 >= questions.length ? 'See results' : 'Next sentence →'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default function UseItRight() {
  const { words, failed } = useMyWords()
  const [filter, setFilter] = useState<PoolFilter | null>(null)
  const [count, setCount] = useState(10)
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [message, setMessage] = useState('')
  const [questions, setQuestions] = useState<UsageQuestion[] | null>(null)
  const [game, setGame] = useState(0)
  const tokenRef = useRef(0)

  const f = filter ?? (words ? defaultFilter(words) : null)
  const pool = words && f ? filterPool(words, f) : []

  async function start() {
    if (!words || pool.length === 0) return
    const token = ++tokenRef.current
    setQuestions(null)
    setLoading(true)
    setMessage('')
    setProgress(0)
    // words missed last time first, then never practised, then the rest at random
    const reviews = getReviews()
    const tier = (k: string) => (!reviews[k] ? 1 : reviews[k].last === 'wrong' ? 0 : 2)
    const chosen = shuffle(pool)
      .sort((a, b) => tier(a.key) - tier(b.key))
      .slice(0, count)
    try {
      const qs = await generateUsageQuestions(chosen, words, (done) => {
        if (tokenRef.current === token) setProgress(done)
      })
      if (tokenRef.current !== token) return
      if (qs.length === 0) {
        setMessage("Couldn't write any sentences right now. Check your connection and try again.")
        return
      }
      setQuestions(qs)
      setGame((g) => g + 1)
    } finally {
      if (tokenRef.current === token) setLoading(false)
    }
  }

  if (questions) return <Runner key={game} questions={questions} onExit={() => setQuestions(null)} onRestart={() => void start()} />

  return (
    <Page title="Use It Right" intro="The AI writes new sentences with your words. In about half, the word is misused (wrong sense, a look-alike word, or the wrong part of speech). Say whether each one uses the word correctly, then see why and the better sentence.">
      {!words || !f ? (
        <Loading />
      ) : words.length === 0 ? (
        <NoWords />
      ) : (
        <div className={`mt-6 ${card}`}>
          <FailedNote failed={failed} />
          <PoolPicker words={words} filter={f} onChange={setFilter} />
          <CountPicker value={count} options={COUNTS} onChange={setCount} />
          {message && <p className="mt-4 rounded-lg bg-amber-50 dark:bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-300">{message}</p>}
          <button onClick={start} disabled={loading || pool.length === 0} className={`mt-8 ${primaryBtn}`}>
            {loading ? `Writing your sentences… ${progress}/${Math.min(count, pool.length)}` : `Start · ${Math.min(count, pool.length)} sentences`}
          </button>
          {loading && <p className="mt-3 text-center text-xs text-slate-400 dark:text-slate-500">Each answer is double-checked, so this takes about 8 to 15 seconds.</p>}
        </div>
      )}
    </Page>
  )
}
