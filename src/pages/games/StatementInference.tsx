import { useState } from 'react'
import { Link } from 'react-router-dom'
import MCQQuizRunner from '../../components/MCQQuizRunner'
import TipsCard from '../../components/TipsCard'
import type { MCQQuestion } from '../../lib/generators'
import { generateInferenceQuestions, INFERENCE_BANK_SIZE, INFERENCE_TWO_OPTIONS, type InferenceDifficulty } from '../../lib/statementInference'

const QUESTION_COUNTS = [3, 5, 8, 10, 12, 15]

const DIFFICULTIES: { id: InferenceDifficulty; label: string; description: string }[] = [
  { id: 'easy', label: 'Easy', description: 'one-line facts, obvious over-reach' },
  { id: 'medium', label: 'Medium', description: "scope traps: 'only', 'eligible', 'since'" },
  { id: 'hard', label: 'Hard', description: 'passages, two or three close inferences' },
  { id: 'mixed', label: 'Mixed', description: 'a blend of all three' },
]

function WorkedExample() {
  return (
    <div className="rounded-2xl bg-white/70 dark:bg-slate-900/40 p-4 text-sm text-slate-800 dark:text-slate-100">
      <p className="font-semibold text-amber-900 dark:text-amber-200">Worked example (about 40 seconds)</p>
      <p className="mt-3">
        <b>Statement:</b> Online learning platforms are attracting a large number of students because of their flexibility and convenience. However, traditional
        classrooms still hold importance, highlighting the benefits of face-to-face interaction and direct communication with teachers.
      </p>
      <p className="mt-2">
        <b>Inferences:</b>
      </p>
      <p className="mt-1">I). Students have started using online learning platforms because they are convenient and flexible.</p>
      <p className="mt-1">II). Students value direct interaction with teachers and classmates during the learning process.</p>
      <ol className="mt-3 list-decimal space-y-1 pl-5">
        <li>
          <b>I</b> restates the first sentence: platforms attract students <i>because of</i> flexibility and convenience.{' '}
          <span className="font-semibold text-emerald-700 dark:text-emerald-300">Follows.</span>
        </li>
        <li>
          <b>II</b> looks close, but the statement says classrooms <i>offer</i> face-to-face benefits — not that students <i>value</i> them — and it never mentions
          classmates. <span className="font-semibold text-rose-700 dark:text-rose-300">Does not follow.</span>
        </li>
        <li>
          Hence, <b>(a) only inference I follows</b>.
        </li>
      </ol>
    </div>
  )
}

export default function StatementInference() {
  const [difficulty, setDifficulty] = useState<InferenceDifficulty>('medium')
  const [count, setCount] = useState(10)
  const [questions, setQuestions] = useState<MCQQuestion[] | null>(null)
  const [sessionKey, setSessionKey] = useState(0)

  function start() {
    setQuestions(generateInferenceQuestions(difficulty, count))
    setSessionKey((k) => k + 1)
  }

  if (questions) {
    return (
      <MCQQuizRunner
        key={sessionKey}
        replayWrong
        gameId="statement-inference"
        questions={questions}
        showCorrectInReview
        onExit={() => setQuestions(null)}
        onRestart={start}
      />
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link to="/reasoning" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← Reasoning
      </Link>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">Statement & Inference</h1>
        <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
          Mains
        </span>
      </div>

      <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">How to play</h2>
      <p className="mt-2 text-slate-500 dark:text-slate-400">
        Each question gives a <b>statement</b> followed by two (sometimes three) <b>inferences</b>. An inference is something that can be deduced from the given
        facts alone. Decide which inferences are implicit in the statement. Two-inference questions always use these five answers:
      </p>
      <ul className="mt-3 space-y-1 text-sm text-slate-500 dark:text-slate-400">
        {INFERENCE_TWO_OPTIONS.map((o, i) => (
          <li key={o}>
            ({'abcde'[i]}) {o}.
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
        Three-inference questions on Hard offer five combinations. After the session, every question is reviewed with the answer and why each inference does or
        does not follow.
      </p>

      <TipsCard
        title="Quick exam tips"
        example={<WorkedExample />}
        sections={[
          {
            heading: 'An inference follows if…',
            points: [
              <>
                The statement <b>says it</b>, in other words, or it <b>must be true</b> because of what is said ("lowest in 50 years" → no colder night in 50 years).
              </>,
              <>
                It is the <b>clear purpose</b> behind a stated action (the doctor advises less salt for high blood pressure → less salt helps blood pressure).
              </>,
              <>
                Signal words carry meaning: <b>"for the first time", "unlike last year", "contrary to popular belief", "until", "only"</b>.
              </>,
            ],
          },
          {
            heading: 'Red flags — it does not follow',
            points: [
              <>
                <b>New details:</b> a number, a time period, a reason or a group (classmates, other airlines) the statement never mentions.
              </>,
              <>
                <b>Scope stretched:</b> some → all, eligible → will get, allowed → does, one event → always.
              </>,
              <>
                <b>Since is not because:</b> two things happening together does not prove one caused the other.
              </>,
              <>
                <b>Absolute words</b> — all, completely, certainly, never — when the statement is softer.
              </>,
              <>
                <b>Change vs amount:</b> "website visits tripled" does not tell you online readers now outnumber print readers.
              </>,
            ],
          },
          {
            heading: 'Saving time in the exam',
            points: [
              <>Underline the key words in the statement first, then test each inference word by word against them.</>,
              <>If an inference adds even one fact you cannot point to in the statement, reject it.</>,
              <>Do not use your own knowledge or opinion — "true in real life" is not the test.</>,
              <>
                <b>"Either"</b> is very rare in inference questions; check both-follow and neither first.
              </>,
              <>Aim for 30–40 seconds per question.</>,
            ],
          },
        ]}
      />

      <div className="mt-8 rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
        <h2 className="font-semibold text-slate-800 dark:text-slate-200">Difficulty</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {DIFFICULTIES.map((d) => (
            <button
              key={d.id}
              onClick={() => setDifficulty(d.id)}
              className={[
                'rounded-lg px-4 py-2 text-sm font-semibold transition',
                difficulty === d.id ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200',
              ].join(' ')}
            >
              {d.label}
              <span className={['ml-1.5 font-normal', difficulty === d.id ? 'text-indigo-100' : 'text-slate-400 dark:text-slate-500'].join(' ')}>
                ({d.description})
              </span>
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
          Start · {difficulty} · {Math.min(count, INFERENCE_BANK_SIZE[difficulty])} questions
        </button>
      </div>
    </div>
  )
}
