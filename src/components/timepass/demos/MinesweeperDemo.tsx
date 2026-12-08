import DemoPlayer from '../DemoPlayer'
import { MINE_DEMO, MINE_DEMO_CFG, MINE_STEPS, type MineDemoStep } from '../../../lib/timepass/demoDataMore'
import { adjacentCounts } from '../../../lib/timepass/minesweeper'

const NUMBER_COLORS = ['', 'text-blue-600 dark:text-blue-400', 'text-emerald-600 dark:text-emerald-400', 'text-rose-600 dark:text-rose-400', 'text-indigo-700 dark:text-indigo-300']
const TOTAL = MINE_DEMO_CFG.rows * MINE_DEMO_CFG.cols
const COUNTS = adjacentCounts(
  MINE_DEMO_CFG,
  Array.from({ length: TOTAL }, (_, i) => MINE_DEMO.mines.includes(i)),
)

function Stage({ step, prev }: { step: MineDemoStep; prev: MineDemoStep | null }) {
  return (
    <div className="w-full max-w-[15rem]">
      <div role="img" aria-label="Sample Minesweeper field" className="grid grid-cols-5 gap-0.5 rounded-2xl bg-slate-300 p-1 dark:bg-slate-900">
        {Array.from({ length: TOTAL }, (_, i) => {
          const open = step.revealed[i]
          const fresh = open && !prev?.revealed[i]
          const flagged = step.flags[i]
          const target = step.targets.includes(i)
          const focus = step.focus === i
          const n = COUNTS[i]
          return (
            <div
              key={i}
              className={`flex aspect-square items-center justify-center rounded-md text-lg font-extrabold leading-none transition-colors duration-300 ${open ? 'bg-white dark:bg-slate-950' : 'bg-slate-100 dark:bg-slate-600'} ${NUMBER_COLORS[n]} ${focus ? 'demo-pulse z-10 ring-2 ring-indigo-500' : ''} ${target && !focus ? (step.kind === 'mine' ? 'ring-2 ring-rose-500' : 'ring-2 ring-emerald-500') : ''}`}
            >
              {open ? (
                n ? (
                  <span key={`${i}-${step.revealed[i]}`} className={fresh ? 'demo-pop' : ''}>
                    {n}
                  </span>
                ) : null
              ) : flagged ? (
                <span key={`f${i}`} className="demo-pop text-base">
                  🚩
                </span>
              ) : null}
            </div>
          )
        })}
      </div>
      <div className="mt-3 flex h-8 items-center justify-center gap-3 text-xs" aria-hidden="true">
        <span className="text-slate-500 dark:text-slate-400">
          💣 <b className="text-slate-700 dark:text-slate-200">{MINE_DEMO_CFG.mines - step.flags.filter(Boolean).length}</b> left
        </span>
        {step.kind === 'mine' && <span className="demo-pop rounded-full bg-rose-500 px-3 py-1 font-bold text-white">Certain mine</span>}
        {step.kind === 'safe' && <span className="demo-pop rounded-full bg-emerald-500 px-3 py-1 font-bold text-white">Certain safe</span>}
        {step.solved && <span className="demo-pop rounded-full bg-emerald-500 px-3 py-1 font-bold text-white">Cleared ✓</span>}
      </div>
    </div>
  )
}

export default function MinesweeperDemo() {
  return <DemoPlayer label="Minesweeper sample play" captions={MINE_STEPS.map((s) => s.caption)} render={(i) => <Stage step={MINE_STEPS[i]} prev={i > 0 ? MINE_STEPS[i - 1] : null} />} />
}
