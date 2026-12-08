import DemoPlayer from '../DemoPlayer'
import { NONO_CLUES, NONO_STEPS, type NonoDemoStep } from '../../../lib/timepass/demoDataThree'

const N = NONO_CLUES.rowClues.length

function Stage({ step }: { step: NonoDemoStep }) {
  const rowHot = (r: number) => step.lines.some((l) => l.kind === 'row' && l.index === r)
  const colHot = (c: number) => step.lines.some((l) => l.kind === 'col' && l.index === c)
  const clue = (hot: boolean) => `text-sm font-bold leading-tight transition-colors ${hot ? 'text-indigo-700 dark:text-indigo-300' : 'text-slate-500 dark:text-slate-400'}`
  return (
    <div className="w-full max-w-[16rem]">
      <div role="img" aria-label="Sample 5 by 5 nonogram, a heart" className="grid gap-0.5" style={{ gridTemplateColumns: `2.5rem repeat(${N}, minmax(0, 1fr))` }}>
        <div />
        {NONO_CLUES.colClues.map((c, ci) => (
          <div key={`c${ci}`} className={`flex flex-col items-center justify-end rounded-t-md pb-0.5 ${colHot(ci) ? 'bg-indigo-100 dark:bg-indigo-500/20' : ''} ${clue(colHot(ci))}`}>
            {c.map((v, k) => (
              <span key={k}>{v}</span>
            ))}
          </div>
        ))}
        {Array.from({ length: N }, (_, r) => (
          <div key={`r${r}`} className="contents">
            <div className={`flex items-center justify-end gap-1 rounded-l-md pr-1.5 ${rowHot(r) ? 'bg-indigo-100 dark:bg-indigo-500/20' : ''} ${clue(rowHot(r))}`}>
              {NONO_CLUES.rowClues[r].map((v, k) => (
                <span key={k}>{v}</span>
              ))}
            </div>
            {Array.from({ length: N }, (_, c) => {
              const i = r * N + c
              const v = step.grid[i]
              const fresh = step.fresh.includes(i)
              return (
                <div
                  key={i}
                  className={`flex aspect-square items-center justify-center rounded-sm text-base font-bold transition-colors duration-300 ${v === 1 ? 'bg-indigo-600 dark:bg-indigo-400' : 'bg-white text-slate-400 dark:bg-slate-700 dark:text-slate-300'} ${rowHot(r) || colHot(c) ? 'ring-1 ring-indigo-400/70' : ''}`}
                >
                  {v === 2 ? (
                    <span key={`x${i}-${fresh}`} className={fresh ? 'demo-pop' : ''}>
                      ✕
                    </span>
                  ) : v === 1 && fresh ? (
                    <span className="demo-pop block h-full w-full rounded-sm" />
                  ) : null}
                </div>
              )
            })}
          </div>
        ))}
      </div>
      <div className="mt-3 flex h-8 items-center justify-center text-xs" aria-hidden="true">
        {step.solved ? <span className="demo-pop rounded-full bg-emerald-500 px-3 py-1 font-bold text-white">Solved ✓</span> : <span className="text-slate-500 dark:text-slate-400">Highlighted: the line being read</span>}
      </div>
    </div>
  )
}

export default function NonogramDemo() {
  return <DemoPlayer label="Nonogram sample play" captions={NONO_STEPS.map((s) => s.caption)} render={(i) => <Stage step={NONO_STEPS[i]} />} />
}
