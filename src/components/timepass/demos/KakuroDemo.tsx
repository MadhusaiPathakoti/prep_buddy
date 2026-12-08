import DemoPlayer from '../DemoPlayer'
import { KAKURO_STEPS, type KakuroDemoStep } from '../../../lib/timepass/demoData'

/** The 3x3 view: index r*3+c. Black clue cells carry the numbers; the four white cells are 4, 5, 7 and 8. */
const CLUES: Record<number, { across?: number; down?: number }> = {
  1: { down: 4 },
  2: { down: 6 },
  3: { across: 3 },
  6: { across: 7 },
}
const WHITE = [4, 5, 7, 8]

function Stage({ step }: { step: KakuroDemoStep }) {
  return (
    <div className="w-full max-w-[15rem]">
      <div role="img" aria-label="Sample Kakuro board" className="grid grid-cols-3 gap-0.5 rounded-xl bg-slate-800 p-0.5 dark:bg-slate-400">
        {Array.from({ length: 9 }, (_, i) => {
          if (!WHITE.includes(i)) {
            const clue = CLUES[i]
            const active = step.clue.includes(i)
            return (
              <div
                key={i}
                className={`relative aspect-square overflow-hidden bg-slate-800 text-white dark:bg-slate-950 ${active ? 'demo-pulse z-10 ring-2 ring-amber-400' : ''}`}
                style={clue ? { backgroundImage: 'linear-gradient(to top right, transparent calc(50% - 1px), rgba(255,255,255,0.5) 50%, transparent calc(50% + 1px))' } : undefined}
              >
                {clue?.across !== undefined && <span className="absolute right-1.5 top-1 text-sm font-bold">{clue.across}</span>}
                {clue?.down !== undefined && <span className="absolute bottom-1 left-1.5 text-sm font-bold">{clue.down}</span>}
              </div>
            )
          }
          const v = step.values[i]
          const wrong = step.wrong.includes(i)
          const inRun = step.run.includes(i)
          const popped = step.justFilled.includes(i)
          return (
            <div
              key={i}
              className={`flex aspect-square items-center justify-center text-3xl font-bold transition-colors duration-300 ${
                wrong ? 'bg-rose-100 text-rose-600 dark:bg-rose-500/25 dark:text-rose-300' : inRun ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/30 dark:text-indigo-200' : 'bg-white text-indigo-600 dark:bg-slate-700 dark:text-indigo-200'
              }`}
            >
              {v ? (
                <span key={`${i}-${v}`} className={popped || wrong ? 'demo-pop' : ''}>
                  {v}
                </span>
              ) : null}
            </div>
          )
        })}
      </div>

      <div className="mt-3 flex h-9 flex-wrap items-center justify-center gap-2" aria-hidden="true">
        {step.chips?.map((c, n) => (
          <span key={`${n}-${c.join('')}`} className="demo-pop rounded-full bg-emerald-500 px-3 py-1 text-sm font-bold text-white">
            {c.join(' + ')}
          </span>
        ))}
        {step.wrong.length > 0 && <span className="demo-pop rounded-full bg-rose-500 px-3 py-1 text-sm font-bold text-white">2 + 2 ✗ repeats</span>}
        {step.solved && <span className="demo-pop rounded-full bg-emerald-500 px-3 py-1 text-xs font-bold text-white">Solved ✓</span>}
      </div>
    </div>
  )
}

export default function KakuroDemo() {
  return <DemoPlayer label="Kakuro sample play" captions={KAKURO_STEPS.map((s) => s.caption)} render={(i) => <Stage step={KAKURO_STEPS[i]} />} />
}
