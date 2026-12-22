import { Link } from 'react-router-dom'
import { getSummary } from '../lib/storage'
import { MATH_SECTIONS, sectionPath } from '../lib/mathGames'

export default function Maths() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← All modules
      </Link>
      <div className="mb-8 mt-2">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">Maths</h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">
          Speed Math: build calculation speed and accuracy, from basic drills to the shortcuts that let you work in your head. Pick a section to see its games.
        </p>
      </div>

      <Link
        to="/study/math"
        className="group mb-4 flex items-center gap-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-md dark:bg-slate-800 dark:ring-slate-700"
      >
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-xl dark:bg-indigo-500/10">📖</div>
        <div className="min-w-0 flex-1">
          <h2 className="font-bold text-slate-900 dark:text-slate-100">Study the formulae first</h2>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">Tables, squares, fractions, Vedic tricks, Pythagorean triplets and every topic's shortcuts, with worked examples.</p>
        </div>
        <span className="shrink-0 text-sm font-semibold text-indigo-600 transition group-hover:translate-x-0.5 dark:text-indigo-400">Study →</span>
      </Link>

      <Link
        to="/maths/pyq"
        className="group mb-4 flex items-center gap-4 rounded-3xl bg-emerald-600 p-6 text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-md"
      >
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-2xl">🗂️</div>
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-bold">Previous Year Questions</h2>
          <p className="mt-1 text-sm text-emerald-50">
            SBI, IBPS and RRB PO &amp; Clerk quant papers, Prelims and Mains, by exam and year. Solve, mark learnt, star and revise.
          </p>
        </div>
        <span className="shrink-0 text-sm font-semibold transition group-hover:translate-x-0.5">Open →</span>
      </Link>

      <Link
        to="/quant/bank"
        className="group mb-8 flex items-center gap-4 rounded-3xl bg-indigo-600 p-6 text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-indigo-700 hover:shadow-md"
      >
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-2xl">📚</div>
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-bold">Quant Question Bank</h2>
          <p className="mt-1 text-sm text-indigo-100">
            Thousands of SBI/IBPS-style questions you can filter by topic, difficulty and exam. Every answer comes with a step-by-step solution and the exam shortcut.
          </p>
        </div>
        <span className="shrink-0 text-sm font-semibold transition group-hover:translate-x-0.5">Browse →</span>
      </Link>

      <div className="grid gap-5 sm:grid-cols-2">
        {MATH_SECTIONS.map((section) => {
          const scored = section.games.filter((g) => g.stats !== false)
          const tried = scored.filter((g) => getSummary(g.id).sessionsPlayed > 0).length
          return (
            <Link
              key={section.id}
              to={sectionPath(section.id)}
              className="group flex flex-col rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700 transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex h-12 min-w-12 w-fit items-center justify-center rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 px-3 text-2xl font-bold text-indigo-600 dark:text-indigo-400">{section.icon}</div>
              <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-slate-100">{section.title}</h2>
              <p className="mt-1 flex-1 text-sm text-slate-500 dark:text-slate-400">{section.blurb}</p>
              <div className="mt-4 flex items-center justify-between text-sm">
                <span className="font-medium text-slate-500 dark:text-slate-400">
                  {section.games.length} {section.games.length === 1 ? 'game' : 'games'}
                  {tried > 0 && <span className="text-emerald-600 dark:text-emerald-400"> · {tried} tried</span>}
                </span>
                <span className="font-semibold text-indigo-600 dark:text-indigo-400 transition group-hover:translate-x-0.5">Open →</span>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
