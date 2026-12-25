import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import MCQQuizRunner from '../../components/MCQQuizRunner'
import { CONFUSING_SETS } from '../../data/confusingWords'
import { localDateKey } from '../../lib/dailyLearn'
import { buildConfusingQuiz, CONFUSING_BANK, CONFUSING_TOPIC, confusingStore, favouriteSets, lastDays, recordQuiz, type DateRange } from '../../lib/englishSubject/confusing'
import { getFavorites, toggleFavorite, type FavoriteMap } from '../../lib/favorites'
import type { MCQQuestion } from '../../lib/generators'
import { pillClass } from '../../lib/grammarUi'
import ConfusingCard from './ConfusingCard'
import { BASE, card, heading, primaryBtn, quiet } from './shared'

const ANY: DateRange = { from: '', to: '' }
const QUICK = [
  { label: 'Any time', range: () => ANY },
  { label: 'Today', range: () => lastDays(1) },
  { label: 'Last 3 days', range: () => lastDays(3) },
  { label: 'Last 7 days', range: () => lastDays(7) },
  { label: 'Last 30 days', range: () => lastDays(30) },
]
const COUNTS = [5, 10, 20, 30]
const label = 'font-semibold text-slate-800 dark:text-slate-200'
const dateInput = 'rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200'

/** Revises the starred sets of a date range, as cards or as a quiz. */
export default function ConfusingRevise() {
  const [favourites, setFavourites] = useState<FavoriteMap>(() => getFavorites(CONFUSING_BANK))
  const [learnt, setLearnt] = useState(() => confusingStore.getProgress().learned)
  const [range, setRange] = useState<DateRange>(ANY)
  const [hideLearnt, setHideLearnt] = useState(false)
  const [count, setCount] = useState(10)
  const [quiz, setQuiz] = useState<{ questions: MCQQuestion[]; no: number } | null>(null)

  const inRange = useMemo(() => favouriteSets(CONFUSING_SETS, favourites, range), [favourites, range])
  const chosen = hideLearnt ? inRange.filter((s) => !learnt[s.id]) : inRange
  const starred = CONFUSING_SETS.filter((s) => favourites.has(s.id)).length
  const today = localDateKey()
  const start = () => {
    setQuiz((q) => ({ questions: buildConfusingQuiz(chosen, count), no: (q?.no ?? 0) + 1 }))
    window.scrollTo(0, 0)
  }

  if (quiz)
    return (
      <MCQQuizRunner
        key={quiz.no}
        gameId={CONFUSING_BANK}
        questions={quiz.questions}
        showCorrectInReview
        onExit={() => setQuiz(null)}
        onRestart={start}
        onFinish={({ missedIds }) => recordQuiz(quiz.questions, missedIds)}
      />
    )

  // choosing a day past the other end moves that end too, so the range is never upside down
  const setFrom = (from: string) => setRange((r) => ({ from, to: r.to && from > r.to ? from : r.to }))
  const setTo = (to: string) => setRange((r) => ({ to, from: r.from && to && to < r.from ? to : r.from }))
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link to={`${BASE}/${CONFUSING_TOPIC}`} className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
        ← Homophones & Confusing Words
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Revise favourites</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">Choose when you added them, then read the cards or take the quiz. Pairs you missed last time come first.</p>

      {starred === 0 ? (
        <section className={`mt-6 text-center ${card}`}>
          <p className="text-slate-700 dark:text-slate-300">You have no favourites yet. Tap ☆ on a pair in today's set to add it here.</p>
          <Link to={`${BASE}/${CONFUSING_TOPIC}/daily`} className={`mt-4 inline-block ${primaryBtn}`}>
            📅 Open today's 10 pairs
          </Link>
        </section>
      ) : (
        <>
          <section className={`mt-6 space-y-6 ${card}`}>
            <div>
              <h2 className={label}>Added to favourites</h2>
              <div className="mt-2 flex flex-wrap gap-2">
                {QUICK.map((q) => {
                  const r = q.range()
                  const on = r.from === range.from && r.to === range.to
                  return (
                    <button key={q.label} type="button" aria-pressed={on} onClick={() => setRange(r)} className={pillClass(on)}>
                      {q.label}
                    </button>
                  )
                })}
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
                <label className="flex items-center gap-2">
                  From
                  <input type="date" value={range.from} max={today} onChange={(e) => setFrom(e.target.value)} className={dateInput} />
                </label>
                <label className="flex items-center gap-2">
                  To
                  <input type="date" value={range.to} max={today} onChange={(e) => setTo(e.target.value)} className={dateInput} />
                </label>
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
              <input type="checkbox" checked={hideLearnt} onChange={(e) => setHideLearnt(e.target.checked)} className="h-4 w-4 accent-indigo-600" />
              Leave out pairs I marked as learnt
            </label>
            <div>
              <h2 className={label}>Questions, at most</h2>
              <div className="mt-2 flex gap-2">
                {COUNTS.map((c) => (
                  <button key={c} type="button" aria-pressed={count === c} onClick={() => setCount(c)} className={pillClass(count === c)}>
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <button type="button" onClick={start} disabled={!chosen.length} className={`w-full ${primaryBtn}`}>
              {chosen.length ? `Start quiz on ${chosen.length} ${chosen.length === 1 ? 'pair' : 'pairs'}` : 'No favourites match these choices'}
            </button>
          </section>

          <h2 className={`mt-8 ${heading}`}>
            {chosen.length} of {starred} {starred === 1 ? 'favourite' : 'favourites'}
          </h2>
          {chosen.length === 0 && <p className={`mt-2 ${quiet}`}>Try a wider range of dates{hideLearnt && ', or include the learnt pairs'}.</p>}
          <div className="mt-4 space-y-4">
            {chosen.map((s) => (
              <div key={s.id}>
                <ConfusingCard set={s} isFavorite favoritedAt={favourites.get(s.id)} onToggle={() => setFavourites(toggleFavorite(CONFUSING_BANK, s.id))} />
                <button
                  type="button"
                  aria-pressed={!!learnt[s.id]}
                  onClick={() => setLearnt((learnt[s.id] ? confusingStore.unmarkLearned(s.id) : confusingStore.markLearned(s.id)).learned)}
                  className={`mt-2 w-full rounded-xl px-4 py-2 text-sm font-semibold transition ${learnt[s.id] ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300' : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200'}`}
                >
                  {learnt[s.id] ? '✓ Learnt (tap to undo)' : 'Mark as learnt'}
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
