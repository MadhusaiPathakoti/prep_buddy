import { useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import PyqCard from '../../../components/quantPyq/PyqCard'
import { chipClass } from '../../../components/awareness/exam/examStyles'
import { filterPyq, readFilters } from '../../../lib/quantPyq/filters'
import { PYQ_PATH, pyqStats, usePyq, usePyqMarks } from '../../../lib/quantPyq/store'
import { examInfo, isPyqExam, topicLabel } from '../../../lib/quantPyq/types'
import NotFound from '../../NotFound'

function shuffled<T>(list: T[]): T[] {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** One question at a time from the list's filters: practise new ones, or revise favourites / learnt ones. */
export default function PyqPractice() {
  const { exam: examParam } = useParams()
  const exam = isPyqExam(examParam) ? examParam : examParam === 'all' ? 'all' : null
  const { bank, error } = usePyq(exam ?? 'all')
  const { favorites, learned, toggleFav, toggleLearnt } = usePyqMarks()
  const [params] = useSearchParams()
  const f = readFilters(params)
  // the set is fixed when the session starts, so marking a question learnt does not pull it out from under you
  const [frozen] = useState(() => ({ favorites, learned, stats: pyqStats.getStats() }))
  const [shuffle, setShuffle] = useState(false)
  const [index, setIndex] = useState(0)
  const [results, setResults] = useState<Record<string, boolean>>({})

  const base = useMemo(() => (bank ? filterPyq(bank, { ...f, search: '', days: null }, frozen.favorites, frozen.learned, frozen.stats) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [bank, frozen])
  const list = useMemo(() => (shuffle ? shuffled(base) : base), [base, shuffle])

  if (!exam) return <NotFound />
  const back = `${PYQ_PATH}/${exam}?${params.toString()}`
  const title = exam === 'all' ? 'All exams' : examInfo(exam).short
  const mode = f.show === 'fav' ? 'Revising favourites' : f.show === 'learnt' ? 'Revising learnt questions' : f.show === 'wrong' ? 'Fixing mistakes' : 'Practice'
  const scope = [title, f.stage && (f.stage === 'prelims' ? 'Prelims' : 'Mains'), f.year, f.topic && topicLabel(f.topic)].filter(Boolean).join(' · ')

  if (!bank)
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <Link to={back} className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
          ← Back to the list
        </Link>
        <p className="mt-6 text-slate-400 dark:text-slate-500">{error ? 'Could not load the questions. Reload the page.' : 'Loading questions…'}</p>
      </div>
    )

  const answered = Object.keys(results).length
  const right = Object.values(results).filter(Boolean).length
  const done = list.length > 0 && index >= list.length
  const q = list[index]

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to={back} className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
        ← Back to the list
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">{mode}</h1>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{scope}</p>

      {list.length === 0 ? (
        <p className="mt-8 text-center text-slate-500 dark:text-slate-400">No questions match these filters.</p>
      ) : done ? (
        <div className="mt-6 rounded-3xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
          <div className="text-4xl">🎯</div>
          <h2 className="mt-2 text-xl font-bold text-slate-900 dark:text-slate-100">Session complete</h2>
          <p className="mt-1 text-slate-500 dark:text-slate-400">
            {answered > 0 ? `${right} of ${answered} answered right on the first try.` : 'You went through every question.'}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              onClick={() => {
                setIndex(0)
                setResults({})
              }}
              className="rounded-xl bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700"
            >
              Go again
            </button>
            <Link to={back} className="rounded-xl bg-slate-100 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200">
              Back to the list
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              {index + 1} / {list.length}
              {answered > 0 && <span className="ml-2 font-normal text-slate-400">· {right}/{answered} right</span>}
            </div>
            <button
              onClick={() => {
                setShuffle(!shuffle)
                setIndex(0)
                setResults({})
              }}
              aria-pressed={shuffle}
              className={chipClass(shuffle)}
            >
              🔀 Shuffle
            </button>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
            <div className="h-full bg-indigo-500 transition-all" style={{ width: `${(index / list.length) * 100}%` }} />
          </div>

          <div className="mt-5">
            <PyqCard
              key={q.id}
              q={q}
              favAt={favorites.get(q.id)}
              isFav={favorites.has(q.id)}
              learntAt={learned[q.id]}
              onFav={() => toggleFav(q.id)}
              onLearnt={() => toggleLearnt(q.id)}
              onAnswered={(ok) => setResults((r) => (q.id in r ? r : { ...r, [q.id]: ok }))}
              number={index + 1}
            />
          </div>

          <div className="mt-5 flex justify-between gap-3">
            <button
              onClick={() => setIndex(Math.max(0, index - 1))}
              disabled={index === 0}
              className="rounded-xl bg-slate-100 px-4 py-2.5 font-semibold text-slate-700 transition hover:bg-slate-200 disabled:opacity-40 dark:bg-slate-700 dark:text-slate-200"
            >
              ← Previous
            </button>
            <button onClick={() => setIndex(index + 1)} className="rounded-xl bg-indigo-600 px-5 py-2.5 font-semibold text-white transition hover:bg-indigo-700">
              {index + 1 === list.length ? 'Finish' : 'Next →'}
            </button>
          </div>
        </>
      )}
    </div>
  )
}
