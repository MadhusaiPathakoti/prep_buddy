import { LAST_DAYS, SOURCES, type BankFilters } from '../../lib/editorial/banks'

interface Props {
  filters: BankFilters
  onChange: (filters: BankFilters) => void
  /** False for a section with one source. */
  sources?: boolean
}

const chip = (on: boolean) =>
  [
    'rounded-full px-3 py-1.5 text-sm font-semibold transition',
    on ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600',
  ].join(' ')

/** Which learnt days the banks draw from: editorials, checklists or both; a period; and only the ones missed. */
export default function BankFilterBar({ filters, onChange, sources = true }: Props) {
  const set = (patch: Partial<BankFilters>) => onChange({ ...filters, ...patch })
  const custom = !filters.last && !!(filters.from || filters.to)
  const allTime = !filters.last && !custom

  return (
    <section aria-label="Filters" className="space-y-3 rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
      {sources && (
      <div className="flex flex-wrap items-center gap-2">
        <span className="w-16 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">From</span>
        {SOURCES.map((s) => (
          <button key={s.id} onClick={() => set({ source: s.id })} aria-pressed={filters.source === s.id} className={chip(filters.source === s.id)}>
            {s.label}
          </button>
        ))}
      </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <span className="w-16 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Days</span>
        <button onClick={() => set({ last: 0, from: '', to: '' })} aria-pressed={allTime} className={chip(allTime)}>
          All
        </button>
        {LAST_DAYS.map((n) => (
          <button key={n} onClick={() => set({ last: n, from: '', to: '' })} aria-pressed={filters.last === n} className={chip(filters.last === n)}>
            Last {n}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="w-16 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Between</span>
        <label className="flex items-center gap-1 text-sm text-slate-600 dark:text-slate-300">
          <span className="sr-only">From day</span>
          <input
            type="date"
            value={filters.from}
            max={filters.to || undefined}
            onChange={(e) => set({ last: 0, from: e.target.value })}
            className={['rounded-lg border bg-white dark:bg-slate-800 px-2 py-1 text-sm text-slate-800 dark:text-slate-200', custom ? 'border-indigo-400' : 'border-slate-300 dark:border-slate-600'].join(' ')}
          />
        </label>
        <span className="text-sm text-slate-400">to</span>
        <label className="flex items-center gap-1 text-sm text-slate-600 dark:text-slate-300">
          <span className="sr-only">To day</span>
          <input
            type="date"
            value={filters.to}
            min={filters.from || undefined}
            onChange={(e) => set({ last: 0, to: e.target.value })}
            className={['rounded-lg border bg-white dark:bg-slate-800 px-2 py-1 text-sm text-slate-800 dark:text-slate-200', custom ? 'border-indigo-400' : 'border-slate-300 dark:border-slate-600'].join(' ')}
          />
        </label>
        {custom && (
          <button onClick={() => set({ from: '', to: '' })} className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
            Clear
          </button>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="w-16 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Show</span>
        <button onClick={() => set({ missed: false })} aria-pressed={!filters.missed} className={chip(!filters.missed)}>
          Everything
        </button>
        <button onClick={() => set({ missed: true })} aria-pressed={filters.missed} className={chip(filters.missed)}>
          Only ones I missed
        </button>
      </div>
    </section>
  )
}
