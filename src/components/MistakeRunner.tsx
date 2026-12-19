import { useEffect, useRef, useState } from 'react'
import { addSession } from '../lib/storage'
import { formatTime } from '../lib/format'
import { GRAMMAR_GAME_ID, getRule, recordAnswer } from '../lib/grammarRules'
import type { Difficulty, MistakeQuestion } from '../lib/freshSentencesApi'
import RuleMemoryAid from './RuleMemoryAid'
import Stat from './Stat'

interface Answer {
  q: MistakeQuestion
  saidMistake: boolean
  right: boolean
}

interface MistakeRunnerProps {
  questions: MistakeQuestion[]
  difficulty: Difficulty
  fromBook: number
  onExit: () => void
  onRestart: () => void
}

const DIFFICULTY_LABEL: Record<Difficulty, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard' }

/** Splits two sentences into the words they share at the start and end, and the part in between that differs. */
function diffWords(a: string, b: string): { head: string; aMid: string; bMid: string; tail: string } {
  const x = a.split(/\s+/)
  const y = b.split(/\s+/)
  let i = 0
  while (i < x.length && i < y.length && x[i] === y[i]) i++
  let j = 0
  while (j < x.length - i && j < y.length - i && x[x.length - 1 - j] === y[y.length - 1 - j]) j++
  return {
    head: x.slice(0, i).join(' '),
    aMid: x.slice(i, x.length - j).join(' '),
    bMid: y.slice(i, y.length - j).join(' '),
    tail: x.slice(x.length - j).join(' '),
  }
}

function Marked({ head, mid, tail, className }: { head: string; mid: string; tail: string; className: string }) {
  return (
    <>
      {head}
      {head && mid ? ' ' : ''}
      {mid && <mark className={className}>{mid}</mark>}
      {(head || mid) && tail ? ' ' : ''}
      {tail}
    </>
  )
}

/** What was wrong (or why it was fine), and the rule behind it. */
function Explanation({ q }: { q: MistakeQuestion }) {
  const rule = getRule(q.ruleId)
  const d = q.fix ? diffWords(q.sentence, q.fix) : null
  return (
    <div className="space-y-3 text-sm">
      {q.hasMistake && q.fix && d ? (
        <div className="rounded-xl bg-slate-50 dark:bg-slate-900/40 px-4 py-3 leading-relaxed">
          <p className="text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-rose-600 dark:text-rose-400">✗ Mistake: </span>
            <Marked head={d.head} mid={d.aMid} tail={d.tail} className="rounded bg-rose-100 dark:bg-rose-500/20 px-0.5 text-rose-800 dark:text-rose-200 line-through decoration-rose-500" />
          </p>
          <p className="mt-1 text-slate-800 dark:text-slate-200">
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">✓ Correct: </span>
            <Marked head={d.head} mid={d.bMid} tail={d.tail} className="rounded bg-emerald-100 dark:bg-emerald-500/20 px-0.5 font-semibold text-emerald-800 dark:text-emerald-200" />
          </p>
        </div>
      ) : (
        <p className="rounded-xl bg-emerald-50 dark:bg-emerald-500/10 px-4 py-3 text-emerald-800 dark:text-emerald-200">✓ This sentence has no mistake.</p>
      )}
      <p className="leading-relaxed text-slate-700 dark:text-slate-300">
        <span className="font-semibold">Why: </span>
        {q.note ?? (rule ? rule.summary : '')}
      </p>
      {rule && (
        <div className="rounded-xl bg-indigo-50 dark:bg-indigo-500/10 px-4 py-3 ring-1 ring-indigo-100 dark:ring-indigo-500/20">
          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-500">{q.hasMistake ? 'Rule broken' : 'Rule followed'}</p>
          <p className="mt-0.5 font-semibold text-indigo-950 dark:text-indigo-100">
            Rule {rule.id}: {rule.title}
          </p>
          <p className="mt-1 leading-relaxed text-indigo-900/80 dark:text-indigo-200/80">{rule.summary}</p>
          <RuleMemoryAid ruleId={rule.id} compact />
          <a href={`#/english/grammar-rules/lab/${rule.id}`} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
            Read the full rule ↗
          </a>
        </div>
      )}
    </div>
  )
}

export default function MistakeRunner({ questions, difficulty, fromBook, onExit, onRestart }: MistakeRunnerProps) {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Answer[]>([])
  const [finished, setFinished] = useState(false)
  const [startedAt] = useState(() => Date.now())
  const [elapsedMs, setElapsedMs] = useState(0)
  const savedRef = useRef(false)
  const nextRef = useRef<HTMLButtonElement>(null)

  const q = questions[index]
  const current = answers[index]
  const score = answers.filter((a) => a.right).length

  function answer(saidMistake: boolean) {
    if (current || finished || !q) return
    const right = saidMistake === q.hasMistake
    recordAnswer(q.ruleId, right)
    setAnswers((prev) => [...prev, { q, saidMistake, right }])
  }

  function next() {
    if (!current) return
    if (index + 1 >= questions.length) {
      setElapsedMs(Date.now() - startedAt)
      setFinished(true)
    } else setIndex((i) => i + 1)
  }

  useEffect(() => {
    if (current) nextRef.current?.focus()
  }, [current])

  // ← has a mistake, → no mistake, Enter for the next question
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (finished) return
      if (!current && e.key === 'ArrowLeft') answer(true)
      else if (!current && e.key === 'ArrowRight') answer(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  useEffect(() => {
    if (!finished || savedRef.current || answers.length === 0) return
    savedRef.current = true
    addSession(GRAMMAR_GAME_ID, {
      date: new Date().toISOString(),
      correct: score,
      wrongAttempts: answers.length - score,
      skipped: 0,
      total: answers.length,
      timeMs: elapsedMs,
    })
  }, [finished, answers, score, elapsedMs])

  if (finished) {
    const accuracy = Math.round((score / answers.length) * 100)
    const missed = answers.filter((a) => !a.right)
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <div className="rounded-3xl bg-white dark:bg-slate-800 p-6 sm:p-8 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{accuracy >= 80 ? 'Sharp eyes! 🎯' : accuracy >= 50 ? 'Good effort 👍' : 'Keep practising 💪'}</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{DIFFICULTY_LABEL[difficulty]} · {answers.length} sentences</p>
          <div className="mt-6 grid grid-cols-3 gap-3">
            <Stat label="Score" value={`${score} / ${answers.length}`} accent="text-indigo-600 dark:text-indigo-400" />
            <Stat label="Accuracy" value={`${accuracy}%`} accent="text-emerald-600 dark:text-emerald-400" />
            <Stat label="Time" value={formatTime(elapsedMs)} accent="text-slate-900 dark:text-slate-100" />
          </div>

          {missed.length > 0 ? (
            <div className="mt-8">
              <h3 className="font-semibold text-slate-800 dark:text-slate-200">Review what you missed ({missed.length})</h3>
              <ul className="mt-3 space-y-4">
                {missed.map((a) => (
                  <li key={a.q.id} className="rounded-2xl p-4 ring-1 ring-slate-200 dark:ring-slate-700">
                    <p className="text-slate-900 dark:text-slate-100">{a.q.sentence}</p>
                    <p className="mt-1 mb-3 text-xs font-semibold text-rose-600 dark:text-rose-400">
                      You said {a.saidMistake ? '"has a mistake"' : '"no mistake"'}, but it {a.q.hasMistake ? 'has a mistake' : 'is correct'}.
                    </p>
                    <Explanation q={a.q} />
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="mt-8 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-200">Perfect round: every sentence judged right.</p>
          )}

          <div className="mt-8 flex flex-col gap-3">
            <button onClick={onRestart} className="w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99]">
              Play again · new sentences
            </button>
            <button onClick={onExit} className="w-full rounded-xl bg-slate-100 dark:bg-slate-700 px-4 py-3 font-semibold text-slate-700 dark:text-slate-300 transition hover:bg-slate-200 active:scale-[0.99]">
              Change settings
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (!q) return null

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
          {DIFFICULTY_LABEL[difficulty]} · Score <span className="font-bold text-indigo-600 dark:text-indigo-400">{score}</span>
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-600">
        <div className="h-full rounded-full bg-indigo-500 transition-all" style={{ width: `${((index + (current ? 1 : 0)) / questions.length) * 100}%` }} />
      </div>
      {fromBook > 0 && index === 0 && !current && (
        <p className="mt-3 rounded-lg bg-amber-50 dark:bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-300">
          The AI was short of sentences, so {fromBook} of these {fromBook === 1 ? 'comes' : 'come'} from the rulebook.
        </p>
      )}

      <div
        className={[
          'mt-5 rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-2 transition-colors',
          !current ? 'ring-slate-200 dark:ring-slate-700' : current.right ? 'ring-emerald-400' : 'ring-rose-400',
        ].join(' ')}
      >
        <span className="text-xs font-semibold uppercase tracking-wide text-indigo-500">Does this sentence have a mistake?</span>
        <p className="mt-3 rounded-2xl bg-slate-50 dark:bg-slate-900/40 px-4 py-4 text-lg leading-relaxed text-slate-900 dark:text-slate-100">{q.sentence}</p>

        {!current ? (
          <div className="mt-5 grid grid-cols-2 gap-3">
            <button onClick={() => answer(true)} className="rounded-xl border-2 border-rose-300 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-500/10 px-4 py-4 text-base font-bold text-rose-700 dark:text-rose-300 transition hover:bg-rose-100 active:scale-[0.98]">
              ✗ Has a mistake
              <span className="block text-xs font-normal opacity-70">← key</span>
            </button>
            <button onClick={() => answer(false)} className="rounded-xl border-2 border-emerald-300 dark:border-emerald-500/40 bg-emerald-50 dark:bg-emerald-500/10 px-4 py-4 text-base font-bold text-emerald-700 dark:text-emerald-300 transition hover:bg-emerald-100 active:scale-[0.98]">
              ✓ No mistake
              <span className="block text-xs font-normal opacity-70">→ key</span>
            </button>
          </div>
        ) : (
          <div className="mt-5">
            <p className={['text-xl font-extrabold', current.right ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'].join(' ')} role="status">
              {current.right ? '✓ Correct!' : '✗ Wrong'}
              <span className="ml-2 text-sm font-medium text-slate-500 dark:text-slate-400">
                You said {current.saidMistake ? '"has a mistake"' : '"no mistake"'}.
              </span>
            </p>
            <div className="mt-4">
              <Explanation q={q} />
            </div>
            <button
              ref={nextRef}
              onClick={next}
              className="mt-5 w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99]"
            >
              {index + 1 >= questions.length ? 'See results' : 'Next sentence →'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
