import { useState } from 'react'
import ExamQuizRunner from '../../../components/awareness/exam/ExamQuizRunner'
import { BackToBank, BankStatus, Card, ScopeChips } from '../../../components/awareness/exam/ExamUi'
import {
  DAILY_COUNT,
  DAILY_GAME_ID,
  dailyFinishTimes,
  dailyStreak,
  getDaily,
  getScope,
  openDaily,
  saveDaily,
  setScope,
  shiftDate,
  type DailyRecord,
  type PracticeItem,
} from '../../../lib/awareness/examBank'
import { useExamBank } from '../../../lib/awareness/useExamBank'
import { localDateKey } from '../../../lib/dailyLearn'
import { getHistory } from '../../../lib/storage'

const PAST_DAYS = 7

function dayLabel(dateKey: string, today: string): string {
  if (dateKey === today) return 'Today'
  if (dateKey === shiftDate(today, -1)) return 'Yesterday'
  const [y, m, d] = dateKey.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })
}

export default function ExamDaily() {
  const { bank, error } = useExamBank()
  const [scope, setScopeState] = useState(getScope)
  const [playing, setPlaying] = useState<{ day: string; label: string; record: DailyRecord; items: PracticeItem[] } | null>(null)

  if (!bank) return <BankStatus error={error} />

  if (playing) {
    const { day, label, record, items } = playing
    const current = () => getDaily(day, scope) ?? record
    return (
      <ExamQuizRunner
        key={`${day}|${scope}`}
        title={`Daily quiz, ${label}`}
        items={items}
        gameId={DAILY_GAME_ID}
        initialPicks={record.picks}
        onAnswer={(id, picked) => saveDaily(day, scope, { ...current(), picks: { ...current().picks, [id]: picked } })}
        onFinish={(correct, total) => saveDaily(day, scope, { ...current(), done: { correct, total, at: new Date().toISOString() } })}
        onExit={() => setPlaying(null)}
        exitLabel="All daily quizzes"
      />
    )
  }

  const today = localDateKey()
  const streak = dailyStreak([...dailyFinishTimes(), ...getHistory(DAILY_GAME_ID).map((h) => h.date)], today)
  const past = Array.from({ length: PAST_DAYS }, (_, i) => shiftDate(today, -i - 1))
  const todayRecord = getDaily(today, scope)
  const answered = todayRecord ? Object.keys(todayRecord.picks).length : 0

  function start(day: string) {
    if (!bank) return
    const { record, questions } = openDaily(bank, day, scope)
    setPlaying({ day, label: dayLabel(day, today), record, items: questions.map((q) => ({ q })) })
    window.scrollTo(0, 0)
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <BackToBank />
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Daily quiz</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">A new set of {DAILY_COUNT} questions every day, picked by the system. Your answers are saved as you go.</p>

      <Card className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">📅 Today</h2>
          <span className="text-sm font-semibold text-orange-600 dark:text-orange-400">
            🔥 {streak}-day streak
          </span>
        </div>
        <div className="mt-4">
          <ScopeChips
            value={scope}
            onChange={(s) => {
              setScope(s)
              setScopeState(s)
            }}
          />
        </div>
        <button onClick={() => start(today)} className="mt-5 w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99]">
          {todayRecord?.done ? `Done: ${todayRecord.done.correct}/${todayRecord.done.total}. Review answers` : answered > 0 ? `Resume (${answered} answered)` : 'Start today’s quiz'}
        </button>
      </Card>

      <h2 className="mb-3 mt-8 text-lg font-bold text-slate-900 dark:text-slate-100">Catch up on the last week</h2>
      <ul className="space-y-2">
        {past.map((day) => {
          const r = getDaily(day, scope)
          const n = r ? Object.keys(r.picks).length : 0
          return (
            <li key={day}>
              <button
                onClick={() => start(day)}
                className="flex w-full items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3 text-left shadow-sm ring-1 ring-slate-200 transition hover:shadow-md dark:bg-slate-800 dark:ring-slate-700"
              >
                <span className="font-semibold text-slate-800 dark:text-slate-200">{dayLabel(day, today)}</span>
                <span className={`text-sm font-semibold ${r?.done ? 'text-emerald-600 dark:text-emerald-400' : 'text-indigo-600 dark:text-indigo-400'}`}>
                  {r?.done ? `✓ ${r.done.correct}/${r.done.total}` : n > 0 ? `Resume (${n} answered) →` : 'Play →'}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
