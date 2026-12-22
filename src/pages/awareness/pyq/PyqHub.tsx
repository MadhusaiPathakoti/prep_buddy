import { Link } from 'react-router-dom'
import { BankStatus } from '../../../components/awareness/exam/ExamUi'
import { EXAM_TOPICS } from '../../../lib/awareness/examBank'
import { isPyq, listPapers, paperOf, PYQ_EXAMS, PYQ_PATH } from '../../../lib/awareness/pyq'
import { THEMES } from '../../../lib/awareness/theme'
import { useExamBank, useExamMarks } from '../../../lib/awareness/useExamBank'
import { isFavoritedWithin } from '../../../lib/favorites'

const tile = 'rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 transition hover:shadow-md dark:bg-slate-800 dark:ring-slate-700'

export default function PyqHub() {
  const { bank, error } = useExamBank()
  const { favorites, learned } = useExamMarks()
  const back = (
    <Link to="/general-awareness/banking" className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
      ← Banking Awareness
    </Link>
  )
  if (!bank) return <BankStatus error={error}>{back}</BankStatus>

  const all = bank.filter(isPyq)
  const papers = listPapers(all)
  const favCount = all.filter((q) => favorites.has(q.id)).length
  const recentFav = all.filter((q) => isFavoritedWithin(favorites, q.id, 5)).length
  const learntCount = all.filter((q) => learned[q.id]).length
  const years = [...new Set(papers.map((p) => p.paper.year))]

  const cards = [
    { to: `${PYQ_PATH}/browse`, icon: '📖', title: 'Browse and learn', text: 'Every question with its exam and year. Reveal answers, mark learnt, star for later.', cta: 'Open →' },
    { to: `${PYQ_PATH}/play`, icon: '🎮', title: 'Play a quiz', text: 'Pick an exam, a year or a topic, or only your favourites or learnt questions. Optional clock.', cta: 'Play →' },
    { to: `${PYQ_PATH}/play?show=fav&days=5`, icon: '⭐', title: 'Favourites of the last 5 days', text: 'A quick quiz on what you starred recently.', cta: `${recentFav} starred →` },
    { to: `${PYQ_PATH}/browse?show=fav`, icon: '★', title: 'All favourites', text: 'The past questions you starred, newest first.', cta: `${favCount} starred →` },
    { to: `${PYQ_PATH}/browse?show=learnt`, icon: '✅', title: 'Learnt questions', text: 'What you have marked as learnt, newest first.', cta: `${learntCount} learnt →` },
    { to: `${PYQ_PATH}/browse?show=new`, icon: '🆕', title: 'Not learnt yet', text: 'Only the questions you still have to learn.', cta: `${all.length - learntCount} left →` },
  ]

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      {back}
      <div className="mt-2 rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 p-6 text-white shadow-lg sm:p-8">
        <div className="text-xs font-bold uppercase tracking-widest text-white/80">Banking Awareness</div>
        <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">Previous year questions</h1>
        <p className="mt-2 max-w-xl text-white/90">
          General and banking awareness questions asked in SBI PO, SBI Clerk, IBPS PO, IBPS Clerk and IBPS RRB PO and Clerk Mains, {Math.min(...years)}–{Math.max(...years)}. Each question shows its exam and year.
        </p>
        <p className="mt-3 max-w-xl text-xs text-white/75">Recalled by students after each exam (memory-based), so wording may differ from the real paper. The Prelims of these exams have no awareness section.</p>
      </div>

      <div className="mb-8 mt-5 grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
        <Tally label="Questions" value={all.length.toLocaleString('en-IN')} />
        <Tally label="Papers" value={String(papers.length)} />
        <Tally label="★ Favourites" value={String(favCount)} />
        <Tally label="✓ Learnt" value={String(learntCount)} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {cards.map((c) => (
          <Link key={c.to} to={c.to} className="group rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-md dark:bg-slate-800 dark:ring-slate-700">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-2xl dark:bg-indigo-500/10">{c.icon}</div>
            <h2 className="mt-3 text-lg font-bold text-slate-900 dark:text-slate-100">{c.title}</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{c.text}</p>
            <div className="mt-3 text-sm font-semibold text-indigo-600 transition group-hover:translate-x-0.5 dark:text-indigo-400">{c.cta}</div>
          </Link>
        ))}
      </div>

      <h2 className="mb-3 mt-10 text-lg font-bold text-slate-900 dark:text-slate-100">By exam</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {PYQ_EXAMS.map((e) => {
          const qs = all.filter((q) => paperOf(q.exam)?.exam.id === e.id)
          const n = papers.filter((p) => p.paper.exam.id === e.id).length
          return (
            <Link key={e.id} to={`${PYQ_PATH}/browse?exam=${e.id}`} className={tile}>
              <Progress icon={e.icon} label={`${e.name} Mains`} sub={`${n} ${n === 1 ? 'paper' : 'papers'}`} done={qs.filter((q) => learned[q.id]).length} total={qs.length} theme="indigo" />
            </Link>
          )
        })}
      </div>

      <h2 className="mb-3 mt-10 text-lg font-bold text-slate-900 dark:text-slate-100">By year</h2>
      <div className="flex flex-wrap gap-2">
        {years.map((y) => (
          <Link key={y} to={`${PYQ_PATH}/browse?year=${y}`} className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200 transition hover:shadow-md dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700">
            {y} <span className="text-slate-400">({all.filter((q) => paperOf(q.exam)!.year === y).length})</span>
          </Link>
        ))}
      </div>

      {(['banking', 'general'] as const).map((group) => (
        <section key={group}>
          <h2 className="mb-3 mt-10 text-lg font-bold text-slate-900 dark:text-slate-100">{group === 'banking' ? 'Banking & finance topics asked' : 'General awareness topics asked'}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {EXAM_TOPICS.filter((t) => t.group === group).map((t) => {
              const qs = all.filter((q) => q.topic === t.id)
              return qs.length === 0 ? null : (
                <Link key={t.id} to={`${PYQ_PATH}/browse?topic=${t.id}`} className={tile}>
                  <Progress icon={t.icon} label={t.label} done={qs.filter((q) => learned[q.id]).length} total={qs.length} theme={t.theme} />
                </Link>
              )
            })}
          </div>
        </section>
      ))}

      <h2 className="mb-3 mt-10 text-lg font-bold text-slate-900 dark:text-slate-100">Every paper</h2>
      <div className="space-y-5">
        {PYQ_EXAMS.map((e) => {
          const list = papers.filter((p) => p.paper.exam.id === e.id)
          return list.length === 0 ? null : (
            <div key={e.id}>
              <h3 className="mb-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
                {e.icon} {e.name} Mains
              </h3>
              <div className="flex flex-wrap gap-2">
                {list.map(({ paper, count }) => (
                  <Link
                    key={paper.label}
                    to={`${PYQ_PATH}/browse?paper=${encodeURIComponent(paper.label)}`}
                    className="rounded-xl bg-white px-3 py-1.5 text-sm text-slate-700 shadow-sm ring-1 ring-slate-200 transition hover:shadow-md dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700"
                  >
                    {paper.when} <span className="text-slate-400">· {count}</span>
                  </Link>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function Progress({ icon, label, sub, done, total, theme }: { icon: string; label: string; sub?: string; done: number; total: number; theme: keyof typeof THEMES }) {
  const th = THEMES[theme]
  return (
    <>
      <div className="flex items-center gap-3">
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-lg ${th.soft}`}>{icon}</span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-slate-800 dark:text-slate-200">{label}</span>
          {sub && <span className="block text-xs text-slate-400 dark:text-slate-500">{sub}</span>}
        </span>
        <span className="text-xs tabular-nums text-slate-400 dark:text-slate-500">
          {done}/{total} learnt
        </span>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
        <div className={`h-full rounded-full ${th.solid}`} style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
      </div>
    </>
  )
}

function Tally({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white px-3 py-3 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
      <div className="text-lg font-bold text-indigo-600 dark:text-indigo-400">{value}</div>
      <div className="text-xs text-slate-500 dark:text-slate-400">{label}</div>
    </div>
  )
}
