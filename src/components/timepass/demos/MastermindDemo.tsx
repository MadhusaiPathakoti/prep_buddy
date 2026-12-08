import DemoPlayer from '../DemoPlayer'
import { MASTERMIND_DEMO, MASTERMIND_STEPS, type MastermindDemoStep } from '../../../lib/timepass/demoData'
import { PEG_CLASSES, feedback } from '../../../lib/timepass/mastermind'

const FB = MASTERMIND_DEMO.guesses.map((g) => feedback(MASTERMIND_DEMO.secret, g))

function Peg({ n, hidden }: { n: number; hidden?: boolean }) {
  return hidden ? (
    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-200 text-base font-bold text-slate-400 dark:bg-slate-700 dark:text-slate-500">?</span>
  ) : (
    <span className={`demo-pop flex h-9 w-9 items-center justify-center rounded-full text-base font-bold shadow-sm ${PEG_CLASSES[n - 1]}`}>{n}</span>
  )
}

function Dots({ black, white }: { black: number; white: number }) {
  const kinds = [...Array<string>(black).fill('b'), ...Array<string>(white).fill('w')]
  return (
    <span className="grid grid-cols-2 gap-1" aria-label={`${black} black, ${white} white`}>
      {Array.from({ length: 4 }, (_, k) => {
        const kind = kinds[k]
        return (
          <span
            key={k}
            className={`h-3.5 w-3.5 rounded-full ring-1 ${
              kind === 'b' ? 'demo-pop bg-slate-900 ring-slate-500 dark:bg-black dark:ring-slate-300' : kind === 'w' ? 'demo-pop bg-white ring-slate-400' : 'bg-transparent ring-slate-300 dark:ring-slate-600'
            }`}
          />
        )
      })}
    </span>
  )
}

function Stage({ step }: { step: MastermindDemoStep }) {
  const total = MASTERMIND_DEMO.guesses.length
  return (
    <div className="w-full max-w-[17rem]">
      <div className="mb-2 flex items-center justify-between rounded-2xl bg-slate-200 px-3 py-2 dark:bg-slate-700" aria-label={step.revealSecret ? 'The secret code' : 'The hidden code'}>
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-300">Secret</span>
        <span className="flex gap-1.5">
          {MASTERMIND_DEMO.secret.map((n, k) => (step.revealSecret ? <Peg key={k} n={n} /> : <Peg key={k} n={n} hidden />))}
        </span>
      </div>
      <div className="space-y-1.5">
        {Array.from({ length: total }, (_, r) => {
          const shown = r < step.rows
          const scored = r < step.scored
          return (
            <div key={r} className="flex items-center justify-between rounded-2xl bg-white px-3 py-1.5 ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
              <span className="flex gap-1.5">
                {MASTERMIND_DEMO.guesses[r].map((n, k) =>
                  shown ? (
                    <Peg key={`${r}-${k}-shown`} n={n} />
                  ) : (
                    <span key={`${r}-${k}-empty`} className="h-9 w-9 rounded-full bg-slate-100 ring-1 ring-slate-200 dark:bg-slate-700 dark:ring-slate-600" />
                  ),
                )}
              </span>
              <span className="flex w-12 justify-center">{scored ? <Dots black={FB[r].black} white={FB[r].white} /> : <span className="h-8" />}</span>
            </div>
          )
        })}
      </div>
      <div className="mt-3 flex h-8 items-center justify-center" aria-hidden="true">
        {step.consistent && step.scored < step.rows && <span className="demo-pop rounded-full bg-emerald-500 px-3 py-1 text-xs font-bold text-white">✓ Fits every score so far</span>}
        {step.revealSecret && <span className="demo-pop rounded-full bg-emerald-500 px-3 py-1 text-xs font-bold text-white">Cracked ✓</span>}
      </div>
    </div>
  )
}

export default function MastermindDemo() {
  return <DemoPlayer label="Mastermind sample play" captions={MASTERMIND_STEPS.map((s) => s.caption)} render={(i) => <Stage step={MASTERMIND_STEPS[i]} />} />
}
