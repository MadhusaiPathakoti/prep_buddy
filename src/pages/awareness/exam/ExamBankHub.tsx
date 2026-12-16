import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BankStatus } from '../../../components/awareness/exam/ExamUi'
import { DAILY_COUNT, DAILY_GAME_ID, dailyFinishTimes, dailyStreak, EXAM_BANK_PATH, EXAM_TOPICS, getDaily, getScope } from '../../../lib/awareness/examBank'
import { THEMES } from '../../../lib/awareness/theme'
import { useExamBank, useExamMarks } from '../../../lib/awareness/useExamBank'
import { localDateKey } from '../../../lib/dailyLearn'
import { getHistory } from '../../../lib/storage'

export default function ExamBankHub() {
  const { bank, error } = useExamBank()
  const { favorites, learned } = useExamMarks()
  const [streak] = useState(() => dailyStreak([...dailyFinishTimes(), ...getHistory(DAILY_GAME_ID).map((h) => h.date)]))
  const [today] = useState(() => getDaily(localDateKey(), getScope()))

  const back = (
    <Link to="/general-awareness/banking" className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
      ← Banking Awareness
    </Link>
  )
  if (!bank) return <BankStatus error={error}>{back}</BankStatus>

  const favCount = bank.filter((q) => favorites.has(q.id)).length
  const learntCount = bank.filter((q) => learned[q.id]).length
  const answeredToday = today ? Object.keys(today.picks).length : 0
  const dailyCta = today?.done ? `Done: ${today.done.correct}/${today.done.total}. See review →` : answeredToday > 0 ? `Resume, ${answeredToday} answered →` : 'Start today’s quiz →'

  const cards = [
    { to: `${EXAM_BANK_PATH}/daily`, icon: '📅', title: 'Daily quiz', text: `${DAILY_COUNT} questions set by the system each day, with no repeats until the bank runs out. Missed a day? Catch up.`, cta: dailyCta },
    { to: `${EXAM_BANK_PATH}/practice`, icon: '🎮', title: 'Practice game', text: 'Mix your favourites, recently learnt and brand-new questions. Points, streaks and an optional clock.', cta: 'Play →' },
    { to: `${EXAM_BANK_PATH}/browse?show=fav`, icon: '⭐', title: 'Favourites', text: 'The questions you starred, newest first.', cta: `${favCount} starred →` },
    { to: `${EXAM_BANK_PATH}/browse?show=learnt`, icon: '✅', title: 'Learnt questions', text: 'What you have marked as learnt, newest first.', cta: `${learntCount} learnt →` },
    { to: `${EXAM_BANK_PATH}/browse`, icon: '🗂️', title: 'Browse the bank', text: 'Search and filter every question by topic and source, reveal answers, star and mark learnt.', cta: 'Browse →' },
  ]

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      {back}
      <div className="mt-2 rounded-3xl bg-gradient-to-br from-emerald-600 via-teal-600 to-sky-700 p-6 text-white shadow-lg sm:p-8">
        <div className="text-xs font-bold uppercase tracking-widest text-white/80">Banking Awareness</div>
        <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">Exam question bank</h1>
        <p className="mt-2 max-w-xl text-white/90">Questions for IBPS PO and SBI Clerk Mains 2026, plus questions asked in SBI and IBPS PO and Clerk Mains from 2016 to 2026: banking and financial awareness, digital banking, terminology and general awareness.</p>
      </div>

      <div className="mb-8 mt-5 grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
        <Tally label="Questions" value={bank.length.toLocaleString('en-IN')} />
        <Tally label="★ Favourites" value={String(favCount)} />
        <Tally label="✓ Learnt" value={String(learntCount)} />
        <Tally label="🔥 Daily streak" value={`${streak} ${streak === 1 ? 'day' : 'days'}`} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {cards.map((c) => (
          <Link
            key={c.to}
            to={c.to}
            className="group rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 transition last:sm:col-span-2 hover:-translate-y-0.5 hover:shadow-md dark:bg-slate-800 dark:ring-slate-700"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-2xl dark:bg-indigo-500/10">{c.icon}</div>
            <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-slate-100">{c.title}</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{c.text}</p>
            <div className="mt-4 text-sm font-semibold text-indigo-600 transition group-hover:translate-x-0.5 dark:text-indigo-400">{c.cta}</div>
          </Link>
        ))}
      </div>

      {(['banking', 'general'] as const).map((group) => (
        <section key={group}>
          <h2 className="mb-3 mt-10 text-lg font-bold text-slate-900 dark:text-slate-100">{group === 'banking' ? 'Banking & finance' : 'General current affairs'}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {EXAM_TOPICS.filter((t) => t.group === group).map((t) => {
              const qs = bank.filter((q) => q.topic === t.id)
              const done = qs.filter((q) => learned[q.id]).length
              const th = THEMES[t.theme]
              return (
                <Link key={t.id} to={`${EXAM_BANK_PATH}/browse?topic=${t.id}`} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 transition hover:shadow-md dark:bg-slate-800 dark:ring-slate-700">
                  <div className="flex items-center gap-3">
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-lg ${th.soft}`}>{t.icon}</span>
                    <span className="min-w-0 flex-1 font-semibold text-slate-800 dark:text-slate-200">{t.label}</span>
                    <span className="text-xs tabular-nums text-slate-400 dark:text-slate-500">
                      {done}/{qs.length} learnt
                    </span>
                  </div>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                    <div className={`h-full rounded-full ${th.solid}`} style={{ width: `${qs.length ? (done / qs.length) * 100 : 0}%` }} />
                  </div>
                </Link>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}

function Tally({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white px-3 py-3 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
      <div className="text-lg font-bold text-indigo-600 dark:text-indigo-400">{value}</div>
      <div className="text-xs text-slate-500 dark:text-slate-400">{label}</div>
    </div>
  )
}
