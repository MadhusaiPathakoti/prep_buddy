import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import DwEditor from '../../components/descriptive/DwEditor'
import DwReview, { PromptCard } from '../../components/descriptive/DwReview'
import { typeInfo } from '../../data/descriptive/pyq'
import { DW_TASKS } from '../../data/descriptive/tasks'
import type { DwTask, DwType } from '../../data/descriptive/types'
import { bodyWordCount, fmtTime } from '../../lib/descriptive'

type Pattern = 'new' | 'old'
interface Section {
  name: string
  marks: number
  options: DwTask[]
}

const TOTAL_SECONDS = 30 * 60

const pick = <T,>(arr: T[], n: number): T[] => [...arr].sort(() => Math.random() - 0.5).slice(0, n)
const ofType = (t: DwType) => DW_TASKS.filter((x) => x.type === t)

function buildPaper(pattern: Pattern): Section[] {
  if (pattern === 'new') {
    return [
      { name: 'Section A · Email', marks: 10, options: pick(ofType('email'), 2) },
      { name: 'Section B · Situation Analysis', marks: 10, options: pick(ofType('situation'), 2) },
      { name: 'Section C · Report or Précis', marks: 10, options: [...pick(ofType('report'), 1), ...pick(ofType('precis'), 1)] },
    ]
  }
  return [
    { name: 'Q1 · Letter', marks: 25, options: pick(ofType('letter'), 2) },
    { name: 'Q2 · Essay', marks: 25, options: pick(ofType('essay'), 2) },
  ]
}

/** The full 30-minute paper: one option per section, one shared clock, then a review of each answer. */
export default function DescriptiveMock() {
  const [pattern, setPattern] = useState<Pattern>('new')
  const [stage, setStage] = useState<'setup' | 'exam' | 'review'>('setup')
  const [paper, setPaper] = useState<Section[]>([])
  const [active, setActive] = useState(0)
  const [chosen, setChosen] = useState<(string | null)[]>([])
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [elapsed, setElapsed] = useState(0)
  const [at, setAt] = useState(0)

  useEffect(() => {
    if (stage !== 'exam') return
    const t = setInterval(() => setElapsed((e) => e + 1), 1000)
    return () => clearInterval(t)
  }, [stage])

  useEffect(() => {
    if (stage === 'exam' && elapsed >= TOTAL_SECONDS) submit()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elapsed, stage])

  // warn before leaving mid-exam
  useEffect(() => {
    if (stage !== 'exam') return
    const h = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', h)
    return () => window.removeEventListener('beforeunload', h)
  }, [stage])

  function start() {
    const p = buildPaper(pattern)
    setPaper(p)
    setChosen(p.map(() => null))
    setAnswers({})
    setActive(0)
    setElapsed(0)
    setStage('exam')
  }

  function submit() {
    setAt(Date.now())
    setStage('review')
    setActive(0)
    window.scrollTo({ top: 0 })
  }

  const back = (
    <Link to="/english/descriptive" className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
      ← Descriptive Writing
    </Link>
  )

  if (stage === 'setup') {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        {back}
        <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Timed Mock · 30 minutes</h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">
          One clock for the whole paper. Pick one option in each section, switch between sections freely, and submit when you are done
          (or when time runs out).
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {(
            [
              ['new', 'Newer pattern', '3 sections, 2 options each: Email · Situation Analysis · Report or Précis. 10 marks each.'],
              ['old', 'Older pattern', 'Letter + Essay, 2 options each. 25 marks each.'],
            ] as const
          ).map(([p, title, desc]) => (
            <button
              key={p}
              onClick={() => setPattern(p)}
              className={[
                'rounded-3xl p-5 text-left ring-2 transition',
                pattern === p
                  ? 'bg-indigo-50 ring-indigo-500 dark:bg-indigo-500/10'
                  : 'bg-white ring-slate-200 hover:ring-indigo-300 dark:bg-slate-800 dark:ring-slate-700',
              ].join(' ')}
            >
              <div className="font-bold text-slate-900 dark:text-slate-100">{title}</div>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{desc}</p>
            </button>
          ))}
        </div>
        <ul className="mt-6 list-disc space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-300">
          <li>Spell-check is off and pasting is disabled, as in the exam.</li>
          <li>Suggested split (newer pattern): email 7 min, situation 9 min, report/précis 10 min, checking 3 min.</li>
          <li>Your answers stay on this page only. Leaving the page ends the mock.</li>
        </ul>
        <button onClick={start} className="mt-6 rounded-xl bg-indigo-600 px-5 py-2.5 font-semibold text-white hover:bg-indigo-700">
          Start the 30-minute mock
        </button>
      </div>
    )
  }

  const section = paper[active]
  const chosenTask = section ? section.options.find((t) => t.id === chosen[active]) : undefined

  if (stage === 'exam') {
    const remaining = TOTAL_SECONDS - elapsed
    return (
      <div className="mx-auto max-w-3xl px-4 py-6">
        <div className="sticky top-0 z-10 mb-4 rounded-2xl bg-white/95 px-4 py-2 shadow-sm ring-1 ring-slate-200 backdrop-blur dark:bg-slate-800/95 dark:ring-slate-700">
          <div className="flex items-center justify-between">
            <span className={['font-mono text-xl font-bold tabular-nums', remaining <= 120 ? 'text-rose-600' : 'text-slate-800 dark:text-slate-100'].join(' ')}>
              {fmtTime(remaining)}
            </span>
            <button
              onClick={() => {
                if (window.confirm('Submit the whole paper now?')) submit()
              }}
              className="rounded-xl bg-emerald-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Submit paper
            </button>
          </div>
          <div className="mt-2 flex gap-2 overflow-x-auto">
            {paper.map((s, i) => {
              const t = s.options.find((o) => o.id === chosen[i])
              const n = t ? bodyWordCount(t.type, answers[t.id] ?? '') : 0
              return (
                <button
                  key={s.name}
                  onClick={() => setActive(i)}
                  className={[
                    'shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition',
                    active === i ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300',
                  ].join(' ')}
                >
                  {s.name.split(' · ')[1]} {n > 0 ? `· ${n}w` : ''}
                </button>
              )
            })}
          </div>
        </div>

        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          {section.name} <span className="text-sm font-medium text-slate-500">({section.marks} marks) · attempt any one</span>
        </h2>
        <div className="mt-3 space-y-3">
          {section.options.map((t) => (
            <label key={t.id} className="block cursor-pointer">
              <div className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                <input
                  type="radio"
                  name={`sec-${active}`}
                  checked={chosen[active] === t.id}
                  onChange={() => setChosen((c) => c.map((x, i) => (i === active ? t.id : x)))}
                  className="h-4 w-4 accent-indigo-600"
                />
                Option: {typeInfo(t.type).label}
              </div>
              <PromptCard task={t} />
            </label>
          ))}
        </div>
        {chosenTask ? (
          <div className="mt-4">
            <DwEditor
              key={chosenTask.id}
              task={chosenTask}
              keepDraft={false}
              rows={12}
              value={answers[chosenTask.id] ?? ''}
              onChange={(v) => setAnswers((a) => ({ ...a, [chosenTask.id]: v }))}
            />
            {active < paper.length - 1 && (
              <button onClick={() => setActive(active + 1)} className="mt-3 text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
                Next section →
              </button>
            )}
          </div>
        ) : (
          <p className="mt-4 text-sm text-slate-500">Select an option above to start writing.</p>
        )}
      </div>
    )
  }

  // review
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      {back}
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Mock review</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">
        Time used: {fmtTime(Math.min(elapsed, TOTAL_SECONDS))} of 30:00. Review each answer, score it, and get AI feedback.
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        {paper.map((s, i) => (
          <button
            key={s.name}
            onClick={() => setActive(i)}
            className={[
              'rounded-full px-3 py-1.5 text-sm font-semibold transition',
              active === i ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300',
            ].join(' ')}
          >
            {s.name}
          </button>
        ))}
      </div>
      <div className="mt-5">
        {chosenTask ? (
          <>
            <details className="mb-5 rounded-2xl bg-slate-50 p-4 text-sm ring-1 ring-slate-200 dark:bg-slate-800/60 dark:ring-slate-700">
              <summary className="cursor-pointer font-semibold text-slate-700 dark:text-slate-200">Question: {chosenTask.title}</summary>
              <div className="mt-3">
                <PromptCard task={chosenTask} />
              </div>
            </details>
            <DwReview key={chosenTask.id} task={chosenTask} text={answers[chosenTask.id] ?? ''} seconds={0} at={at + active} />
            <p className="mt-3 text-xs text-slate-500">
              This section carries {section.marks} marks; scores here are out of 10, so multiply by {section.marks / 10} for your section mark.
            </p>
          </>
        ) : (
          <div className="rounded-3xl bg-white p-5 ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
            <p className="text-sm text-rose-600">You did not attempt this section: 0 / {section.marks}.</p>
            <p className="mt-2 text-sm text-slate-500">Model answers for its options:</p>
            {section.options.map((t) => (
              <Link key={t.id} to={`/english/descriptive/practice/${t.id}`} className="mt-1 block text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
                {t.title} →
              </Link>
            ))}
          </div>
        )}
      </div>
      <button onClick={() => setStage('setup')} className="mt-8 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
        Take another mock
      </button>
    </div>
  )
}
