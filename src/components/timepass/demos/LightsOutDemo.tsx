import DemoPlayer from '../DemoPlayer'
import { LIGHTS_DEMO, LIGHTS_STEPS, type LightsDemoStep } from '../../../lib/timepass/demoDataMore'

function Stage({ step }: { step: LightsDemoStep }) {
  const n = LIGHTS_DEMO.size
  return (
    <div className="w-full max-w-[13rem]">
      <div role="img" aria-label="Sample 3 by 3 Lights Out board" className="grid grid-cols-3 gap-2 rounded-3xl bg-slate-200 p-3 dark:bg-slate-900">
        {Array.from({ length: n * n }, (_, i) => {
          const on = ((step.board >> i) & 1) === 1
          const ringed = ((step.ring >> i) & 1) === 1
          return (
            <div
              key={`${i}-${on}`}
              className={`aspect-square rounded-2xl transition-all duration-300 ${on ? 'bg-amber-300 shadow-[0_0_14px_3px_rgba(251,191,36,0.55)]' : 'bg-slate-400 dark:bg-slate-700'} ${step.pressed === i ? 'demo-pop' : ''} ${ringed ? 'demo-pulse ring-4 ring-indigo-500' : ''}`}
            />
          )
        })}
      </div>
      <div className="mt-3 flex h-8 items-center justify-center gap-3 text-sm" aria-hidden="true">
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Presses <b className="text-slate-700 dark:text-slate-200">{step.presses}</b>
        </span>
        {step.solved && <span className="demo-pop rounded-full bg-emerald-500 px-3 py-1 text-xs font-bold text-white">All out ✓ par 2</span>}
      </div>
    </div>
  )
}

export default function LightsOutDemo() {
  return <DemoPlayer label="Lights Out sample play" captions={LIGHTS_STEPS.map((s) => s.caption)} render={(i) => <Stage step={LIGHTS_STEPS[i]} />} />
}
