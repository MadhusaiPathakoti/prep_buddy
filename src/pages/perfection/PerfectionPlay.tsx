import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import MCQQuizRunner, { type RunnerResult } from '../../components/MCQQuizRunner'
import { formatDay, isDayKey } from '../../lib/checklist/dates'
import { describePeriod, filterQuery, inPeriod, missedKeys, plainDay, readFilters, sortDays, withoutRepeats, type BankFilters } from '../../lib/editorial/banks'
import { availableTopics, buildGame, ED_TOPICS, type EdQuestion, type EdTopic } from '../../lib/editorial/questions'
import type { EditorialDay } from '../../lib/editorial/types'
import { listPerfection } from '../../lib/perfection/api'
import { getPvResults, recordPvGame } from '../../lib/perfection/results'
import ChecklistShell from '../checklist/ChecklistShell'
import { GameForm, type GameSetup } from '../editorial/EditorialPlay'
import { LoadError, Loading, PV_BASE } from './shared'
import { useLearntDates, usePvDays } from './usePerfection'

const MAX_DAYS = 60

/** `?day=2026-11-18` asks about one day, `?last=7` the newest seven, `?bank=all` the bank under its filters, `?missed=1` only what was missed. */
export default function PerfectionPlay() {
  const [params] = useSearchParams()
  const day = params.get('day') ?? ''
  const one = isDayKey(day)
  const inBank = !one && params.has('bank')
  const filters = readFilters(params)
  const missed = !one && filters.missed
  const last = Math.min(MAX_DAYS, Math.max(1, Math.floor(Number(params.get('last')) || 3)))

  const [game, setGame] = useState<{ questions: EdQuestion[]; round: number } | null>(null)
  const [setup, setSetup] = useState<GameSetup>({ topic: 'all', count: 15 })
  const [days, setDays] = useState<EditorialDay[]>([])

  function deal(from: EditorialDay[], options: GameSetup) {
    const questions = buildGame(from, {}, { ...options, only: missed ? missedKeys() : undefined })
    setGame((g) => (questions.length > 0 ? { questions, round: (g?.round ?? 0) + 1 } : null))
  }

  function finish({ missedIds }: RunnerResult) {
    const wrong = new Set(missedIds)
    recordPvGame((game?.questions ?? []).map((q) => ({ date: plainDay(q.date), itemKey: q.itemKey, right: !wrong.has(q.id) })), one)
  }

  if (game)
    return (
      <MCQQuizRunner
        key={game.round}
        gameId="perfection-vocab"
        questions={game.questions}
        pronounce={{ term: true }}
        showCorrectInReview
        replayWrong
        onFinish={finish}
        onExit={() => setGame(null)}
        onRestart={() => deal(days, setup)}
      />
    )

  const back = filterQuery(filters)
  return (
    <ChecklistShell
      backTo={one ? `${PV_BASE}/${day}` : inBank ? `${PV_BASE}/bank${back ? `?${back}` : ''}` : PV_BASE}
      backLabel={one ? "The day's words" : inBank ? 'Perfection Vocab bank' : 'Perfection Vocab'}
      title={one ? `Quiz: ${formatDay(day)}` : inBank ? 'Quiz: your bank' : missed ? 'Quiz: ones you missed' : `Quiz: last ${last} days`}
      intro={inBank ? `Your learnt words, ${describePeriod(filters)}${missed ? ', only the ones you missed' : ''}. Every quiz is a new set of questions.` : 'Every quiz is a new set of questions, so play as often as you like.'}
      signInTitle="Sign in to keep your Perfection Vocab"
    >
      {(uid) => (
        <Setup
          key={params.toString()}
          uid={uid}
          scope={one ? { day } : inBank ? { bank: filters } : missed ? 'missed' : { last }}
          missed={missed}
          initial={setup}
          onStart={(from, options) => {
            setDays(from)
            setSetup(options)
            deal(from, options)
          }}
        />
      )}
    </ChecklistShell>
  )
}

/** Which days are asked about: one, the newest few, the learnt ones in a period, or those with something missed. */
type Scope = { day: string } | { last: number } | { bank: BankFilters } | 'missed'

interface SetupProps {
  uid: string
  scope: Scope
  missed: boolean
  initial: GameSetup
  onStart: (days: EditorialDay[], options: GameSetup) => void
}

function Setup({ uid, scope, missed, initial, onStart }: SetupProps) {
  const [first] = useState(scope) // the parent gives each scope its own key
  const learnt = useLearntDates()
  const [listed, setListed] = useState<string | null>(null)
  const [listError, setListError] = useState('')
  const dates = first !== 'missed' && 'day' in first ? first.day : first !== 'missed' && 'bank' in first ? learnt.filter((d) => inPeriod(d, first.bank)).join(',') : listed
  const { days: loaded, error, retry } = usePvDays(uid, dates)
  const days = useMemo(() => (loaded ? withoutRepeats(sortDays(loaded)) : null), [loaded])
  const [topic, setTopic] = useState<EdTopic>(initial.topic)
  const [count, setCount] = useState(initial.count)

  useEffect(() => {
    if (first !== 'missed' && !('last' in first)) return
    let cancelled = false
    listPerfection()
      .then((all) => {
        if (cancelled) return
        const results = getPvResults()
        const wanted = first === 'missed' ? all.filter((d) => results[d.date]?.missed.length).slice(0, MAX_DAYS) : all.slice(0, first.last)
        setListed(wanted.map((d) => d.date).join(','))
      })
      .catch((err: unknown) => !cancelled && setListError(err instanceof Error ? err.message : 'Could not load your days.'))
    return () => {
      cancelled = true
    }
  }, [first])

  const topics = useMemo(() => {
    if (!days) return []
    const available = availableTopics(days, {})
    const only = missed ? missedKeys() : undefined
    return ED_TOPICS.filter((t) => available.has(t.id) && buildGame(days, {}, { topic: t.id, count: 1, only }).length > 0)
  }, [days, missed])
  const chosen = topics.some((t) => t.id === topic) ? topic : 'all'

  if (error || listError) return <LoadError error={error || listError} retry={error ? retry : undefined} />
  if (!days) return <Loading />
  if (topics.length === 0)
    return (
      <p className="text-sm text-slate-500 dark:text-slate-400">
        {missed ? 'Nothing to repeat: you got everything right the last time it came up.' : first !== 'missed' && 'bank' in first ? 'Nothing in your bank for these filters. Mark a day as learnt and its words are added.' : 'There are no words saved here yet.'}
      </p>
    )
  return <GameForm topics={topics} topic={chosen} onTopic={setTopic} count={count} onCount={setCount} onStart={() => onStart(days, { topic: chosen, count })} />
}
