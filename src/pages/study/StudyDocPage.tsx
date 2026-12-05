import { Link, useParams } from 'react-router-dom'
import StudyBlocks from '../../study/StudyBlocks'
import { headingId } from '../../study/headingId'
import { ALL_MATH_DOCS, mathDocById } from '../../study/math'
import { ALL_REASONING_DOCS, reasoningDocById } from '../../study/reasoning'
import NotFound from '../NotFound'

/** One Study Center page: a Math chapter or a Reasoning game guide. */
export default function StudyDocPage({ kind }: { kind: 'math' | 'reasoning' }) {
  const { id = '' } = useParams()
  const all = kind === 'math' ? ALL_MATH_DOCS : ALL_REASONING_DOCS
  const doc = kind === 'math' ? mathDocById(id) : reasoningDocById(id)
  if (!doc) return <NotFound />

  const index = all.findIndex((d) => d.id === doc.id)
  const prev = all[index - 1]
  const next = all[index + 1]
  const headings = doc.blocks.flatMap((b) => (b.t === 'heading' ? [b.text] : []))
  const label = kind === 'math' ? 'Math' : 'Reasoning'

  function jump(text: string) {
    document.getElementById(headingId(text))?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 print:max-w-none print:py-0">
      <div className="flex items-center justify-between gap-3 print:hidden">
        <Link to={`/study/${kind}`} className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
          ← {label} study guides
        </Link>
        <button
          onClick={() => window.print()}
          className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300"
        >
          Print / save as PDF
        </button>
      </div>

      <h1 className="mt-3 text-3xl font-extrabold text-slate-900 dark:text-slate-100">{doc.title}</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">{doc.summary}</p>

      {doc.practice && doc.practice.length > 0 && (
        <div className="mt-4 rounded-2xl bg-indigo-50 p-4 ring-1 ring-indigo-100 dark:bg-indigo-500/10 dark:ring-indigo-500/20 print:hidden">
          <div className="text-xs font-bold uppercase tracking-wide text-indigo-700 dark:text-indigo-300">Practise this</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {doc.practice.map((p) => (
              <Link key={p.to + p.label} to={p.to} className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-indigo-500">
                {p.label} →
              </Link>
            ))}
          </div>
        </div>
      )}

      {headings.length > 2 && (
        <div className="mt-5 print:hidden">
          <div className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">On this page</div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {headings.map((h) => (
              <button
                key={h}
                onClick={() => jump(h)}
                className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-600 ring-1 ring-slate-200 transition hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700"
              >
                {h}
              </button>
            ))}
          </div>
        </div>
      )}

      <StudyBlocks blocks={doc.blocks} />

      {doc.practice && doc.practice.length > 0 && (
        <div className="mt-10 rounded-2xl bg-indigo-50 p-4 ring-1 ring-indigo-100 dark:bg-indigo-500/10 dark:ring-indigo-500/20 print:hidden">
          <div className="font-semibold text-indigo-900 dark:text-indigo-200">Now put it to work</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {doc.practice.map((p) => (
              <Link key={p.to + p.label} to={p.to} className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-indigo-500">
                {p.label} →
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="mt-8 flex justify-between gap-3 text-sm print:hidden">
        {prev ? (
          <Link to={`/study/${kind}/${prev.id}`} className="rounded-xl bg-white px-4 py-2 font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700">
            ← {prev.title}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link to={`/study/${kind}/${next.id}`} className="rounded-xl bg-white px-4 py-2 text-right font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700">
            {next.title} →
          </Link>
        )}
      </div>
    </div>
  )
}
