import { localDateKey } from '../lib/dailyLearn'
import { lastDays, type DateRange } from '../lib/englishSubject/confusing'
import { pillClass } from '../lib/grammarUi'

const QUICK = [
  { label: 'Any time', range: (): DateRange => ({ from: '', to: '' }) },
  { label: 'Today', range: () => lastDays(1) },
  { label: 'Last 3 days', range: () => lastDays(3) },
  { label: 'Last 7 days', range: () => lastDays(7) },
  { label: 'Last 30 days', range: () => lastDays(30) },
]
const dateInput = 'rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200'

/** "Added to favourites": quick choices and a from/to pair of dates. */
export default function DateRangeFilter({ range, onChange }: { range: DateRange; onChange: (range: DateRange) => void }) {
  const today = localDateKey()
  // choosing a day past the other end moves that end too, so the range is never upside down
  const setFrom = (from: string) => onChange({ from, to: range.to && from > range.to ? from : range.to })
  const setTo = (to: string) => onChange({ to, from: range.from && to && to < range.from ? to : range.from })
  return (
    <div>
      <h2 className="font-semibold text-slate-800 dark:text-slate-200">Added to favourites</h2>
      <div className="mt-2 flex flex-wrap gap-2">
        {QUICK.map((q) => {
          const r = q.range()
          const on = r.from === range.from && r.to === range.to
          return (
            <button key={q.label} type="button" aria-pressed={on} onClick={() => onChange(r)} className={pillClass(on)}>
              {q.label}
            </button>
          )
        })}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
        <label className="flex items-center gap-2">
          From
          <input type="date" value={range.from} max={today} onChange={(e) => setFrom(e.target.value)} className={dateInput} />
        </label>
        <label className="flex items-center gap-2">
          To
          <input type="date" value={range.to} max={today} onChange={(e) => setTo(e.target.value)} className={dateInput} />
        </label>
      </div>
    </div>
  )
}
