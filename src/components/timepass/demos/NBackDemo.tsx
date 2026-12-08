import DemoPlayer from '../DemoPlayer'
import { NBACK_DEMO, NBACK_STEPS, type NBackDemoStep } from '../../../lib/timepass/demoDataThree'

/** A tiny 3x3 picture of one item, used for the history strip. */
function Mini({ cell, current, back }: { cell: number; current: boolean; back: boolean }) {
  return (
    <div className={`grid grid-cols-3 gap-px rounded-md p-1 ${current ? 'bg-indigo-100 ring-2 ring-indigo-500 dark:bg-indigo-500/20' : back ? 'bg-amber-100 ring-2 ring-amber-400 dark:bg-amber-400/15' : 'bg-slate-200 dark:bg-slate-800'}`}>
      {Array.from({ length: 9 }, (_, i) => (
        <span key={i} className={`h-2 w-2 rounded-[2px] ${i === cell ? (current ? 'bg-indigo-600 dark:bg-indigo-300' : 'bg-slate-600 dark:bg-slate-300') : 'bg-white/70 dark:bg-slate-600/60'}`} />
      ))}
    </div>
  )
}

function Stage({ step }: { step: NBackDemoStep }) {
  const { n, sequence } = NBACK_DEMO
  const lit = step.index === null ? -1 : sequence[step.index]
  const backIdx = step.index !== null && step.index >= n ? step.index - n : -1
  const badge =
    step.answer === 'match'
      ? ['Press Match!', 'bg-emerald-500 text-white']
      : step.answer === 'no match'
        ? ['Do nothing', 'bg-slate-500 text-white']
        : step.answer === 'nothing yet'
          ? ['Just remember', 'bg-indigo-500 text-white']
          : ['', '']
  return (
    <div className="w-full max-w-[16rem]">
      <div className="mb-2 text-center text-xs font-bold uppercase tracking-wide text-slate-400 dark:text-slate-500">{n}-back</div>
      <div role="img" aria-label="Sample N-back grid" className="mx-auto grid w-40 grid-cols-3 gap-1.5 rounded-2xl bg-slate-200 p-2 dark:bg-slate-900">
        {Array.from({ length: 9 }, (_, i) => (
          <div key={`${i}-${step.index}`} className={`aspect-square rounded-lg transition-colors duration-300 ${i === lit ? 'demo-pop bg-indigo-600 shadow-[0_0_14px_3px_rgba(99,102,241,0.5)] dark:bg-indigo-400' : 'bg-slate-300 dark:bg-slate-700'}`} />
        ))}
      </div>

      <div className="mt-3 flex min-h-[2.75rem] flex-wrap items-center justify-center gap-1.5" aria-hidden="true">
        {sequence.slice(0, step.shown).map((cell, i) => (
          <Mini key={i} cell={cell} current={i === step.index} back={i === backIdx} />
        ))}
      </div>

      <div className="mt-3 flex h-8 items-center justify-center gap-3 text-xs" aria-hidden="true">
        <span className={`rounded-lg px-4 py-1.5 font-bold ring-1 transition ${step.answer === 'match' ? 'bg-emerald-500 text-white ring-emerald-600' : 'bg-white text-slate-500 ring-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:ring-slate-700'}`}>Match</span>
        {badge[0] && (
          <span key={step.index} className={`demo-pop rounded-full px-3 py-1 font-bold ${badge[1]}`}>
            {badge[0]}
          </span>
        )}
      </div>
    </div>
  )
}

export default function NBackDemo() {
  return <DemoPlayer label="N-back sample play" captions={NBACK_STEPS.map((s) => s.caption)} render={(i) => <Stage step={NBACK_STEPS[i]} />} />
}
