import { Link } from 'react-router-dom'
import { DW_TYPES, PYQS } from '../../data/descriptive/pyq'
import { DW_TASKS } from '../../data/descriptive/tasks'
import { loadAttempts } from '../../lib/descriptive'

export default function DescriptiveHub() {
  const attempts = loadAttempts()
  const done = new Set(attempts.map((a) => a.taskId)).size
  const scored = attempts.filter((a) => typeof a.score === 'number')
  const avg = scored.length ? scored.reduce((s, a) => s + (a.score ?? 0), 0) / scored.length : null

  const cards = [
    {
      to: '/english/descriptive/pyq',
      icon: '📊',
      title: 'Previous Year Analysis',
      description: `${PYQS.length} reported SBI PO Mains topics from 2015 to 2024, grouped by year, task and theme, with what each trend means for you.`,
      cta: 'Analyse →',
    },
    {
      to: '/english/descriptive/guide',
      icon: '📘',
      title: 'Prep Guide',
      description: 'Both exam patterns, the scoring criteria, a 30-minute time plan, formats and frames for all six task types, phrases, mistakes and a 4-week plan.',
      cta: 'Read →',
    },
    {
      to: '/english/descriptive/practice',
      icon: '✍️',
      title: 'Practice Questions',
      description: `${DW_TASKS.length} SBI Mains-level tasks with a timer, live word count, checklist, model answers and examiner-style AI feedback.`,
      cta: 'Practise →',
    },
    {
      to: '/english/descriptive/mock',
      icon: '⏱️',
      title: 'Timed Mock',
      description: 'The full 30-minute paper: answer 3 of 6 (email, situation analysis, report or précis), or the older letter + essay pattern.',
      cta: 'Start mock →',
    },
  ]

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/english" className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
        ← English
      </Link>
      <div className="mb-6 mt-2">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">Descriptive Writing</h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">
          SBI PO Mains level: email, report, précis, situation analysis, essay and letter writing. Learn the patterns from past papers,
          master the formats, then write against the clock.
        </p>
      </div>

      <div className="mb-8 grid grid-cols-3 gap-3 text-center">
        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
          <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            {done}/{DW_TASKS.length}
          </div>
          <div className="text-xs text-slate-500">tasks attempted</div>
        </div>
        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
          <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">{attempts.length}</div>
          <div className="text-xs text-slate-500">answers written</div>
        </div>
        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
          <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">{avg === null ? '—' : avg.toFixed(1)}</div>
          <div className="text-xs text-slate-500">average score / 10</div>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {cards.map((c) => (
          <Link
            key={c.to}
            to={c.to}
            className="group rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-md dark:bg-slate-800 dark:ring-slate-700"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-xl dark:bg-indigo-500/10">{c.icon}</div>
            <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-slate-100">{c.title}</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{c.description}</p>
            <div className="mt-4 text-right text-sm font-semibold text-indigo-600 transition group-hover:translate-x-0.5 dark:text-indigo-400">{c.cta}</div>
          </Link>
        ))}
      </div>

      <h2 className="mb-3 mt-10 text-lg font-bold text-slate-900 dark:text-slate-100">The six task types</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {DW_TYPES.map((d) => (
          <Link
            key={d.type}
            to={`/english/descriptive/practice?type=${d.type}`}
            className="rounded-2xl bg-white p-4 ring-1 ring-slate-200 transition hover:ring-indigo-300 dark:bg-slate-800 dark:ring-slate-700"
          >
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {d.icon} {d.label}
              </span>
              <span
                className={[
                  'rounded-full px-2 py-0.5 text-[11px] font-semibold',
                  d.pattern === 'new'
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
                ].join(' ')}
              >
                {d.pattern === 'new' ? 'Newer pattern' : 'Older pattern'}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{d.blurb}</p>
            <p className="mt-2 text-xs font-medium text-slate-600 dark:text-slate-300">
              {d.words[0]}–{d.words[1]} words · ~{d.minutes} min
            </p>
          </Link>
        ))}
      </div>
    </div>
  )
}
