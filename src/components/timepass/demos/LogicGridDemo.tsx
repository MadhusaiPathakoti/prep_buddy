import DemoPlayer from '../DemoPlayer'
import { GRID_DEMO_CATS, GRID_DEMO_TEXTS, GRID_STEPS, type GridDemoStep } from '../../../lib/timepass/demoDataMore'
import { autoCrossed } from '../../../lib/timepass/logicgrid'

function MiniGrid({ cat, marks }: { cat: number; marks: number[] }) {
  const people = GRID_DEMO_CATS[0]
  const other = GRID_DEMO_CATS[cat]
  const auto = autoCrossed(marks, 3)
  return (
    <div>
      <p className="mb-1 text-center text-xs font-bold text-slate-600 dark:text-slate-300">
        {people.name} × {other.name}
      </p>
      <table className="border-separate border-spacing-0.5 text-center">
        <thead>
          <tr>
            <th />
            {people.items.map((p) => (
              <th key={p} className="w-8 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                {p}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {other.items.map((it, r) => (
            <tr key={it}>
              <th className="pr-1 text-right text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                {other.emoji[r]} {it}
              </th>
              {people.items.map((_, c) => {
                const k = r * 3 + c
                const v = marks[k]
                return (
                  <td key={c} className="p-0">
                    <div
                      key={`${k}-${v}`}
                      className={`flex h-7 w-8 items-center justify-center rounded-md text-sm font-extrabold ${v === 2 ? 'demo-pop bg-emerald-500 text-white' : v === 1 ? 'demo-pop bg-slate-200 text-rose-500 dark:bg-slate-700' : 'bg-slate-100 text-slate-300 dark:bg-slate-700/60 dark:text-slate-600'}`}
                    >
                      {v === 2 ? '✓' : v === 1 ? '✗' : auto[k] ? '·' : ''}
                    </div>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Stage({ step, index }: { step: GridDemoStep; index: number }) {
  return (
    <div className="w-full">
      <ol className="mb-3 space-y-0.5 text-xs">
        {GRID_DEMO_TEXTS.map((t, i) => {
          // a clue is "done" once the step that uses it has passed
          const usedAt = GRID_STEPS.findIndex((s) => s.clue === i)
          const done = usedAt >= 0 && index > usedAt
          const active = step.clue === i
          return (
            <li key={i} className={`flex gap-1.5 rounded-lg px-2 py-0.5 transition-colors duration-300 ${active ? 'bg-amber-100 font-semibold text-slate-900 dark:bg-amber-500/20 dark:text-slate-100' : done ? 'text-slate-400 line-through dark:text-slate-500' : 'text-slate-600 dark:text-slate-300'}`}>
              <span className="font-bold text-indigo-600 dark:text-indigo-300">{i + 1}.</span>
              {t}
            </li>
          )
        })}
      </ol>
      <div className="flex flex-wrap items-start justify-center gap-x-4 gap-y-2" role="img" aria-label="Sample logic grid">
        <MiniGrid cat={1} marks={step.pet} />
        <MiniGrid cat={2} marks={step.drink} />
      </div>
      <div className="mt-2 flex h-7 items-center justify-center" aria-hidden="true">
        {step.solved && <span className="demo-pop rounded-full bg-emerald-500 px-3 py-1 text-xs font-bold text-white">Solved ✓</span>}
      </div>
    </div>
  )
}

export default function LogicGridDemo() {
  return <DemoPlayer label="Logic grid sample play" captions={GRID_STEPS.map((s) => s.caption)} render={(i) => <Stage step={GRID_STEPS[i]} index={i} />} />
}
