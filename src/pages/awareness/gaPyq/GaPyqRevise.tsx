import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import ExamText from '../../../components/awareness/exam/ExamText'
import { chipClass } from '../../../components/awareness/exam/examStyles'
import { LearntToggle } from '../../../components/awareness/exam/ExamUi'
import StarButton from '../../../components/awareness/StarButton'
import { GaExplain, GaOptions, GaPyqChips, LETTERS } from '../../../components/gaPyq/GaPyqCard'
import { FRESHNESS_DAYS, freshnessLabel, isRight, orderRound, REVISE_POOLS, revisePool, yearsOf, type RevisePool, type ReviseSetup } from '../../../lib/gaPyq/filters'
import { GA_PYQ_PATH, gaPyqStats, useGaPyq, useGaPyqMarks } from '../../../lib/gaPyq/store'
import { GA_EXAMS, GA_GROUPS, GA_TOPICS, type GaQuestion } from '../../../lib/gaPyq/types'
import { GaPyqStatus } from './GaPyqHub'

const COUNTS = [10, 20, 30, 0]
const selectClass = 'min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100'
const card = 'rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700 sm:p-6'

interface Round {
  questions: GaQuestion[]
  picks: (number | null)[]
  at: number
}

export default function GaPyqRevise() {
  const { bank, error } = useGaPyq()
  const marks = useGaPyqMarks()
  const { favorites, learned } = marks
  const [params, setParams] = useSearchParams()
  const [stats, setStats] = useState(() => gaPyqStats.getStats())
  const [count, setCount] = useState(20)
  const [round, setRound] = useState<Round | null>(null)

  const poolRaw = params.get('pool')
  const daysRaw = Number(params.get('days'))
  const setup: ReviseSetup = {
    pool: (REVISE_POOLS.some((p) => p.id === poolRaw) ? poolRaw : 'fav') as RevisePool,
    days: FRESHNESS_DAYS.includes(daysRaw) ? daysRaw : null,
    exam: params.get('exam') ?? '',
    year: params.get('year') ?? '',
    topic: params.get('topic') ?? '',
  }
  function setParam(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const pool = useMemo(
    () => (bank ? revisePool(bank, setup, { favorites, learned, stats }) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [bank, setup.pool, setup.days, setup.exam, setup.year, setup.topic, favorites, learned, stats],
  )

  if (!bank) return <GaPyqStatus error={error} />

  const start = (questions: GaQuestion[]) => {
    window.scrollTo({ top: 0 })
    setRound({ questions, picks: questions.map(() => null), at: 0 })
  }

  if (round) {
    const finished = round.at >= round.questions.length
    if (finished) {
      const right = round.questions.filter((q, i) => isRight(q, round.picks[i])).length
      const wrong = round.questions.filter((q, i) => !isRight(q, round.picks[i]))
      const pct = Math.round((100 * right) / round.questions.length)
      return (
        <div className="mx-auto max-w-3xl px-4 py-10">
          <button type="button" onClick={() => setRound(null)} className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
            ← Revision setup
          </button>
          <div className={`${card} mt-3 text-center`}>
            <div className="text-5xl">{pct >= 80 ? '🏆' : pct >= 50 ? '💪' : '📖'}</div>
            <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">
              {right} / {round.questions.length} correct
            </h1>
            <p className="mt-1 text-slate-500 dark:text-slate-400">{pct}% · {wrong.length === 0 ? 'Every answer right — these are becoming habit.' : 'The ones you missed come first next time.'}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {wrong.length > 0 && (
                <button type="button" onClick={() => start(wrong)} className="rounded-xl bg-rose-600 px-4 py-2 font-semibold text-white hover:bg-rose-700">
                  Retry the {wrong.length} missed
                </button>
              )}
              <button type="button" onClick={() => setRound(null)} className="rounded-xl bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700">
                New round
              </button>
            </div>
          </div>
          {wrong.length > 0 && (
            <>
              <h2 className="mt-8 text-lg font-bold text-slate-900 dark:text-slate-100">Review what you missed</h2>
              <div className="mt-3 space-y-4">
                {wrong.map((q) => {
                  const i = round.questions.indexOf(q)
                  return (
                    <div key={q.id} className={card}>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <GaPyqChips q={q} />
                        <StarButton on={favorites.has(q.id)} onToggle={() => marks.toggleFav(q.id)} />
                      </div>
                      <ExamText text={q.q} className="mt-3 font-semibold leading-snug text-slate-900 dark:text-slate-100" />
                      <GaOptions q={q} picked={round.picks[i]} open />
                      <GaExplain q={q} />
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </div>
      )
    }

    const q = round.questions[round.at]
    const picked = round.picks[round.at]
    const answered = picked !== null
    const score = round.questions.slice(0, round.at + (answered ? 1 : 0)).filter((x, i) => isRight(x, round.picks[i])).length
    const pick = (i: number) => {
      if (answered) return
      gaPyqStats.recordAnswer(q.id, isRight(q, i))
      setRound({ ...round, picks: round.picks.map((p, k) => (k === round.at ? i : p)) })
    }
    const next = () => {
      if (round.at + 1 >= round.questions.length) setStats(gaPyqStats.getStats())
      setRound({ ...round, at: round.at + 1 })
    }
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <div className="flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
          <button type="button" onClick={() => setRound(null)} className="hover:text-slate-700">
            ✕ End round
          </button>
          <span>
            Question {round.at + 1} of {round.questions.length} · ✓ {score}
          </span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
          <div className="h-full bg-indigo-500 transition-all" style={{ width: `${(100 * (round.at + (answered ? 1 : 0))) / round.questions.length}%` }} />
        </div>
        <div className={`${card} mt-4`}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <GaPyqChips q={q} number={round.at + 1} />
            <span className="flex gap-2">
              <LearntToggle on={!!learned[q.id]} onToggle={() => marks.toggleLearnt(q.id)} />
              <StarButton on={favorites.has(q.id)} onToggle={() => marks.toggleFav(q.id)} />
            </span>
          </div>
          <ExamText text={q.q} className="mt-3 text-lg font-semibold leading-snug text-slate-900 dark:text-slate-100" />
          <GaOptions q={q} picked={picked} open={answered} onPick={pick} />
          {answered && (
            <>
              <p className={`mt-3 font-bold ${isRight(q, picked) ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                {isRight(q, picked) ? '✓ Correct' : `✕ Wrong — the answer is ${LETTERS[q.answer]}. ${q.options[q.answer]}`}
              </p>
              <GaExplain q={q} />
              <button type="button" onClick={next} autoFocus className="mt-4 w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white hover:bg-indigo-700">
                {round.at + 1 >= round.questions.length ? 'See result' : 'Next question →'}
              </button>
            </>
          )}
        </div>
      </div>
    )
  }

  const years = yearsOf(bank, setup.exam)
  const n = count === 0 ? pool.length : Math.min(count, pool.length)
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to={GA_PYQ_PATH} className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
        ← Previous year questions
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Revise</h1>
      <p className="mt-1 text-slate-500 dark:text-slate-400">Quiz yourself on the questions you saved. Missed ones come first, then those you have got right the fewest times.</p>

      <div className={`${card} mt-6 space-y-5`}>
        <div>
          <div className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">Questions</div>
          <div className="flex flex-wrap gap-2">
            {REVISE_POOLS.map((p) => (
              <button key={p.id} type="button" title={p.hint} onClick={() => setParam('pool', p.id)} aria-pressed={setup.pool === p.id} className={chipClass(setup.pool === p.id)}>
                {p.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">{setup.pool === 'wrong' ? 'Answered wrong' : setup.pool === 'learnt' ? 'Marked learnt' : setup.pool === 'fav' ? 'Starred' : 'Starred or learnt'}</div>
          <div className="flex flex-wrap gap-2">
            {[null, ...FRESHNESS_DAYS].map((d) => (
              <button key={String(d)} type="button" onClick={() => setParam('days', d ? String(d) : '')} aria-pressed={setup.days === d} className={chipClass(setup.days === d)}>
                {freshnessLabel(d)}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <select value={setup.exam} onChange={(e) => setParam('exam', e.target.value)} aria-label="Exam" className={selectClass}>
            <option value="">All exams</option>
            {GA_EXAMS.map((e) => (
              <option key={e.id} value={e.id}>
                {e.icon} {e.label}
              </option>
            ))}
          </select>
          <select value={setup.year} onChange={(e) => setParam('year', e.target.value)} aria-label="Year" className={selectClass}>
            <option value="">All years</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
          <select value={setup.topic} onChange={(e) => setParam('topic', e.target.value)} aria-label="Topic" className={selectClass}>
            <option value="">All topics</option>
            {GA_GROUPS.map((g) => (
              <optgroup key={g.id} label={g.label}>
                <option value={g.id}>All {g.label.toLowerCase()}</option>
                {GA_TOPICS.filter((t) => t.group === g.id && t.id !== g.id).map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.icon} {t.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        <div>
          <div className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">How many</div>
          <div className="flex flex-wrap gap-2">
            {COUNTS.map((c) => (
              <button key={c} type="button" onClick={() => setCount(c)} aria-pressed={count === c} className={chipClass(count === c)}>
                {c === 0 ? 'All' : c}
              </button>
            ))}
          </div>
        </div>
        <button
          type="button"
          disabled={pool.length === 0}
          onClick={() => start(orderRound(pool, stats, count))}
          className="w-full rounded-xl bg-emerald-600 px-4 py-3 font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {pool.length === 0 ? 'No questions match — star or mark some in the bank first' : `▶ Start · ${n} of ${pool.length} question${pool.length === 1 ? '' : 's'}`}
        </button>
      </div>
      {pool.length === 0 && (
        <p className="mt-4 text-center text-sm text-slate-500 dark:text-slate-400">
          Try a longer window, or{' '}
          <Link to={`${GA_PYQ_PATH}/bank`} className="font-semibold text-indigo-600 underline dark:text-indigo-400">
            open the bank
          </Link>{' '}
          to star and mark questions.
        </p>
      )}
    </div>
  )
}
