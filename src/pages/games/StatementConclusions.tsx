import { useState } from 'react'
import { Link } from 'react-router-dom'
import MCQQuizRunner from '../../components/MCQQuizRunner'
import TipsCard from '../../components/TipsCard'
import { generateStatementConclusionQuestions, type MCQQuestion, type StatementConclusionDifficulty } from '../../lib/generators'

const QUESTION_COUNTS = [3, 5, 8, 10, 15, 20, 30]

const DIFFICULTIES: { id: StatementConclusionDifficulty; label: string; description: string }[] = [
  { id: 'easy', label: 'Easy', description: '3-4 element chains, or two 3-letter broken clauses' },
  { id: 'medium', label: 'Medium', description: '5-7 element chains, or three 3-4 letter broken clauses' },
  { id: 'hard', label: 'Hard', description: '8-10 element chains, or four 4-5 letter broken clauses' },
  { id: 'mixed', label: 'Mixed', description: 'A blend of all three, picked per question' },
]

/** The example from the exam: Y > L = U ≤ W = E ≥ M > T, with I. E > L and II. E = L. */
const CHAIN = ['Y', '>', 'L', '=', 'U', '≤', 'W', '=', 'E', '≥', 'M', '>', 'T']
const FROM = 'L'
const TO = 'E'

type Link = '>' | '≥' | '=' | '≤' | '<'

/** What a one-way run of links gives, read left to right; null when it points both ways (a peak or a valley). */
function combine(links: Link[]): Link | null {
  const big = links.some((l) => l === '>' || l === '≥')
  const small = links.some((l) => l === '<' || l === '≤')
  if (big && small) return null
  const strict = links.some((l) => l === '>' || l === '<')
  if (big) return strict ? '>' : '≥'
  if (small) return strict ? '<' : '≤'
  return '='
}

const FLIP: Record<Link, Link> = { '>': '<', '≥': '≤', '=': '=', '≤': '≥', '<': '>' }

function WorkedExample() {
  const a = CHAIN.indexOf(FROM)
  const b = CHAIN.indexOf(TO)
  const links = CHAIN.slice(a + 1, b).filter((_, i) => i % 2 === 0) as Link[]
  const left = combine(links) // FROM ? TO
  const right = left ? FLIP[left] : null // TO ? FROM, the way the conclusions are written
  return (
    <div className="rounded-2xl bg-white/70 dark:bg-slate-900/40 p-4 text-sm text-slate-800 dark:text-slate-100">
      <p className="font-semibold text-amber-900 dark:text-amber-200">Worked example — which conclusions follow? (about 10 seconds)</p>
      <div className="mt-3 overflow-x-auto">
        <div className="flex w-max items-center gap-1 font-mono text-lg font-bold">
          {CHAIN.map((c, i) => (
            <span
              key={i}
              className={i >= a && i <= b ? 'rounded bg-amber-200 px-1 text-amber-900 dark:bg-amber-500/30 dark:text-amber-100' : 'px-1 text-slate-400 dark:text-slate-500'}
            >
              {c}
            </span>
          ))}
        </div>
      </div>
      <p className="mt-2">
        I. <span className="font-mono">E &gt; L</span> &nbsp; II. <span className="font-mono">E = L</span>
      </p>
      <ol className="mt-2 list-decimal space-y-1 pl-5">
        <li>
          Both conclusions are about <b>L and E</b>, so look only at what lies between them (the shaded part). Everything else (<span className="font-mono">Y &gt;</span> and <span className="font-mono">≥ M &gt; T</span>) is noise.
        </li>
        <li>
          Links between them: <span className="font-mono">{links.join('  ')}</span> — {left ? 'they all point the same way (= never blocks).' : 'they point both ways.'}
        </li>
        <li>
          No strict link, but there is a <span className="font-mono">{left}</span> link, so the chain gives <span className="font-mono">L {left} E</span>, i.e. <b className="font-mono">E {right} L</b>.
        </li>
        <li>
          <span className="font-mono">E &gt; L</span> needs a strict link — no. <span className="font-mono">E = L</span> needs all links equal — no. But they are the <b>two halves of ≥</b> on the same pair, so <b>(c) either conclusion I or II follows</b>.
        </li>
      </ol>
    </div>
  )
}

export default function StatementConclusions() {
  const [difficulty, setDifficulty] = useState<StatementConclusionDifficulty>('medium')
  const [count, setCount] = useState(15)
  const [questions, setQuestions] = useState<MCQQuestion[] | null>(null)
  const [sessionKey, setSessionKey] = useState(0)

  function generate() {
    return generateStatementConclusionQuestions(difficulty, count)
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
        gameId="statement-conclusions"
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

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link to="/reasoning" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← Reasoning
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Statement & Conclusions</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">
        A chain of elements linked by <span className="font-mono">&gt;, ≥, =, ≤, &lt;</span> is given, e.g.{' '}
        <span className="font-mono">F &gt; R ≥ T = E &gt; W ≤ Q</span>, followed by two conclusions. About two-thirds
        of questions instead give a "broken" statement — separate clauses sharing a linking element, e.g.{' '}
        <span className="font-mono">L ≤ M &lt; N; O ≥ P = N</span> — that you first need to splice together. Every
        question uses the same five answers:
      </p>
      <ul className="mt-3 space-y-1 text-sm text-slate-500 dark:text-slate-400">
        <li>(a) If only conclusion I follows.</li>
        <li>(b) If only conclusion II follows.</li>
        <li>(c) If either conclusion I or II follows.</li>
        <li>(d) If neither conclusion I nor II follows.</li>
        <li>(e) If both conclusions I and II follow.</li>
      </ul>

      <TipsCard
        title="How to solve each one in 10 seconds"
        example={<WorkedExample />}
        sections={[
          {
            heading: 'The 4-step scan (about 2-3 seconds each)',
            points: [
              <>
                <b>1 · Find the two letters</b> of conclusion I and look <b>only at the links between them</b>. Letters and links outside that stretch never matter.
              </>,
              <>
                <b>2 · Check the direction.</b> <span className="font-mono">&gt; ≥</span> point one way, <span className="font-mono">&lt; ≤</span> the other, and <span className="font-mono">=</span> is neutral. If you see <b>both families</b> in the stretch (a peak <span className="font-mono">≤ … ≥</span> or a valley <span className="font-mono">≥ … ≤</span>), the two letters are <b>not related</b>: nothing follows.
              </>,
              <>
                <b>3 · Name the result.</b> One-way stretch: <b>any strict link (&gt; or &lt;) makes it strict</b>; otherwise any <span className="font-mono">≥ / ≤</span> makes it weak (<span className="font-mono">≥ / ≤</span>); all <span className="font-mono">=</span> gives <span className="font-mono">=</span>.
              </>,
              <>
                <b>4 · Compare with the conclusion</b> using the lines below, then do the same for II.
              </>,
            ],
          },
          {
            heading: 'Does the conclusion follow? (the chain gives X ? Y)',
            points: [
              <>
                Chain <span className="font-mono">X &gt; Y</span>: <b>&gt; and ≥ follow</b>; =, &lt;, ≤ do not.
              </>,
              <>
                Chain <span className="font-mono">X ≥ Y</span>: <b>only ≥ follows</b>. Neither &gt; nor = is certain on its own.
              </>,
              <>
                Chain <span className="font-mono">X = Y</span>: <b>=, ≥ and ≤ follow</b>; &gt; and &lt; do not.
              </>,
              <>
                Chain <span className="font-mono">X ≤ Y</span> or <span className="font-mono">X &lt; Y</span>: the mirror image — flip every symbol in the lines above.
              </>,
              <>
                Conclusions are written in their own order (<span className="font-mono">E &gt; L</span>). If your chain reads <span className="font-mono">L ≤ E</span>, <b>flip it to E ≥ L</b> before comparing.
              </>,
            ],
          },
          {
            heading: 'Picking the answer letter',
            points: [
              <>
                <b>Both follow → (e). Only I → (a). Only II → (b).</b> Neither follows alone → look for <b>"either"</b>, otherwise <b>(d) neither</b>.
              </>,
              <>
                <b>"Either I or II" (c)</b> only when <b>both conclusions are about the same two letters</b>, neither follows alone, and together they cover every case that is left:
              </>,
              <>
                · chain gives <span className="font-mono">≥</span> and the conclusions are <span className="font-mono">&gt;</span> and <span className="font-mono">=</span> (or chain <span className="font-mono">≤</span> with <span className="font-mono">&lt;</span> and <span className="font-mono">=</span>) → <b>(c)</b>. This is the example above.
              </>,
              <>
                · peak or valley (no relation) and the conclusions are opposites such as <span className="font-mono">≥</span> with <span className="font-mono">&lt;</span>, or <span className="font-mono">≤</span> with <span className="font-mono">&gt;</span> → <b>(c)</b>.
              </>,
              <>
                Conclusions about <b>different pairs</b> of letters can never be "either".
              </>,
            ],
          },
          {
            heading: 'Broken statements (clauses with ;)',
            points: [
              <>
                Join the clauses at the <b>shared letter</b>. If you have to read a clause backwards, <b>flip every symbol</b>: <span className="font-mono">&gt;↔&lt;</span>, <span className="font-mono">≥↔≤</span>, <span className="font-mono">=</span> stays. So <span className="font-mono">O ≥ P = N</span> read from N is <span className="font-mono">N = P ≤ O</span>.
              </>,
              <>
                Write the finished chain <b>once</b> on paper, then use the 4-step scan. Never keep two clauses in your head.
              </>,
            ],
          },
          {
            heading: 'Traps that cost seconds',
            points: [
              <>
                <b>A ≥ B ≤ C or A ≤ B ≥ C tells you nothing about A and C.</b> The two letters are linked only if the arrows all agree.
              </>,
              <>
                <b>≥ is weaker than it looks:</b> from <span className="font-mono">X ≥ Y</span> you can never say X &gt; Y, and never X = Y — only ≥ (or "either" with the right partner).
              </>,
              <>
                <b>One strict link makes the whole stretch strict</b>, even among many = and ≥ links: <span className="font-mono">A ≥ B = C &gt; D</span> gives A &gt; D.
              </>,
              <>
                Do not read conclusions as a chain: <span className="font-mono">E &gt; L</span> compares just those two letters, and its direction matters (E &gt; L is not L &gt; E).
              </>,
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
          Start · {difficulty} · {count} questions
        </button>
      </div>
    </div>
  )
}
