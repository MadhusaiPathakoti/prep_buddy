import { useState } from 'react'
import { Link } from 'react-router-dom'
import MCQQuizRunner from '../../components/MCQQuizRunner'
import TipsCard from '../../components/TipsCard'
import type { MCQQuestion } from '../../lib/generators'
import { COA_BANK_SIZE, COA_TWO_OPTIONS, generateCourseOfActionQuestions, type CoaDifficulty } from '../../lib/courseOfAction'

const QUESTION_COUNTS = [3, 5, 8, 10, 12, 15]

const DIFFICULTIES: { id: CoaDifficulty; label: string; description: string }[] = [
  { id: 'easy', label: 'Easy', description: 'two courses, the wrong one is plainly extreme' },
  { id: 'medium', label: 'Medium', description: 'two or three courses that both sound sensible' },
  { id: 'hard', label: 'Hard', description: 'passage-based, vague or misdirected courses as traps' },
  { id: 'mixed', label: 'Mixed', description: 'a blend of all three' },
]

function WorkedExample() {
  return (
    <div className="rounded-2xl bg-white/70 dark:bg-slate-900/40 p-4 text-sm text-slate-800 dark:text-slate-100">
      <p className="font-semibold text-amber-900 dark:text-amber-200">Worked example (about 30 seconds)</p>
      <p className="mt-3">
        <b>Statement:</b> Several cases of dengue have been reported in a residential locality over the past week.
      </p>
      <p className="mt-2">
        <b>Courses of action:</b>
      </p>
      <p className="mt-1">I. The municipal authorities should carry out fogging and remove stagnant water in the locality.</p>
      <p className="mt-1">II. All residents should be asked to leave the locality.</p>
      <ol className="mt-3 list-decimal space-y-1 pl-5">
        <li>
          <b>The problem:</b> dengue is spreading, and it spreads through mosquitoes that breed in stagnant water.
        </li>
        <li>
          <b>Course I</b> attacks the cause, is practical and is the job of the municipality.{' '}
          <span className="font-semibold text-emerald-700 dark:text-emerald-300">Follows.</span>
        </li>
        <li>
          <b>Course II</b> is impractical and far out of proportion to the problem.{' '}
          <span className="font-semibold text-rose-700 dark:text-rose-300">Does not follow.</span>
        </li>
        <li>
          Hence, <b>(a) only I follows</b>.
        </li>
      </ol>
    </div>
  )
}

export default function CourseOfAction() {
  const [difficulty, setDifficulty] = useState<CoaDifficulty>('medium')
  const [count, setCount] = useState(10)
  const [questions, setQuestions] = useState<MCQQuestion[] | null>(null)
  const [sessionKey, setSessionKey] = useState(0)

  function start() {
    setQuestions(generateCourseOfActionQuestions(difficulty, count))
    setSessionKey((k) => k + 1)
  }

  if (questions) {
    return (
      <MCQQuizRunner
        key={sessionKey}
        replayWrong
        gameId="course-of-action"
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
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">Statement & Course of Action</h1>
        <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
          Mains
        </span>
      </div>

      <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">How to play</h2>
      <p className="mt-2 text-slate-500 dark:text-slate-400">
        Each question describes a <b>problem or situation</b>, followed by two (or, on Hard, three) suggested <b>courses of action</b>. A course of action{' '}
        <b>follows</b> if it is a practical step that solves the problem or reduces its harm. Two-course questions always use these five answers:
      </p>
      <ul className="mt-3 space-y-1 text-sm text-slate-500 dark:text-slate-400">
        {COA_TWO_OPTIONS.map((o, i) => (
          <li key={o}>
            ({'abcde'[i]}) {o}.
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
        Three-course questions offer five combinations such as "only I and III follow" or "all follow". After the session, every question is reviewed with the
        answer and why each course of action does or does not follow.
      </p>

      <TipsCard
        title="Quick exam tips"
        example={<WorkedExample />}
        sections={[
          {
            heading: 'A course of action follows if it…',
            points: [
              <>
                <b>Solves the problem or reduces its harm</b> — either a quick relief now or a lasting fix later. Both kinds can follow together.
              </>,
              <>
                Is <b>practical and possible</b> with normal resources.
              </>,
              <>
                Is taken by the <b>right authority</b> (the municipality for drains, the police for crime, the bank for its customers).
              </>,
              <>
                Is <b>fair and proportionate</b>: it targets the people or the cause behind the problem.
              </>,
            ],
          },
          {
            heading: 'Red flags — it does not follow',
            points: [
              <>
                <b>Extreme steps:</b> ban, shut down, scrap, close forever, for the whole country — when the problem is limited.
              </>,
              <>
                <b>Punishment without inquiry:</b> "dismiss / jail immediately" before the cause is known.
              </>,
              <>
                <b>Punishing the innocent:</b> "cut the salaries of all teachers" when only some are absent.
              </>,
              <>
                <b>Giving up:</b> abandoning the service or the people instead of fixing the problem (close the hospital, stop the trains).
              </>,
              <>
                <b>Making it worse or missing the point:</b> doubling fees when students drop out for lack of money.
              </>,
            ],
          },
          {
            heading: 'Saving time in the exam',
            points: [
              <>First name the problem in a few words, then ask of each course: "does this fix that, sensibly?"</>,
              <>Strike out a course as soon as you see an extreme word or a punishment without inquiry.</>,
              <>
                <b>"Either I or II"</b> is very rare — use it only if the two courses are true alternatives and each alone solves the problem.
              </>,
              <>Do not reject a course just because it is only a partial fix — reducing the harm is enough.</>,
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
          Start · {difficulty} · {Math.min(count, COA_BANK_SIZE[difficulty])} questions
        </button>
      </div>
    </div>
  )
}
