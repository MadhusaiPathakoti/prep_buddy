import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import DiRunner from '../../components/di/DiRunner'
import { Section, TagBadges, TagChips, pill } from '../../components/di/ui'
import { bankSources, filterIndex, loadBankIndex, loadBankSets } from '../../lib/di/bank'
import { DI_STORE_EVENT, getFavouriteSetIds, getPlayed, listMine, removeFromMine, toggleFavouriteId } from '../../lib/di/store'
import type { DiDifficulty, DiIndexEntry, DiSet, DiTag } from '../../lib/di/types'

type View = 'bank' | 'mine' | 'favs'
const VIEWS: { id: View; label: string }[] = [
  { id: 'bank', label: 'DI bank' },
  { id: 'mine', label: 'My DI bank' },
  { id: 'favs', label: 'Favourites' },
]
const PAGE = 40

/** A row in the list: a bank set (light index entry) or one kept in My bank (full set). */
interface Row {
  id: string
  title: string
  sourceLabel: string
  tags: DiTag[]
  difficulty: DiDifficulty
  nq: number
  entry?: DiIndexEntry
  set?: DiSet
}

const fromEntry = (e: DiIndexEntry): Row => ({ id: e.id, title: `${e.title} · ${e.sourceLabel}`, sourceLabel: e.sourceLabel, tags: e.tags, difficulty: e.difficulty, nq: e.nq, entry: e })
const fromSet = (s: DiSet): Row => ({ id: s.id, title: s.title, sourceLabel: s.sourceLabel, tags: s.tags, difficulty: s.difficulty, nq: s.questions.length, set: s })

export default function DiBrowse() {
  const [params, setParams] = useSearchParams()
  const view = (VIEWS.find((v) => v.id === params.get('view'))?.id ?? 'bank') as View
  const [tags, setTags] = useState<DiTag[]>([])
  const [level, setLevel] = useState<DiDifficulty | 'any'>('any')
  const [source, setSource] = useState<string>('all')
  const [shown, setShown] = useState(PAGE)
  const [index, setIndex] = useState<DiIndexEntry[] | null>(null)
  const [version, setVersion] = useState(0)
  const [run, setRun] = useState<{ sets: DiSet[]; study: boolean } | null>(null)

  useEffect(() => {
    void loadBankIndex().then(setIndex)
    const bump = () => setVersion((v) => v + 1)
    window.addEventListener(DI_STORE_EVENT, bump)
    return () => window.removeEventListener(DI_STORE_EVENT, bump)
  }, [])
  useEffect(() => setShown(PAGE), [view, tags, level, source])

  const favs = useMemo(() => getFavouriteSetIds(), [version])
  const played = useMemo(() => getPlayed(), [version, run])
  const rows: Row[] = useMemo(() => {
    const idx = index ?? []
    const mine = listMine()
    const base: Row[] =
      view === 'bank' ? filterIndex(idx, { tags, difficulty: level, sources: source === 'all' ? [] : [source] }).map(fromEntry) : view === 'mine' ? mine.map(fromSet) : [...mine.filter((s) => favs.has(s.id)).map(fromSet), ...idx.filter((e) => favs.has(e.id)).map(fromEntry)]
    return view === 'bank' ? base : base.filter((r) => (tags.length === 0 || r.tags.some((t) => tags.includes(t))) && (level === 'any' || r.difficulty === level))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, view, tags, level, source, favs, version])

  async function open(rs: Row[], study: boolean) {
    const entries = rs.filter((r) => r.entry).map((r) => r.entry as DiIndexEntry)
    const loaded = await loadBankSets(entries)
    const byId = new Map<string, DiSet>([...loaded.map((s) => [s.id, s] as const), ...rs.filter((r) => r.set).map((r) => [r.id, r.set as DiSet] as const)])
    const sets = rs.map((r) => byId.get(r.id)).filter((s): s is DiSet => !!s)
    if (sets.length) setRun({ sets, study })
  }

  if (run) return <DiRunner key={run.sets.map((s) => s.id).join()} sets={run.sets} study={run.study} onExit={() => setRun(null)} />

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/maths/di" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← Data Interpretation
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">DI sets</h1>
      <div className="mt-4 flex flex-wrap gap-2">
        {VIEWS.map((v) => (
          <button key={v.id} onClick={() => setParams({ view: v.id })} className={pill(view === v.id)}>
            {v.label}
          </button>
        ))}
      </div>

      <div className="mt-5 rounded-3xl bg-white dark:bg-slate-800 p-5 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
        <Section title="Type of data">
          <TagChips value={tags} onChange={setTags} />
        </Section>
        <Section title="Difficulty">
          {(['any', 'easy', 'medium', 'hard'] as const).map((l) => (
            <button key={l} onClick={() => setLevel(l)} className={pill(level === l)}>
              {l === 'any' ? 'Any' : l[0].toUpperCase() + l.slice(1)}
            </button>
          ))}
        </Section>
        {view === 'bank' && index && index.length > 0 && (
          <Section title="Source PDF">
            <button onClick={() => setSource('all')} className={pill(source === 'all')}>
              All
            </button>
            {bankSources(index).map((s) => (
              <button key={s.source} onClick={() => setSource(s.source)} className={pill(source === s.source)}>
                {s.label} ({s.count})
              </button>
            ))}
          </Section>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {rows.length} {rows.length === 1 ? 'set' : 'sets'}
        </p>
        {view === 'favs' && rows.length > 0 && (
          <div className="flex gap-2">
            <button onClick={() => void open(rows, true)} className="rounded-lg bg-amber-500 px-3 py-2 text-sm font-semibold text-white hover:bg-amber-400">
              Go through all favourites
            </button>
            <button onClick={() => void open(rows, false)} className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-500">
              Practise all
            </button>
          </div>
        )}
      </div>

      {rows.length === 0 && (
        <p className="mt-6 rounded-2xl bg-slate-50 dark:bg-slate-800 p-6 text-center text-slate-500 dark:text-slate-400">
          {view === 'bank'
            ? index && index.length === 0
              ? 'The DI bank is not installed on this build.'
              : 'No set matches these filters.'
            : view === 'mine'
              ? 'Nothing here yet. Practise a “New (generated)” round and press “Add to My DI bank” in the set review.'
              : 'No favourites yet. Press ☆ in a set review or on a set below.'}
        </p>
      )}

      <ul className="mt-3 grid gap-3">
        {rows.slice(0, shown).map((r) => {
          const p = played[r.id]
          return (
            <li key={r.id} className="rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-bold text-slate-900 dark:text-slate-100">{r.title}</h3>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <TagBadges tags={r.tags} />
                    <span>{r.difficulty}</span>
                    <span>· {r.nq} questions</span>
                    {p && (
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                        · last {p.correct}/{p.total}
                      </span>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => toggleFavouriteId(r.id)}
                  aria-label={favs.has(r.id) ? 'Remove from favourites' : 'Add to favourites'}
                  className={['text-2xl leading-none', favs.has(r.id) ? 'text-amber-500' : 'text-slate-300 hover:text-amber-400'].join(' ')}
                >
                  {favs.has(r.id) ? '★' : '☆'}
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button onClick={() => void open([r], false)} className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-500">
                  Practise
                </button>
                <button onClick={() => void open([r], true)} className="rounded-lg bg-slate-100 dark:bg-slate-700 px-3 py-1.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200">
                  Study (answers shown)
                </button>
                {view === 'mine' && (
                  <button onClick={() => removeFromMine(r.id)} className="ml-auto rounded-lg px-3 py-1.5 text-sm font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10">
                    Remove
                  </button>
                )}
              </div>
            </li>
          )
        })}
      </ul>
      {rows.length > shown && (
        <button onClick={() => setShown(shown + PAGE)} className="mt-4 w-full rounded-xl bg-slate-100 dark:bg-slate-700 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200">
          Show more ({rows.length - shown} left)
        </button>
      )}
    </div>
  )
}
