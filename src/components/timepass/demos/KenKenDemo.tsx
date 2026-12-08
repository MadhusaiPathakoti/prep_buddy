import DemoPlayer from '../DemoPlayer'
import { KENKEN_DEMO, KENKEN_STEPS, type KenKenDemoStep } from '../../../lib/timepass/demoData'
import { OP_SYMBOL } from '../../../lib/timepass/kenken'

const N = KENKEN_DEMO.size
const CAGE_OF = (() => {
  const a = new Array<number>(N * N).fill(-1)
  KENKEN_DEMO.cages.forEach((c, k) => c.cells.forEach((x) => (a[x] = k)))
  return a
})()

function Stage({ step }: { step: KenKenDemoStep }) {
  const THICK = 3
  const THIN = 1
  return (
    <div className="w-full max-w-[15rem]">
      <div role="img" aria-label="Sample 3 by 3 KenKen board" className="grid grid-cols-3 rounded-lg bg-white [--kk-thick:#1e293b] [--kk-thin:#cbd5e1] dark:bg-slate-800 dark:[--kk-thick:#e2e8f0] dark:[--kk-thin:#475569]">
        {Array.from({ length: N * N }, (_, i) => {
          const r = Math.floor(i / N)
          const c = i % N
          const cage = CAGE_OF[i]
          const edge = (dr: number, dc: number) => {
            const rr = r + dr
            const cc = c + dc
            return rr < 0 || cc < 0 || rr >= N || cc >= N || CAGE_OF[rr * N + cc] !== cage
          }
          const w = (b: boolean) => `${b ? THICK : THIN}px`
          const col = (b: boolean) => (b ? 'var(--kk-thick)' : 'var(--kk-thin)')
          const [t, rt, bt, l] = [edge(-1, 0), edge(0, 1), edge(1, 0), edge(0, -1)]
          const def = KENKEN_DEMO.cages[cage]
          const label = def.cells[0] === i ? `${def.target}${OP_SYMBOL[def.op]}` : ''
          const lit = step.cage === cage
          const v = step.values[i]
          const notes = step.notes[i]
          return (
            <div
              key={i}
              className={`relative flex aspect-square items-center justify-center text-3xl font-bold text-indigo-600 transition-colors duration-300 dark:text-indigo-300 ${lit ? 'bg-indigo-100 dark:bg-indigo-500/25' : ''}`}
              style={{ borderStyle: 'solid', borderTopWidth: w(t), borderRightWidth: w(rt), borderBottomWidth: w(bt), borderLeftWidth: w(l), borderTopColor: col(t), borderRightColor: col(rt), borderBottomColor: col(bt), borderLeftColor: col(l) }}
            >
              {label && <span className={`absolute left-1 top-0.5 text-xs font-extrabold ${lit ? 'text-indigo-700 dark:text-indigo-200' : 'text-slate-700 dark:text-slate-200'}`}>{label}</span>}
              {v ? (
                <span key={`${i}-${v}`} className={step.justFilled.includes(i) ? 'demo-pop' : ''}>
                  {v}
                </span>
              ) : notes ? (
                <span className="demo-fade absolute bottom-0.5 text-[11px] font-semibold tracking-wide text-slate-500 dark:text-slate-400">{notes.join(' ')}</span>
              ) : null}
            </div>
          )
        })}
      </div>
      <div className="mt-3 flex h-8 items-center justify-center" aria-hidden="true">
        {step.cage !== null && !step.solved && (
          <span key={step.cage} className="demo-fade rounded-full bg-indigo-600 px-3 py-1 text-xs font-bold text-white">
            Cage: {KENKEN_DEMO.cages[step.cage].target}
            {OP_SYMBOL[KENKEN_DEMO.cages[step.cage].op]}
          </span>
        )}
        {step.solved && <span className="demo-pop rounded-full bg-emerald-500 px-3 py-1 text-xs font-bold text-white">Solved ✓</span>}
      </div>
    </div>
  )
}

export default function KenKenDemo() {
  return <DemoPlayer label="KenKen sample play" captions={KENKEN_STEPS.map((s) => s.caption)} render={(i) => <Stage step={KENKEN_STEPS[i]} />} />
}
