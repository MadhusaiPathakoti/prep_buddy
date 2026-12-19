import type { RuleRange } from '../lib/grammarRules'
import { FIRST_RULE, LAST_RULE, pillClass, readRange } from '../lib/grammarUi'

interface RuleRangePickerProps {
  useRange: boolean
  from: string
  to: string
  onUseRange: (on: boolean) => void
  onFrom: (v: string) => void
  onTo: (v: string) => void
  /** Shown under the boxes once a valid range is typed. */
  note: (range: RuleRange) => string
  /** Label of the first choice. */
  anyLabel?: string
  optional?: boolean
}

/** "Any rule" or "Choose a range" with two rule-number boxes. */
export default function RuleRangePicker({ useRange, from, to, onUseRange, onFrom, onTo, note, anyLabel = 'Any rule', optional = true }: RuleRangePickerProps) {
  const range = useRange ? readRange(from, to) : null
  const box = 'w-20 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-slate-100'
  return (
    <>
      <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">
        Rule range {optional && <span className="font-normal text-slate-500 dark:text-slate-400">(optional)</span>}
      </h2>
      <div className="mt-3 flex flex-wrap gap-2">
        <button onClick={() => onUseRange(false)} className={pillClass(!useRange)}>
          {anyLabel}
        </button>
        <button onClick={() => onUseRange(true)} className={pillClass(useRange)}>
          Choose a range
        </button>
      </div>
      {useRange && (
        <div className="mt-3">
          <div className="flex flex-wrap items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
            <label htmlFor="range-from">Rules</label>
            <input id="range-from" type="number" inputMode="numeric" min={FIRST_RULE} max={LAST_RULE} value={from} onChange={(e) => onFrom(e.target.value)} placeholder="21" className={box} />
            <label htmlFor="range-to">to</label>
            <input id="range-to" type="number" inputMode="numeric" min={FIRST_RULE} max={LAST_RULE} value={to} onChange={(e) => onTo(e.target.value)} placeholder="33" className={box} />
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400" aria-live="polite">
            {range ? note(range) : `Any numbers from ${FIRST_RULE} to ${LAST_RULE}, such as 21 to 33.`}
          </p>
        </div>
      )}
    </>
  )
}
