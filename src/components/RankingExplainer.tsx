import { useEffect, useState } from 'react'
import { useAutoStart } from './useAutoStart'
import type { OrderExplain, RankingExplain, RulerExplain } from '../lib/rankingExplain'

const STEP_MS = 3200

const ordinal = (k: number) => {
  const v = k % 100
  if (v >= 11 && v <= 13) return `${k}th`
  return `${k}${['th', 'st', 'nd', 'rd'][k % 10 < 4 ? k % 10 : 0]}`
}

const btn = 'rounded-lg px-2.5 py-1 text-xs font-semibold transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-40'
const soft = `${btn} bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200`
const strong = `${btn} bg-indigo-600 text-white hover:bg-indigo-500`

// ---------- ordering puzzles ----------

/**
 * The clues closing in on one order. A grid of person × place: a dot is a place the person can still take, a crossed cell is a place
 * the latest clue just ruled out, a solid cell is a person who has no other place left. Under it, the "is above" facts that are
 * now certain — they join up into the final line.
 */
function OrderExplainer({ spec }: { spec: OrderExplain }) {
  const m = spec.clues.length
  const n = spec.who.length
  const [at, setAt] = useState(0)
  const [playing, setPlaying] = useState(false)
  const root = useAutoStart(() => setPlaying(true))
  const running = playing && at < m
  useEffect(() => {
    if (!running) return
    const id = setTimeout(() => setAt((a) => Math.min(m, a + 1)), STEP_MS)
    return () => clearTimeout(id)
  }, [running, at, m])

  const step = spec.steps[at]
  const prev = spec.steps[Math.max(0, at - 1)]
  const clue = at > 0 ? spec.clues[at - 1] : null
  const inClue = new Set(clue?.people ?? [])
  const focus = new Set(at === m ? spec.focus : [])
  const lockedOf = (s: typeof step, p: number) => (s.possible[p].filter(Boolean).length === 1 ? s.possible[p].findIndex(Boolean) : -1)
  const newlyLocked = at > 0 ? spec.who.map((_, p) => p).filter((p) => lockedOf(step, p) >= 0 && lockedOf(prev, p) < 0) : []
  const linkKey = (l: [number, number]) => `${l[0]}>${l[1]}`
  const oldLinks = new Set(prev.links.map(linkKey))
  const newLinks = at > 0 ? step.links.filter((l) => !oldLinks.has(linkKey(l))) : []

  const place = (k: number) => (k === 0 ? spec.topWord : k === n - 1 ? spec.bottomWord : ordinal(k + 1))
  const lines: string[] = []
  if (at === 0) lines.push(`${n} people, ${n} places. Nothing is known yet, so every person could stand in any place (${step.orders.toLocaleString()} possible orders).`)
  else {
    lines.push(step.orders === 1 ? `Exactly one order is left — the clues now fix everyone.` : `${prev.orders.toLocaleString()} possible orders → ${step.orders.toLocaleString()}.`)
    for (const p of newlyLocked) lines.push(`${spec.who[p]} can only be ${place(lockedOf(step, p))} now.`)
  }

  return (
    <div ref={root} className="mt-2 rounded-xl bg-white p-3 ring-1 ring-slate-200 dark:bg-slate-900/60 dark:ring-slate-600">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400 dark:text-slate-500">How the clues fit together</span>
        <span className="text-[11px] text-slate-400 dark:text-slate-500">{at === 0 ? 'before the clues' : `clue ${at} / ${m}`}</span>
      </div>

      {/* the clues: the one being used is lit, the ones already used stay readable */}
      <ol className="mt-2 space-y-1">
        {spec.clues.map((c, i) => (
          <li key={i} className={['flex gap-2 rounded-lg px-2 py-1 text-xs transition-all duration-500', i + 1 === at ? 'bg-indigo-50 font-semibold text-indigo-900 ring-1 ring-indigo-300 dark:bg-indigo-500/15 dark:text-indigo-100' : i + 1 < at ? 'text-slate-600 dark:text-slate-300' : 'text-slate-400 opacity-60 dark:text-slate-500'].join(' ')}>
            <span className="w-4 shrink-0 font-bold">{i + 1}.</span>
            <span>{c.text}</span>
          </li>
        ))}
      </ol>

      {/* who can stand where */}
      <p className="mt-3 text-center text-[11px] text-slate-500 dark:text-slate-400">
        Place 1 = {spec.topWord} … place {n} = {spec.bottomWord}. • = still possible
      </p>
      <div className="mt-1 overflow-x-auto">
        <table className="mx-auto border-separate border-spacing-1 text-xs">
          <thead>
            <tr>
              <th />
              {Array.from({ length: n }, (_, k) => (
                <th key={k} className="w-8 text-center align-bottom font-bold text-slate-500 dark:text-slate-400">
                  <div>{k + 1}</div>
                  <div className="text-[9px] font-semibold uppercase leading-tight text-slate-400 dark:text-slate-500">{k === 0 ? 'top' : k === n - 1 ? 'bottom' : ''}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {spec.who.map((name, p) => {
              const only = lockedOf(step, p)
              return (
                <tr key={p}>
                  <th className={['pr-2 text-right text-xs font-semibold transition-colors duration-500', focus.has(p) ? 'text-amber-600 dark:text-amber-300' : inClue.has(p) ? 'text-indigo-600 dark:text-indigo-300' : 'text-slate-600 dark:text-slate-300'].join(' ')}>
                    {focus.has(p) ? '★ ' : ''}
                    {name}
                  </th>
                  {Array.from({ length: n }, (_, k) => {
                    const can = step.possible[p][k]
                    const justOut = at > 0 && prev.possible[p][k] && !can
                    const locked = only === k
                    return (
                      <td
                        key={k}
                        className={['h-8 w-8 rounded-md text-center font-bold transition-all duration-500', locked ? (focus.has(p) ? 'bg-amber-400 text-slate-900 ring-2 ring-amber-600' : 'bg-indigo-600 text-white') : can ? 'bg-indigo-100 text-indigo-300 dark:bg-indigo-500/15 dark:text-indigo-300' : justOut ? 'bg-rose-100 text-rose-500 dark:bg-rose-500/20' : 'bg-slate-50 text-transparent dark:bg-slate-800'].join(' ')}
                      >
                        {locked ? '✓' : can ? '•' : justOut ? '✕' : '·'}
                      </td>
                    )
                  })}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* what the clues have joined up so far */}
      <div className="mt-2">
        <div className="text-[11px] font-bold uppercase tracking-wide text-slate-400 dark:text-slate-500">Certain so far (higher → lower)</div>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {step.links.length === 0 && <span className="text-xs text-slate-400 dark:text-slate-500">nothing yet</span>}
          {step.links.map((l) => (
            <span key={linkKey(l)} className={['rounded-full px-2 py-0.5 text-xs font-semibold transition-all duration-500', newLinks.some((x) => linkKey(x) === linkKey(l)) ? 'bg-emerald-200 text-emerald-900 ring-1 ring-emerald-400 dark:bg-emerald-500/25 dark:text-emerald-100' : 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200'].join(' ')}>
              {spec.who[l[0]]} {'>'} {spec.who[l[1]]}
            </span>
          ))}
        </div>
      </div>

      {/* the final line */}
      {at === m && (
        <div className="mt-3 rounded-lg bg-emerald-50 p-2 ring-1 ring-emerald-300 dark:bg-emerald-500/10 dark:ring-emerald-500/40">
          <div className="text-[11px] font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
            Final order ({spec.topWord} → {spec.bottomWord})
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-1">
            {spec.order.map((p, k) => (
              <span key={p} className="inline-flex items-center gap-1">
                <span className={['rounded-full px-2 py-0.5 text-xs font-bold', spec.focus.includes(p) ? 'bg-amber-400 text-slate-900 ring-2 ring-amber-600' : 'bg-white text-slate-800 ring-1 ring-slate-300 dark:bg-slate-800 dark:text-slate-100 dark:ring-slate-600'].join(' ')}>{spec.who[p]}</span>
                {k < n - 1 && <span className="text-slate-400">{'>'}</span>}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="mt-2 rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium text-slate-800 dark:bg-slate-700/60 dark:text-slate-100" aria-live="polite">
        {lines.map((l, i) => (
          <div key={i}>{l}</div>
        ))}
      </div>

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
          <button onClick={() => { if (at >= m) setAt(0); setPlaying(true) }} className={strong}>
            ▶ {at >= m ? 'Replay' : 'Play'}
          </button>
        )}
        <button onClick={() => { setPlaying(false); setAt((a) => Math.min(m, a + 1)) }} disabled={at >= m} className={soft}>
          Next clue ▶
        </button>
      </div>
    </div>
  )
}

// ---------- position puzzles ----------

const BLOCK_H = 46
const GAP = 6
const LEVEL_H = 30

/** A ruler of the row (or class list): the people before, between and after the named people, with the counts the clues give. */
function RulerExplainer({ spec }: { spec: RulerExplain }) {
  const [shown, setShown] = useState(false)
  const [run, setRun] = useState(0)
  const root = useAutoStart(() => setShown(true))
  const unit = spec.skin === 'row' ? 'people' : 'students'
  const widths = spec.blocks.map((b) => (b.t === 'person' ? 78 : Math.round(Math.min(130, 70 + 8 * Math.sqrt(b.n ?? 1)))))
  const xs = widths.map((_, i) => widths.slice(0, i).reduce((a, w) => a + w + GAP, 0))
  const total = widths.reduce((a, w) => a + w + GAP, 0) - GAP
  const topLevels: number[] = []
  const bottomLevels: number[] = []
  const levelOf = (list: number[], b: { from: number; to: number }, all: { from: number; to: number }[], idx: number) => {
    let lv = 0
    for (let j = 0; j < idx; j++) if (list[j] === lv && all[j].from <= b.to && b.from <= all[j].to) lv++
    return lv
  }
  const tops = spec.braces.filter((b) => b.side === 'top')
  const bottoms = spec.braces.filter((b) => b.side === 'bottom')
  tops.forEach((b, i) => topLevels.push(levelOf(topLevels, b, tops, i)))
  bottoms.forEach((b, i) => bottomLevels.push(levelOf(bottomLevels, b, bottoms, i)))
  const topH = (Math.max(-1, ...topLevels) + 1) * LEVEL_H + 8
  const bottomH = (Math.max(-1, ...bottomLevels) + 1) * LEVEL_H + 8
  const PAD = 14
  const W = total + PAD * 2
  const H = topH + BLOCK_H + bottomH + 8
  const y0 = topH

  return (
    <div ref={root} className="mt-2 rounded-xl bg-white p-3 ring-1 ring-slate-200 dark:bg-slate-900/60 dark:ring-slate-600">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400 dark:text-slate-500">How the clues fit together</span>
        <button onClick={() => { setShown(false); setRun((r) => r + 1); setTimeout(() => setShown(true), 60) }} className={soft}>
          ↻ Replay
        </button>
      </div>
      <ol className="mt-2 space-y-1">
        {spec.clues.map((c, i) => (
          <li key={i} className="flex gap-2 text-xs text-slate-700 dark:text-slate-200">
            <span className="w-4 shrink-0 font-bold text-slate-400">{i + 1}.</span>
            <span>{c}</span>
          </li>
        ))}
      </ol>

      <div className="mt-3 overflow-x-auto">
        <svg key={run} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="The row with the counts of people between the named people" className="mx-auto block h-auto" style={{ width: '100%', maxWidth: Math.max(W, 300) }}>
          <g transform={`translate(${PAD} 0)`}>
            {spec.blocks.map((b, i) => {
              const delay = `${i * 280}ms`
              const style = { opacity: shown ? 1 : 0, transition: `opacity 600ms ${delay}` }
              const x = xs[i]
              const w = widths[i]
              return (
                <g key={i} style={style}>
                  {b.t === 'person' ? (
                    <>
                      <rect x={x} y={y0} width={w} height={BLOCK_H} rx={10} fill={b.answer ? '#fbbf24' : '#4f46e5'} stroke="#1e1b4b" strokeWidth="2" />
                      <text x={x + w / 2} y={y0 + (b.label ? 21 : BLOCK_H / 2 + 5)} textAnchor="middle" fontSize="14" fontWeight="800" fill={b.answer ? '#0f172a' : '#ffffff'}>
                        {b.name}
                      </text>
                      {b.label && (
                        <text x={x + w / 2} y={y0 + 37} textAnchor="middle" fontSize="10" fontWeight="600" fill={b.answer ? '#0f172a' : '#c7d2fe'}>
                          {b.label}
                        </text>
                      )}
                    </>
                  ) : (
                    <>
                      <rect x={x} y={y0} width={w} height={BLOCK_H} rx={10} fill={b.answer ? '#fde68a' : b.dashed ? '#ffffff' : '#e2e8f0'} stroke={b.answer ? '#d97706' : '#64748b'} strokeWidth="2" strokeDasharray={b.dashed ? '5 4' : undefined} />
                      <text x={x + w / 2} y={y0 + 20} textAnchor="middle" fontSize="16" fontWeight="800" fill="#0f172a">
                        {b.n}
                      </text>
                      <text x={x + w / 2} y={y0 + 36} textAnchor="middle" fontSize="10" fontWeight="600" fill="#475569">
                        {b.label}
                      </text>
                    </>
                  )}
                </g>
              )
            })}

            {/* the counts the clues give, as braces above and below the ruler */}
            {[...tops.map((b, i) => ({ b, lv: topLevels[i], top: true })), ...bottoms.map((b, i) => ({ b, lv: bottomLevels[i], top: false }))].map(({ b, lv, top }, k) => {
              const x1 = xs[b.from] + 2
              const x2 = xs[b.to] + widths[b.to] - 2
              const y = top ? y0 - 8 - lv * LEVEL_H : y0 + BLOCK_H + 8 + lv * LEVEL_H
              const tick = top ? 6 : -6
              return (
                <g key={k} style={{ opacity: shown ? 1 : 0, transition: `opacity 600ms ${(spec.blocks.length + k) * 280}ms` }}>
                  <path d={`M ${x1} ${y + tick} V ${y} H ${x2} V ${y + tick}`} fill="none" stroke="#6366f1" strokeWidth="2" />
                  <text x={(x1 + x2) / 2} y={top ? y - 6 : y + 15} textAnchor="middle" fontSize="10.5" fontWeight="700" className="fill-indigo-700 dark:fill-indigo-300">
                    {b.label}
                  </text>
                </g>
              )
            })}
          </g>
        </svg>
      </div>
      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-0.5 text-[11px] text-slate-500 dark:text-slate-400">
        <span>■ the numbers count the {unit} in each part</span>
        <span>- - - people who leave or join</span>
        <span className="text-amber-600 dark:text-amber-300">■ what the question asks about</span>
      </div>
    </div>
  )
}

export default function RankingExplainer({ spec }: { spec: RankingExplain }) {
  return spec.kind === 'order' ? <OrderExplainer spec={spec} /> : <RulerExplainer spec={spec} />
}
