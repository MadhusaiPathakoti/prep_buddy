import { useState } from 'react'
import { Link } from 'react-router-dom'
import ClozeTestRunner from '../../components/ClozeTestRunner'
import { buildClozeTestQuestions, type ClozeQuestion } from '../../lib/clozeTest'
import { CLOZE_STATEMENT_PASSAGE_COUNT, pickStatementPassages } from '../../lib/clozeStatement'
import { fetchClozePassages, type ClozeDifficulty, type ClozeGenre } from '../../lib/clozeTestApi'

type ClozeStyle = 'words' | 'statements'

const STYLES: { id: ClozeStyle; label: string; description: string }[] = [
  { id: 'words', label: 'Pick the word', description: '5 words, one fits' },
  { id: 'statements', label: 'I, II, III (mains)', description: 'which of 3 words fit' },
]

const GENRES: { id: ClozeGenre; label: string; icon: string }[] = [
  { id: 'mixed', label: 'Mixed', icon: '🎲' },
  { id: 'editorial', label: 'Editorial', icon: '📰' },
  { id: 'news', label: 'Current Affairs', icon: '🗞️' },
  { id: 'generalKnowledge', label: 'General Knowledge', icon: '🌍' },
  { id: 'scienceNature', label: 'Science & Nature', icon: '🔬' },
  { id: 'biography', label: 'Biography', icon: '👤' },
  { id: 'fiction', label: 'Fiction', icon: '📖' },
  { id: 'poetry', label: 'Poetry', icon: '🖋️' },
]

const DIFFICULTIES: { id: ClozeDifficulty; label: string; description: string }[] = [
  { id: 'medium', label: 'Medium', description: '~150-190 word passage, 6 blanks' },
  { id: 'hard', label: 'Hard', description: '~200-260 word passage, 7 blanks' },
]

const QUESTION_COUNTS = [5, 10, 15, 20, 25, 30]
const BLANKS_PER_STATEMENT_PASSAGE = 6
const PASSAGE_COUNTS = [1, 2, 3, 5]
const TIME_OPTIONS = [20, 30, 45, 60, 75, 90]

type Stage = 'setup' | 'loading' | 'error'

export default function ClozeTest() {
  const [style, setStyle] = useState<ClozeStyle>('words')
  const [passageCount, setPassageCount] = useState(1)
  const [genre, setGenre] = useState<ClozeGenre>('mixed')
  const [difficulty, setDifficulty] = useState<ClozeDifficulty>('medium')
  const [count, setCount] = useState(10)
  const [timePerQuestion, setTimePerQuestion] = useState(45)
  const [stage, setStage] = useState<Stage>('setup')
  const [errorMessage, setErrorMessage] = useState('')
  const [questions, setQuestions] = useState<ClozeQuestion[] | null>(null)
  const [sessionKey, setSessionKey] = useState(0)

  const statements = style === 'statements'
  const questionCount = statements ? passageCount * BLANKS_PER_STATEMENT_PASSAGE : count

  async function start() {
    if (statements) {
      setErrorMessage('')
      setStage('setup')
      setQuestions(buildClozeTestQuestions(pickStatementPassages(passageCount), timePerQuestion, questionCount))
      setSessionKey((k) => k + 1)
      return
    }
    setStage('loading')
    setErrorMessage('')
    try {
      const passages = await fetchClozePassages(genre, difficulty, count)
      const built = buildClozeTestQuestions(passages, timePerQuestion, count)
      if (built.length === 0) {
        setStage('error')
        setErrorMessage("Couldn't generate any passages right now — please try again in a moment.")
        return
      }
      setQuestions(built)
      setSessionKey((k) => k + 1)
    } catch {
      setStage('error')
      setErrorMessage('Something went wrong generating your passage. Please try again.')
    }
  }

  if (questions) {
    return (
      <ClozeTestRunner
        key={sessionKey}
        questions={questions}
        onExit={() => {
          setQuestions(null)
          setStage('setup')
        }}
        onRestart={() => {
          setQuestions(null)
          void start()
        }}
      />
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link to="/english" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← English
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Cloze Test</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">
        {statements
          ? `Each blank comes with three words, I, II and III. Decide which of them fit: one, two, all or none. After every answer you get the full solution: the grammar rule for the blank, and what each word means and why it fits or not. There are ${CLOZE_STATEMENT_PASSAGE_COUNT} passages, and the ones you have not played come first.`
          : 'A paragraph has a few blanks. For each one, 5 candidate words are given — pick the one that keeps the passage coherent. Every blank comes with an explanation in the review afterward. A fresh passage is generated for every session, in the genre you pick. A second AI checks every blank first, so doubtful ones are left out. This can take up to a minute.'}
      </p>

      <div className="mt-8 rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
        <h2 className="font-semibold text-slate-800 dark:text-slate-200">Question style</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {STYLES.map((s) => (
            <button
              key={s.id}
              onClick={() => setStyle(s.id)}
              className={[
                'rounded-lg px-4 py-2 text-sm font-semibold transition',
                style === s.id ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200',
              ].join(' ')}
            >
              {s.label}
              <span className={['ml-1.5 font-normal', style === s.id ? 'text-indigo-100' : 'text-slate-400 dark:text-slate-500'].join(' ')}>
                ({s.description})
              </span>
            </button>
          ))}
        </div>

        {statements ? (
          <>
            <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">Number of passages</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {PASSAGE_COUNTS.map((n) => (
                <button
                  key={n}
                  onClick={() => setPassageCount(n)}
                  className={[
                    'rounded-lg px-4 py-2 text-sm font-semibold transition',
                    passageCount === n ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200',
                  ].join(' ')}
                >
                  {n} ({n * BLANKS_PER_STATEMENT_PASSAGE} questions)
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">Genre</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {GENRES.map((g) => (
                <button
                  key={g.id}
                  onClick={() => setGenre(g.id)}
                  className={[
                    'rounded-lg px-4 py-2 text-sm font-semibold transition',
                    genre === g.id ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200',
                  ].join(' ')}
                >
                  {g.icon} {g.label}
                </button>
              ))}
            </div>

            <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">Difficulty</h2>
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
          </>
        )}

        <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">Time per question</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {TIME_OPTIONS.map((t) => (
            <button
              key={t}
              onClick={() => setTimePerQuestion(t)}
              className={[
                'rounded-lg px-4 py-2 text-sm font-semibold transition',
                timePerQuestion === t ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200',
              ].join(' ')}
            >
              {t}s
            </button>
          ))}
        </div>

        {stage === 'error' && <p className="mt-4 rounded-lg bg-rose-50 dark:bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">{errorMessage}</p>}

        <button
          onClick={start}
          disabled={stage === 'loading'}
          className="mt-8 w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {stage === 'loading' ? 'Generating your passage…' : `Start · ${statements ? 'I, II, III' : difficulty} · ${questionCount} questions · ${timePerQuestion}s each`}
        </button>
      </div>
    </div>
  )
}
