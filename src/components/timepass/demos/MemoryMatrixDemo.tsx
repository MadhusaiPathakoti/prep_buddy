import DemoPlayer from '../DemoPlayer'
import { MATRIX_STEPS, type MatrixDemoStep } from '../../../lib/timepass/demoDataThree'
import { MATRIX_LIVES } from '../../../lib/timepass/memorymatrix'

function Stage({ step }: { step: MatrixDemoStep }) {
  const total = step.side * step.side
  const label = { 'Memorise!': 'bg-amber-400 text-amber-950', 'Your turn': 'bg-indigo-600 text-white', 'Cleared ✓': 'bg-emerald-500 text-white', Missed: 'bg-rose-500 text-white', 'Game over': 'bg-slate-600 text-white' }[step.label]
  return (
    <div className="w-full max-w-[13rem]">
      <div className="mb-2 flex items-center justify-between text-xs">
        <span className="font-semibold text-slate-500 dark:text-slate-400">
          Round <b className="text-slate-700 dark:text-slate-200">{step.round}</b>
        </span>
        <span aria-label={`${step.lives} lives left`}>
          {Array.from({ length: MATRIX_LIVES }, (_, k) => (
            <span key={k} className={k < step.lives ? '' : 'opacity-25 grayscale'}>
              ❤️
            </span>
          ))}
        </span>
      </div>
      <div role="img" aria-label="Sample Memory Matrix grid" className="grid gap-1.5 rounded-2xl bg-slate-200 p-2 dark:bg-slate-900" style={{ gridTemplateColumns: `repeat(${step.side}, minmax(0, 1fr))` }}>
        {Array.from({ length: total }, (_, i) => {
          const found = step.found.includes(i)
          const miss = step.missed === i
          const lit = step.lit.includes(i)
          const reveal = lit && step.label === 'Missed' // the pattern shown after a miss: the squares not yet found, outlined
          return (
            <div
              key={`${i}-${step.label}-${step.round}`}
              className={`aspect-square rounded-lg transition-colors duration-300 ${
                miss ? 'demo-pop bg-rose-500' : found ? 'bg-emerald-500' : lit && !reveal ? 'demo-pop bg-amber-300 shadow-[0_0_14px_3px_rgba(251,191,36,0.55)]' : 'bg-slate-300 dark:bg-slate-700'
              } ${reveal && !found ? 'ring-2 ring-amber-400' : ''}`}
            />
          )
        })}
      </div>
      <div className="mt-3 flex h-8 items-center justify-center text-xs" aria-hidden="true">
        <span key={step.label} className={`demo-pop rounded-full px-3 py-1 font-bold ${label}`}>
          {step.label}
        </span>
      </div>
    </div>
  )
}

export default function MemoryMatrixDemo() {
  return <DemoPlayer label="Memory Matrix sample play" captions={MATRIX_STEPS.map((s) => s.caption)} render={(i) => <Stage step={MATRIX_STEPS[i]} />} />
}
