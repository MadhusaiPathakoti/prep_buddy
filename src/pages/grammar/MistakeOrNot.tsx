import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import MistakeRunner from '../../components/MistakeRunner'
import RuleRangePicker from '../../components/RuleRangePicker'
import { generateMistakeQuestions, type Difficulty, type MistakeQuestion } from '../../lib/freshSentencesApi'
import { RULES, inRange } from '../../lib/grammarRules'
import { pillClass, rangeErrorText, readRange } from '../../lib/grammarUi'

const COUNTS = [5, 10, 15, 20]
const DIFFICULTIES: { id: Difficulty; label: string; hint: string }[] = [
  { id: 'easy', label: 'Easy', hint: 'Short sentences, mistakes in plain sight.' },
  { id: 'medium', label: 'Medium', hint: 'Exam-style sentences, mistakes clear once you know the rule.' },
  { id: 'hard', label: 'Hard', hint: 'Long sentences with distractors; subtle mistakes, and correct ones that look wrong.' },
]

interface Session {
  questions: MistakeQuestion[]
  fromBook: number
  difficulty: Difficulty
}

export default function MistakeOrNot() {
  const [useRange, setUseRange] = useState(false)
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [count, setCount] = useState(10)
  const [difficulty, setDifficulty] = useState<Difficulty>('medium')
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [message, setMessage] = useState('')
  const [session, setSession] = useState<Session | null>(null)
  const [sessionKey, setSessionKey] = useState(0)
  const requestRef = useRef(0)

  const range = useRange ? readRange(from, to) : null

  async function start() {
    if (useRange && !range) {
      setMessage(rangeErrorText)
      return
    }
    const pool = RULES.filter((r) => inRange(r, range))
    const token = ++requestRef.current
    setSession(null)
    setLoading(true)
    setMessage('')
    setProgress(0)
    try {
      const { questions, fromBook } = await generateMistakeQuestions(pool, count, difficulty, (done) => {
        if (requestRef.current === token) setProgress(done)
      })
      if (requestRef.current !== token) return
      if (questions.length === 0) {
        setMessage("Couldn't make any questions for those rules. Check your connection and try again.")
        return
      }
      setSession({ questions, fromBook, difficulty })
      setSessionKey((k) => k + 1)
    } catch {
      if (requestRef.current === token) setMessage('Something went wrong writing your sentences. Please try again.')
    } finally {
      if (requestRef.current === token) setLoading(false)
    }
  }

  if (session) {
    return (
      <MistakeRunner
        key={sessionKey}
        questions={session.questions}
        difficulty={session.difficulty}
        fromBook={session.fromBook}
        onExit={() => setSession(null)}
        onRestart={() => void start()}
      />
    )
  }

  const ruleCount = range ? range.to - range.from + 1 : RULES.length

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link to="/english/grammar-rules" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← Grammar Rules
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Mistake or Not?</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">
        The AI writes new sentences for the rules you choose. Decide whether each one has a mistake. After every answer you see whether you were right, the
        corrected sentence, why, and which rule it follows or breaks.
      </p>

      <div className="mt-8 rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
        <RuleRangePicker
          useRange={useRange}
          from={from}
          to={to}
          anyLabel={`All ${RULES.length} rules`}
          onUseRange={(on) => {
            setUseRange(on)
            setMessage('')
          }}
          onFrom={(v) => {
            setFrom(v)
            setMessage('')
          }}
          onTo={(v) => {
            setTo(v)
            setMessage('')
          }}
          note={(r) => `Questions will come from rules ${r.from}–${r.to} (${r.to - r.from + 1} rule${r.to === r.from ? '' : 's'}).`}
        />

        <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">Number of questions</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {COUNTS.map((c) => (
            <button key={c} onClick={() => setCount(c)} className={pillClass(count === c)}>
              {c}
            </button>
          ))}
        </div>

        <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">Difficulty</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {DIFFICULTIES.map((d) => (
            <button key={d.id} onClick={() => setDifficulty(d.id)} className={pillClass(difficulty === d.id)}>
              {d.label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{DIFFICULTIES.find((d) => d.id === difficulty)?.hint}</p>

        {message && <p className="mt-4 rounded-lg bg-amber-50 dark:bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-300">{message}</p>}

        <button
          onClick={start}
          disabled={loading}
          className="mt-8 w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? `Writing your sentences… ${progress}/${count}` : `Start · ${count} questions from ${ruleCount === RULES.length ? 'all rules' : `${ruleCount} rule${ruleCount === 1 ? '' : 's'}`}`}
        </button>
        {loading && <p className="mt-3 text-center text-xs text-slate-400 dark:text-slate-500">Each answer key is double-checked, so this takes about 8 to 15 seconds.</p>}
      </div>
    </div>
  )
}
