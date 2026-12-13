import { useState } from 'react'
import { Link } from 'react-router-dom'
import MCQQuizRunner from '../../components/MCQQuizRunner'
import TipsCard from '../../components/TipsCard'
import type { MCQQuestion } from '../../lib/generators'
import { BANK_SIZE, generateStatementArgumentQuestions, TWO_ARG_OPTIONS, type ArgumentsDifficulty } from '../../lib/statementArguments'

const QUESTION_COUNTS = [3, 5, 8, 10, 12, 15]

const DIFFICULTIES: { id: ArgumentsDifficulty; label: string; description: string }[] = [
  { id: 'easy', label: 'Easy', description: 'two arguments, the weak one is obvious' },
  { id: 'medium', label: 'Medium', description: 'close calls, two or three arguments' },
  { id: 'hard', label: 'Hard', description: 'passage-based, strong-looking weak ones and vice versa' },
  { id: 'mixed', label: 'Mixed', description: 'a blend of all three' },
]

function WorkedExample() {
  return (
    <div className="rounded-2xl bg-white/70 dark:bg-slate-900/40 p-4 text-sm text-slate-800 dark:text-slate-100">
      <p className="font-semibold text-amber-900 dark:text-amber-200">Worked example (about 30 seconds)</p>
      <p className="mt-3">
        <b>Statement:</b> Should schools be allowed to enforce strict attendance requirements for students?
      </p>
      <p className="mt-2">
        <b>Arguments:</b>
      </p>
      <p className="mt-1">
        I). Yes. Enforcing attendance requirements helps improve discipline, ensures regular participation in classroom activities and increases the chances of
        better academic performance.
      </p>
      <p className="mt-1">
        II). No. Attendance requirements restrict students' freedom to decide when they want to attend classes and may reduce their ability to manage their own
        schedules.
      </p>
      <ol className="mt-3 list-decimal space-y-1 pl-5">
        <li>
          <b>Argument I</b> gives practical benefits — discipline, regular engagement, better results — that are directly tied to the purpose of education.{' '}
          <span className="font-semibold text-emerald-700 dark:text-emerald-300">Strong.</span>
        </li>
        <li>
          <b>Argument II</b> rests only on personal freedom. It ignores why the rule exists and offers no other way to ensure learning.{' '}
          <span className="font-semibold text-rose-700 dark:text-rose-300">Weak.</span>
        </li>
        <li>
          Hence, <b>(a) only argument I is strong</b>.
        </li>
      </ol>
    </div>
  )
}

export default function StatementArguments() {
  const [difficulty, setDifficulty] = useState<ArgumentsDifficulty>('medium')
  const [count, setCount] = useState(10)
  const [questions, setQuestions] = useState<MCQQuestion[] | null>(null)
  const [sessionKey, setSessionKey] = useState(0)

  const generate = () => generateStatementArgumentQuestions(difficulty, count)

  function start() {
    setQuestions(generate())
    setSessionKey((k) => k + 1)
  }

  if (questions) {
    return (
      <MCQQuizRunner
        key={sessionKey}
        replayWrong
        gameId="statement-arguments"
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
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">Statement & Arguments</h1>
        <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
          Mains
        </span>
      </div>

      <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">How to play</h2>
      <p className="mt-2 text-slate-500 dark:text-slate-400">
        Each question gives a <b>statement</b> — usually a policy question such as "Should X be banned?" — followed by two (or, on Hard, three) <b>arguments</b>{' '}
        for or against it. Decide which arguments are <b>strong</b> and pick the matching answer. Two-argument questions always use these five answers:
      </p>
      <ul className="mt-3 space-y-1 text-sm text-slate-500 dark:text-slate-400">
        {TWO_ARG_OPTIONS.map((o, i) => (
          <li key={o}>
            ({'abcde'[i]}) {o}.
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
        Three-argument questions offer five combinations such as "only I and III are strong" or "all the arguments are strong". After the session, every question
        is reviewed with the answer and why each argument is strong or weak.
      </p>

      <TipsCard
        title="Quick exam tips"
        example={<WorkedExample />}
        sections={[
          {
            heading: 'A strong argument is…',
            points: [
              <>
                <b>Relevant</b> — it is about the statement itself, not something next to it.
              </>,
              <>
                <b>Backed by a reason or a fact</b> — it says <i>why</i>, usually by naming a real consequence of the decision (lives saved, jobs lost, money wasted, access cut off).
              </>,
              <>
                <b>Significant</b> — the effect is serious and affects many people, not a trivial convenience.
              </>,
              <>
                Both a "Yes" and a "No" argument can be strong at the same time. Judge each <b>on its own</b>.
              </>,
            ],
          },
          {
            heading: 'Red flags — the argument is weak',
            points: [
              <>
                <b>Imitation:</b> "other countries / the USA do it".
              </>,
              <>
                <b>Tradition or trend:</b> "it has existed for decades", "everything is digital now", "it is modern / old-fashioned".
              </>,
              <>
                <b>Feelings, likes and habits:</b> "people will be unhappy", "students will not like it", "people are used to it".
              </>,
              <>
                <b>Extreme words:</b> all, every, never, nobody, everyone — a sweeping claim is almost always weak.
              </>,
              <>
                <b>Restating the statement</b> ("Yes, that is how it should be"), slogans ("farmers are the backbone") or an unproven assumption about what will happen.
              </>,
              <>
                <b>Personal freedom alone</b> against a rule made for safety, health or learning.
              </>,
              <>
                <b>Too drastic a remedy:</b> "ban it because of litter / stress" — the problem calls for regulation, not abolition.
              </>,
            ],
          },
          {
            heading: 'Saving time in the exam',
            points: [
              <>Read the statement first and ask "what is the goal of this policy?" — then check whether each argument talks about that goal.</>,
              <>Strike out a weak argument the moment you spot a red flag; you rarely need to read it twice.</>,
              <>
                <b>"Either I or II"</b> is almost never the answer: if a "Yes" and a "No" argument are both strong, the answer is <b>both</b>.
              </>,
              <>Do not use your own opinion or outside knowledge — judge only what the argument says.</>,
              <>Aim for 30–40 seconds per question; in Mains these come in sets of 2–3, so a steady checklist beats deep thought.</>,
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
          Start · {difficulty} · {Math.min(count, BANK_SIZE[difficulty])} questions
        </button>
      </div>
    </div>
  )
}
