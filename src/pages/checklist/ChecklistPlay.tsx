import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import MCQQuizRunner, { type RunnerResult } from '../../components/MCQQuizRunner'
import { listChecklists } from '../../lib/checklist/api'
import { bankById, withoutRepeats } from '../../lib/checklist/banks'
import { formatDay, isDayKey } from '../../lib/checklist/dates'
import { availableTopics, buildGame, TOPICS, type ChecklistQuestion, type Topic } from '../../lib/checklist/questions'
import { getResults, recordGame } from '../../lib/checklist/results'
import type { Checklist } from '../../lib/checklist/types'
import ChecklistShell from './ChecklistShell'
import { useChecklists } from './useChecklists'
import { useLearntDays } from './useLearntDays'

const COUNTS = [10, 15, 25, 40]
const MAX_DAYS = 60

interface GameSetup {
  topic: Topic
  count: number
}

/** "<date>|<item key>" of everything missed the last time it was asked. */
function missedKeys(): Set<string> {
  return new Set(Object.entries(getResults()).flatMap(([date, r]) => r.missed.map((key) => `${date}|${key}`)))
}

/**
 * `?day=2026-11-17` plays one day, `?last=7` the newest seven checklists, `?missed=1` only what was missed before, and
 * `?bank=idiom` (or `all`) the words of every checklist marked as learnt.
 */
export default function ChecklistPlay() {
  const [params] = useSearchParams()
  const day = params.get('day') ?? ''
  const one = isDayKey(day)
  const bankId = one ? null : params.get('bank')
  const bank = bankById(bankId)
  const inBank = !!bank || bankId === 'all'
  const missed = !one && !inBank && params.has('missed')
  const last = Math.min(MAX_DAYS, Math.max(1, Math.floor(Number(params.get('last')) || 3)))

  const [game, setGame] = useState<{ questions: ChecklistQuestion[]; round: number } | null>(null)
  const [setup, setSetup] = useState<GameSetup>({ topic: bank?.id ?? 'all', count: 15 })
  const [source, setSource] = useState<Checklist[]>([])

  function deal(checklists: Checklist[], options: GameSetup) {
    const questions = buildGame(checklists, { ...options, only: missed ? missedKeys() : undefined })
    // in a "missed" game everything may be right by now: the setup screen then says so
    setGame((g) => (questions.length > 0 ? { questions, round: (g?.round ?? 0) + 1 } : null))
  }

  function finish({ missedIds }: RunnerResult) {
    const wrong = new Set(missedIds)
    recordGame((game?.questions ?? []).map((q) => ({ date: q.date, itemKey: q.itemKey, right: !wrong.has(q.id) })), one)
  }

  if (game)
    return (
      <MCQQuizRunner
        key={game.round}
        gameId="daily-checklist"
        questions={game.questions}
        pronounce={{ term: true }}
        showCorrectInReview
        replayWrong
        onFinish={finish}
        onExit={() => setGame(null)}
        onRestart={() => deal(source, setup)}
      />
    )

  return (
    <ChecklistShell
      backTo={one ? `/english/daily-checklist/${day}` : inBank ? '/english/daily-checklist/banks' : '/english/daily-checklist'}
      backLabel={one ? "The day's words" : inBank ? 'Word banks' : 'Daily Checklist'}
      title={one ? `Play: ${formatDay(day)}` : inBank ? `Play: ${bank ? `${bank.label} bank` : 'all banks'}` : missed ? 'Play: ones you missed' : `Play: last ${last} checklists`}
      intro="Every game is a new set of questions, so play as often as you like."
    >
      {(uid) => (
        <Setup
          key={params.toString()}
          uid={uid}
          day={one ? day : null}
          last={last}
          missed={missed}
          inBank={inBank}
          fixedTopic={!!bank}
          initial={setup}
          onStart={(checklists, options) => {
            setSource(checklists)
            setSetup(options)
            deal(checklists, options)
          }}
        />
      )}
    </ChecklistShell>
  )
}

interface SetupProps {
  uid: string
  day: string | null
  last: number
  missed: boolean
  /** Play every checklist marked as learnt. */
  inBank: boolean
  /** One bank was chosen, so there is no topic to pick. */
  fixedTopic: boolean
  initial: GameSetup
  onStart: (checklists: Checklist[], options: GameSetup) => void
}

function Setup({ uid, day, last, missed, inBank, fixedTopic, initial, onStart }: SetupProps) {
  const learntDays = useLearntDays()
  const [dates, setDates] = useState<string | null>(day)
  const [listError, setListError] = useState('')
  const { checklists: loaded, error, retry } = useChecklists(uid, inBank ? learntDays : dates)
  const checklists = useMemo(() => (loaded && inBank ? withoutRepeats(loaded) : loaded), [loaded, inBank])
  const [topic, setTopic] = useState<Topic>(initial.topic)
  const [count, setCount] = useState(initial.count)

  useEffect(() => {
    if (day || inBank) return
    let cancelled = false
    listChecklists()
      .then((all) => {
        if (cancelled) return
        const results = getResults()
        const wanted = missed ? all.filter((d) => results[d.date]?.missed.length).slice(0, MAX_DAYS) : all.slice(0, last)
        setDates(wanted.map((d) => d.date).join(','))
      })
      .catch((err: unknown) => {
        if (!cancelled) setListError(err instanceof Error ? err.message : 'Could not load your checklists.')
      })
    return () => {
      cancelled = true
    }
  }, [day, last, missed, inBank])

  // the topics that have questions, counting only the missed items in a "missed" game
  const topics = useMemo(() => {
    if (!checklists) return []
    const available = availableTopics(checklists)
    const only = missed ? missedKeys() : undefined
    return TOPICS.filter((t) => available.has(t.id) && (!only || buildGame(checklists, { topic: t.id, count: 1, only }).length > 0))
  }, [checklists, missed])
  const chosen = topics.some((t) => t.id === topic) ? topic : 'all'

  if (error || listError)
    return (
      <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">
        {error || listError}{' '}
        {error && (
          <button onClick={retry} className="font-semibold underline">
            Try again
          </button>
        )}
      </p>
    )
  if (!checklists) return <p className="text-sm text-slate-500 dark:text-slate-400">Loading…</p>
  if (topics.length === 0)
    return (
      <p className="text-sm text-slate-500 dark:text-slate-400">
        {missed ? 'Nothing to repeat: you got everything right the last time it came up.' : inBank ? 'Your banks are empty. Mark a checklist as learnt and its words are added.' : day ? 'There is no checklist saved for this day.' : 'You have no checklists yet.'}
      </p>
    )

  return (
    <div className="rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
      {!(fixedTopic && chosen === initial.topic) && (
        <fieldset className="mb-6">
          <legend className="font-bold text-slate-900 dark:text-slate-100">What to play</legend>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {topics.map((t) => (
              <button
                key={t.id}
                onClick={() => setTopic(t.id)}
                aria-pressed={chosen === t.id}
                className={[
                  'rounded-xl border-2 px-4 py-3 text-left transition',
                  chosen === t.id ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10' : 'border-slate-200 dark:border-slate-700 hover:border-indigo-300',
                ].join(' ')}
              >
                <span className="block font-semibold text-slate-900 dark:text-slate-100">{t.label}</span>
                <span className="block text-xs text-slate-500 dark:text-slate-400">{t.text}</span>
              </button>
            ))}
          </div>
        </fieldset>
      )}
      <fieldset>
        <legend className="font-bold text-slate-900 dark:text-slate-100">Questions, at most</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {COUNTS.map((n) => (
            <button
              key={n}
              onClick={() => setCount(n)}
              aria-pressed={count === n}
              className={[
                'rounded-full px-4 py-2 text-sm font-semibold transition',
                count === n ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600',
              ].join(' ')}
            >
              {n}
            </button>
          ))}
        </div>
      </fieldset>
      <button onClick={() => onStart(checklists, { topic: chosen, count })} className="mt-8 w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99]">
        Start
      </button>
    </div>
  )
}
