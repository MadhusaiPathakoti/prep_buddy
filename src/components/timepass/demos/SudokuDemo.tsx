import DemoPlayer from '../DemoPlayer'
import { SUDOKU_DEMO, SUDOKU_STEPS, type SudokuDemoStep } from '../../../lib/timepass/demoData'

function Stage({ step }: { step: SudokuDemoStep }) {
  const focusDigit = step.focus !== null ? [1, 2, 3, 4].find((d) => !step.blocked?.includes(d)) : undefined
  return (
    <div className="w-full max-w-[16rem]">
      <div role="img" aria-label="Sample 4 by 4 Sudoku board" className="grid grid-cols-4 overflow-hidden rounded-xl border-2 border-slate-800 bg-white dark:border-slate-300 dark:bg-slate-800">
        {step.values.map((v, i) => {
          const given = SUDOKU_DEMO.puzzle[i] !== 0
          const wrong = step.wrong === i
          const focus = step.focus === i
          const lit = step.highlight.includes(i)
          const popped = step.justFilled.includes(i)
          const bg = wrong ? 'bg-rose-100 dark:bg-rose-500/20' : focus ? 'bg-amber-100 dark:bg-amber-500/20' : lit ? 'bg-indigo-100 dark:bg-indigo-500/25' : ''
          const color = wrong ? 'text-rose-600 dark:text-rose-400' : given ? 'font-extrabold text-slate-900 dark:text-slate-100' : 'font-bold text-indigo-600 dark:text-indigo-300'
          const right = i % 4 === 1 ? 'border-r-2 border-r-slate-800 dark:border-r-slate-300' : i % 4 !== 3 ? 'border-r border-r-slate-200 dark:border-r-slate-600' : ''
          const bottom = Math.floor(i / 4) === 1 ? 'border-b-2 border-b-slate-800 dark:border-b-slate-300' : Math.floor(i / 4) !== 3 ? 'border-b border-b-slate-200 dark:border-b-slate-600' : ''
          const notes = step.notes[i]
          return (
            <div key={i} className={`relative flex aspect-square items-center justify-center text-2xl transition-colors duration-300 ${bg} ${right} ${bottom} ${color} ${focus ? 'demo-pulse z-10 rounded-sm ring-2 ring-amber-500' : ''}`}>
              {v ? (
                <span key={`${i}-${v}`} className={popped || wrong ? 'demo-pop' : ''}>
                  {v}
                </span>
              ) : notes ? (
                <span className="demo-fade grid grid-cols-2 gap-x-1 text-xs font-semibold leading-tight text-slate-500 dark:text-slate-400">
                  {[1, 2, 3, 4].map((d) => (
                    <span key={d} className="text-center">
                      {notes.includes(d) ? d : ''}
                    </span>
                  ))}
                </span>
              ) : null}
            </div>
          )
        })}
      </div>

      <div className="mt-3 flex h-8 items-center justify-center gap-2 text-sm" aria-hidden="true">
        {step.blocked ? (
          <>
            <span className="text-xs text-slate-500 dark:text-slate-400">Ruled out</span>
            {[1, 2, 3, 4].map((d) => {
              const out = step.blocked!.includes(d)
              const only = !out && d === focusDigit && step.blocked!.length === 3
              return (
                <span
                  key={`${d}-${step.focus}`}
                  className={`relative flex h-7 w-7 items-center justify-center rounded-lg font-bold ${
                    out ? 'demo-strike bg-slate-100 text-slate-400 dark:bg-slate-700 dark:text-slate-500' : only ? 'demo-pop bg-emerald-500 text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
                  }`}
                >
                  {d}
                </span>
              )
            })}
          </>
        ) : step.solved ? (
          <span className="demo-pop rounded-full bg-emerald-500 px-3 py-1 text-xs font-bold text-white">Solved ✓</span>
        ) : (
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Mistakes <b className={step.mistakes ? 'text-rose-600 dark:text-rose-400' : ''}>{step.mistakes}</b>
          </span>
        )}
      </div>
    </div>
  )
}

export default function SudokuDemo() {
  return <DemoPlayer label="Sudoku sample play" captions={SUDOKU_STEPS.map((s) => s.caption)} render={(i) => <Stage step={SUDOKU_STEPS[i]} />} />
}
