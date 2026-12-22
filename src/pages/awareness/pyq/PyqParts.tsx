import { Link } from 'react-router-dom'
import { chipClass } from '../../../components/awareness/exam/examStyles'
import { EXAM_TOPICS, type ExamQuestion } from '../../../lib/awareness/examBank'
import { listPapers, matchesFilter, paperOf, PYQ_EXAMS, PYQ_PATH, type PyqFilter } from '../../../lib/awareness/pyq'

export const selectClass = 'min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100'

export function BackToPyq() {
  return (
    <Link to={PYQ_PATH} className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
      ← Previous year questions
    </Link>
  )
}

/** The exam tag and the year tag of a question. */
export function PaperTags({ label }: { label?: string }) {
  const p = paperOf(label)
  if (!p) return null
  return (
    <>
      <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
        <span aria-hidden="true">{p.exam.icon}</span> {p.exam.name} {p.stage}
      </span>
      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">📅 {p.when}</span>
    </>
  )
}

/**
 * Exam chips, then year, paper and topic menus. Each choice narrows the next: the years are those of the chosen exam, the
 * papers those of the chosen exam and year. Changing the exam or the year clears a paper that no longer fits.
 */
export function PyqFilterControls({ all, filter, onChange }: { all: readonly ExamQuestion[]; filter: PyqFilter; onChange: (f: PyqFilter) => void }) {
  const byExam = all.filter((q) => matchesFilter(q, { ...filter, year: '', paper: '', topic: '' }))
  const years = [...new Set(byExam.map((q) => paperOf(q.exam)!.year))].sort((a, b) => b - a)
  const papers = listPapers(all.filter((q) => matchesFilter(q, { ...filter, paper: '', topic: '' })))
  const count = (exam: string) => all.filter((q) => matchesFilter(q, { ...filter, exam, year: '', paper: '' })).length
  const set = (patch: Partial<PyqFilter>) => {
    const next = { ...filter, ...patch }
    const p = paperOf(next.paper)
    if (p && ((next.exam && p.exam.id !== next.exam) || (next.year && String(p.year) !== next.year))) next.paper = ''
    onChange(next)
  }
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Exam">
        <button onClick={() => set({ exam: '' })} aria-pressed={!filter.exam} className={chipClass(!filter.exam)}>
          All exams
        </button>
        {PYQ_EXAMS.map((e) => (
          <button key={e.id} onClick={() => set({ exam: filter.exam === e.id ? '' : e.id })} aria-pressed={filter.exam === e.id} className={chipClass(filter.exam === e.id)}>
            <span aria-hidden="true">{e.icon}</span> {e.short} <span className="opacity-70">({count(e.id)})</span>
          </button>
        ))}
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <select value={filter.year} onChange={(e) => set({ year: e.target.value })} aria-label="Year" className={selectClass}>
          <option value="">All years</option>
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
        <select value={filter.paper} onChange={(e) => set({ paper: e.target.value })} aria-label="Paper" className={selectClass}>
          <option value="">All papers</option>
          {papers.map(({ paper, count }) => (
            <option key={paper.label} value={paper.label}>
              {paper.label} ({count})
            </option>
          ))}
        </select>
        <select value={filter.topic} onChange={(e) => set({ topic: e.target.value })} aria-label="Topic" className={selectClass}>
          <option value="">All topics</option>
          <option value="banking">All banking &amp; finance</option>
          <option value="general">All general awareness</option>
          {EXAM_TOPICS.map((t) => (
            <option key={t.id} value={t.id}>
              {t.icon} {t.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}
