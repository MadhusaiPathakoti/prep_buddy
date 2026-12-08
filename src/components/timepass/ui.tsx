// Small building blocks shared by the Timepass game pages (setup screen, in-game header, result card), so each game page is mostly its board.
import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'
import HowToPlay from './HowToPlay'

/** A row of choice buttons (board size, difficulty, ...). */
export function Choice<T extends string | number>({ title, options, value, onChange, first }: { title: string; options: { value: T; label: string; hint?: string }[]; value: T; onChange: (v: T) => void; first?: boolean }) {
  return (
    <>
      <h2 className={`${first ? '' : 'mt-5 '}text-sm font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500`}>{title}</h2>
      <div className="mt-2 grid gap-2" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
        {options.map((o) => (
          <button
            key={o.value}
            onClick={() => onChange(o.value)}
            aria-pressed={value === o.value}
            className={`rounded-2xl px-2 py-3 text-center transition ${value === o.value ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600'}`}
          >
            <span className="block text-lg font-bold">{o.label}</span>
            {o.hint && <span className={`text-xs ${value === o.value ? 'text-indigo-100' : 'text-slate-400 dark:text-slate-400'}`}>{o.hint}</span>}
          </button>
        ))}
      </div>
    </>
  )
}

/** The setup screen: title, one-line pitch, the animated demo, the written rules, then the option card. */
export function SetupPage({ title, intro, demo, rules, children }: { title: string; intro: string; demo: ReactNode; rules: ReactNode; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <Link to="/timepass" className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
        ← Timepass
      </Link>
      <h1 className="mb-1 mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">{title}</h1>
      <p className="mb-4 text-slate-500 dark:text-slate-400">{intro}</p>

      <div className="mb-6">
        <h2 className="mb-2 font-bold text-slate-900 dark:text-slate-100">Watch a sample play</h2>
        {demo}
      </div>

      <div className="mb-6 rounded-3xl bg-white p-5 text-sm text-slate-600 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700">
        <h2 className="mb-2 font-bold text-slate-900 dark:text-slate-100">How to play</h2>
        {rules}
      </div>

      <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">{children}</div>
    </div>
  )
}

/** The top row of a game in progress: back link, the "? How to play" dialog, and a short description of the game being played. */
export function PlayHeader({ menu, onExit, helpTitle, demo, onHelpChange, info }: { menu: string; onExit: () => void; helpTitle: string; demo: ReactNode; onHelpChange: (open: boolean) => void; info: string }) {
  return (
    <div className="flex items-center justify-between">
      <button onClick={onExit} className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
        ← {menu} menu
      </button>
      <span className="flex items-center gap-3">
        <HowToPlay title={helpTitle} onOpenChange={onHelpChange}>
          {demo}
        </HowToPlay>
        <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">{info}</span>
      </span>
    </div>
  )
}

export function Pill({ children, mono }: { children: ReactNode; mono?: boolean }) {
  return <span className={`rounded-full bg-white px-3 py-1 font-semibold text-slate-700 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700 ${mono ? 'font-mono' : ''}`}>{children}</span>
}

/** The card shown when a game ends (solved, or gave up / lost). */
export function ResultCard({ tone, title, detail, extra, buttons }: { tone: 'win' | 'neutral'; title: string; detail?: string; extra?: string; buttons: { label: string; onClick: () => void; primary?: boolean }[] }) {
  return (
    <div className={`mt-5 rounded-3xl p-6 text-center ring-1 ${tone === 'win' ? 'bg-emerald-50 ring-emerald-200 dark:bg-emerald-500/10 dark:ring-emerald-500/30' : 'bg-slate-50 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700'}`}>
      <p className={`text-2xl font-extrabold ${tone === 'win' ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-700 dark:text-slate-200'}`}>{title}</p>
      {detail && <p className="mt-1 text-slate-600 dark:text-slate-300">{detail}</p>}
      {extra && <p className="mt-1 text-sm font-semibold text-amber-600 dark:text-amber-400">{extra}</p>}
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {buttons.map((b) => (
          <button
            key={b.label}
            onClick={b.onClick}
            className={b.primary ? 'rounded-2xl bg-indigo-600 px-6 py-2.5 font-bold text-white hover:bg-indigo-700' : 'rounded-2xl bg-white px-6 py-2.5 font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700'}
          >
            {b.label}
          </button>
        ))}
      </div>
    </div>
  )
}
