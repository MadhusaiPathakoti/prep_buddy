import { useCallback, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import PracticeResults from '../../components/arithmetic/PracticeResults'
import PracticeRunner, { type RunnerResult } from '../../components/arithmetic/PracticeRunner'
import { chapterById, generatePractice, isLevel, LEVELS, newSeed, QUESTION_COUNTS, type Level, type PracticeQuestion } from '../../lib/arithmetic/chapters'
import type { PracticeSetRef } from '../../lib/arithmetic/practiceApi'
import { addSession } from '../../lib/storage'

const LEVEL_INFO: Record<Level, { label: string; blurb: string }> = {
  easy: { label: 'Easy', blurb: 'Direct questions: one idea, small numbers, like the first questions of a Clerk paper.' },
  medium: { label: 'Medium', blurb: 'The standard exam variety: every question type of the chapter at Clerk and Prelims level.' },
  hard: { label: 'Hard', blurb: 'PO-style: bigger numbers, three-step questions and the trickier types.' },
}

const settingsKey = (chapter: string) => `prepbuddy:arith:${chapter}:settings`

function loadSettings(chapter: string): { level: Level; count: number } {
  try {
    const parsed = JSON.parse(localStorage.getItem(settingsKey(chapter)) ?? 'null')
    if (parsed && isLevel(parsed.level) && QUESTION_COUNTS.includes(parsed.count)) return { level: parsed.level, count: parsed.count }
  } catch {
    // unavailable or corrupt: use the defaults
  }
  return { level: 'medium', count: 10 }
}

const chip = (active: boolean) =>
  [
    'rounded-lg px-4 py-2 text-sm font-semibold transition',
    active ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200',
  ].join(' ')

/** `replay` marks a round made only of the questions that were wrong in the one before. */
type Phase =
  | { name: 'setup' }
  | { name: 'run'; set: PracticeSetRef; questions: PracticeQuestion[]; replay: boolean }
  | { name: 'results'; set: PracticeSetRef; questions: PracticeQuestion[]; result: RunnerResult; replay: boolean }

export default function ChapterPractice() {
  const { chapter: chapterParam = '' } = useParams()
  const chapter = chapterById(chapterParam)
  const [settings, setSettings] = useState(() => loadSettings(chapterParam))
  const [phase, setPhase] = useState<Phase>({ name: 'setup' })
  const [error, setError] = useState<string | null>(null)

  const begin = useCallback(
    (level: Level, count: number) => {
      if (!chapter) return
      try {
        const seed = newSeed()
        const questions = generatePractice(chapter.id, level, count, seed)
        setError(null)
        setPhase({ name: 'run', set: { chapter: chapter.id, level, count: questions.length, seed }, questions, replay: false })
      } catch {
        setError('Could not build that set of questions. Please try again.')
      }
    },
    [chapter],
  )

  function start() {
    try {
      localStorage.setItem(settingsKey(chapterParam), JSON.stringify(settings))
    } catch {
      // not remembered
    }
    begin(settings.level, settings.count)
  }

  const finish = useCallback(
    (set: PracticeSetRef, questions: PracticeQuestion[], result: RunnerResult, replay: boolean) => {
      // a replay of the missed questions is practice, not a new session for the stats
      if (!replay) {
        const correct = questions.filter((q, i) => result.answers[i] === q.answer).length
        const skipped = result.answers.filter((a) => a === null).length
        addSession(`arith-${set.chapter}`, { date: new Date().toISOString(), correct, wrongAttempts: questions.length - correct - skipped, skipped, total: questions.length, timeMs: result.totalMs })
      }
      setPhase({ name: 'results', set, questions, result, replay })
    },
    [],
  )

  if (!chapter) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <Link to="/maths" className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
          ← Maths
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">That chapter does not exist</h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">Pick one from the Arithmetic syllabus on the Maths page.</p>
      </div>
    )
  }

  if (phase.name === 'run') {
    return <PracticeRunner key={phase.set.seed} title={phase.replay ? `${chapter.title} · replay` : chapter.title} questions={phase.questions} onFinish={(result) => finish(phase.set, phase.questions, result, phase.replay)} onExit={() => setPhase({ name: 'setup' })} />
  }

  if (phase.name === 'results') {
    return (
      <PracticeResults
        key={phase.set.seed}
        title={chapter.title}
        set={phase.set}
        questions={phase.questions}
        result={phase.result}
        onRestart={() => begin(phase.set.level, phase.set.count)}
        onExit={() => setPhase({ name: 'setup' })}
        isReplay={phase.replay}
        onReplayWrong={() => {
          // the same questions again (each keeps its place in the set, so the bank still recognises them)
          const missed = phase.questions.filter((q, i) => phase.result.answers[i] !== q.answer)
          if (missed.length > 0) setPhase({ name: 'run', set: phase.set, questions: missed, replay: true })
        }}
      />
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link to="/maths" className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
        ← Maths · Arithmetic syllabus
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">
        <span aria-hidden="true">{chapter.icon} </span>
        {chapter.title}
      </h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">{chapter.blurb}</p>

      <div className="mt-8 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
        <h2 className="font-semibold text-slate-800 dark:text-slate-200">Level</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {LEVELS.map((l) => (
            <button key={l} onClick={() => setSettings((s) => ({ ...s, level: l }))} aria-pressed={settings.level === l} className={chip(settings.level === l)}>
              {LEVEL_INFO[l].label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{LEVEL_INFO[settings.level].blurb}</p>

        <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">Number of questions</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {QUESTION_COUNTS.map((c) => (
            <button key={c} onClick={() => setSettings((s) => ({ ...s, count: c }))} aria-pressed={settings.count === c} className={chip(settings.count === c)}>
              {c}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">
          New random questions every time. You answer them all first; the results then show every question with a shortcut to solve it in 20 seconds, and you can add any of them (or all) to the Question Bank and your favourites.
        </p>

        {error && <p className="mt-4 text-sm font-medium text-rose-600 dark:text-rose-400">{error}</p>}
        <button onClick={start} className="mt-8 w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99]">
          Start · {LEVEL_INFO[settings.level].label} · {settings.count} questions
        </button>
      </div>
    </div>
  )
}
