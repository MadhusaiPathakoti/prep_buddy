import { Link, useSearchParams } from 'react-router-dom'
import { DW_TYPES, typeInfo } from '../../data/descriptive/pyq'
import { DW_TASKS } from '../../data/descriptive/tasks'
import type { DwType } from '../../data/descriptive/types'
import { latestAttempt, loadAttempts } from '../../lib/descriptive'

export default function DescriptivePractice() {
  const [params, setParams] = useSearchParams()
  const raw = params.get('type')
  const filter: DwType | 'all' = DW_TYPES.some((d) => d.type === raw) ? (raw as DwType) : 'all'
  const attempts = loadAttempts()
  const tasks = DW_TASKS.filter((t) => filter === 'all' || t.type === filter)

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/english/descriptive" className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
        ← Descriptive Writing
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Practice Questions</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">
        Pick a task, write it against the clock, then compare with the model answer, tick the checklist and get AI feedback.
      </p>

      <div className="mb-5 mt-6 flex flex-wrap gap-2">
        {(['all', ...DW_TYPES.map((d) => d.type)] as const).map((t) => (
          <button
            key={t}
            onClick={() => setParams(t === 'all' ? {} : { type: t }, { replace: true })}
            className={[
              'rounded-full px-3 py-1.5 text-sm font-semibold transition',
              filter === t ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300',
            ].join(' ')}
          >
            {t === 'all' ? `All (${DW_TASKS.length})` : `${typeInfo(t).icon} ${typeInfo(t).label.replace(' Writing', '')}`}
          </button>
        ))}
      </div>

      {filter !== 'all' && (
        <p className="mb-4 rounded-2xl bg-indigo-50 p-3 text-sm text-indigo-900 dark:bg-indigo-500/10 dark:text-indigo-200">
          {typeInfo(filter).blurb} Aim for {typeInfo(filter).words[0]}–{typeInfo(filter).words[1]} words in about {typeInfo(filter).minutes}{' '}
          minutes.
        </p>
      )}

      <div className="space-y-3">
        {tasks.map((t) => {
          const last = latestAttempt(t.id, attempts)
          const info = typeInfo(t.type)
          return (
            <Link
              key={t.id}
              to={`/english/descriptive/practice/${t.id}`}
              className="group flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 transition hover:ring-indigo-300 dark:bg-slate-800 dark:ring-slate-700"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-lg dark:bg-indigo-500/10">{info.icon}</div>
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-slate-900 dark:text-slate-100">{t.title}</div>
                <div className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-slate-500 dark:text-slate-400">
                  <span>{info.label}</span>
                  <span className="capitalize">{t.level}</span>
                  {t.basedOn && <span className="text-amber-700 dark:text-amber-400">{t.basedOn}</span>}
                </div>
              </div>
              <div className="shrink-0 text-right text-xs">
                {last ? (
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    {typeof last.score === 'number' ? `${last.score}/10` : 'Attempted'}
                  </span>
                ) : (
                  <span className="text-slate-400">New</span>
                )}
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
