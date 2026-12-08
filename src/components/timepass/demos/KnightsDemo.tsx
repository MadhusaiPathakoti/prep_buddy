import DemoPlayer from '../DemoPlayer'
import { KNIGHTS_DEMO_TEXTS, KNIGHTS_STEPS, type KnightsDemoStep } from '../../../lib/timepass/demoData'

const NAMES = ['A', 'B']

function Stage({ step }: { step: KnightsDemoStep }) {
  return (
    <div className="w-full max-w-[19rem]">
      <div className="grid grid-cols-2 gap-3">
        {NAMES.map((name, who) => {
          const mark = step.marks[who]
          const assumed = step.assumed === who
          const verdict = step.verdict?.who === who ? step.verdict : null
          return (
            <div key={name} className="flex flex-col items-center">
              <div className="relative w-full rounded-2xl rounded-b-md bg-white px-2 py-2 text-center text-sm italic leading-snug text-slate-700 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700">
                “{KNIGHTS_DEMO_TEXTS[who]}”
                <span className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 bg-white ring-1 ring-slate-200 [clip-path:polygon(100%_0,100%_100%,0_100%)] dark:bg-slate-800 dark:ring-slate-700" aria-hidden="true" />
              </div>
              <div
                className={`relative mt-3 flex h-14 w-14 items-center justify-center rounded-full text-xl font-extrabold transition-colors duration-300 ${
                  mark === null ? 'bg-slate-200 text-slate-500 dark:bg-slate-700 dark:text-slate-300' : mark ? 'bg-indigo-600 text-white' : 'bg-slate-700 text-white dark:bg-slate-500'
                } ${assumed ? 'outline-dashed outline-2 outline-offset-2 outline-amber-500' : ''}`}
              >
                {name}
                {verdict && (
                  <span key={`${who}-${verdict.ok}`} className={`demo-pop absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full text-sm font-bold text-white ${verdict.ok ? 'bg-emerald-500' : 'bg-rose-500'}`}>
                    {verdict.ok ? '✓' : '✗'}
                  </span>
                )}
              </div>
              <span
                key={`${who}-${String(mark)}`}
                className={`mt-2 inline-flex h-7 items-center rounded-full px-3 text-xs font-bold ${
                  mark === null ? 'text-slate-400 dark:text-slate-500' : `demo-pop ${mark ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/25 dark:text-indigo-200' : 'bg-slate-200 text-slate-700 dark:bg-slate-600 dark:text-slate-100'} ${assumed ? 'border border-dashed border-amber-500' : ''}`
                }`}
              >
                {mark === null ? 'Who am I?' : `${mark ? '🛡️ Knight' : '🎭 Knave'}${assumed ? ' (assumed)' : ''}`}
              </span>
            </div>
          )
        })}
      </div>

      <div className="mt-4 flex h-10 items-center justify-center" aria-hidden="true">
        {step.solved ? (
          <span className="demo-pop rounded-2xl bg-emerald-500 px-4 py-2 text-sm font-bold text-white">Solved ✓</span>
        ) : (
          <span className={`rounded-2xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white ${step.pressCheck ? 'demo-pulse' : 'opacity-40'}`}>Check my answer</span>
        )}
      </div>
    </div>
  )
}

export default function KnightsDemo() {
  return <DemoPlayer label="Knights and Knaves sample play" captions={KNIGHTS_STEPS.map((s) => s.caption)} render={(i) => <Stage step={KNIGHTS_STEPS[i]} />} />
}
