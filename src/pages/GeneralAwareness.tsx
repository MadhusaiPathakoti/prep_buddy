import { Link } from 'react-router-dom'
import { BOOKS, basePath } from '../lib/awareness/books'

export default function GeneralAwareness() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← All modules
      </Link>
      <div className="mb-8 mt-2">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">General Awareness</h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">Pick a subject to read, revise and quiz yourself on.</p>
      </div>

      <Link
        to="/general-awareness/india-map"
        className="group mb-5 flex items-center gap-5 overflow-hidden rounded-3xl bg-gradient-to-br from-orange-500 via-rose-500 to-emerald-600 p-6 text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg"
      >
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-3xl ring-1 ring-white/30">🗺️</div>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-bold uppercase tracking-widest text-white/80">New game</div>
          <h2 className="text-xl font-extrabold">India Map Quiz</h2>
          <p className="mt-1 text-sm text-white/90">
            “Where is the oldest national park of India?” — click the state on the map. Learn Ramsar sites, UNESCO sites, parks, dances, dams and more state by state first.
          </p>
        </div>
        <span className="hidden font-semibold transition group-hover:translate-x-0.5 sm:block">Play →</span>
      </Link>

      <div className="grid gap-5 sm:grid-cols-2">
        {BOOKS.map((b) => (
          <Link
            key={b.id}
            to={basePath(b)}
            className="group rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700 transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 text-2xl">{b.icon}</div>
            <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-slate-100">{b.name}</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{b.blurb}</p>
            <div className="mt-4 flex items-center justify-between text-sm">
              <span className="font-medium text-slate-400 dark:text-slate-500">{b.chapters.length} {b.unit?.many ?? 'chapters'} · book · question bank · {b.guessGame ? 'games' : 'quiz'}</span>
              <span className="font-semibold text-indigo-600 dark:text-indigo-400 transition group-hover:translate-x-0.5">Open →</span>
            </div>
          </Link>
        ))}

        <Link
          to="/general-awareness/previous-years"
          className="group rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700 transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 dark:bg-amber-500/10 text-2xl">📝</div>
          <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-slate-100">Previous Year Questions</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">GA, banking and financial awareness asked in SBI, IBPS and RRB PO &amp; Clerk Mains. Filter by exam and year, star, mark learnt, and revise by freshness.</p>
          <div className="mt-4 flex items-center justify-between text-sm">
            <span className="font-medium text-slate-400 dark:text-slate-500">6 exams · 2016–2026 · revise</span>
            <span className="font-semibold text-indigo-600 dark:text-indigo-400 transition group-hover:translate-x-0.5">Open →</span>
          </div>
        </Link>

        <Link
          to="/general-awareness/current-affairs"
          className="group rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700 transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 dark:bg-rose-500/10 text-2xl">📰</div>
          <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-slate-100">Current Affairs</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Upload each day's current-affairs PDF: notes by section with the infographics, mark them learnt, and play four games on one day or all your learnt PDFs.</p>
          <div className="mt-4 flex items-center justify-between text-sm">
            <span className="font-medium text-slate-400 dark:text-slate-500">daily PDF · notes · 4 games</span>
            <span className="font-semibold text-indigo-600 dark:text-indigo-400 transition group-hover:translate-x-0.5">Open →</span>
          </div>
        </Link>
      </div>
    </div>
  )
}
