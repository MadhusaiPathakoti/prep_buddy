import { useState } from 'react'
import { Link } from 'react-router-dom'
import SolutionQuizRunner from '../../components/SolutionQuizRunner'
import { SEQUENCE_SENTENCES, type SequenceSentence } from '../../data/wordSequence'
import { buildSequenceQuestion, NO_CHANGE, pickSequenceSentences, SEQUENCE_KEY, sequencePool, sequenceStats, type SequenceQuestion, type SequenceSource } from '../../lib/wordSequence'

const SOURCES: { id: SequenceSource; label: string }[] = [
  { id: 'all', label: 'All sentences' },
  { id: 'missed', label: '✗ Missed last time' },
]
const COUNTS = [5, 10, 15, 20, 30]
const TIMES = [0, 30, 45, 60, 90]
const LETTERS = ['A', 'B', 'C', 'D']

const chip = (on: boolean) =>
  [
    'rounded-lg px-4 py-2 text-sm font-semibold transition',
    on ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200',
  ].join(' ')

export default function WordSequence() {
  const [source, setSource] = useState<SequenceSource>('all')
  const [count, setCount] = useState(10)
  const [timeLimit, setTimeLimit] = useState(0)
  const [session, setSession] = useState<{ questions: SequenceQuestion[]; key: number } | null>(null)

  // read on every render, so a finished session is counted when the player comes back to this screen
  const stats = sequenceStats.getStats()
  const available = sequencePool(source, stats).length
  const asked = Math.min(count, available)

  const begin = (sentences: SequenceSentence[]) => {
    if (sentences.length === 0) return setSession(null)
    setSession((s) => ({ questions: sentences.map((x) => buildSequenceQuestion(x)), key: (s?.key ?? 0) + 1 }))
    window.scrollTo(0, 0)
  }
  const start = () => begin(pickSequenceSentences(source, sequenceStats.getStats(), count))

  if (session) {
    return (
      <SolutionQuizRunner
        key={session.key}
        gameId={SEQUENCE_KEY}
        questions={session.questions}
        timeLimit={timeLimit}
        onAnswer={(q, right) => sequenceStats.recordAnswer(q.id, right)}
        renderQuestion={(q) => (
          <>
            <p className="text-sm text-slate-500 dark:text-slate-400">Choose the sequence of the bold words that makes the sentence correct.</p>
            <p className="mt-3 text-lg leading-relaxed text-slate-800 dark:text-slate-200">
              <JumbledSentence question={q} />
            </p>
          </>
        )}
        renderSolution={(q, answer, inReview) => <Solution question={q} answer={answer} showJumbled={inReview} />}
        onRestart={start}
        onReplay={(missed) => begin(SEQUENCE_SENTENCES.filter((s) => missed.some((q) => q.id === s.id)))}
        onExit={() => setSession(null)}
      />
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link to="/english" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← English
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Word Sequence</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">
        Each sentence has four bold words marked (A) to (D). Choose the sequence that makes it correct in grammar and meaning. “DCBA” means that word D goes in the first place, then C, B and A. Some sentences need no change.
      </p>

      <div className="mt-8 rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
        <h2 className="font-semibold text-slate-800 dark:text-slate-200">Sentences</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {SOURCES.map((s) => (
            <button key={s.id} onClick={() => setSource(s.id)} aria-pressed={source === s.id} className={chip(source === s.id)}>
              {s.label} ({sequencePool(s.id, stats).length})
            </button>
          ))}
        </div>

        <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">Number of questions</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {COUNTS.map((c) => (
            <button key={c} onClick={() => setCount(c)} aria-pressed={count === c} className={chip(count === c)}>
              {c}
            </button>
          ))}
        </div>

        <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">Time per question</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {TIMES.map((t) => (
            <button key={t} onClick={() => setTimeLimit(t)} aria-pressed={timeLimit === t} className={chip(timeLimit === t)}>
              {t === 0 ? 'No limit' : `${t}s`}
            </button>
          ))}
        </div>

        <button
          onClick={start}
          disabled={available === 0}
          className="mt-8 w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {available === 0 ? 'No missed sentences' : `Start · ${asked} ${asked === 1 ? 'question' : 'questions'}`}
        </button>
      </div>
    </div>
  )
}

function JumbledSentence({ question }: { question: SequenceQuestion }) {
  return question.pieces.map((piece, i) => (
    <span key={i}>
      {piece}
      {i < question.shown.length && (
        <strong className="font-bold text-indigo-700 dark:text-indigo-300">
          {question.shown[i]} ({LETTERS[i]})
        </strong>
      )}
    </span>
  ))
}

function Solution({ question, answer, showJumbled }: { question: SequenceQuestion; answer: string; showJumbled: boolean }) {
  return (
    <div className="space-y-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
      {showJumbled && (
        <p className="italic">
          <JumbledSentence question={question} />
        </p>
      )}
      <p className="font-semibold text-slate-900 dark:text-slate-100">Ans: {answer}</p>
      <p>
        {question.options[question.correctIndex] === NO_CHANGE && 'The sentence is already correct: '}
        {question.pieces.map((piece, i) => (
          <span key={i}>
            {piece}
            {i < question.answer.length && <strong className="font-semibold text-emerald-700 dark:text-emerald-400">{question.answer[i].word}</strong>}
          </span>
        ))}
      </p>
      <ul className="space-y-1">
        {question.answer.map((a) => (
          <li key={a.word}>
            <span className="font-semibold">
              ({a.letter}) {a.word}
            </span>{' '}
            – {a.why}
          </li>
        ))}
      </ul>
    </div>
  )
}
