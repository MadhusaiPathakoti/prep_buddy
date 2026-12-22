import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Stat from '../../components/Stat'
import { formatTime } from '../../lib/format'
import { ASK, buildRootQuiz, ROOT_QUESTION_TYPES, type RootQuestion, type RootQuestionType } from '../../lib/rootQuiz'
import { partFor, rootLabel, type Root } from '../../lib/rootWords'
import { addSession } from '../../lib/storage'
import { Loading, Page, WordDetail } from './RootCard'
import { card, chip, primaryBtn, secondaryBtn } from './ui'
import { useRoots } from './useRoots'

const GAME_ID = 'root-words-revise'
type From = 'both' | 'completed' | 'starred'
const FROM: { id: From; label: string }[] = [
  { id: 'both', label: 'Completed + favourites' },
  { id: 'completed', label: 'Completed' },
  { id: 'starred', label: '★ Favourites' },
]
/** How recent: roots completed or starred within this many days (0 = today, null = any time). */
const FRESHNESS: { days: number | null; label: string }[] = [
  { days: 0, label: 'Today' },
  { days: 2, label: 'Last 2 days' },
  { days: 5, label: 'Last 5 days' },
  { days: 7, label: 'Last 7 days' },
  { days: 15, label: 'Last 15 days' },
  { days: 30, label: 'Last 30 days' },
  { days: null, label: 'Any time' },
]
const COUNTS = [10, 15, 20, 30]
const DAY_MS = 86400000

/** Whether `iso` falls within the last `days` days (calendar days: "today" is since local midnight). */
function within(iso: string | null | undefined, days: number | null): boolean {
  if (days === null) return true
  if (!iso) return false
  const midnight = new Date()
  midnight.setHours(0, 0, 0, 0)
  return new Date(iso).getTime() >= midnight.getTime() - Math.max(0, days - 1) * DAY_MS
}

interface Answer {
  q: RootQuestion
  given: string
  right: boolean
}

function Quiz({ questions, onExit, onRestart }: { questions: RootQuestion[]; onExit: () => void; onRestart: () => void }) {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Answer[]>([])
  const [finished, setFinished] = useState(false)
  const [startedAt] = useState(() => Date.now())
  const [elapsedMs, setElapsedMs] = useState(0)
  const saved = useRef(false)
  const nextRef = useRef<HTMLButtonElement>(null)
  const q = questions[index]
  const current = answers[index]
  const score = answers.filter((a) => a.right).length

  useEffect(() => {
    if (current) nextRef.current?.focus()
  }, [current])

  useEffect(() => {
    if (!finished || saved.current || answers.length === 0) return
    saved.current = true
    addSession(GAME_ID, { date: new Date().toISOString(), correct: score, wrongAttempts: answers.length - score, skipped: 0, total: answers.length, timeMs: elapsedMs })
  }, [finished, answers.length, score, elapsedMs])

  function next() {
    if (index + 1 >= questions.length) {
      setElapsedMs(Date.now() - startedAt)
      setFinished(true)
    } else setIndex((i) => i + 1)
  }

  if (finished) {
    const missed = answers.filter((a) => !a.right)
    const weakRoots = [...new Map(missed.map((a) => [a.q.root.id, a.q.root])).values()]
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <div className={`${card} p-6 sm:p-8`}>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Revise Roots done</h2>
          <div className="mt-6 grid grid-cols-3 gap-3">
            <Stat label="Right first try" value={`${score} / ${answers.length}`} accent="text-indigo-600 dark:text-indigo-400" />
            <Stat label="Accuracy" value={`${Math.round((score / answers.length) * 100)}%`} accent="text-emerald-600 dark:text-emerald-400" />
            <Stat label="Time" value={formatTime(elapsedMs)} accent="text-slate-900 dark:text-slate-100" />
          </div>
          {weakRoots.length > 0 && (
            <p className="mt-5 text-sm text-slate-600 dark:text-slate-300">
              Roots to look at again: {weakRoots.map((r) => <span key={r.id} className="mr-2 font-bold text-indigo-700 dark:text-indigo-300">{r.forms[0]} <span className="font-normal text-slate-500">({r.meaning})</span></span>)}
            </p>
          )}
          {missed.length > 0 && (
            <div className="mt-6">
              <h3 className="font-semibold text-slate-800 dark:text-slate-200">Review what you missed ({missed.length})</h3>
              <ul className="mt-3 space-y-4">
                {missed.map((a) => (
                  <li key={a.q.id}>
                    <p className="mb-1 text-sm text-slate-700 dark:text-slate-300">
                      {ASK[a.q.type]} <span className="font-semibold">{a.q.blank ? a.q.prompt.replace(a.q.blank.surface, '_____') : a.q.prompt}</span>
                    </p>
                    <p className="mb-2 text-xs text-rose-600 dark:text-rose-400">
                      You answered "{a.given}" · answer: <span className="font-semibold">{a.q.answer}</span>
                    </p>
                    {a.q.word && <WordDetail w={a.q.word} root={a.q.root} />}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="mt-8 flex flex-col gap-3">
            <button onClick={onRestart} className={primaryBtn}>
              New round
            </button>
            <button onClick={onExit} className={secondaryBtn}>
              Change roots
            </button>
          </div>
        </div>
      </div>
    )
  }

  const bigPrompt = q.type !== 'fill'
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
        <div className="mt-3 rounded-2xl bg-slate-50 dark:bg-slate-900/40 px-4 py-4 text-center">
          <p className={bigPrompt ? 'text-2xl font-extrabold text-slate-900 dark:text-slate-100' : 'text-left text-lg leading-relaxed text-slate-900 dark:text-slate-100'}>
            {q.blank ? (
              <>
                {q.blank.before}
                <span className={['rounded px-1 font-bold', !current ? 'text-indigo-500' : current.right ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300' : 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'].join(' ')}>
                  {current ? q.blank.surface : '_____'}
                </span>
                {q.blank.after}
              </>
            ) : (
              q.prompt
            )}
          </p>
          {q.sub && <p className={`mt-1 text-sm text-slate-500 dark:text-slate-400 ${bigPrompt ? '' : 'text-left'}`}>{q.sub}</p>}
        </div>

        <div className="mt-5 grid gap-2.5">
          {q.options.map((o) => {
            const tone = !current
              ? 'border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900/30 hover:border-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10'
              : o === q.answer
                ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                : o === current.given
                  ? 'border-rose-400 bg-rose-50 dark:bg-rose-500/10 text-rose-800 dark:text-rose-200'
                  : 'border-slate-200 dark:border-slate-700 opacity-60'
            return (
              <button
                key={o}
                disabled={!!current}
                onClick={() => setAnswers((prev) => [...prev, { q, given: o, right: o === q.answer }])}
                className={`rounded-xl border px-4 py-3 text-left text-slate-800 dark:text-slate-200 transition ${tone}`}
              >
                {o}
              </button>
            )
          })}
        </div>

        {current && (
          <div className="mt-5 space-y-3">
            <p className={`font-semibold ${current.right ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>{current.right ? '✓ Right' : `✗ The answer is “${q.answer}”`}</p>
            {q.type === 'odd-one' ? (
              <p className="text-sm text-slate-600 dark:text-slate-300">
                <strong>{q.answer}</strong> means “{q.word?.meaning}”; it is not from <strong>{q.root.forms[0]}</strong> ({q.root.meaning}). The other three are.
              </p>
            ) : (
              q.word && (
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  <strong>{q.word.word}</strong>: {q.word.meaning}
                  {partFor(q.word, q.root.id) && <span className="block text-amber-700 dark:text-amber-300">{partFor(q.word, q.root.id)}</span>}
                </p>
              )
            )}
            {q.type === 'root-meaning' && (
              <p className="text-sm text-slate-600 dark:text-slate-300">
                <strong>{rootLabel(q.root)}</strong> = {q.root.meaning}: {q.root.words.slice(0, 5).map((w) => w.word).join(', ')}
              </p>
            )}
            <button ref={nextRef} onClick={next} className={primaryBtn}>
              {index + 1 >= questions.length ? 'See results' : 'Next →'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

/** Revise Roots: pick completed and/or favourite roots by how recent they are, then a quiz over them. */
export default function RootRevise() {
  const { roots, error, favorites, progress } = useRoots()
  const [from, setFrom] = useState<From>('both')
  const [days, setDays] = useState<number | null>(7)
  const [count, setCount] = useState(10)
  const [types, setTypes] = useState<RootQuestionType[]>(ROOT_QUESTION_TYPES.map((t) => t.id))
  // roots the player un-ticked from the matching list
  const [skipped, setSkipped] = useState<Set<string>>(new Set())
  const [questions, setQuestions] = useState<RootQuestion[] | null>(null)
  const [round, setRound] = useState(0)

  const matching = useMemo<Root[]>(() => {
    if (!roots) return []
    return roots.filter((r) => {
      const done = from !== 'starred' && !!progress.learned[r.id] && within(progress.learned[r.id], days)
      const star = from !== 'completed' && favorites.has(r.id) && within(favorites.get(r.id), days)
      return done || star
    })
  }, [roots, from, days, progress.learned, favorites])
  const chosen = matching.filter((r) => !skipped.has(r.id))
  const hasAny = Object.keys(progress.learned).length > 0 || favorites.size > 0

  function start() {
    if (!roots) return
    setQuestions(buildRootQuiz(chosen, roots, count, types))
    setRound((n) => n + 1)
  }

  if (questions && questions.length > 0) {
    return <Quiz key={round} questions={questions} onExit={() => setQuestions(null)} onRestart={start} />
  }

  return (
    <Page title="Revise roots" intro="A quiz on the roots you completed or starred: their meanings, which root a word comes from, telling words of one family apart, and more.">
      {!roots ? (
        <Loading error={error} />
      ) : !hasAny ? (
        <div className={`${card} mt-6 p-6`}>
          <p className="text-slate-700 dark:text-slate-300">Nothing to revise yet. Complete or star some roots in Learn today first.</p>
          <Link to="/english/root-words/learn" className={`${primaryBtn} mt-4 block text-center`}>
            Learn today
          </Link>
        </div>
      ) : (
        <div className={`${card} mt-6 space-y-6 p-6`}>
          <section>
            <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Revise</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {FROM.map((f) => (
                <button key={f.id} onClick={() => setFrom(f.id)} className={chip(from === f.id)} aria-pressed={from === f.id}>
                  {f.label}
                </button>
              ))}
            </div>
          </section>
          <section>
            <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300">How recent</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">When the root was marked completed or starred.</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {FRESHNESS.map((f) => (
                <button key={f.label} onClick={() => setDays(f.days)} className={chip(days === f.days)} aria-pressed={days === f.days}>
                  {f.label}
                </button>
              ))}
            </div>
          </section>
          <section>
            <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Roots ({chosen.length} of {matching.length} ticked)
            </h2>
            {matching.length === 0 ? (
              <p className="mt-2 text-sm text-amber-700 dark:text-amber-300">No roots match. Try a longer time range.</p>
            ) : (
              <div className="mt-2 flex max-h-56 flex-wrap gap-2 overflow-y-auto">
                {matching.map((r) => {
                  const on = !skipped.has(r.id)
                  return (
                    <button
                      key={r.id}
                      onClick={() =>
                        setSkipped((prev) => {
                          const next = new Set(prev)
                          if (on) next.add(r.id)
                          else next.delete(r.id)
                          return next
                        })
                      }
                      aria-pressed={on}
                      title={r.meaning}
                      className={['rounded-lg px-2.5 py-1 text-sm ring-1 transition', on ? 'bg-indigo-50 text-indigo-700 ring-indigo-300 dark:bg-indigo-500/15 dark:text-indigo-200 dark:ring-indigo-500/40' : 'bg-white text-slate-400 line-through ring-slate-200 dark:bg-slate-800 dark:ring-slate-700'].join(' ')}
                    >
                      {favorites.has(r.id) && '★ '}
                      <strong>{r.forms[0]}</strong> <span className="opacity-70">{r.meaning}</span>
                    </button>
                  )
                })}
              </div>
            )}
          </section>
          <section>
            <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Question types</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {ROOT_QUESTION_TYPES.map((t) => {
                const on = types.includes(t.id)
                return (
                  <button key={t.id} onClick={() => setTypes((prev) => (on ? (prev.length > 1 ? prev.filter((x) => x !== t.id) : prev) : [...prev, t.id]))} className={chip(on)} aria-pressed={on}>
                    {t.label}
                  </button>
                )
              })}
            </div>
          </section>
          <section>
            <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Number of questions</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {COUNTS.map((n) => (
                <button key={n} onClick={() => setCount(n)} className={chip(count === n)} aria-pressed={count === n}>
                  {n}
                </button>
              ))}
            </div>
          </section>
          {questions && questions.length === 0 && <p className="text-sm text-amber-700 dark:text-amber-300">Could not make questions from these roots with those question types. Tick more roots or types.</p>}
          <button onClick={start} disabled={chosen.length === 0} className={primaryBtn}>
            Start · {chosen.length} {chosen.length === 1 ? 'root' : 'roots'}
          </button>
        </div>
      )}
    </Page>
  )
}
