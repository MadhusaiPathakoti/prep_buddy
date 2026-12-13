import { useState } from 'react'
import { Link } from 'react-router-dom'
import MCQQuizRunner from '../../components/MCQQuizRunner'
import TipsCard from '../../components/TipsCard'
import type { MCQQuestion } from '../../lib/generators'
import { EFFECT_BANK_SIZE, generateStatementEffectQuestions, type EffectDifficulty } from '../../lib/statementEffect'

const QUESTION_COUNTS = [3, 5, 8, 10, 12, 15]

const DIFFICULTIES: { id: EffectDifficulty; label: string; description: string }[] = [
  { id: 'easy', label: 'Easy', description: 'wrong options are extreme or absurd' },
  { id: 'medium', label: 'Medium', description: 'causes, suggestions, "NOT an effect", "None of these"' },
  { id: 'hard', label: 'Hard', description: 'every wrong option is on-topic: wrong target, cause, wrong direction' },
  { id: 'mixed', label: 'Mixed', description: 'a blend of all three' },
]

function WorkedExample() {
  return (
    <div className="rounded-2xl bg-white/70 dark:bg-slate-900/40 p-4 text-sm text-slate-800 dark:text-slate-100">
      <p className="font-semibold text-amber-900 dark:text-amber-200">Worked example (about 30 seconds)</p>
      <p className="mt-3">
        <b>Statement:</b> A leading automobile manufacturer has announced the launch of its new electric scooter on August 1. The company claims that the scooter
        will provide a driving range of up to 250 kilometres on a single charge and will be available at affordable prices for customers across different
        segments.
      </p>
      <p className="mt-2 font-semibold">Which of the following will be an effect of the above statement?</p>
      <ul className="mt-1 space-y-0.5">
        <li>(a) All other automobile manufacturers will stop producing petrol vehicles from August 1.</li>
        <li>
          (b) The electric vehicle revolution may move a step ahead and customers of the company might enjoy the upgraded technology and longer driving range.
        </li>
        <li>(c) Other automobile companies will immediately stop selling their existing electric vehicles.</li>
        <li>(d) The entire automobile market of the country should be under this company for a better future.</li>
        <li>(e) None of these.</li>
      </ul>
      <ol className="mt-3 list-decimal space-y-1 pl-5">
        <li>
          <b>(a)</b> and <b>(c)</b> claim what <i>other</i> companies will do — one launch cannot force that.{' '}
          <span className="font-semibold text-rose-700 dark:text-rose-300">Out.</span>
        </li>
        <li>
          <b>(d)</b> uses "should" — it is an opinion, not an effect. <span className="font-semibold text-rose-700 dark:text-rose-300">Out.</span>
        </li>
        <li>
          <b>(b)</b> follows directly: a longer range at an affordable price helps electric mobility and the company's customers, and it uses the soft words "may"
          and "might". <span className="font-semibold text-emerald-700 dark:text-emerald-300">Answer (b).</span>
        </li>
      </ol>
    </div>
  )
}

export default function StatementEffect() {
  const [difficulty, setDifficulty] = useState<EffectDifficulty>('medium')
  const [count, setCount] = useState(10)
  const [questions, setQuestions] = useState<MCQQuestion[] | null>(null)
  const [sessionKey, setSessionKey] = useState(0)

  function start() {
    setQuestions(generateStatementEffectQuestions(difficulty, count))
    setSessionKey((k) => k + 1)
  }

  if (questions) {
    return (
      <MCQQuizRunner
        key={sessionKey}
        replayWrong
        gameId="statement-effect"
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
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">Statement & Effect</h1>
        <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
          Mains
        </span>
      </div>

      <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">How to play</h2>
      <p className="mt-2 text-slate-500 dark:text-slate-400">
        Each question describes an <b>event or decision</b> — a launch, a policy, a price change, a natural event — and asks{' '}
        <b>which option will be an effect of it</b>. Four options are given in random order, and <b>(e) None of these</b> is always last. Some Hard questions turn
        it around and ask which option will <b>NOT</b> be an effect.
      </p>
      <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
        After the session, every question is reviewed with the answer, why it follows, and why each other option fails.
      </p>

      <TipsCard
        title="Quick exam tips"
        example={<WorkedExample />}
        sections={[
          {
            heading: 'What counts as an effect',
            points: [
              <>
                Something that happens <b>after</b> the event and <b>because of</b> it.
              </>,
              <>
                It is <b>direct and realistic</b> — the first, natural consequence, not a long chain of "and then…".
              </>,
              <>
                Right answers usually use soft words: <b>may, might, likely, some</b>.
              </>,
            ],
          },
          {
            heading: 'Traps — rule these out fast',
            points: [
              <>
                <b>Cause, not effect:</b> the reason the event happened ("rainfall was below normal", "the airline was badly managed"). It comes <i>before</i> the
                event.
              </>,
              <>
                <b>Course of action / opinion:</b> any option with <b>should</b> or <b>must</b> is a suggestion, not an effect.
              </>,
              <>
                <b>Extreme words:</b> all, every, never, completely, forever, immediately — one event rarely changes everything.
              </>,
              <>
                <b>Other people's decisions:</b> what competitors or other states "will" do cannot be inferred from one event.
              </>,
              <>
                <b>Wrong direction:</b> an option that says the opposite of what the event does (a weaker rupee making studying abroad cheaper).
              </>,
            ],
          },
          {
            heading: 'Saving time in the exam',
            points: [
              <>Strike out extreme and "should" options first — usually that leaves one or two.</>,
              <>Between two survivors, ask "would this happen because of this event, without any outside assumption?"</>,
              <>
                For <b>NOT an effect</b> questions, three options will be reasonable; the answer is the exaggerated or opposite one.
              </>,
              <>
                Mark <b>(e) None of these</b> only after every option has failed a test.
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
          Start · {difficulty} · {Math.min(count, EFFECT_BANK_SIZE[difficulty])} questions
        </button>
      </div>
    </div>
  )
}
