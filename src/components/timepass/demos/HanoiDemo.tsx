import DemoPlayer from '../DemoPlayer'
import Disc from '../Disc'
import { HANOI_DEMO_DISCS, HANOI_STEPS, type HanoiDemoStep } from '../../../lib/timepass/demoDataMore'

const NAMES = ['A', 'B', 'C']

function Stage({ step }: { step: HanoiDemoStep }) {
  const n = HANOI_DEMO_DISCS
  const movedDisc = step.move ? step.pegs[step.move[1]][step.pegs[step.move[1]].length - 1] : null
  return (
    <div className="w-full max-w-[19rem]">
      <div role="img" aria-label="Sample Tower of Hanoi with three discs" className="grid grid-cols-3 gap-2">
        {step.pegs.map((stack, i) => (
          <div key={i} className={`relative flex h-[8.5rem] flex-col justify-end rounded-2xl p-1.5 pb-2 text-center ${step.move?.[1] === i ? 'bg-emerald-100 dark:bg-emerald-500/20' : 'bg-slate-100 dark:bg-slate-800'}`}>
            <span className="absolute bottom-7 left-1/2 top-2 w-2 -translate-x-1/2 rounded-full bg-slate-300 dark:bg-slate-600" aria-hidden="true" />
            <span className="relative flex flex-col-reverse gap-0.5">
              {stack.map((d) => (
                <span key={`${d}-${step.moves}`} className={d === movedDisc && step.move?.[1] === i ? 'demo-pop' : ''}>
                  <Disc size={d} discs={n} />
                </span>
              ))}
            </span>
            <span className={`relative mt-1 text-xs font-bold ${i === 2 ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'}`}>{NAMES[i]}{i === 2 ? ' · goal' : i === 0 ? ' · start' : ''}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 flex h-8 items-center justify-center gap-3 text-xs" aria-hidden="true">
        <span className="text-slate-500 dark:text-slate-400">
          Moves <b className="text-slate-700 dark:text-slate-200">{step.moves}</b> / 7
        </span>
        {step.move && !step.solved && (
          <span key={step.moves} className="demo-pop rounded-full bg-indigo-600 px-3 py-1 font-bold text-white">
            {NAMES[step.move[0]]} → {NAMES[step.move[1]]}
          </span>
        )}
        {step.solved && <span className="demo-pop rounded-full bg-emerald-500 px-3 py-1 font-bold text-white">Solved ✓ in 7</span>}
      </div>
    </div>
  )
}

export default function HanoiDemo() {
  return <DemoPlayer label="Tower of Hanoi sample play" captions={HANOI_STEPS.map((s) => s.caption)} render={(i) => <Stage step={HANOI_STEPS[i]} />} />
}
