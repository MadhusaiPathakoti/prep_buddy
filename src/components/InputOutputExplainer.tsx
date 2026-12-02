import { useEffect, useRef, useState } from 'react'
import type { IOExplain, IOStep } from '../lib/ioExplain'
import { useAutoStart } from './useAutoStart'

const STEP_MS = 3600
const CHIP_H = 34
const GAP = 5
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']

const btn = 'rounded-lg px-2.5 py-1 text-xs font-semibold transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-40'
const soft = `${btn} bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200`
const strong = `${btn} bg-indigo-600 text-white hover:bg-indigo-500`

const isNum = (t: string) => /^d+$/.test(t)
/** a chip is as wide as its text needs, so a short line fits a narrow screen */
const chipWidth = (t: string) => Math.max(isNum(t) ? 34 : 46, t.length * 7 + 14)

/** The line of items: each one slides to its place when the step changes; the item that moved is lit, the ones fixed at the ends are shaded. */
function Row({ row, step }: { row: string[]; step: IOStep | null }) {
  const left = step?.left ?? 0
  const right = step?.right ?? 0
  const widths = row.map(chipWidth)
  const xs = widths.map((_, i) => widths.slice(0, i).reduce((acc, w) => acc + w + GAP, 0))
  const total = widths.reduce((acc, w) => acc + w + GAP, 0) - GAP
  const leftEnd = left > 0 ? xs[left - 1] + widths[left - 1] : 0
  const rightStart = right > 0 ? xs[row.length - right] : total
  const scroller = useRef<HTMLDivElement>(null)
  // a long line scrolls: keep the item that just moved in view
  useEffect(() => {
    const el = scroller.current
    const i = step ? row.indexOf(step.chosen) : -1
    if (!el || i < 0 || el.scrollWidth <= el.clientWidth) return
    el.scrollTo({ left: Math.max(0, xs[i] + widths[i] / 2 - el.clientWidth / 2), behavior: 'smooth' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step])
  return (
    <div ref={scroller} className="overflow-x-auto pb-1">
      <div className="relative mx-auto" style={{ width: total, height: CHIP_H + 20 }}>
        {/* the ends that are already settled */}
        {left > 0 && <div className="absolute rounded-lg bg-indigo-100/70 transition-all duration-500 dark:bg-indigo-500/15" style={{ left: -3, width: leftEnd + 6, height: CHIP_H + 6, top: -3 }} />}
        {right > 0 && <div className="absolute rounded-lg bg-emerald-100/70 transition-all duration-500 dark:bg-emerald-500/15" style={{ left: rightStart - 3, width: total - rightStart + 6, height: CHIP_H + 6, top: -3 }} />}
        {row.map((t, i) => {
          const moved = step?.chosen === t
          return (
            <div
              key={t}
              className={[
                'absolute top-0 flex items-center justify-center rounded-md border-2 px-1 text-xs font-bold transition-all duration-700 ease-in-out motion-reduce:transition-none',
                moved ? 'z-10 scale-110 border-amber-500 bg-amber-300 text-slate-900 shadow' : isNum(t) ? 'border-indigo-300 bg-white text-indigo-800 dark:border-indigo-400/60 dark:bg-slate-800 dark:text-indigo-200' : 'border-emerald-300 bg-white text-emerald-800 dark:border-emerald-400/60 dark:bg-slate-800 dark:text-emerald-200',
              ].join(' ')}
              style={{ width: widths[i], height: CHIP_H, transform: `translateX(${xs[i]}px)` }}
            >
              {t}
            </div>
          )
        })}
        {left > 0 && (
          <span className="absolute text-[9px] font-semibold uppercase text-indigo-500 dark:text-indigo-300" style={{ left: 0, top: CHIP_H + 6 }}>
            fixed
          </span>
        )}
        {right > 0 && (
          <span className="absolute text-[9px] font-semibold uppercase text-emerald-600 dark:text-emerald-300" style={{ right: 0, top: CHIP_H + 6 }}>
            fixed
          </span>
        )}
      </div>
    </div>
  )
}

type Tab = 'rule' | 'apply'

/**
 * Explains an Input–Output puzzle in two parts. "Find the rule": the worked example step by step — which item moved, to which end,
 * and why that one — ending with the rule in words. "Apply it": the same rule on the new input, step by step, with the items
 * considered at each step. Items slide to their new places, so you can see what moved and what stayed.
 */
export default function InputOutputExplainer({ spec }: { spec: IOExplain }) {
  const [tab, setTab] = useState<Tab>('rule')
  const [at, setAt] = useState(0)
  const [playing, setPlaying] = useState(false)
  const root = useAutoStart(() => setPlaying(true))

  const steps = tab === 'rule' ? spec.example.steps : spec.steps
  const input = tab === 'rule' ? spec.example.input : spec.input
  const m = steps.length
  // the rule tab has one extra frame at the end: the rule written out
  const last = tab === 'rule' ? m + 1 : m
  const running = playing && at < last
  useEffect(() => {
    if (!running) return
    const id = setTimeout(() => setAt((a) => Math.min(last, a + 1)), STEP_MS)
    return () => clearTimeout(id)
  }, [running, at, last])

  const showingRule = tab === 'rule' && at === m + 1
  const stepAt = at === 0 ? null : steps[Math.min(at, m) - 1]
  const row = stepAt ? stepAt.row : input
  const asked = tab === 'apply' && spec.focus >= 0 && at === spec.focus + 1

  const choose = (t: Tab) => {
    setTab(t)
    setAt(0)
    setPlaying(true)
  }
  const tabClass = (t: Tab) => ['rounded-lg px-2.5 py-1.5 text-xs font-bold transition active:scale-95', tab === t ? 'bg-indigo-600 text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200'].join(' ')

  return (
    <div ref={root} className="mt-2 rounded-xl bg-white p-3 ring-1 ring-slate-200 dark:bg-slate-900/60 dark:ring-slate-600">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400 dark:text-slate-500">Solve it step by step</span>
        <span className="text-[11px] text-slate-400 dark:text-slate-500">
          {at === 0 ? 'the input' : showingRule ? 'the rule' : `Step ${ROMAN[at - 1]} of ${m}`}
        </span>
      </div>

      <div className="mt-2 flex flex-wrap gap-1.5" role="tablist" aria-label="Choose a part">
        <button role="tab" aria-selected={tab === 'rule'} onClick={() => choose('rule')} className={tabClass('rule')}>
          1 · Find the rule
        </button>
        <button role="tab" aria-selected={tab === 'apply'} onClick={() => choose('apply')} className={tabClass('apply')}>
          2 · Use it on the new input
        </button>
      </div>

      <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
        {tab === 'rule' ? 'The worked example from the question. Watch which item moves each time.' : 'The same rule, now on the new input.'} <span className="font-semibold text-indigo-600 dark:text-indigo-300">Numbers</span> and <span className="font-semibold text-emerald-600 dark:text-emerald-300">words</span> have different colours; the shaded ends are already fixed.
      </p>

      <div className="mt-3">
        <Row row={row} step={stepAt} />
      </div>

      {/* what the machine looked at */}
      {stepAt && !showingRule && (
        <div className="mt-1 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{stepAt.kind === 'num' ? 'Numbers' : 'Words'} not fixed yet:</span>
          {stepAt.candidates.map((c) => (
            <span key={c.item} className={['rounded-full px-2 py-0.5 text-[11px] font-semibold transition-all duration-500', c.item === stepAt.chosen ? 'bg-amber-300 text-slate-900 ring-2 ring-amber-500' : c.eligible ? 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200' : 'bg-slate-50 text-slate-400 line-through dark:bg-slate-800 dark:text-slate-500'].join(' ')}>
              {c.item}
              {c.note ? ` · ${c.note}` : ''}
            </span>
          ))}
        </div>
      )}

      <div className="mt-2 rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-800 dark:bg-slate-700/60 dark:text-slate-100" aria-live="polite">
        {at === 0 ? (
          tab === 'rule' ? (
            <>This is the example's input. Compare it with Step I: exactly one item will move to an end. Ask: a number or a word? to which end? and what makes it the one chosen?</>
          ) : (
            <>This is the new input. The rule found from the example is applied to it, one step at a time. Write the list of numbers and the list of words separately first.</>
          )
        ) : showingRule ? (
          <div className="space-y-1">
            <div className="font-bold">The rule</div>
            <div>
              <b>Odd steps (I, III, V …):</b> {spec.rule.odd}.
            </div>
            <div>
              <b>Even steps (II, IV, VI …):</b> {spec.rule.even}.
            </div>
            <div>Items already moved to an end stay put. {spec.rule.how}</div>
          </div>
        ) : (
          stepAt && (
            <div className="space-y-1">
              <div>{stepAt.why}</div>
              <div className="text-slate-600 dark:text-slate-300">{stepAt.how}</div>
              {asked && <div className="font-bold text-amber-700 dark:text-amber-300">★ This is the step the question asks about.</div>}
            </div>
          )
        )}
      </div>

      {showingRule && (
        <button onClick={() => choose('apply')} className={`${strong} mt-2`}>
          Use it on the new input ▶
        </button>
      )}

      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <button onClick={() => { setPlaying(false); setAt(0) }} disabled={at === 0} className={soft}>
          ⏮
        </button>
        <button onClick={() => { setPlaying(false); setAt((a) => Math.max(0, a - 1)) }} disabled={at === 0} className={soft}>
          ◀ Back
        </button>
        {running ? (
          <button onClick={() => setPlaying(false)} className={strong}>
            ⏸ Pause
          </button>
        ) : (
          <button onClick={() => { if (at >= last) setAt(0); setPlaying(true) }} className={strong}>
            ▶ {at >= last ? 'Replay' : 'Play'}
          </button>
        )}
        <button onClick={() => { setPlaying(false); setAt((a) => Math.min(last, a + 1)) }} disabled={at >= last} className={soft}>
          Next ▶
        </button>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-1" aria-label="Steps">
        {Array.from({ length: m + 1 }, (_, k) => (
          <button
            key={k}
            onClick={() => { setPlaying(false); setAt(k) }}
            className={['h-6 min-w-6 rounded-full px-1.5 text-[11px] font-bold transition', k === at ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-700 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-200', tab === 'apply' && spec.focus + 1 === k ? 'ring-2 ring-amber-400' : ''].join(' ')}
            aria-label={k === 0 ? 'Input' : `Step ${ROMAN[k - 1]}`}
          >
            {k === 0 ? 'In' : ROMAN[k - 1]}
            {tab === 'apply' && spec.focus + 1 === k ? '★' : ''}
          </button>
        ))}
        {tab === 'rule' && (
          <button onClick={() => { setPlaying(false); setAt(m + 1) }} className={['h-6 rounded-full px-2 text-[11px] font-bold transition', showingRule ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-700 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-200'].join(' ')}>
            Rule
          </button>
        )}
      </div>
    </div>
  )
}
