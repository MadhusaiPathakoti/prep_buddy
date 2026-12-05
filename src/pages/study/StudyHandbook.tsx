import { Link } from 'react-router-dom'
import StudyBlocks from '../../study/StudyBlocks'
import { MATH_SECTIONS } from '../../study/math'

/** Every Math chapter on one page, with print styles, so the browser's "Save as PDF" produces the handbook. */
export default function StudyHandbook() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 print:max-w-none print:py-0">
      <div className="flex items-center justify-between gap-3 print:hidden">
        <Link to="/study/math" className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
          ← Math study guides
        </Link>
        <button onClick={() => window.print()} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500">
          Print / save as PDF
        </button>
      </div>

      <h1 className="mt-4 text-4xl font-extrabold text-slate-900 dark:text-slate-100">Speed Math & Quantitative Aptitude Essentials</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">
        A fast-calculation handbook for SBI PO, IBPS, RBI Grade B, SSC and CAT: tables, squares and cubes, fractions, Vedic tricks, Pythagorean triplets, and the formulas of every quant topic.
      </p>
      <p className="mt-2 text-sm text-slate-400 dark:text-slate-500 print:hidden">In the print dialog choose “Save as PDF”, and switch on “Background graphics” for the best result.</p>

      <h2 className="mt-8 text-sm font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Contents</h2>
      <ol className="mt-2 list-decimal space-y-0.5 pl-5 text-sm text-slate-700 dark:text-slate-300 columns-1 sm:columns-2">
        {MATH_SECTIONS.flatMap((s) => s.docs).map((d) => (
          <li key={d.id}>{d.title}</li>
        ))}
      </ol>

      {MATH_SECTIONS.map((s) =>
        s.docs.map((d) => (
          <section key={d.id} className="mt-14 break-before-page print:mt-0">
            <div className="text-xs font-bold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">{s.title}</div>
            <h2 className="mt-1 text-3xl font-extrabold text-slate-900 dark:text-slate-100">{d.title}</h2>
            <p className="mt-1 text-slate-500 dark:text-slate-400">{d.summary}</p>
            <StudyBlocks blocks={d.blocks} />
          </section>
        )),
      )}
    </div>
  )
}
