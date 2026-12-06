import { useState } from 'react'
import { Link } from 'react-router-dom'
import MCQQuizRunner from '../../components/MCQQuizRunner'
import TipsCard from '../../components/TipsCard'
import { generateCodedInequalityQuestions, type CodedDifficulty, type CodedFormat, type CodedSymbols } from '../../lib/codedInequality'
import type { MCQQuestion } from '../../lib/generators'

const QUESTION_COUNTS = [3, 5, 8, 10, 15, 20, 30]

const DIFFICULTIES: { id: CodedDifficulty; label: string; description: string }[] = [
  { id: 'easy', label: 'Easy', description: '3-4 letters, or two short clauses' },
  { id: 'medium', label: 'Medium', description: '5-7 letters, or three clauses' },
  { id: 'hard', label: 'Hard', description: '8-10 letters, or four clauses' },
  { id: 'mixed', label: 'Mixed', description: 'a blend of all three' },
]

const FORMATS: { id: CodedFormat; label: string; description: string }[] = [
  { id: 'mixed', label: 'Both', description: 'half and half' },
  { id: 'two', label: 'Two conclusions', description: 'only I / only II / either / neither / both' },
  { id: 'three', label: 'Three conclusions', description: '"Only II and III follow"' },
]

const SYMBOLS: { id: CodedSymbols; label: string; description: string }[] = [
  { id: 'varied', label: 'Different every question', description: '@ # % $ & ^ with new meanings and wordings' },
  { id: 'fixed', label: 'Fixed', description: '@ > · # ≥ · % < · $ ≤ · & =' },
]

/** The exam question: decoded, with the answer worked out. Its facts are checked in scripts/verify-coded-inequality.ts. */
const EXAMPLE_STATEMENT = 'R ^ P % D; Q ^ M @ R % G; H & L ^ T # W; T & Q # Z % B'
const EXAMPLE_DECODED = ['R = P ≤ D', 'Q = M > R ≤ G', 'H ≥ L = T < W', 'T ≥ Q < Z ≤ B']

function WorkedExample() {
  return (
    <div className="rounded-2xl bg-white/70 dark:bg-slate-900/40 p-4 text-sm text-slate-800 dark:text-slate-100">
      <p className="font-semibold text-amber-900 dark:text-amber-200">Worked example — decode, then solve</p>
      <ul className="mt-2 space-y-0.5 font-mono text-xs sm:text-sm">
        <li>@ means "greater than" → &gt;</li>
        <li>% means "not greater than" → ≤</li>
        <li># means "less than" → &lt;</li>
        <li>&amp; means "not less than" → ≥</li>
        <li>^ means "neither greater nor less" → =</li>
      </ul>
      <p className="mt-3">
        Statement: <span className="font-mono font-bold">{EXAMPLE_STATEMENT}</span>
      </p>
      <p className="mt-1">Conclusions: I. <span className="font-mono">L &amp; P</span> &nbsp; II. <span className="font-mono">Q # D</span> &nbsp; III. <span className="font-mono">W @ R</span></p>
      <ol className="mt-3 list-decimal space-y-1.5 pl-5">
        <li>
          <b>Decode once</b>, clause by clause: <span className="font-mono">{EXAMPLE_DECODED.join(' ; ')}</span>. Conclusions: I. L ≥ P · II. Q &lt; D · III. W &gt; R.
        </li>
        <li>
          <b>I · L ≥ P.</b> Walk from L: <span className="font-mono">L = T ≥ Q = M &gt; R = P</span> — all one way, one strict link, so <b>L &gt; P</b>: L ≥ P <b>follows</b>.
        </li>
        <li>
          <b>II · Q &lt; D.</b> Walk from Q: <span className="font-mono">Q = M &gt; R = P ≤ D</span> — it goes down, then up: a valley. <b>Nothing certain</b>, does <b>not follow</b>.
        </li>
        <li>
          <b>III · W &gt; R.</b> <span className="font-mono">W &gt; T ≥ Q = M &gt; R</span> — all one way, strict: W &gt; R <b>follows</b>.
        </li>
        <li>
          I and III follow, II does not: <b>Only I and III follow</b>.
        </li>
      </ol>
    </div>
  )
}

export default function CodedInequality() {
  const [difficulty, setDifficulty] = useState<CodedDifficulty>('medium')
  const [format, setFormat] = useState<CodedFormat>('mixed')
  const [symbols, setSymbols] = useState<CodedSymbols>('varied')
  const [count, setCount] = useState(10)
  const [questions, setQuestions] = useState<MCQQuestion[] | null>(null)
  const [sessionKey, setSessionKey] = useState(0)

  function generate() {
    return generateCodedInequalityQuestions(difficulty, count, format, symbols)
  }

  function start() {
    setQuestions(generate())
    setSessionKey((k) => k + 1)
  }

  if (questions) {
    return (
      <MCQQuizRunner
        key={sessionKey}
        replayWrong
        gameId="coded-inequality"
        questions={questions}
        showCorrectInReview
        onExit={() => setQuestions(null)}
        onRestart={() => {
          setQuestions(generate())
          setSessionKey((k) => k + 1)
        }}
      />
    )
  }

  const pill = (active: boolean) =>
    [
      'rounded-lg px-4 py-2 text-sm font-semibold transition',
      active ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200',
    ].join(' ')
  const sub = (active: boolean) => ['ml-1.5 font-normal', active ? 'text-indigo-100' : 'text-slate-400 dark:text-slate-500'].join(' ')

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link to="/reasoning" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← Reasoning
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Coded Inequality</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">
        The symbols <span className="font-mono">@ # % $ &amp; ^</span> stand for "greater than", "not less than", "not greater than", "neither
        greater nor less than" and so on — the meanings are given above each question and change from one question to the next. Decode the statements (often clauses sharing a letter, e.g.{' '}
        <span className="font-mono">R ^ P % D; Q ^ M @ R % G</span>) and decide which conclusions definitely follow. Answers are either the
        usual five (only I / only II / either / neither / both) or, with three conclusions, the ones that follow ("Only II and III follow").
      </p>

      <TipsCard
        title="How to solve each one quickly"
        example={<WorkedExample />}
        sections={[
          {
            heading: 'Decode first, in one pass',
            points: [
              <>
                Write the five meanings beside the question as maths symbols: <b>greater than &gt; · not less than ≥ · less than &lt; · not greater than ≤ · neither greater nor less than =</b>. “Smaller” and “less” mean the same.
              </>,
              <>
                Then rewrite the <b>whole statement and the conclusions</b> in maths symbols before you think about answers. Never decode a symbol twice.
              </>,
              <>
                The meanings change from question to question — never rely on the last question’s code.
              </>,
            ],
          },
          {
            heading: 'Then it is an ordinary inequality chain',
            points: [
              <>
                For each conclusion look <b>only at the links between its two letters</b>. If they all point one way (= never blocks), the letters are related: any strict link makes it strict, otherwise it is ≥ / ≤ (or = if every link is =).
              </>,
              <>
                If you meet <b>both directions</b> (a peak ≤ … ≥ or a valley ≥ … ≤), the two letters are <b>not related</b> — the conclusion does not follow.
              </>,
              <>
                A conclusion follows when what you found <b>implies</b> it: <span className="font-mono">&gt;</span> gives &gt; and ≥; <span className="font-mono">≥</span> gives only ≥; <span className="font-mono">=</span> gives =, ≥ and ≤.
              </>,
            ],
          },
          {
            heading: 'When two clauses share a letter',
            points: [
              <>
                The shared letter is the <b>junction</b>: a path from one clause to the other goes through it. It can stand <b>in the middle</b> of both clauses, e.g. <span className="font-mono">Q = M &gt; R ≤ G</span> and <span className="font-mono">R = P ≤ D</span>: from Q the path to D runs <span className="font-mono">Q = M &gt; R = P ≤ D</span>.
              </>,
              <>
                Walking a clause <b>backwards</b> flips its symbols (&gt;↔&lt;, ≥↔≤, = stays). Check the direction of every link on the path before you read the result.
              </>,
            ],
          },
          {
            heading: 'Three conclusions',
            points: [
              <>
                Judge <b>each conclusion on its own</b>, tick or cross, then pick the option naming exactly the ticked ones. There is no “either” in this layout.
              </>,
              <>
                “None follows” is a real answer — do not pick it just because the first conclusion fails.
              </>,
            ],
          },
          {
            heading: 'Traps',
            points: [
              <>
                <b>“Not greater than” is ≤, not &lt;</b> and <b>“not less than” is ≥, not &gt;</b>. Reading them as strict turns a true conclusion into a false one.
              </>,
              <>
                <b>“Neither greater than nor less than”</b> is =.
              </>,
              <>
                A conclusion such as <span className="font-mono">Q # D</span> is read <b>in its own direction</b>: Q &lt; D is not the same as D &lt; Q.
              </>,
            ],
          },
        ]}
      />

      <div className="mt-8 rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
        <h2 className="font-semibold text-slate-800 dark:text-slate-200">Conclusions per question</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {FORMATS.map((f) => (
            <button key={f.id} onClick={() => setFormat(f.id)} className={pill(format === f.id)}>
              {f.label}
              <span className={sub(format === f.id)}>({f.description})</span>
            </button>
          ))}
        </div>

        <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">Symbols</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {SYMBOLS.map((s) => (
            <button key={s.id} onClick={() => setSymbols(s.id)} className={pill(symbols === s.id)}>
              {s.label}
              <span className={sub(symbols === s.id)}>({s.description})</span>
            </button>
          ))}
        </div>

        <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">Difficulty</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {DIFFICULTIES.map((d) => (
            <button key={d.id} onClick={() => setDifficulty(d.id)} className={pill(difficulty === d.id)}>
              {d.label}
              <span className={sub(difficulty === d.id)}>({d.description})</span>
            </button>
          ))}
        </div>

        <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">Number of questions</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {QUESTION_COUNTS.map((c) => (
            <button key={c} onClick={() => setCount(c)} className={pill(count === c)}>
              {c}
            </button>
          ))}
        </div>

        <button
          onClick={start}
          className="mt-8 w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99]"
        >
          Start · {difficulty} · {count} questions
        </button>
      </div>
    </div>
  )
}
