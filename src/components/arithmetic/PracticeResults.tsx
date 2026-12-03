import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import type { PracticeQuestion } from '../../lib/arithmetic/chapters'
import type { PracticeSetRef } from '../../lib/arithmetic/practiceApi'
import { addFavourite, ensureInBank, findInBank, removeFavourite, type BankOutcome } from '../../lib/arithmetic/practiceBank'
import { useAuth } from '../../lib/authContext'
import { formatTime } from '../../lib/format'
import { getFavouriteMap, USER_DATA_EVENT } from '../../lib/qbank/userData'
import Stat from '../Stat'
import type { RunnerResult } from './PracticeRunner'

const AuthDialog = lazy(() => import('../AuthDialog'))

const LETTERS = 'ABCDE'
/** The target the shortcuts are written for. */
const TARGET_SECONDS = 20

type Outcome = 'correct' | 'wrong' | 'skipped'
type Tone = 'good' | 'warn' | 'bad'
interface Notice {
  tone: Tone
  text: string
  signIn?: boolean
}

interface PracticeResultsProps {
  title: string
  set: PracticeSetRef
  questions: PracticeQuestion[]
  result: RunnerResult
  onRestart: () => void
  onExit: () => void
  /** True when these are the questions replayed from an earlier round (not a fresh set). */
  isReplay?: boolean
  /** Starts a round with only the questions that were answered wrongly or skipped. */
  onReplayWrong?: () => void
}

const playLink = (id: string) => `/quant/bank/q/${id}`

const noticeClass: Record<Tone, string> = {
  good: 'bg-emerald-50 text-emerald-900 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-100 dark:ring-emerald-500/30',
  warn: 'bg-amber-50 text-amber-900 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-100 dark:ring-amber-500/30',
  bad: 'bg-rose-50 text-rose-900 ring-rose-200 dark:bg-rose-500/10 dark:ring-rose-500/30 dark:text-rose-100',
}

const secondaryButton =
  'rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700'

export default function PracticeResults({ title, set, questions, result, onRestart, onExit, isReplay = false, onReplayWrong }: PracticeResultsProps) {
  const { user, loading } = useAuth()
  const needsVerification = !!user && user.usesPassword && !user.emailVerified
  const [showAuth, setShowAuth] = useState(false)
  const [filter, setFilter] = useState<'all' | 'missed'>('all')
  /** practice index → the bank question it is (or just became). */
  const [bank, setBank] = useState<Map<number, { id: string; added: boolean }>>(new Map())
  const [favourites, setFavourites] = useState(getFavouriteMap)
  const [busy, setBusy] = useState<string | null>(null)
  const [notice, setNotice] = useState<Notice | null>(null)

  const outcomes: Outcome[] = useMemo(() => questions.map((q, i) => (result.answers[i] === null ? 'skipped' : result.answers[i] === q.answer ? 'correct' : 'wrong')), [questions, result.answers])
  const correct = outcomes.filter((o) => o === 'correct').length
  const wrong = outcomes.filter((o) => o === 'wrong').length
  const skipped = outcomes.filter((o) => o === 'skipped').length
  const fast = outcomes.filter((o, i) => o === 'correct' && result.timesMs[i] <= TARGET_SECONDS * 1000).length
  const accuracy = questions.length ? Math.round((correct / questions.length) * 1000) / 10 : 0

  // Questions that are already in the bank are recognised straight away, so their stars work without signing in.
  useEffect(() => {
    let cancelled = false
    findInBank(questions).then((found) => {
      if (!cancelled) setBank((prev) => new Map([...[...found].map(([i, id]) => [i, { id, added: false }] as const), ...prev]))
    })
    return () => {
      cancelled = true
    }
  }, [questions])

  useEffect(() => {
    const reload = () => setFavourites(getFavouriteMap())
    window.addEventListener(USER_DATA_EVENT, reload)
    return () => window.removeEventListener(USER_DATA_EVENT, reload)
  }, [])

  /** Turns the server's answer into what the person should read. */
  function describeFailure(outcome: BankOutcome): Notice | null {
    const f = outcome.failure
    if (!f) return null
    if (f.kind === 'auth') return { tone: 'warn', text: f.code === 'sign-in' ? 'Sign in to add questions to the bank. Questions that are already in the bank can be starred without signing in.' : f.message, signIn: f.code === 'sign-in' }
    return { tone: f.kind === 'invalid' ? 'bad' : 'warn', text: f.message }
  }

  function absorb(outcome: BankOutcome) {
    setBank((prev) => {
      const next = new Map(prev)
      for (const [index, r] of outcome.ids) if (r.id) next.set(index, { id: r.id, added: r.status === 'added' || (prev.get(index)?.added ?? false) })
      return next
    })
  }

  function counts(outcome: BankOutcome) {
    const list = [...outcome.ids.values()]
    return {
      added: list.filter((r) => r.status === 'added').length,
      existing: list.filter((r) => r.status === 'existing').length,
      outdated: list.filter((r) => r.status === 'outdated').length,
      full: list.filter((r) => r.status === 'full').length,
    }
  }

  const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

  /** Puts the chosen questions into the bank, then (optionally) stars them. */
  async function run(key: string, chosen: PracticeQuestion[], star: boolean) {
    if (busy) return
    setBusy(key)
    setNotice(null)
    try {
      // questions this page already knows are in the bank are not sent again
      const unknown = chosen.filter((q) => !bank.has(q.index))
      const outcome: BankOutcome = unknown.length ? await ensureInBank(set, unknown) : { ids: new Map() }
      absorb(outcome)
      const failure = describeFailure(outcome)
      const c = counts(outcome)
      c.existing += chosen.length - unknown.length
      let starred = 0
      if (star) {
        for (const q of chosen) {
          const id = outcome.ids.get(q.index)?.id || bank.get(q.index)?.id
          if (id) {
            if (!favourites.has(id)) starred++
            addFavourite(id)
          }
        }
        setFavourites(getFavouriteMap())
      }
      const parts: string[] = []
      if (c.added) parts.push(`${plural(c.added, 'question')} added to the bank`)
      if (c.existing) parts.push(`${c.existing} ${c.existing === 1 ? 'was' : 'were'} already in the bank`)
      if (star && starred) parts.push(`${plural(starred, 'question')} added to favourites`)
      else if (star && !failure && !c.outdated && !c.full) parts.push('already in your favourites')
      if (c.outdated) parts.push('this practice page is out of date: refresh the page and practise again')
      if (c.full) parts.push('the bank cannot take more added questions right now')
      if (failure && parts.length) setNotice({ ...failure, text: `${parts.join('. ')}. ${failure.text}` })
      else if (failure) setNotice(failure)
      else if (parts.length) setNotice({ tone: c.outdated || c.full ? 'warn' : 'good', text: `${parts.join('. ')}.` })
    } finally {
      setBusy(null)
    }
  }

  async function toggleStar(q: PracticeQuestion) {
    const known = bank.get(q.index)
    if (known) {
      setFavourites(favourites.has(known.id) ? removeFavourite(known.id) : addFavourite(known.id))
      setNotice(null)
      return
    }
    await run(`star-${q.index}`, [q], true)
  }

  const shown = questions.map((q, i) => ({ q, i })).filter(({ i }) => filter === 'all' || outcomes[i] !== 'correct')
  const allInBank = questions.every((q) => bank.has(q.index))
  const allStarred = allInBank && questions.every((q) => favourites.has(bank.get(q.index)?.id ?? ''))
  const accountNote = !loading && !user ? 'Adding new questions to the bank needs a signed-in account.' : needsVerification ? 'Verify your email address to add questions to the bank.' : null

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700 sm:p-8">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{isReplay ? 'Replay results' : 'Results'} · {title}</h2>
        <p className={`mt-1 text-sm text-slate-500 dark:text-slate-400${isReplay ? '' : ' capitalize'}`}>
          {isReplay ? `${questions.length} ${questions.length === 1 ? 'question' : 'questions'} you got wrong, replayed` : `${set.level} level · ${questions.length} questions`}
        </p>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
          <Stat label="Correct" value={`${correct} / ${questions.length}`} accent="text-emerald-600 dark:text-emerald-400" />
          <Stat label="Accuracy" value={`${accuracy}%`} accent="text-indigo-600 dark:text-indigo-400" />
          <Stat label="Time taken" value={formatTime(result.totalMs)} accent="text-slate-900 dark:text-slate-100" />
          <Stat label="Wrong" value={String(wrong)} accent="text-rose-600 dark:text-rose-400" />
          <Stat label="Skipped" value={String(skipped)} accent="text-amber-600 dark:text-amber-400" />
          <Stat label={`Right within ${TARGET_SECONDS}s`} value={`${fast} / ${questions.length}`} accent="text-slate-900 dark:text-slate-100" />
        </div>
        {onReplayWrong && wrong + skipped > 0 && (
          <button onClick={onReplayWrong} className="mt-6 w-full rounded-xl bg-amber-500 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-amber-400 active:scale-[0.99]">
            ↻ Replay the {wrong + skipped === 1 ? 'wrong answer' : `${wrong + skipped} wrong answers`}
          </button>
        )}
        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <button onClick={onRestart} className="flex-1 rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99]">
            Practise again
          </button>
          <button onClick={onExit} className="flex-1 rounded-xl bg-slate-100 px-4 py-3 font-semibold text-slate-700 transition hover:bg-slate-200 active:scale-[0.99] dark:bg-slate-700 dark:text-slate-300">
            Change settings
          </button>
        </div>
      </div>

      <div className="mt-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
        <h3 className="text-sm font-bold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">Keep these questions</h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          They go into the Quant Question Bank (a question that is already there is not added twice), and favourites are stars on those bank questions, so you will find them in the Question Bank.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button className={secondaryButton} disabled={busy !== null || allStarred} onClick={() => void run('all-star', questions, true)}>
            {busy === 'all-star' ? 'Adding…' : allStarred ? '★ All are in your favourites' : '☆ Add all to favourites'}
          </button>
          <button className={secondaryButton} disabled={busy !== null || allInBank} onClick={() => void run('all-bank', questions, false)}>
            {busy === 'all-bank' ? 'Adding…' : allInBank ? '✓ All are in the bank' : 'Add all to bank'}
          </button>
        </div>
        {accountNote && <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">{accountNote}</p>}
        {notice && (
          <div className={`mt-3 rounded-xl px-4 py-3 text-sm ring-1 ${noticeClass[notice.tone]}`} aria-live="polite">
            <p>{notice.text}</p>
            {notice.signIn && (
              <button type="button" onClick={() => setShowAuth(true)} className="mt-2 rounded-lg bg-indigo-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-indigo-700">
                Sign in
              </button>
            )}
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">All questions with the shortcut</h3>
        <div className="flex gap-1.5">
          {(['all', 'missed'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${filter === f ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300'}`}
            >
              {f === 'all' ? `All (${questions.length})` : `Wrong or skipped (${wrong + skipped})`}
            </button>
          ))}
        </div>
      </div>

      <ol className="mt-3 space-y-4">
        {shown.map(({ q, i }) => {
          const outcome = outcomes[i]
          const given = result.answers[i]
          const seconds = Math.round(result.timesMs[i] / 1000)
          const inBank = bank.get(q.index)
          const starred = !!inBank && favourites.has(inBank.id)
          return (
            <li key={q.id} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-600 dark:bg-slate-700 dark:text-slate-300">Q{q.index + 1}</span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    outcome === 'correct' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' : outcome === 'wrong' ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300' : 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                  }`}
                >
                  {outcome === 'correct' ? '✓ Correct' : outcome === 'wrong' ? '✕ Wrong' : 'Skipped'}
                </span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${seconds <= TARGET_SECONDS ? 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300' : 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300'}`}>
                  ⏱ {seconds}s{seconds > TARGET_SECONDS ? ` (target ${TARGET_SECONDS}s)` : ''}
                </span>
                {inBank && <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">{inBank.added ? '✓ Added to bank' : '✓ In the bank'}</span>}
              </div>

              <p className="mt-3 whitespace-pre-wrap text-base font-medium leading-relaxed text-slate-900 dark:text-slate-100">{q.stem}</p>
              <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
                {q.options.map((option, k) => {
                  const isCorrect = k === q.answer
                  const isMine = k === given
                  return (
                    <li
                      key={k}
                      className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm ${
                        isCorrect
                          ? 'bg-emerald-50 font-semibold text-emerald-800 ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-200 dark:ring-emerald-500/30'
                          : isMine
                            ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200 dark:bg-rose-500/10 dark:text-rose-200 dark:ring-rose-500/30'
                            : 'bg-slate-50 text-slate-700 dark:bg-slate-700/40 dark:text-slate-200'
                      }`}
                    >
                      <span className="font-bold">{LETTERS[k]}</span>
                      <span className="min-w-0 flex-1">{option}</span>
                      {isCorrect && <span aria-label="Correct answer">✓</span>}
                      {isMine && !isCorrect && <span aria-label="Your answer">✕ you</span>}
                    </li>
                  )
                })}
              </ul>

              <section aria-label="Shortcut" className="mt-4 rounded-xl bg-amber-50 p-4 ring-1 ring-amber-200 dark:bg-amber-500/10 dark:ring-amber-500/30">
                <h4 className="text-xs font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300">⚡ Shortcut: solve it in {TARGET_SECONDS} seconds</h4>
                <ol className="mt-2 space-y-1 text-sm text-amber-950 dark:text-amber-100">
                  {q.shortcut.map((line, k) => (
                    <li key={k} className="flex gap-2">
                      <span className="shrink-0 font-bold text-amber-600 dark:text-amber-300">{k + 1}.</span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ol>
              </section>
              <details className="mt-3 text-sm">
                <summary className="cursor-pointer font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200">Standard step-by-step working</summary>
                <div className="mt-2 space-y-1 rounded-lg bg-slate-50 p-3 text-slate-700 dark:bg-slate-700/40 dark:text-slate-200">
                  {q.working.split('\n').map((line, k) => (
                    <p key={k} className="whitespace-pre-wrap">
                      {line}
                    </p>
                  ))}
                </div>
              </details>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button className={secondaryButton} disabled={busy !== null} onClick={() => void toggleStar(q)} aria-pressed={starred}>
                  {busy === `star-${q.index}` ? 'Adding…' : starred ? '★ In favourites' : '☆ Add to favourites'}
                </button>
                <button className={secondaryButton} disabled={busy !== null || !!inBank} onClick={() => void run(`bank-${q.index}`, [q], false)}>
                  {busy === `bank-${q.index}` ? 'Adding…' : inBank ? '✓ In the bank' : 'Add to bank'}
                </button>
                {inBank && (
                  <Link to={`${playLink(inBank.id)}`} className="text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
                    Open in the bank →
                  </Link>
                )}
              </div>
            </li>
          )
        })}
        {shown.length === 0 && <li className="rounded-2xl bg-emerald-50 p-6 text-center text-emerald-800 ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-200 dark:ring-emerald-500/30">Everything was correct. Well done!</li>}
      </ol>

      {showAuth && (
        <Suspense fallback={null}>
          <AuthDialog onClose={() => setShowAuth(false)} />
        </Suspense>
      )}
    </div>
  )
}
