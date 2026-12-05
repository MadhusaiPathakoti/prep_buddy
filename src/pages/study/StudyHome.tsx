import { Link } from 'react-router-dom'
import { ALL_MATH_DOCS } from '../../study/math'
import { ALL_REASONING_DOCS } from '../../study/reasoning'

const STEPS = [
  { n: '1', title: 'Learn', text: 'Open a chapter or a game guide and read the formulas, shortcuts and worked examples.' },
  { n: '2', title: 'Practise', text: 'Every page links to the games and drills that train exactly that skill.' },
  { n: '3', title: 'Revise', text: 'Come back before a mock: the same pages double as a quick revision sheet, and the Math handbook can be saved as a PDF.' },
]

export default function StudyHome() {
  const cards = [
    {
      to: '/study/math',
      icon: '📐',
      title: 'Math',
      text: 'The Quant Formulae Book: multiplication tables, squares and cubes, fractions as percentages, Vedic tricks, Pythagorean triplets, and formulas and shortcuts for every quant topic.',
      meta: `${ALL_MATH_DOCS.length} chapters`,
    },
    {
      to: '/study/reasoning',
      icon: '🧩',
      title: 'Reasoning',
      text: 'One guide per Reasoning game: how it works, every shortcut and trap, and worked examples for each question type.',
      meta: `${ALL_REASONING_DOCS.length} game guides`,
    },
  ]
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/" className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
        ← All modules
      </Link>
      <div className="mb-8 mt-2">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">Study Center</h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">Learn the formulas and shortcuts first, then go and practise them in the games.</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {cards.map((c) => (
          <Link
            key={c.to}
            to={c.to}
            className="group rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-md dark:bg-slate-800 dark:ring-slate-700"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-2xl dark:bg-indigo-500/10">{c.icon}</div>
            <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-slate-100">{c.title}</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{c.text}</p>
            <div className="mt-4 flex items-center justify-between text-sm">
              <span className="font-medium text-slate-400 dark:text-slate-500">{c.meta}</span>
              <span className="font-semibold text-indigo-600 transition group-hover:translate-x-0.5 dark:text-indigo-400">Open →</span>
            </div>
          </Link>
        ))}
      </div>

      <h2 className="mt-12 text-sm font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">How to use it</h2>
      <ol className="mt-3 grid gap-3 sm:grid-cols-3">
        {STEPS.map((s) => (
          <li key={s.n} className="rounded-2xl bg-white p-4 ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-xs text-white">{s.n}</span>
              {s.title}
            </div>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">{s.text}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}
