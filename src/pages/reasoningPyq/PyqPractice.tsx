// /reasoning/pyq/practice?<bank filters>[&shuffle=1] — a practice round on the filtered previous-year questions. A wrong
// answer opens the step-by-step solution at once; a right one offers it. Star or mark any question as learnt on the way;
// the end screen lists the misses with their solutions and can replay just those.
import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { applyFilters, filtersToParams, loadAll, parseFilters, readMarks, recordAttempt, shuffleKeepingSets } from '../../lib/reasoningPyq/store'
import type { RPyqQuestion } from '../../lib/reasoningPyq/types'
import { useMarks } from '../../lib/reasoningPyq/useMarks'
import { MarkButtons, PaperTags, Passage, QuestionText, Solution } from './PyqParts'

const LETTERS = 'ABCDE'

export default function PyqPractice() {
  const [params] = useSearchParams()
  const filters = useMemo(() => parseFilters(params), [params])
  const shuffle = params.get('shuffle') === '1'
  const backTo = `/reasoning/pyq?${filtersToParams(filters).toString()}`
  const marks = useMarks()

  const [round, setRound] = useState<RPyqQuestion[] | null>(null)
  const [error, setError] = useState(false)
  const [i, setI] = useState(0)
  const [chosen, setChosen] = useState<Record<string, number>>({})
  const [showSolution, setShowSolution] = useState(false)
  const [done, setDone] = useState(false)

  // The round is fixed when it starts: marking a question learnt mid-round must not pull it out of the list.
  useEffect(() => {
    loadAll().then((all) => {
      const list = applyFilters(all, filters, readMarks())
      setRound(shuffle ? shuffleKeepingSets(list) : list)
    }, () => setError(true))
  }, [filters, shuffle])

  const q = round?.[i]
  const pick = q ? chosen[q.id] : undefined
  const answered = pick !== undefined
  const right = answered && pick === q!.answer
  const score = round ? round.filter((x) => chosen[x.id] === x.answer).length : 0
  const attempted = round ? round.filter((x) => chosen[x.id] !== undefined).length : 0

  function choose(k: number) {
    if (!q || answered || k < 0 || k >= q.options.length) return
    setChosen((c) => ({ ...c, [q.id]: k }))
    recordAttempt(q.id, k === q.answer)
    setShowSolution(k !== q.answer)
  }
  function go(to: number) {
    if (!round) return
    if (to >= round.length) {
      setDone(true)
      return
    }
    setI(Math.max(0, to))
    setShowSolution(false)
    window.scrollTo({ top: 0 })
  }
  function replay(list: RPyqQuestion[]) {
    setRound(list)
    setChosen({})
    setI(0)
    setDone(false)
    setShowSolution(false)
    window.scrollTo({ top: 0 })
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement | null
      if (done || (t && ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName)) || e.ctrlKey || e.metaKey || e.altKey) return
      const key = e.key.toLowerCase()
      const k = 'abcde'.indexOf(key) >= 0 ? 'abcde'.indexOf(key) : '12345'.indexOf(key)
      if (key.length === 1 && k >= 0) choose(k)
      else if ((key === 'enter' || key === 'arrowright') && answered) go(i + 1)
      else if (key === 'arrowleft' && i > 0) go(i - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (error) return <p className="mx-auto max-w-3xl px-4 py-10 text-rose-600">Could not load the questions. Check your connection and reload.</p>
  if (!round) return <p className="mx-auto max-w-3xl px-4 py-10 text-slate-500">Loading questions…</p>
  if (!round.length)
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <p className="text-slate-600 dark:text-slate-300">No questions match these filters.</p>
        <Link to={backTo} className="mt-3 inline-block font-semibold text-indigo-600 hover:underline">
          ← Back to the bank
        </Link>
      </div>
    )

  if (done) {
    const wrong = round.filter((x) => chosen[x.id] !== undefined && chosen[x.id] !== x.answer)
    const skipped = round.filter((x) => chosen[x.id] === undefined)
    const pct = attempted ? Math.round((score / attempted) * 100) : 0
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <Link to={backTo} className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
          ← Previous Year Questions
        </Link>
        <div className="mt-3 rounded-3xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
          <div className="text-5xl font-extrabold text-slate-900 dark:text-slate-100">
            {score}/{attempted}
          </div>
          <p className="mt-1 text-slate-500 dark:text-slate-400">
            {pct}% right{skipped.length ? ` · ${skipped.length} skipped` : ''}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {wrong.length > 0 && (
              <button type="button" onClick={() => replay(wrong)} className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700">
                Retry the {wrong.length} wrong
              </button>
            )}
            <button type="button" onClick={() => replay(shuffle ? shuffleKeepingSets(round) : round)} className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
              Play again
            </button>
            <Link to={backTo} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600 dark:border-slate-600 dark:text-slate-300">
              Back to the bank
            </Link>
          </div>
        </div>
        {wrong.length > 0 && (
          <div className="mt-8 space-y-6">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Review your mistakes</h2>
            {wrong.map((x) => (
              <div key={x.id} className="space-y-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <PaperTags q={x} />
                  <MarkButtons q={x} marks={marks} compact />
                </div>
                {x.passage && (
                  <details>
                    <summary className="cursor-pointer text-sm font-semibold text-indigo-600 dark:text-indigo-400">Directions</summary>
                    <div className="mt-2">
                      <Passage text={x.passage} />
                    </div>
                  </details>
                )}
                <QuestionText text={x.q} />
                <p className="text-sm">
                  <span className="font-semibold text-rose-600">Your answer: {LETTERS[chosen[x.id]]}. {x.options[chosen[x.id]]}</span>
                  <br />
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    Correct: {LETTERS[x.answer]}. {x.options[x.answer]}
                  </span>
                </p>
                <Solution q={x} />
              </div>
            ))}
          </div>
        )}
      </div>
    )
  }

  const prevInSet = i > 0 && q!.set && round[i - 1].set === q!.set
  const optionClass = (k: number) => {
    const base = 'flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm transition sm:text-base '
    if (!answered) return base + 'border-slate-200 bg-white hover:border-indigo-400 hover:bg-indigo-50 dark:border-slate-600 dark:bg-slate-800 dark:hover:border-indigo-400 dark:hover:bg-indigo-500/10'
    if (k === q!.answer) return base + 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-100'
    if (k === pick) return base + 'border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-500/15 dark:text-rose-100'
    return base + 'border-slate-200 bg-white opacity-60 dark:border-slate-700 dark:bg-slate-800'
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="flex items-center justify-between gap-2">
        <Link to={backTo} className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
          ← Question bank
        </Link>
        <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
          {i + 1} / {round.length} · ✓ {score}
        </span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
        <div className="h-full bg-indigo-600 transition-all" style={{ width: `${((i + (answered ? 1 : 0)) / round.length) * 100}%` }} />
      </div>

      <div className="mt-5 flex flex-wrap items-start justify-between gap-3">
        <PaperTags q={q!} />
        <MarkButtons q={q!} marks={marks} />
      </div>

      {q!.passage &&
        (prevInSet ? (
          <details className="mt-4">
            <summary className="cursor-pointer text-sm font-semibold text-indigo-600 dark:text-indigo-400">Directions (same set as the last question)</summary>
            <div className="mt-2">
              <Passage text={q!.passage} />
            </div>
          </details>
        ) : (
          <div className="mt-4">
            <Passage text={q!.passage} />
          </div>
        ))}

      <div className="mt-5">
        <QuestionText text={q!.q} />
      </div>
      <div className="mt-4 space-y-2">
        {q!.options.map((o, k) => (
          <button key={k} type="button" onClick={() => choose(k)} disabled={answered} className={optionClass(k)}>
            <span className="font-bold text-slate-400">{LETTERS[k]}.</span>
            <span className="flex-1">{o}</span>
            {answered && k === q!.answer && <span>✓</span>}
            {answered && k === pick && k !== q!.answer && <span>✗</span>}
          </button>
        ))}
      </div>

      {answered && (
        <div className="mt-5 space-y-4">
          <div
            className={
              'rounded-2xl px-4 py-3 text-sm font-semibold ' +
              (right ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200' : 'bg-rose-50 text-rose-800 dark:bg-rose-500/15 dark:text-rose-200')
            }
          >
            {right ? '✓ Correct!' : `✗ Not quite. The right answer is ${LETTERS[q!.answer]}. ${q!.options[q!.answer]} — here is how to get it:`}
          </div>
          {showSolution ? (
            <Solution q={q!} />
          ) : (
            <button type="button" onClick={() => setShowSolution(true)} className="text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
              See the step-by-step solution
            </button>
          )}
        </div>
      )}

      <div className="mt-6 flex items-center justify-between gap-2">
        <button type="button" onClick={() => go(i - 1)} disabled={i === 0} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600 disabled:opacity-40 dark:border-slate-600 dark:text-slate-300">
          ← Previous
        </button>
        <div className="flex gap-2">
          {!answered && (
            <button type="button" onClick={() => go(i + 1)} className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-500 hover:underline">
              Skip
            </button>
          )}
          <button type="button" onClick={() => go(i + 1)} disabled={!answered} className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-40">
            {i + 1 === round.length ? 'Finish' : 'Next →'}
          </button>
        </div>
      </div>
      <p className="mt-3 text-center text-xs text-slate-400">Keys: A–E to answer · Enter for next · ← for previous</p>
      <div className="mt-4 text-center">
        <button type="button" onClick={() => setDone(true)} className="text-xs font-semibold text-slate-400 hover:underline">
          End round now
        </button>
      </div>
    </div>
  )
}
