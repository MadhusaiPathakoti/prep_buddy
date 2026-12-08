import DemoPlayer from '../DemoPlayer'
import { SLIDING_STEPS, type SlidingDemoStep } from '../../../lib/timepass/demoDataMore'

function Stage({ step }: { step: SlidingDemoStep }) {
  return (
    <div className="w-full max-w-[14rem]">
      <div role="img" aria-label="Sample 3 by 3 sliding puzzle" className="grid grid-cols-3 gap-1.5 rounded-3xl bg-slate-200 p-2 dark:bg-slate-900">
        {step.board.map((v, i) =>
          v === 0 ? (
            <div key="gap" className="aspect-square rounded-2xl bg-slate-300/50 dark:bg-slate-800/60" />
          ) : (
            <div
              key={v}
              className={`flex aspect-square items-center justify-center rounded-2xl text-3xl font-extrabold text-white shadow-sm transition-colors duration-300 ${v === i + 1 ? 'bg-emerald-500' : 'bg-indigo-600'} ${step.moved === i ? 'demo-pop' : ''} ${step.next === i ? 'demo-pulse ring-4 ring-amber-400' : ''}`}
            >
              {v}
            </div>
          ),
        )}
      </div>
      <div className="mt-3 flex h-8 items-center justify-center gap-3 text-xs" aria-hidden="true">
        <span className="text-slate-500 dark:text-slate-400">
          Moves <b className="text-slate-700 dark:text-slate-200">{step.moves}</b>
        </span>
        {step.solved && <span className="demo-pop rounded-full bg-emerald-500 px-3 py-1 font-bold text-white">Solved ✓ par 6</span>}
      </div>
    </div>
  )
}

export default function SlidingDemo() {
  return <DemoPlayer label="Sliding puzzle sample play" captions={SLIDING_STEPS.map((s) => s.caption)} render={(i) => <Stage step={SLIDING_STEPS[i]} />} />
}
