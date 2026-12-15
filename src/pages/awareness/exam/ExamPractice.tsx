import { useState } from 'react'
import FavoriteRecencyChips from '../../../components/FavoriteRecencyChips'
import ExamQuizRunner from '../../../components/awareness/exam/ExamQuizRunner'
import { BackToBank, BankStatus, Card, ScopeChips } from '../../../components/awareness/exam/ExamUi'
import { chipClass } from '../../../components/awareness/exam/examStyles'
import {
  buildPractice,
  EXAM_BANK_KEY,
  EXAM_TOPICS,
  examLearn,
  examStats,
  getScope,
  inScope,
  NEW_WITH_ALL,
  PRACTICE_GAME_ID,
  PRACTICE_SOURCES,
  practiceBuckets,
  practiceSize,
  setScope,
  type PracticeItem,
  type PracticeSource,
} from '../../../lib/awareness/examBank'
import { useExamBank } from '../../../lib/awareness/useExamBank'
import { getFavorites } from '../../../lib/favorites'

/** 0 = everything saved, plus a few new ones. */
const COUNTS = [10, 20, 30, 50, 0]
const CLOCKS = [0, 15, 30, 45]
const INFO: Record<PracticeSource, { icon: string; title: string; text: string }> = {
  fav: { icon: '⭐', title: 'All favourites', text: 'Every question you starred' },
  learnt: { icon: '✅', title: 'Recently learnt', text: 'Check that it stuck' },
  new: { icon: '🆕', title: 'New from the bank', text: 'Never answered, starred or learnt' },
}

export default function ExamPractice() {
  const { bank, error } = useExamBank()
  const [sources, setSources] = useState<PracticeSource[]>(PRACTICE_SOURCES)
  const [scope, setScopeState] = useState(getScope)
  const [topic, setTopic] = useState('')
  const [learntDays, setLearntDays] = useState<number | null>(7)
  const [count, setCount] = useState(20)
  const [seconds, setSeconds] = useState(0)
  const [game, setGame] = useState<{ items: PracticeItem[]; round: number } | null>(null)

  if (!bank) return <BankStatus error={error} />
  const pool = bank.filter((q) => (topic ? q.topic === topic : inScope(q, scope)))

  // read afresh each time, so stars and learnt marks made during the last game count
  const readBuckets = () => practiceBuckets(pool, { favorites: getFavorites(EXAM_BANK_KEY), learned: examLearn.getProgress().learned, stats: examStats.getStats() }, learntDays)

  function start() {
    const items = buildPractice(readBuckets(), sources, count)
    setGame(items.length > 0 ? { items, round: (game?.round ?? 0) + 1 } : null)
    window.scrollTo(0, 0)
  }

  if (game)
    return <ExamQuizRunner key={game.round} title="Practice" items={game.items} gameId={PRACTICE_GAME_ID} seconds={seconds} onExit={() => setGame(null)} exitLabel="Change settings" onRestart={start} />

  const buckets = readBuckets()
  const asked = practiceSize(buckets, sources, count)
  const heading = 'mt-6 font-semibold text-slate-800 dark:text-slate-200'

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <BackToBank />
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Practice game</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">Choose what goes into the mix. Right answers in a row earn bonus points.</p>

      <Card className="mt-6">
        <h2 className="font-semibold text-slate-800 dark:text-slate-200">Mix</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {PRACTICE_SOURCES.map((s) => {
            const on = sources.includes(s)
            return (
              <button
                key={s}
                onClick={() => setSources(on ? sources.filter((x) => x !== s) : [...sources, s])}
                aria-pressed={on}
                className={`rounded-2xl border-2 p-4 text-left transition ${on ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10' : 'border-slate-200 opacity-70 hover:opacity-100 dark:border-slate-700'}`}
              >
                <span className="flex items-center justify-between text-xl">
                  <span aria-hidden="true">{INFO[s].icon}</span>
                  <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">{buckets[s].length}</span>
                </span>
                <span className="mt-2 block font-semibold text-slate-900 dark:text-slate-100">{INFO[s].title}</span>
                <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">{INFO[s].text}</span>
              </button>
            )
          })}
        </div>

        {sources.includes('learnt') && (
          <>
            <h2 className={heading}>Learnt within</h2>
            <div className="mt-3">
              <FavoriteRecencyChips compact value={learntDays} onChange={setLearntDays} />
            </div>
          </>
        )}

        <h2 className={heading}>Topics</h2>
        <div className="mt-3 space-y-3">
          <ScopeChips
            disabled={topic !== ''}
            value={scope}
            onChange={(s) => {
              setScope(s)
              setScopeState(s)
            }}
          />
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            aria-label="Single topic"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="">Every topic in the choice above</option>
            {EXAM_TOPICS.map((t) => (
              <option key={t.id} value={t.id}>
                Only {t.icon} {t.label}
              </option>
            ))}
          </select>
        </div>

        <h2 className={heading}>Number of questions</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {COUNTS.map((c) => (
            <button key={c} onClick={() => setCount(c)} aria-pressed={count === c} className={chipClass(count === c)}>
              {c === 0 ? `All saved + ${NEW_WITH_ALL} new` : c}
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

        <button
          onClick={start}
          disabled={asked === 0}
          className="mt-8 w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {asked > 0 ? `Start · ${asked} ${asked === 1 ? 'question' : 'questions'}` : sources.length === 0 ? 'Pick at least one source' : 'Nothing here yet: add “New from the bank”'}
        </button>
      </Card>
    </div>
  )
}
