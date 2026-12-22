// /reasoning/pyq — the Reasoning Previous Year Questions bank: filter by exam, year, stage, topic and by the learner's own
// marks (favourites, learnt, got wrong), read any question with its answer and step-by-step solution, or start a practice
// round on exactly the filtered questions.
import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { applyFilters, filtersToParams, loadAll, parseFilters, SHOW_FILTERS, type RPyqFilters } from '../../lib/reasoningPyq/store'
import { RPYQ_EXAMS, RPYQ_TOPICS, type RPyqQuestion } from '../../lib/reasoningPyq/types'
import { useMarks } from '../../lib/reasoningPyq/useMarks'
import { MarkButtons, PaperTags, Passage, QuestionText, Solution } from './PyqParts'

const PAGE = 25
const LETTERS = 'ABCDE'

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={
        'rounded-full border px-3 py-1 text-sm font-medium transition ' +
        (on
          ? 'border-indigo-600 bg-indigo-600 text-white'
          : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-400 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300')
      }
    >
      {children}
    </button>
  )
}

const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v])

/** One question inside the list: collapsed to a line, or opened with options, answer and solution. */
function BankQuestion({ q, index }: { q: RPyqQuestion; index: number }) {
  const marks = useMarks()
  const [open, setOpen] = useState(false)
  const [reveal, setReveal] = useState(false)
  const st = marks.stats[q.id]
  return (
    <div className="border-t border-slate-100 first:border-t-0 dark:border-slate-700">
      <div
        role="button"
        tabIndex={0}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setOpen((o) => !o))}
        className="flex cursor-pointer items-start gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700/40"
      >
        <span className="mt-0.5 w-6 shrink-0 text-right text-xs font-bold text-slate-400">{index}.</span>
        <div className="min-w-0 flex-1">
          <p className={'text-sm text-slate-800 dark:text-slate-200 ' + (open ? '' : 'line-clamp-2')}>{q.q.replace(/\n/g, ' · ')}</p>
          {st && (
            <p className="mt-0.5 text-xs text-slate-400">
              {st.last ? <span className="text-emerald-600 dark:text-emerald-400">Last try: right</span> : <span className="text-rose-500">Last try: wrong</span>}
              {' · '}
              {st.right} right, {st.wrong} wrong
            </p>
          )}
        </div>
        <MarkButtons q={q} marks={marks} compact />
      </div>
      {open && (
        <div className="space-y-3 px-4 pb-4 pl-13">
          <QuestionText text={q.q} />
          <ol className="space-y-1.5">
            {q.options.map((o, i) => (
              <li
                key={i}
                className={
                  'rounded-lg border px-3 py-2 text-sm ' +
                  (reveal && i === q.answer
                    ? 'border-emerald-500 bg-emerald-50 font-semibold text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-100'
                    : 'border-slate-200 text-slate-700 dark:border-slate-600 dark:text-slate-300')
                }
              >
                <span className="mr-2 font-bold text-slate-400">{LETTERS[i]}.</span>
                {o}
              </li>
            ))}
          </ol>
          {reveal ? (
            <Solution q={q} />
          ) : (
            <button type="button" onClick={() => setReveal(true)} className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
              Show answer & solution
            </button>
          )}
        </div>
      )}
    </div>
  )
}

interface Group {
  key: string
  passage?: string
  items: { q: RPyqQuestion; n: number }[]
}

function GroupCard({ g }: { g: Group }) {
  const [showPassage, setShowPassage] = useState(false)
  const first = g.items[0].q
  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-2.5 dark:border-slate-700">
        <PaperTags q={first} />
        {g.passage && (
          <button type="button" onClick={() => setShowPassage((s) => !s)} className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
            {showPassage ? 'Hide directions' : `Show directions · ${g.items.length} question${g.items.length > 1 ? 's' : ''}`}
          </button>
        )}
      </div>
      {g.passage && showPassage && (
        <div className="px-4 pt-3">
          <Passage text={g.passage} />
        </div>
      )}
      {g.items.map(({ q, n }) => (
        <BankQuestion key={q.id} q={q} index={n} />
      ))}
    </div>
  )
}

export default function PyqBank() {
  const [params, setParams] = useSearchParams()
  const filters = useMemo(() => parseFilters(params), [params])
  const marks = useMarks()
  const [all, setAll] = useState<RPyqQuestion[] | null>(null)
  const [error, setError] = useState(false)
  const pageKey = params.toString()
  const [paging, setPaging] = useState({ key: pageKey, n: 1 })
  const pages = paging.key === pageKey ? paging.n : 1

  useEffect(() => {
    loadAll().then(setAll, () => setError(true))
  }, [])

  const set = (patch: Partial<RPyqFilters>) => setParams(filtersToParams({ ...filters, ...patch }), { replace: true })

  const years = useMemo(() => [...new Set((all ?? []).map((q) => q.year))].sort((a, b) => b - a), [all])
  const shown = useMemo(() => (all ? applyFilters(all, filters, marks) : []), [all, filters, marks])
  const groups = useMemo(() => {
    const out: Group[] = []
    const byKey = new Map<string, Group>()
    shown.forEach((q, i) => {
      const key = q.set ?? q.id
      let g = byKey.get(key)
      if (!g) {
        g = { key, passage: q.passage, items: [] }
        byKey.set(key, g)
        out.push(g)
      }
      g.items.push({ q, n: i + 1 })
    })
    return out
  }, [shown])

  const total = all?.length ?? 0
  const learntCount = all ? all.filter((q) => marks.learnt[q.id]).length : 0
  const favCount = all ? all.filter((q) => marks.favourites.has(q.id)).length : 0
  const wrongCount = all ? all.filter((q) => (marks.stats[q.id]?.wrong ?? 0) > 0).length : 0
  const practiceQs = filtersToParams(filters).toString()
  const anyFilter = filters.exams.length || filters.years.length || filters.stage || filters.topics.length || filters.show !== 'all'

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Link to="/reasoning" className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
        ← Reasoning
      </Link>
      <div className="mt-2">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">Previous Year Questions</h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">
          Reasoning questions in the pattern of SBI, IBPS and IBPS RRB PO &amp; Clerk papers (Prelims and Mains), tagged by exam and year. Filter, practise, star the
          tricky ones and mark the ones you have learnt — then come back to revise them.
        </p>
        <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
          Memory-based questions, written fresh in each paper&apos;s pattern — not official question papers. Every answer key is re-checked by the build.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'In the bank', value: total, to: { show: 'all' as const } },
          { label: '✓ Learnt', value: learntCount, to: { show: 'learnt' as const } },
          { label: '★ Favourites', value: favCount, to: { show: 'favourites' as const } },
          { label: '✗ Got wrong', value: wrongCount, to: { show: 'wrong' as const } },
        ].map((s) => (
          <button
            key={s.label}
            type="button"
            onClick={() => set(s.to)}
            className="rounded-2xl bg-white p-4 text-left shadow-sm ring-1 ring-slate-200 transition hover:ring-indigo-400 dark:bg-slate-800 dark:ring-slate-700"
          >
            <div className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">{all ? s.value : '…'}</div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">{s.label}</div>
          </button>
        ))}
      </div>

      <div className="mt-6 space-y-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
        <div>
          <div className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">Exam</div>
          <div className="flex flex-wrap gap-2">
            {RPYQ_EXAMS.map((e) => (
              <Chip key={e.id} on={filters.exams.includes(e.id)} onClick={() => set({ exams: toggle(filters.exams, e.id) })}>
                {e.icon} {e.short}
              </Chip>
            ))}
          </div>
        </div>
        <div>
          <div className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">Year</div>
          <div className="flex flex-wrap gap-2">
            {years.map((y) => (
              <Chip key={y} on={filters.years.includes(y)} onClick={() => set({ years: toggle(filters.years, y) })}>
                {y}
              </Chip>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-6">
          <div>
            <div className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">Stage</div>
            <div className="flex gap-2">
              <Chip on={!filters.stage} onClick={() => set({ stage: null })}>
                Both
              </Chip>
              <Chip on={filters.stage === 'prelims'} onClick={() => set({ stage: 'prelims' })}>
                Prelims
              </Chip>
              <Chip on={filters.stage === 'mains'} onClick={() => set({ stage: 'mains' })}>
                Mains
              </Chip>
            </div>
          </div>
          <label className="block min-w-56 flex-1">
            <div className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">Topic</div>
            <select
              value={filters.topics[0] ?? ''}
              onChange={(e) => set({ topics: e.target.value ? [e.target.value] : [] })}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="">All topics</option>
              {RPYQ_TOPICS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div>
          <div className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">Show</div>
          <div className="flex flex-wrap gap-2">
            {SHOW_FILTERS.map((s) => (
              <Chip key={s.id} on={filters.show === s.id} onClick={() => set({ show: s.id })}>
                {s.label}
              </Chip>
            ))}
          </div>
        </div>
        {anyFilter ? (
          <button type="button" onClick={() => setParams(new URLSearchParams(), { replace: true })} className="text-sm font-semibold text-slate-500 hover:underline">
            Clear filters
          </button>
        ) : null}
      </div>

      <div className="sticky top-0 z-10 -mx-4 mt-6 flex flex-wrap items-center justify-between gap-3 bg-slate-50/90 px-4 py-3 backdrop-blur dark:bg-slate-900/90">
        <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">
          {all ? `${shown.length} question${shown.length === 1 ? '' : 's'}` : 'Loading…'}
        </span>
        <div className="flex flex-wrap gap-2">
          <Link
            to={`/reasoning/pyq/practice?${practiceQs}`}
            aria-disabled={!shown.length}
            className={'rounded-xl px-4 py-2 text-sm font-semibold text-white ' + (shown.length ? 'bg-indigo-600 hover:bg-indigo-700' : 'pointer-events-none bg-slate-300 dark:bg-slate-700')}
          >
            ▶ Practise in order
          </Link>
          <Link
            to={`/reasoning/pyq/practice?${practiceQs}${practiceQs ? '&' : ''}shuffle=1`}
            aria-disabled={!shown.length}
            className={
              'rounded-xl border px-4 py-2 text-sm font-semibold ' +
              (shown.length ? 'border-indigo-600 text-indigo-600 hover:bg-indigo-50 dark:text-indigo-300 dark:hover:bg-indigo-500/10' : 'pointer-events-none border-slate-300 text-slate-400')
            }
          >
            🔀 Shuffle
          </Link>
        </div>
      </div>

      {error && <p className="mt-6 text-rose-600">Could not load the questions. Check your connection and reload.</p>}
      {all && !shown.length && (
        <div className="mt-6 rounded-2xl bg-white p-8 text-center text-slate-500 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:ring-slate-700">
          {filters.show === 'favourites'
            ? 'No favourites here yet — tap ☆ on a question to save it for revision.'
            : filters.show === 'learnt'
              ? 'Nothing marked as learnt here yet — tap ○ on a question once you know it.'
              : filters.show === 'wrong'
                ? 'No wrong answers here — practise a round first.'
                : 'No questions match these filters.'}
        </div>
      )}
      <div className="mt-3 space-y-4">
        {groups.slice(0, pages * PAGE).map((g) => (
          <GroupCard key={g.key} g={g} />
        ))}
      </div>
      {groups.length > pages * PAGE && (
        <div className="mt-6 text-center">
          <button type="button" onClick={() => setPaging({ key: pageKey, n: pages + 1 })} className="rounded-xl border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-600 hover:bg-white dark:border-slate-600 dark:text-slate-300">
            Show more
          </button>
        </div>
      )}
    </div>
  )
}
