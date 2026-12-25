import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import MCQQuizRunner, { type RunnerResult } from '../../components/MCQQuizRunner'
import { formatDay, isDayKey } from '../../lib/checklist/dates'
import { listEditorials, loadSomePictures } from '../../lib/editorial/api'
import { bankById, describePeriod, filterQuery, missedKeys as bankMissedKeys, readFilters, recordBankGame, type BankFilters } from '../../lib/editorial/banks'
import { availableTopics, buildGame, buildGameWithPictures, ED_TOPICS, pendingPictures, type EdQuestion, type EdTopic } from '../../lib/editorial/questions'
import { getEdResults, recordEdGame } from '../../lib/editorial/results'
import type { EditorialDay, EdKind } from '../../lib/editorial/types'
import ChecklistShell from '../checklist/ChecklistShell'
import { ED_BASE } from './EditorialHome'
import { useBankDays } from './useBankDays'
import { useEditorials } from './useEditorials'

const COUNTS = [10, 15, 25, 40]
const MAX_DAYS = 60

export interface GameSetup {
  topic: EdTopic
  count: number
}

/** "<date>|<card key>" of everything missed the last time it was asked. */
function missedKeys(): Set<string> {
  return new Set(Object.entries(getEdResults()).flatMap(([date, r]) => r.missed.map((key) => `${date}|${key}`)))
}

/** `?day=2026-12-19` plays one day, `?last=7` the newest seven days, `?missed=1` only what was missed before. */
export default function EditorialPlay() {
  const [params] = useSearchParams()
  const day = params.get('day') ?? ''
  const one = isDayKey(day)
  const bankParam = one ? null : params.get('bank')
  const inBank = !!bankParam
  const bank = bankById(bankParam)
  const filters = readFilters(params)
  const missed = !one && (inBank ? filters.missed : params.has('missed'))
  const last = Math.min(MAX_DAYS, Math.max(1, Math.floor(Number(params.get('last')) || 3)))

  const [game, setGame] = useState<{ questions: EdQuestion[]; round: number } | null>(null)
  const [setup, setSetup] = useState<GameSetup>({ topic: 'all', count: 15 })
  const [source, setSource] = useState<{ uid: string; days: EditorialDay[] }>({ uid: '', days: [] })
  const [preparing, setPreparing] = useState(false)
  const dealNo = useRef(0)

  /** Puts a game together, then fetches only the pictures its questions show. */
  async function deal(uid: string, days: EditorialDay[], options: GameSetup) {
    const turn = ++dealNo.current
    const only = missed ? (inBank ? bankMissedKeys() : missedKeys()) : undefined
    setPreparing(true)
    const questions = await buildGameWithPictures(days, { ...options, only, kinds: bank?.kinds }, (want) => loadSomePictures(uid, want))
    if (turn !== dealNo.current) return
    setPreparing(false)
    setGame((g) => (questions.length > 0 ? { questions, round: (g?.round ?? 0) + 1 } : null))
  }

  function finish({ missedIds }: RunnerResult) {
    const wrong = new Set(missedIds)
    const asked = (game?.questions ?? []).map((q) => ({ date: q.date, itemKey: q.itemKey, right: !wrong.has(q.id) }))
    if (inBank) recordBankGame(asked)
    else recordEdGame(asked, one)
  }

  if (game)
    return (
      <MCQQuizRunner
        key={game.round}
        gameId="daily-editorial"
        questions={game.questions}
        pronounce={{ term: true }}
        showCorrectInReview
        replayWrong
        onFinish={finish}
        onExit={() => setGame(null)}
        onRestart={() => void deal(source.uid, source.days, setup)}
      />
    )

  return (
    <ChecklistShell
      backTo={one ? `${ED_BASE}/${day}` : inBank ? `${ED_BASE}/banks${bank ? `/${bank.id}` : ''}${filterQuery(filters) ? `?${filterQuery(filters)}` : ''}` : ED_BASE}
      backLabel={one ? "The day's cards" : inBank ? (bank ? `${bank.label} bank` : 'Word banks') : 'Daily Editorial Analysis'}
      title={one ? `Play: ${formatDay(day)}` : inBank ? `Play: ${bank ? `${bank.label.toLowerCase()} bank` : 'all banks'}` : missed ? 'Play: ones you missed' : `Play: last ${last} days`}
      intro={inBank ? `Your learnt cards, ${describePeriod(filters)}${filters.missed ? ', only the ones you missed' : ''}. Every game is a new set of questions.` : 'Every game is a new set of questions, so play as often as you like.'}
      signInTitle="Sign in to keep your editorial days"
    >
      {(uid) =>
        inBank ? (
          <BankSetup
            key={params.toString()}
            uid={uid}
            filters={filters}
            fixedTopic={bank?.topic}
            kinds={bank?.kinds}
            initial={setup}
            preparing={preparing}
          onStart={(days, options) => {
              setSource({ uid, days })
              setSetup(options)
              void deal(uid, days, options)
            }}
          />
        ) : (
        <Setup
          key={params.toString()}
          uid={uid}
          day={one ? day : null}
          last={last}
          missed={missed}
          initial={setup}
          preparing={preparing}
          onStart={(days, options) => {
            setSource({ uid, days })
            setSetup(options)
            void deal(uid, days, options)
          }}
        />
        )
      }
    </ChecklistShell>
  )
}

interface SetupProps {
  uid: string
  day: string | null
  last: number
  missed: boolean
  initial: GameSetup
  /** The chosen game's pictures are being fetched. */
  preparing: boolean
  onStart: (days: EditorialDay[], options: GameSetup) => void
}

function Setup({ uid, day, last, missed, initial, preparing, onStart }: SetupProps) {
  const [dates, setDates] = useState<string | null>(day)
  const [listError, setListError] = useState('')
  const { days, error, retry } = useEditorials(uid, dates)
  const [topic, setTopic] = useState<EdTopic>(initial.topic)
  const [count, setCount] = useState(initial.count)

  useEffect(() => {
    if (day) return
    let cancelled = false
    listEditorials()
      .then((all) => {
        if (cancelled) return
        const results = getEdResults()
        const wanted = missed ? all.filter((d) => results[d.date]?.missed.length).slice(0, MAX_DAYS) : all.slice(0, last)
        setDates(wanted.map((d) => d.date).join(','))
      })
      .catch((err: unknown) => !cancelled && setListError(err instanceof Error ? err.message : 'Could not load your editorial days.'))
    return () => {
      cancelled = true
    }
  }, [day, last, missed])

  const topics = useMemo(() => {
    if (!days) return []
    const pictures = pendingPictures(days) // loaded only for the game that is started
    const available = availableTopics(days, pictures)
    const only = missed ? missedKeys() : undefined
    return ED_TOPICS.filter((t) => available.has(t.id) && (!only || buildGame(days, pictures, { topic: t.id, count: 1, only }).length > 0))
  }, [days, missed])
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
  if (!days) return <p className="text-sm text-slate-500 dark:text-slate-400">Loading…</p>
  if (topics.length === 0)
    return (
      <p className="text-sm text-slate-500 dark:text-slate-400">
        {missed ? 'Nothing to repeat: you got everything right the last time it came up.' : day ? 'There is no editorial saved for this day.' : 'You have no editorial days yet.'}
      </p>
    )

  return <GameForm topics={topics} topic={chosen} onTopic={setTopic} count={count} onCount={setCount} preparing={preparing} onStart={() => onStart(days, { topic: chosen, count })} />
}

interface GameFormProps {
  topics: typeof ED_TOPICS
  topic: EdTopic
  onTopic: (t: EdTopic) => void
  count: number
  onCount: (n: number) => void
  onStart: () => void
  /** The game's pictures are being fetched. */
  preparing?: boolean
  /** The bank decides what is asked (Synonyms, Antonyms): no topic to pick. */
  hideTopics?: boolean
}

export function GameForm({ topics, topic, onTopic, count, onCount, onStart, preparing = false, hideTopics = false }: GameFormProps) {
  const chosen = topic
  const setTopic = onTopic
  const setCount = onCount
  return (
    <div className="rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
      {!hideTopics && (
      <fieldset className="mb-6">
        <legend className="font-bold text-slate-900 dark:text-slate-100">What to play</legend>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {topics.map((t) => (
            <button
              key={t.id}
              onClick={() => setTopic(t.id)}
              aria-pressed={chosen === t.id}
              className={['rounded-xl border-2 px-4 py-3 text-left transition', chosen === t.id ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10' : 'border-slate-200 dark:border-slate-700 hover:border-indigo-300'].join(' ')}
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
              className={['rounded-full px-4 py-2 text-sm font-semibold transition', count === n ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'].join(' ')}
            >
              {n}
            </button>
          ))}
        </div>
      </fieldset>
      <button onClick={onStart} disabled={preparing} className="mt-8 w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99] disabled:opacity-60">
        {preparing ? 'Getting ready…' : 'Start'}
      </button>
    </div>
  )
}

interface BankSetupProps {
  uid: string
  filters: BankFilters
  /** The bank's own topic (Synonyms, Antonyms), if it has one. */
  fixedTopic?: EdTopic
  /** The bank's kinds of card; all kinds when not given. */
  kinds?: EdKind[]
  initial: GameSetup
  /** The chosen game's pictures are being fetched. */
  preparing: boolean
  onStart: (days: EditorialDay[], options: GameSetup) => void
}

/** A game over the learnt days the bank filters select, from editorials, checklists or both. */
function BankSetup({ uid, filters, fixedTopic, kinds, initial, preparing, onStart }: BankSetupProps) {
  const { days, learntCount, error, retry } = useBankDays(uid, filters)
  const [topic, setTopic] = useState<EdTopic>(fixedTopic ?? initial.topic)
  const [count, setCount] = useState(initial.count)

  const topics = useMemo(() => {
    if (!days) return []
    const pictures = pendingPictures(days) // loaded only for the game that is started
    const available = availableTopics(days, pictures, kinds)
    const only = filters.missed ? bankMissedKeys() : undefined
    return ED_TOPICS.filter((t) => (!fixedTopic || t.id === fixedTopic) && available.has(t.id) && (!only || buildGame(days, pictures, { topic: t.id, count: 1, only, kinds }).length > 0))
  }, [days, filters.missed, kinds, fixedTopic])
  const chosen = topics.some((t) => t.id === topic) ? topic : (topics[0]?.id ?? 'all')

  if (error)
    return (
      <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">
        {error}{' '}
        <button onClick={retry} className="font-semibold underline">
          Try again
        </button>
      </p>
    )
  if (!days) return <p className="text-sm text-slate-500 dark:text-slate-400">Loading…</p>
  if (topics.length === 0)
    return (
      <p className="text-sm text-slate-500 dark:text-slate-400">
        {learntCount === 0
          ? 'Your banks are empty. Mark a day as learnt and its cards are added.'
          : filters.missed
            ? 'Nothing to repeat: you got everything right the last time it came up.'
            : `Nothing to play for ${describePeriod(filters)}. Change the filters or mark more days as learnt.`}
      </p>
    )
  return <GameForm topics={topics} topic={chosen} onTopic={setTopic} count={count} onCount={setCount} hideTopics={!!fixedTopic} preparing={preparing} onStart={() => onStart(days, { topic: chosen, count })} />
}
