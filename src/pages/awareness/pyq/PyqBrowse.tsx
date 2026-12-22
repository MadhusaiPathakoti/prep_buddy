import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import FavoriteRecencyChips from '../../../components/FavoriteRecencyChips'
import ExamText from '../../../components/awareness/exam/ExamText'
import { BankStatus, Card, LearntToggle, TopicChip } from '../../../components/awareness/exam/ExamUi'
import { chipClass } from '../../../components/awareness/exam/examStyles'
import StarButton from '../../../components/awareness/StarButton'
import { isLearntWithin } from '../../../lib/awareness/examBank'
import { comparePapers, filterFromParams, filterQuery, isPyq, matchesFilter, paperOf, PYQ_PATH, type PyqFilter } from '../../../lib/awareness/pyq'
import { useExamBank, useExamMarks } from '../../../lib/awareness/useExamBank'
import { formatFavoritedDate, isFavoritedWithin } from '../../../lib/favorites'
import { BackToPyq, PaperTags, PyqFilterControls } from './PyqParts'

const PAGE = 20
const LETTERS = ['A', 'B', 'C', 'D', 'E']
const SHOW = [
  { id: '', label: 'All' },
  { id: 'fav', label: '★ Favourites' },
  { id: 'learnt', label: '✓ Learnt' },
  { id: 'new', label: 'Not learnt yet' },
]
const TITLES: Record<string, string> = { fav: 'Favourite past questions', learnt: 'Learnt past questions', new: 'Past questions to learn' }

export default function PyqBrowse() {
  const { bank, error } = useExamBank()
  const { favorites, learned, toggleFav, toggleLearnt } = useExamMarks()
  const [params, setParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const [showAnswers, setShowAnswers] = useState(false)
  const [revealed, setRevealed] = useState<ReadonlySet<string>>(new Set())
  const [limit, setLimit] = useState(PAGE)

  const filter = filterFromParams(params)
  const { exam, year, paper, topic } = filter
  const show = params.get('show') ?? ''
  const daysParam = Number(params.get('days'))
  const days = daysParam > 0 ? daysParam : null

  function update(f: PyqFilter, extra: Record<string, string | null> = {}) {
    setParams(new URLSearchParams(filterQuery(f, { show, days: days ? String(days) : null, ...extra })), { replace: true })
    setLimit(PAGE)
  }

  const all = useMemo(() => (bank ?? []).filter(isPyq), [bank])
  const filtered = useMemo(() => {
    const filter = { exam, year, paper, topic }
    const needle = search.trim().toLowerCase()
    const list = all.filter(
      (q) =>
        matchesFilter(q, filter) &&
        (show !== 'fav' || isFavoritedWithin(favorites, q.id, days)) &&
        (show !== 'learnt' || isLearntWithin(learned, q.id, days)) &&
        (show !== 'new' || !learned[q.id]) &&
        (!needle || `${q.q}\n${q.options.join('\n')}\n${q.explain}\n${q.exam}`.toLowerCase().includes(needle)),
    )
    if (show === 'fav') return list.sort((a, b) => (favorites.get(b.id) ?? '').localeCompare(favorites.get(a.id) ?? ''))
    if (show === 'learnt') return list.sort((a, b) => learned[b.id].localeCompare(learned[a.id]))
    return list.sort((a, b) => comparePapers(paperOf(a.exam)!, paperOf(b.exam)!))
  }, [all, exam, year, paper, topic, show, days, search, favorites, learned])

  if (!bank) return <BankStatus error={error}>{<BackToPyq />}</BankStatus>

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <BackToPyq />
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">{TITLES[show] ?? 'Browse and learn'}</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">Tap “Mark learnt” when you know a question, and ☆ to keep it for revision.</p>

      <Card className="mt-6 space-y-4">
        <input
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setLimit(PAGE)
          }}
          aria-label="Search questions"
          placeholder="Search questions, options, explanations or papers…"
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-400 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
        />
        <PyqFilterControls all={all} filter={filter} onChange={(f) => update(f)} />
        <div className="flex flex-wrap gap-2" role="group" aria-label="Show">
          {SHOW.map((s) => (
            <button key={s.id} onClick={() => update(filter, { show: s.id || null, days: s.id === 'fav' || s.id === 'learnt' ? (days ? String(days) : null) : null })} aria-pressed={show === s.id} className={chipClass(show === s.id)}>
              {s.label}
            </button>
          ))}
        </div>
        {(show === 'fav' || show === 'learnt') && (
          <div>
            <div className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">{show === 'fav' ? 'Favourited' : 'Learnt'} within</div>
            <FavoriteRecencyChips compact value={days} onChange={(d) => update(filter, { days: d ? String(d) : null })} />
          </div>
        )}
      </Card>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500 dark:text-slate-400">
        <span>
          {filtered.length.toLocaleString('en-IN')} {filtered.length === 1 ? 'question' : 'questions'}
          {filtered.length > 0 && (
            <>
              {' · '}
              <Link to={`${PYQ_PATH}/play${filterQuery(filter, { show, days: days ? String(days) : null })}`} className="font-semibold text-indigo-600 underline-offset-2 hover:underline dark:text-indigo-400">
                Play these →
              </Link>
            </>
          )}
        </span>
        <button onClick={() => setShowAnswers(!showAnswers)} aria-pressed={showAnswers} className={chipClass(showAnswers)}>
          {showAnswers ? 'Hide answers' : 'Show all answers'}
        </button>
      </div>

      <div className="mt-4 space-y-4">
        {filtered.slice(0, limit).map((q) => {
          const open = showAnswers || revealed.has(q.id)
          const favAt = favorites.get(q.id)
          return (
            <Card key={q.id}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <span className="flex flex-wrap gap-1.5">
                  <PaperTags label={q.exam} />
                  <TopicChip topic={q.topic} />
                </span>
                <span className="flex gap-2">
                  <LearntToggle on={!!learned[q.id]} onToggle={() => toggleLearnt(q.id)} />
                  <StarButton on={favorites.has(q.id)} onToggle={() => toggleFav(q.id)} />
                </span>
              </div>
              <ExamText text={q.q} className="mt-3 font-semibold leading-snug text-slate-900 dark:text-slate-100" />
              <ol className="mt-3 space-y-1.5">
                {q.options.map((o, i) => {
                  const right = open && i === q.answer
                  return (
                    <li
                      key={i}
                      className={`flex gap-3 rounded-xl border px-3 py-2 text-sm ${right ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-500/50 dark:bg-emerald-500/10 dark:text-emerald-200' : 'border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-300'}`}
                    >
                      <span className="font-bold text-slate-400 dark:text-slate-500">{LETTERS[i]}</span>
                      <span>{o}</span>
                      {right && <span className="ml-auto font-bold text-emerald-600 dark:text-emerald-400">✓</span>}
                    </li>
                  )
                })}
              </ol>
              {open ? (
                q.explain && <ExamText text={q.explain} className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-sm leading-relaxed text-slate-600 dark:bg-slate-900/40 dark:text-slate-300" />
              ) : (
                <button onClick={() => setRevealed(new Set(revealed).add(q.id))} className="mt-3 text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
                  Show answer
                </button>
              )}
              {(favAt || learned[q.id]) && (
                <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">
                  {favAt && `★ starred ${formatFavoritedDate(favAt)}`}
                  {favAt && learned[q.id] && ' · '}
                  {learned[q.id] && `✓ learnt ${formatFavoritedDate(learned[q.id])}`}
                </p>
              )}
            </Card>
          )
        })}
      </div>

      {filtered.length === 0 && (
        <p className="mt-8 text-center text-slate-500 dark:text-slate-400">
          {show === 'fav' && favorites.size === 0
            ? 'No favourites yet. Tap ☆ on a question to add it.'
            : show === 'learnt' && Object.keys(learned).length === 0
              ? 'Nothing marked as learnt yet. Use “Mark learnt” on a question, here or while you play.'
              : 'No questions match these filters.'}
        </p>
      )}
      {filtered.length > limit && (
        <button onClick={() => setLimit(limit + PAGE)} className="mt-6 w-full rounded-xl bg-slate-100 px-4 py-3 font-semibold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300">
          Show more ({filtered.length - limit} left)
        </button>
      )}
    </div>
  )
}
