import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import FavoriteRecencyChips from '../../../components/FavoriteRecencyChips'
import ExamText from '../../../components/awareness/exam/ExamText'
import { BackToBank, BankStatus, Card, LearntToggle, TopicChip } from '../../../components/awareness/exam/ExamUi'
import { chipClass } from '../../../components/awareness/exam/examStyles'
import StarButton from '../../../components/awareness/StarButton'
import { EXAM_BANK_PATH, EXAM_TOPICS, examStats, isLearntWithin, SOURCE_LABEL, topicOf, type ExamSource } from '../../../lib/awareness/examBank'
import { useExamBank, useExamMarks } from '../../../lib/awareness/useExamBank'
import { formatFavoritedDate, isFavoritedWithin } from '../../../lib/favorites'

const PAGE = 20
const LETTERS = ['A', 'B', 'C', 'D', 'E']
const SHOW = [
  { id: '', label: 'All' },
  { id: 'fav', label: '★ Favourites' },
  { id: 'learnt', label: '✓ Learnt' },
  { id: 'unlearnt', label: 'Not learnt yet' },
  { id: 'wrong', label: '✕ Got wrong last time' },
]
const TITLES: Record<string, string> = { fav: 'Favourite questions', learnt: 'Learnt questions', wrong: 'Questions to fix' }
const selectClass = 'min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100'

export default function ExamBankBrowse() {
  const { bank, error } = useExamBank()
  const { favorites, learned, toggleFav, toggleLearnt } = useExamMarks()
  const [params, setParams] = useSearchParams()
  const [stats] = useState(() => examStats.getStats())
  const [search, setSearch] = useState('')
  const [days, setDays] = useState<number | null>(null)
  const [showAnswers, setShowAnswers] = useState(false)
  const [revealed, setRevealed] = useState<ReadonlySet<string>>(new Set())
  const [limit, setLimit] = useState(PAGE)

  const show = params.get('show') ?? ''
  const topic = params.get('topic') ?? ''
  const src = params.get('src') ?? ''

  function setParam(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
    setLimit(PAGE)
  }

  const filtered = useMemo(() => {
    if (!bank) return []
    const needle = search.trim().toLowerCase()
    const list = bank.filter(
      (q) =>
        (!topic || q.topic === topic || topicOf(q.topic).group === topic) &&
        (!src || q.src === src) &&
        (show !== 'fav' || isFavoritedWithin(favorites, q.id, days)) &&
        (show !== 'learnt' || isLearntWithin(learned, q.id, days)) &&
        (show !== 'unlearnt' || !learned[q.id]) &&
        (show !== 'wrong' || stats[q.id]?.last === 'wrong') &&
        (!needle || `${q.q}\n${q.options.join('\n')}\n${q.explain}`.toLowerCase().includes(needle)),
    )
    if (show === 'fav') list.sort((a, b) => (favorites.get(b.id) ?? '').localeCompare(favorites.get(a.id) ?? ''))
    if (show === 'learnt') list.sort((a, b) => learned[b.id].localeCompare(learned[a.id]))
    return list
  }, [bank, search, topic, src, show, favorites, learned, stats, days])

  if (!bank) return <BankStatus error={error} />

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <BackToBank />
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">{TITLES[show] ?? 'Browse the bank'}</h1>

      <Card className="mt-6 space-y-4">
        <input
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setLimit(PAGE)
          }}
          aria-label="Search questions"
          placeholder="Search questions, options or explanations…"
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-400 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
        />
        <div className="flex flex-wrap gap-2">
          {SHOW.map((s) => (
            <button key={s.id} onClick={() => setParam('show', s.id)} aria-pressed={show === s.id} className={chipClass(show === s.id)}>
              {s.label}
            </button>
          ))}
        </div>
        {(show === 'fav' || show === 'learnt') && (
          <div>
            <div className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">{show === 'fav' ? 'Favourited' : 'Learnt'} within</div>
            <FavoriteRecencyChips
              compact
              value={days}
              onChange={(d) => {
                setDays(d)
                setLimit(PAGE)
              }}
            />
          </div>
        )}
        <div className="flex flex-col gap-3 sm:flex-row">
          <select value={topic} onChange={(e) => setParam('topic', e.target.value)} aria-label="Topic" className={selectClass}>
            <option value="">All topics</option>
            <option value="banking">All banking &amp; finance</option>
            <option value="general">All general current affairs</option>
            {EXAM_TOPICS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.icon} {t.label}
              </option>
            ))}
          </select>
          <select value={src} onChange={(e) => setParam('src', e.target.value)} aria-label="Source" className={selectClass}>
            <option value="">All sources</option>
            {(Object.keys(SOURCE_LABEL) as ExamSource[]).map((s) => (
              <option key={s} value={s}>
                {SOURCE_LABEL[s]}
              </option>
            ))}
          </select>
        </div>
      </Card>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500 dark:text-slate-400">
        <span>
          {filtered.length.toLocaleString('en-IN')} {filtered.length === 1 ? 'question' : 'questions'}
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
                <TopicChip topic={q.topic} />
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
              <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">
                {SOURCE_LABEL[q.src]}, p. {q.page}
                {favAt && ` · starred ${formatFavoritedDate(favAt)}`}
                {learned[q.id] && ` · learnt ${formatFavoritedDate(learned[q.id])}`}
              </p>
            </Card>
          )
        })}
      </div>

      {filtered.length === 0 && (
        <p className="mt-8 text-center text-slate-500 dark:text-slate-400">
          {show === 'fav' && favorites.size === 0 ? (
            <>
              No favourites yet. Tap ☆ on any question in the{' '}
              <Link to={`${EXAM_BANK_PATH}/browse`} className="font-semibold underline">
                bank
              </Link>{' '}
              to add it.
            </>
          ) : show === 'learnt' && Object.keys(learned).length === 0 ? (
            'Nothing marked as learnt yet. Use “Mark learnt” on a question, here or while you play.'
          ) : (
            'No questions match these filters.'
          )}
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
