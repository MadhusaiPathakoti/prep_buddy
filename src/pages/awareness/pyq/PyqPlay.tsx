import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import FavoriteRecencyChips from '../../../components/FavoriteRecencyChips'
import ExamQuizRunner from '../../../components/awareness/exam/ExamQuizRunner'
import { BankStatus, Card } from '../../../components/awareness/exam/ExamUi'
import { chipClass } from '../../../components/awareness/exam/examStyles'
import { shuffle } from '../../../lib/awareness/data'
import { EXAM_BANK_KEY, examLearn, isLearntWithin, type PracticeItem } from '../../../lib/awareness/examBank'
import { filterFromParams, isPyq, matchesFilter, PYQ_GAME_ID, type PyqFilter } from '../../../lib/awareness/pyq'
import { useExamBank } from '../../../lib/awareness/useExamBank'
import { getFavorites, isFavoritedWithin } from '../../../lib/favorites'
import { BackToPyq, PyqFilterControls } from './PyqParts'

type Source = 'all' | 'fav' | 'learnt' | 'new'
const SOURCES: { id: Source; icon: string; title: string; text: string }[] = [
  { id: 'all', icon: '📚', title: 'All questions', text: 'Everything that matches' },
  { id: 'fav', icon: '⭐', title: 'Favourites', text: 'The ones you starred' },
  { id: 'learnt', icon: '✅', title: 'Learnt', text: 'Check that they stuck' },
  { id: 'new', icon: '🆕', title: 'Not learnt yet', text: 'What is left to learn' },
]
/** 0 = every matching question. */
const COUNTS = [10, 20, 30, 50, 0]
const CLOCKS = [0, 15, 30, 45]
const asSource = (s: string | null): Source => (s === 'fav' || s === 'learnt' || s === 'new' ? s : 'all')

export default function PyqPlay() {
  const { bank, error } = useExamBank()
  const [params] = useSearchParams()
  const [filter, setFilter] = useState<PyqFilter>(() => filterFromParams(params))
  const [source, setSource] = useState<Source>(() => asSource(params.get('show')))
  const [days, setDays] = useState<number | null>(() => Number(params.get('days')) || null)
  const [count, setCount] = useState(20)
  const [seconds, setSeconds] = useState(0)
  const [game, setGame] = useState<{ items: PracticeItem[]; round: number } | null>(null)

  if (!bank) return <BankStatus error={error}>{<BackToPyq />}</BankStatus>
  const all = bank.filter(isPyq)

  // read afresh each time, so stars and learnt marks made during the last game count
  function pool() {
    const favorites = getFavorites(EXAM_BANK_KEY)
    const learned = examLearn.getProgress().learned
    return all
      .filter(
        (q) =>
          matchesFilter(q, filter) &&
          (source !== 'fav' || isFavoritedWithin(favorites, q.id, days)) &&
          (source !== 'learnt' || isLearntWithin(learned, q.id, days)) &&
          (source !== 'new' || !learned[q.id]),
      )
      .map((q): PracticeItem => ({ q, from: favorites.has(q.id) ? 'fav' : undefined }))
  }

  function start() {
    const picked = shuffle(pool())
    const items = count === 0 ? picked : picked.slice(0, count)
    setGame(items.length > 0 ? { items, round: (game?.round ?? 0) + 1 } : null)
    window.scrollTo(0, 0)
  }

  if (game)
    return <ExamQuizRunner key={game.round} title="Previous year quiz" items={game.items} gameId={PYQ_GAME_ID} seconds={seconds} onExit={() => setGame(null)} exitLabel="Change settings" onRestart={start} />

  const available = pool().length
  const asked = count === 0 ? available : Math.min(count, available)
  const heading = 'mt-6 font-semibold text-slate-800 dark:text-slate-200'

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <BackToPyq />
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Previous year quiz</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">Play questions asked in real papers. Right answers in a row earn bonus points.</p>

      <Card className="mt-6">
        <h2 className="font-semibold text-slate-800 dark:text-slate-200">Questions from</h2>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {SOURCES.map((s) => (
            <button
              key={s.id}
              onClick={() => setSource(s.id)}
              aria-pressed={source === s.id}
              className={`rounded-2xl border-2 p-3 text-left transition ${source === s.id ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10' : 'border-slate-200 opacity-70 hover:opacity-100 dark:border-slate-700'}`}
            >
              <span className="text-xl" aria-hidden="true">
                {s.icon}
              </span>
              <span className="mt-1 block font-semibold text-slate-900 dark:text-slate-100">{s.title}</span>
              <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">{s.text}</span>
            </button>
          ))}
        </div>

        {(source === 'fav' || source === 'learnt') && (
          <>
            <h2 className={heading}>{source === 'fav' ? 'Starred' : 'Learnt'} within</h2>
            <div className="mt-3">
              <FavoriteRecencyChips compact value={days} onChange={setDays} />
            </div>
          </>
        )}

        <h2 className={heading}>Exam, year and topic</h2>
        <div className="mt-3">
          <PyqFilterControls all={all} filter={filter} onChange={setFilter} />
        </div>

        <h2 className={heading}>Number of questions</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {COUNTS.map((c) => (
            <button key={c} onClick={() => setCount(c)} aria-pressed={count === c} className={chipClass(count === c)}>
              {c === 0 ? 'All' : c}
            </button>
          ))}
        </div>

        <h2 className={heading}>Time per question</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {CLOCKS.map((s) => (
            <button key={s} onClick={() => setSeconds(s)} aria-pressed={seconds === s} className={chipClass(seconds === s)}>
              {s === 0 ? 'No limit' : `${s} s`}
            </button>
          ))}
        </div>

        <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">
          {available.toLocaleString('en-IN')} {available === 1 ? 'question matches' : 'questions match'}.
        </p>
        <button
          onClick={start}
          disabled={asked === 0}
          className="mt-3 w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {asked > 0 ? `Start · ${asked} ${asked === 1 ? 'question' : 'questions'}` : source === 'fav' ? 'No favourites match: star some questions first' : source === 'learnt' ? 'Nothing learnt matches yet' : 'No questions match these settings'}
        </button>
      </Card>
    </div>
  )
}
