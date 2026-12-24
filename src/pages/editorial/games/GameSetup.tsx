import { useMemo, useState, type ReactNode } from 'react'
import { formatDay } from '../../../lib/checklist/dates'
import { LAST_DAYS, SOURCES, type Selection } from '../../../lib/editorial/games'
import { ED_KINDS, ED_LABEL, type EdKind } from '../../../lib/editorial/types'
import type { GamePool } from './useGamePool'

const chip = (on: boolean) =>
  [
    'rounded-full px-3 py-1.5 text-sm font-semibold transition disabled:opacity-40',
    on ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600',
  ].join(' ')

const box = 'rounded-3xl bg-white dark:bg-slate-800 p-5 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700'
const heading = 'font-bold text-slate-900 dark:text-slate-100'

interface Props {
  selection: Selection
  onChange: (s: Selection) => void
  pool: GamePool
  /** Kinds of card the game can use (all when not given). */
  kinds?: EdKind[]
  /** How many rounds the game can make from the selected cards; null while they load. */
  available: number | null
  /** What a round is called ("sentences", "rounds"). */
  unit: string
  /** The days come from one section that only has words: no source or topics to choose. */
  wordsOnly?: boolean
  /** The game's own choices (length, what to match with, ...). */
  children?: ReactNode
  onStart: () => void
}

/** Before every game: which days (period, particular PDFs), from which source, and which kinds of card. */
export default function GameSetup({ selection, onChange, pool, kinds = ED_KINDS, available, unit, wordsOnly = false, children, onStart }: Props) {
  const set = (patch: Partial<Selection>) => onChange({ ...selection, ...patch })
  const [showDays, setShowDays] = useState(selection.days.length > 0)
  const custom = !selection.last && !!(selection.from || selection.to)
  const picked = useMemo(() => new Set(selection.days), [selection.days])
  const chosenKinds = selection.kinds.length ? selection.kinds.filter((k) => kinds.includes(k)) : kinds
  const toggleKind = (k: EdKind) => {
    const next = chosenKinds.includes(k) ? chosenKinds.filter((x) => x !== k) : [...chosenKinds, k]
    if (next.length) set({ kinds: next.length === ED_KINDS.length ? [] : next })
  }
  const toggleDay = (id: string) => {
    const base = selection.days.length ? selection.days : []
    set({ days: base.includes(id) ? base.filter((d) => d !== id) : [...base, id] })
  }
  const { options } = pool
  const pickedCount = options ? options.filter((o) => picked.has(o.id)).length : 0

  return (
    <div className="space-y-4">
      <section className={box}>
        <h2 className={heading}>Cards from</h2>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {!wordsOnly && (
            <>
              {SOURCES.map((s) => (
                <button key={s.id} onClick={() => set({ source: s.id, days: [] })} aria-pressed={selection.source === s.id} className={chip(selection.source === s.id)}>
                  {s.label}
                </button>
              ))}
              <span className="mx-1 h-5 w-px bg-slate-200 dark:bg-slate-600" aria-hidden />
            </>
          )}
          <button onClick={() => set({ learntOnly: false, days: [] })} aria-pressed={!selection.learntOnly} className={chip(!selection.learntOnly)}>
            Every uploaded day
          </button>
          <button onClick={() => set({ learntOnly: true, days: [] })} aria-pressed={selection.learntOnly} className={chip(selection.learntOnly)}>
            {wordsOnly ? 'Only learnt days (your bank)' : 'Only learnt days (banks)'}
          </button>
        </div>
      </section>

      <section className={box}>
        <h2 className={heading}>Days</h2>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button onClick={() => set({ last: 0, from: '', to: '', days: [] })} aria-pressed={!selection.last && !custom} className={chip(!selection.last && !custom)}>
            All
          </button>
          {LAST_DAYS.map((n) => (
            <button key={n} onClick={() => set({ last: n, from: '', to: '', days: [] })} aria-pressed={selection.last === n} className={chip(selection.last === n)}>
              Last {n} days
            </button>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
          <span>Between</span>
          <input
            type="date"
            aria-label="From day"
            value={selection.from}
            max={selection.to || undefined}
            onChange={(e) => set({ last: 0, from: e.target.value, days: [] })}
            className="rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 py-1 text-slate-800 dark:text-slate-200"
          />
          <span>and</span>
          <input
            type="date"
            aria-label="To day"
            value={selection.to}
            min={selection.from || undefined}
            onChange={(e) => set({ last: 0, to: e.target.value, days: [] })}
            className="rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2 py-1 text-slate-800 dark:text-slate-200"
          />
        </div>

        <div className="mt-4 border-t border-slate-100 dark:border-slate-700 pt-3">
          <button onClick={() => setShowDays((v) => !v)} aria-expanded={showDays} className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
            {showDays ? '▾' : '▸'} Pick particular PDFs {pickedCount > 0 ? `(${pickedCount} picked)` : options ? `(all ${options.length})` : ''}
          </button>
          {showDays && options && (
            <div className="mt-3">
              <div className="mb-2 flex gap-3 text-sm font-semibold">
                <button onClick={() => set({ days: options.map((o) => o.id) })} className="text-indigo-600 dark:text-indigo-400 hover:underline">
                  Pick all
                </button>
                <button onClick={() => set({ days: [] })} className="text-slate-500 dark:text-slate-400 hover:underline">
                  Clear (use every day above)
                </button>
              </div>
              {options.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">No days in this period.</p>
              ) : (
                <ul className="max-h-72 space-y-1 overflow-y-auto pr-1">
                  {options.map((o) => (
                    <li key={o.id}>
                      <label className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-700/50">
                        <input type="checkbox" checked={picked.has(o.id)} onChange={() => toggleDay(o.id)} className="h-4 w-4 accent-indigo-600" />
                        <span className="font-semibold text-slate-800 dark:text-slate-200">{formatDay(o.date)}</span>
                        {!wordsOnly && (
                          <span className={['rounded-full px-2 py-0.5 text-xs font-semibold', o.source === 'editorial' ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300' : 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'].join(' ')}>
                            {o.source === 'editorial' ? 'Editorial' : 'Checklist'}
                          </span>
                        )}
                        <span className="ml-auto text-xs text-slate-500 dark:text-slate-400">
                          {o.cards} cards{o.learnt ? ' · learnt' : ''}
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </section>

      {!wordsOnly && (
      <section className={box}>
        <h2 className={heading}>Topics</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {ED_KINDS.map((k) => (
            <button key={k} onClick={() => toggleKind(k)} disabled={!kinds.includes(k)} aria-pressed={chosenKinds.includes(k)} className={chip(chosenKinds.includes(k))}>
              {ED_LABEL[k]}
            </button>
          ))}
        </div>
        {kinds.length < ED_KINDS.length && <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">This game uses {kinds.map((k) => ED_LABEL[k].toLowerCase()).join(' and ')} only.</p>}
      </section>
      )}

      {children && <section className={box}>{children}</section>}

      <div className="sticky bottom-0 -mx-4 bg-gradient-to-t from-slate-50 via-slate-50 px-4 pb-4 pt-6 dark:from-slate-900 dark:via-slate-900">
        <p className="mb-2 text-center text-sm text-slate-500 dark:text-slate-400" aria-live="polite">
          {pool.error
            ? pool.error
            : !options || available === null
              ? 'Loading your days…'
              : options.length === 0
                ? wordsOnly ? 'No days match. Change the period.' : 'No days match. Change the source or the period.'
                : available === 0
                  ? `These cards cannot make this game. Pick more days${wordsOnly ? '' : ' or other topics'}.`
                  : `${pool.chosen.length} ${pool.chosen.length === 1 ? 'day' : 'days'} · ${available} ${unit} available`}
        </p>
        {pool.error ? (
          <button onClick={pool.retry} className="w-full rounded-xl bg-slate-200 dark:bg-slate-700 px-4 py-3 font-semibold text-slate-800 dark:text-slate-100">
            Try again
          </button>
        ) : (
          <button onClick={onStart} disabled={!available} className="w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99] disabled:opacity-50">
            Start
          </button>
        )}
      </div>
    </div>
  )
}

/** A row of choices for a game's own settings. */
export function Choice<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: { id: T; label: string; disabled?: boolean }[]; onChange: (v: T) => void }) {
  return (
    <fieldset className="mb-4 last:mb-0">
      <legend className="font-bold text-slate-900 dark:text-slate-100">{label}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((o) => (
          <button key={String(o.id)} onClick={() => onChange(o.id)} disabled={o.disabled} aria-pressed={value === o.id} className={chip(value === o.id)}>
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  )
}
