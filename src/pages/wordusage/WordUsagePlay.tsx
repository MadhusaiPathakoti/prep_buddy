import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import FavoriteRecencyChips from '../../components/FavoriteRecencyChips'
import { highlight } from '../../components/highlightWord'
import { SpeakerButton } from '../../components/Pronounce'
import SolutionQuizRunner from '../../components/SolutionQuizRunner'
import type { UsageWord } from '../../data/wordUsage'
import { buildUsageQuestion, pickUsageWords, SENTENCE_LABELS, USAGE_KEY, USAGE_SOURCES, usagePool, usageStats, type UsageQuestion, type UsageSource } from '../../lib/wordUsage'
import { UsageActions, UsageSolution } from './UsageSolution'
import { useUsageMarks } from './useUsageMarks'

const COUNTS = [5, 10, 15, 20, 30]
const TIMES = [0, 30, 45, 60, 90]

const chip = (on: boolean) =>
  [
    'rounded-lg px-4 py-2 text-sm font-semibold transition',
    on ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200',
  ].join(' ')
const primary = 'w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50'

export default function WordUsagePlay() {
  const [params, setParams] = useSearchParams()
  const marks = useUsageMarks()
  const [count, setCount] = useState(10)
  const [timeLimit, setTimeLimit] = useState(0)
  const [recency, setRecency] = useState<number | null>(null)
  const [session, setSession] = useState<{ questions: UsageQuestion[]; key: number } | null>(null)

  const source = USAGE_SOURCES.find((s) => s.id === params.get('from')) ?? USAGE_SOURCES[0]
  // read on every render, so a finished session is counted when the player comes back to this screen
  const stats = usageStats.getStats()
  const poolSize = (id: UsageSource) => usagePool(id, { ...marks, stats, recency: id === 'favourites' ? recency : null }).length
  const available = poolSize(source.id)

  const begin = (words: UsageWord[]) => {
    if (words.length === 0) return setSession(null)
    setSession((s) => ({ questions: words.map((w) => buildUsageQuestion(w)), key: (s?.key ?? 0) + 1 }))
    window.scrollTo(0, 0)
  }
  const start = () => begin(pickUsageWords(source.id, { ...marks, stats: usageStats.getStats(), recency }, count))

  if (session) {
    return (
      <SolutionQuizRunner
        key={session.key}
        gameId={USAGE_KEY}
        questions={session.questions}
        timeLimit={timeLimit}
        onAnswer={(q, right) => usageStats.recordAnswer(q.id, right)}
        renderQuestion={(q) => <QuestionText word={q.word} />}
        renderSolution={(q, answer, inReview) => <UsageSolution word={q.word} answer={answer} withSentences={inReview} />}
        renderActions={(q) => <UsageActions word={q.word} marks={marks} />}
        onRestart={start}
        onReplay={(missed) => begin(missed.map((q) => q.word))}
        onExit={() => setSession(null)}
      />
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link to="/english/word-usage" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← Word Usage
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Play Word Usage</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">Read the word and the three sentences, then choose the option that names every sentence using it properly.</p>

      <div className="mt-8 rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
        <h2 className="font-semibold text-slate-800 dark:text-slate-200">Which words</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {USAGE_SOURCES.map((s) => (
            <button key={s.id} onClick={() => setParams({ from: s.id }, { replace: true })} aria-pressed={source.id === s.id} className={chip(source.id === s.id)}>
              {s.label} ({poolSize(s.id)})
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{source.hint}</p>

        {source.id === 'favourites' && marks.favorites.size > 0 && (
          <>
            <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">Starred</h2>
            <div className="mt-3">
              <FavoriteRecencyChips value={recency} onChange={setRecency} />
            </div>
          </>
        )}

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

        {available === 0 && (
          <p className="mt-6 rounded-lg bg-amber-50 dark:bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-300">
            {source.id === 'favourites' && marks.favorites.size > 0 ? 'You starred nothing in that time. Choose a longer one.' : source.empty}
          </p>
        )}
        <button onClick={start} disabled={available === 0} className={`mt-8 ${primary}`}>
          {available === 0 ? 'No words to play' : `Start · ${Math.min(count, available)} ${Math.min(count, available) === 1 ? 'question' : 'questions'}`}
        </button>
      </div>
    </div>
  )
}

function QuestionText({ word }: { word: UsageWord }) {
  return (
    <>
      <p className="text-sm text-slate-500 dark:text-slate-400">In which of these sentences is the word used properly?</p>
      <div className="mt-2 flex items-center gap-2">
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">{word.word}</h1>
        <SpeakerButton word={word.word} />
      </div>
      <ol className="mt-4 space-y-3 leading-relaxed text-slate-700 dark:text-slate-300">
        {word.sentences.map((s, i) => (
          <li key={s.text} className="flex gap-2">
            <span className="font-semibold">{SENTENCE_LABELS[i]}.</span>
            <span>{highlight(s.text, word.word)}</span>
          </li>
        ))}
      </ol>
    </>
  )
}
