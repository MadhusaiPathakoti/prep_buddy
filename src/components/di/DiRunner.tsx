import { useEffect, useMemo, useRef, useState } from 'react'
import DiStimulus from './DiStimulus'
import StimulusView from '../mocks/StimulusView'
import { diImageUrl } from '../../lib/di/bank'
import { deriveTables } from '../../lib/di/derive'
import { SET_STRATEGY } from '../../lib/di/shortcuts'
import { addToMine, DI_STORE_EVENT, getFavouriteSetIds, isInMine, recordPlayed, toggleFavouriteSet } from '../../lib/di/store'
import { DI_TAG_LABEL, type DiSet } from '../../lib/di/types'

const LETTERS = ['A', 'B', 'C', 'D', 'E']

interface Props {
  sets: DiSet[]
  /** Study mode: open every set straight on its worked solutions (used for favourites). */
  study?: boolean
  onExit: () => void
}

interface SetResult {
  setId: string
  correct: number
  total: number
  seconds: number
}

function fmtTime(s: number): string {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/** Runs one or more DI sets: the data and one question at a time, then for each set the review (the table worked out from the data, every solution with its shortcut). */
export default function DiRunner({ sets, study = false, onExit }: Props) {
  const [setIdx, setSetIdx] = useState(0)
  const [qIdx, setQIdx] = useState(0)
  const [phase, setPhase] = useState<'answering' | 'review' | 'summary'>(study ? 'review' : 'answering')
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [results, setResults] = useState<SetResult[]>([])
  const [elapsed, setElapsed] = useState(0)
  const startedAt = useRef(Date.now())
  const [, bump] = useState(0)

  const set = sets[setIdx]

  // each new set / phase starts at the top of the page
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [setIdx, phase])

  useEffect(() => {
    const onChange = () => bump((n) => n + 1)
    window.addEventListener(DI_STORE_EVENT, onChange)
    return () => window.removeEventListener(DI_STORE_EVENT, onChange)
  }, [])

  useEffect(() => {
    if (phase !== 'answering') return
    const t = setInterval(() => setElapsed(Math.floor((Date.now() - startedAt.current) / 1000)), 1000)
    return () => clearInterval(t)
  }, [phase, setIdx])

  const stats = useMemo(() => {
    if (!set) return { correct: 0, answered: 0 }
    let correct = 0
    let answered = 0
    for (const q of set.questions) {
      if (answers[q.id] !== undefined) answered++
      if (answers[q.id] === q.answer) correct++
    }
    return { correct, answered }
  }, [set, answers])

  if (!set) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10 text-center">
        <p className="text-slate-500 dark:text-slate-400">No sets to show.</p>
        <button onClick={onExit} className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 font-semibold text-white">
          Back
        </button>
      </div>
    )
  }

  function finishSet() {
    const seconds = Math.floor((Date.now() - startedAt.current) / 1000)
    setResults((r) => [...r.filter((x) => x.setId !== set.id), { setId: set.id, correct: stats.correct, total: set.questions.length, seconds }])
    recordPlayed(set.id, stats.correct, set.questions.length)
    setPhase('review')
  }

  function nextSet() {
    if (setIdx + 1 >= sets.length) {
      setPhase('summary')
      return
    }
    setSetIdx(setIdx + 1)
    setQIdx(0)
    setElapsed(0)
    startedAt.current = Date.now()
    setPhase(study ? 'review' : 'answering')
  }

  const card = 'rounded-3xl bg-white dark:bg-slate-800 p-5 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700'

  /* ------------------------------------------------------------ summary */
  if (phase === 'summary') {
    const totalC = results.reduce((a, r) => a + r.correct, 0)
    const totalQ = results.reduce((a, r) => a + r.total, 0)
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">{study ? 'All sets studied' : 'Round complete'}</h1>
        {!study && (
          <p className="mt-2 text-lg text-slate-600 dark:text-slate-300">
            {totalC} of {totalQ} correct ({totalQ ? Math.round((totalC / totalQ) * 100) : 0}%)
          </p>
        )}
        <div className={`${card} mt-6 overflow-x-auto`}>
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-slate-500 dark:text-slate-400">
                <th className="py-1 pr-3">Set</th>
                <th className="py-1 pr-3">Type</th>
                {!study && <th className="py-1 pr-3">Score</th>}
                {!study && <th className="py-1">Time</th>}
              </tr>
            </thead>
            <tbody>
              {sets.map((s) => {
                const r = results.find((x) => x.setId === s.id)
                return (
                  <tr key={s.id} className="border-t border-slate-100 dark:border-slate-700 text-slate-800 dark:text-slate-200">
                    <td className="py-1.5 pr-3">{s.title}</td>
                    <td className="py-1.5 pr-3">{s.tags.map((t) => DI_TAG_LABEL[t]).join(', ')}</td>
                    {!study && <td className="py-1.5 pr-3">{r ? `${r.correct}/${r.total}` : '—'}</td>}
                    {!study && <td className="py-1.5">{r ? fmtTime(r.seconds) : '—'}</td>}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <button onClick={onExit} className="mt-6 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-500">
          Done
        </button>
      </div>
    )
  }

  const header = (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-500 dark:text-slate-400">
      <button onClick={onExit} className="hover:text-slate-700 dark:hover:text-slate-200">
        ← Exit
      </button>
      <span className="font-semibold text-slate-700 dark:text-slate-200">
        Set {setIdx + 1} of {sets.length} · {set.title} · {set.tags.map((t) => DI_TAG_LABEL[t]).join(', ')} · {set.exam === 'mains' ? 'Mains' : set.difficulty}
      </span>
      <span>{phase === 'answering' ? fmtTime(elapsed) : ''}</span>
    </div>
  )

  /* ------------------------------------------------------------ answering */
  if (phase === 'answering') {
    const q = set.questions[qIdx]
    const last = qIdx === set.questions.length - 1
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        {header}
        <div className="mb-4 text-sm font-medium text-slate-600 dark:text-slate-300">
          {set.directions && !set.images?.length && !set.stimulus ? null : <span>Study the data and answer the questions.</span>}
        </div>
        <DiStimulus set={set} />
        <div className={`${card} mt-4`}>
          <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-indigo-500 dark:text-indigo-400">
            Question {qIdx + 1} of {set.questions.length}
          </div>
          <p className="whitespace-pre-line text-lg font-semibold text-slate-900 dark:text-slate-100">{q.stem}</p>
          <div className="mt-4 grid gap-2">
            {q.options.map((o, i) => {
              const picked = answers[q.id] === i
              return (
                <button
                  key={i}
                  onClick={() => setAnswers((a) => ({ ...a, [q.id]: i }))}
                  className={[
                    'flex items-start gap-3 rounded-xl px-4 py-3 text-left transition ring-1',
                    picked
                      ? 'bg-indigo-50 dark:bg-indigo-500/20 ring-indigo-500 text-indigo-900 dark:text-indigo-100'
                      : 'bg-slate-50 dark:bg-slate-900/40 ring-slate-200 dark:ring-slate-700 text-slate-800 dark:text-slate-200 hover:ring-indigo-300',
                  ].join(' ')}
                >
                  <span className="font-bold">{LETTERS[i]}</span>
                  <span>{o}</span>
                </button>
              )
            })}
          </div>
          <div className="mt-5 flex items-center justify-between">
            <button
              disabled={qIdx === 0}
              onClick={() => setQIdx(qIdx - 1)}
              className="rounded-lg bg-slate-100 dark:bg-slate-700 px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300 disabled:opacity-40"
            >
              ← Previous
            </button>
            <span className="text-xs text-slate-400">{stats.answered} of {set.questions.length} answered</span>
            {last ? (
              <button onClick={finishSet} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500">
                Finish set
              </button>
            ) : (
              <button onClick={() => setQIdx(qIdx + 1)} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500">
                Next →
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  /* ------------------------------------------------------------ review */
  const fav = getFavouriteSetIds().has(set.id)
  const kept = set.origin === 'mine' || isInMine(set.id)
  const derived = set.stimulus ? deriveTables(set.stimulus) : []
  const strategy = SET_STRATEGY[set.tags[0]]
  const result = results.find((r) => r.setId === set.id)

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      {header}
      <div className={card}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">{study ? 'Study this set' : 'Set review'}</h2>
            {!study && result && (
              <p className="mt-1 text-slate-600 dark:text-slate-300">
                {result.correct} of {result.total} correct · {fmtTime(result.seconds)}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => toggleFavouriteSet(set)}
              className={[
                'rounded-lg px-3 py-2 text-sm font-semibold ring-1',
                fav ? 'bg-amber-100 text-amber-800 ring-amber-300' : 'bg-slate-50 dark:bg-slate-700 text-slate-600 dark:text-slate-200 ring-slate-200 dark:ring-slate-600 hover:ring-amber-300',
              ].join(' ')}
            >
              {fav ? '★ Favourite' : '☆ Add to favourites'}
            </button>
            {set.origin === 'generated' && (
              <button
                onClick={() => addToMine(set)}
                disabled={kept}
                className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:bg-emerald-600 disabled:opacity-90"
              >
                {kept ? '✓ In My DI bank' : '＋ Add to My DI bank'}
              </button>
            )}
          </div>
        </div>
        {strategy && <p className="mt-3 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 px-4 py-3 text-sm text-indigo-900 dark:text-indigo-200">⚡ {strategy}</p>}
      </div>

      <h3 className="mb-2 mt-6 text-lg font-bold text-slate-900 dark:text-slate-100">The data</h3>
      <DiStimulus set={set} />

      {(derived.length > 0 || set.workingsImages?.length) && (
        <>
          <h3 className="mb-2 mt-6 text-lg font-bold text-slate-900 dark:text-slate-100">Table worked out from the data</h3>
          <div className="rounded-2xl bg-white p-4 text-slate-900 ring-1 ring-slate-200 dark:ring-slate-600">
            {derived.length > 0 && <StimulusView stimulus={{ parts: derived }} />}
            {set.workingsImages?.map((src) => (
              <img key={src} src={diImageUrl(src)} alt="Table worked out in the solutions" className="mx-auto mb-2 w-full object-contain" loading="lazy" />
            ))}
          </div>
        </>
      )}

      <h3 className="mb-2 mt-6 text-lg font-bold text-slate-900 dark:text-slate-100">Solutions, shortcuts and tricks</h3>
      <div className="grid gap-4">
        {set.questions.map((q, i) => {
          const mine = answers[q.id]
          const ok = mine === q.answer
          return (
            <div key={q.id} className={card}>
              <div className="flex items-start justify-between gap-3">
                <p className="whitespace-pre-line font-semibold text-slate-900 dark:text-slate-100">
                  {i + 1}. {q.stem}
                </p>
                {!study && (
                  <span className={['shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold', mine === undefined ? 'bg-slate-100 text-slate-500' : ok ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'].join(' ')}>
                    {mine === undefined ? 'Skipped' : ok ? 'Correct' : 'Wrong'}
                  </span>
                )}
              </div>
              <ul className="mt-2 grid gap-1 text-sm">
                {q.options.map((o, oi) => (
                  <li
                    key={oi}
                    className={[
                      'rounded-lg px-3 py-1.5',
                      oi === q.answer
                        ? 'bg-emerald-50 dark:bg-emerald-500/10 font-semibold text-emerald-800 dark:text-emerald-300'
                        : oi === mine
                          ? 'bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-300'
                          : 'text-slate-600 dark:text-slate-300',
                    ].join(' ')}
                  >
                    {LETTERS[oi]}. {o}
                    {oi === q.answer ? '  ✓ correct' : oi === mine ? '  ✗ your answer' : ''}
                  </li>
                ))}
              </ul>
              {q.solution && (
                <div className="mt-3">
                  <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Solution</div>
                  <p className="mt-1 whitespace-pre-line text-sm text-slate-700 dark:text-slate-200">{q.solution}</p>
                </div>
              )}
              <p className="mt-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 px-3 py-2 text-sm text-amber-900 dark:text-amber-200">⚡ Shortcut: {q.shortcut}</p>
              {q.trust && q.trust !== 'key' && (
                <p className="mt-2 text-xs text-slate-400">
                  {q.trust === 'solved' ? 'The PDF has no answer key for this question: the answer was worked out and matches exactly one option.' : 'Answer not fully verified.'}
                </p>
              )}
            </div>
          )
        })}
      </div>

      <div className="mt-6 flex justify-end">
        <button onClick={nextSet} className="rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-500">
          {setIdx + 1 >= sets.length ? 'Finish' : 'Next set →'}
        </button>
      </div>
    </div>
  )
}
