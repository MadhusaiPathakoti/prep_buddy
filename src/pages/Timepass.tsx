import { Link } from 'react-router-dom'
import { TIMEPASS_GAMES } from '../lib/timepass/games'
import { getSolvedCount } from '../lib/timepass/sudokuStore'

export default function Timepass() {
  const sudokuSolved = getSolvedCount()
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← All modules
      </Link>
      <div className="mb-8 mt-2">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">Timepass</h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">
          Not in the mood to study? Play a puzzle instead. These games are just for fun, and they quietly sharpen the same logic and number sense the exams test.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {TIMEPASS_GAMES.map((g) => (
          <Link
            key={g.id}
            to={g.to}
            className="group rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700 transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-center gap-2">
              <div className="flex h-12 min-w-12 items-center justify-center rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 px-2 text-2xl">{g.icon}</div>
              <span className="rounded-full bg-slate-100 dark:bg-slate-700 px-2.5 py-0.5 text-xs font-medium text-slate-500 dark:text-slate-300">{g.skill}</span>
            </div>
            <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-slate-100">{g.title}</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{g.description}</p>
            <div className="mt-4 flex items-center justify-between text-sm">
              {g.id === 'sudoku' && sudokuSolved > 0 ? (
                <span className="font-medium text-emerald-600 dark:text-emerald-400">{sudokuSolved} solved</span>
              ) : (
                <span className="font-medium text-slate-400 dark:text-slate-500">Not played yet</span>
              )}
              <span className="font-semibold text-indigo-600 dark:text-indigo-400 group-hover:translate-x-0.5 transition">Play →</span>
            </div>
          </Link>
        ))}

        <div className="rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-700 p-6 text-slate-400 dark:text-slate-500">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 dark:bg-slate-800 text-2xl">🚧</div>
          <h2 className="mt-4 text-xl font-bold text-slate-400 dark:text-slate-500">More games</h2>
          <p className="mt-1 text-sm">KenKen, Make 24, Mastermind and more are on the way.</p>
        </div>
      </div>
    </div>
  )
}
