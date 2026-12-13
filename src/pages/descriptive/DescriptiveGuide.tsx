import { Link } from 'react-router-dom'
import StudyBlocks from '../../study/StudyBlocks'
import { headingId } from '../../study/headingId'
import { DW_GUIDE } from '../../data/descriptive/guide'

export default function DescriptiveGuide() {
  const headings = DW_GUIDE.flatMap((b) => (b.t === 'heading' ? [b.text] : []))
  const jump = (text: string) => document.getElementById(headingId(text))?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 print:max-w-none print:py-0">
      <div className="flex items-center justify-between gap-3 print:hidden">
        <Link to="/english/descriptive" className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
          ← Descriptive Writing
        </Link>
        <button
          onClick={() => window.print()}
          className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300"
        >
          Print / save as PDF
        </button>
      </div>
      <h1 className="mt-3 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Descriptive Writing: Prep Guide</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">
        Everything you need for the SBI PO Mains descriptive test: the pattern, how it is marked, formats and frames for every task, and
        a plan to get exam-ready.
      </p>

      <nav className="mt-6 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200 dark:bg-slate-800/60 dark:ring-slate-700 print:hidden">
        <div className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">On this page</div>
        <div className="flex flex-wrap gap-x-4 gap-y-1.5">
          {headings.map((h) => (
            <button key={h} onClick={() => jump(h)} className="text-sm text-indigo-600 hover:underline dark:text-indigo-400">
              {h}
            </button>
          ))}
        </div>
      </nav>

      <StudyBlocks blocks={DW_GUIDE} />

      <div className="mt-10 flex flex-wrap gap-3 print:hidden">
        <Link to="/english/descriptive/practice" className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
          Start practising →
        </Link>
        <Link
          to="/english/descriptive/pyq"
          className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200"
        >
          Previous year analysis
        </Link>
      </div>
    </div>
  )
}
