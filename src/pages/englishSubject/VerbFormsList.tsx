import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { SpeakerButton } from '../../components/Pronounce'
import { topicById } from '../../data/englishSubject'
import { BOTH_RIGHT, VERB_FORMS, type VerbEntry, type VerbGroup } from '../../data/verbForms'
import { VERB_TOPIC, verbStore } from '../../lib/englishSubject/verbGame'
import { pillClass } from '../../lib/grammarUi'
import { BASE, card, greyBtn, heading, primaryBtn, quiet } from './shared'

const GROUPS = topicById(VERB_TOPIC)?.rules ?? []
const STATUS = [
  { id: 'all', label: 'All' },
  { id: 'new', label: 'Not learnt yet' },
  { id: 'learnt', label: 'Learnt' },
] as const
const PAGE = 20

export default function VerbFormsList() {
  const [group, setGroup] = useState<VerbGroup | ''>('')
  const [status, setStatus] = useState<(typeof STATUS)[number]['id']>('all')
  const [query, setQuery] = useState('')
  const [shown, setShown] = useState(PAGE)
  const [learned, setLearned] = useState(() => verbStore.getProgress().learned)

  const found = useMemo(() => {
    const q = query.trim().toLowerCase()
    return VERB_FORMS.filter(
      (v) => (!group || v.group === group) && (status === 'all' || (status === 'learnt') === !!learned[v.id]) && (!q || [v.base, v.past, v.third, v.meaning, v.sense ?? ''].some((x) => x.toLowerCase().includes(q))),
    )
  }, [group, status, query, learned])

  const change = (apply: () => void) => {
    apply()
    setShown(PAGE)
  }
  const toggle = (id: string) => setLearned((learned[id] ? verbStore.unmarkLearned(id) : verbStore.markLearned(id)).learned)

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to={`${BASE}/${VERB_TOPIC}`} className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
        ← Verb Forms
      </Link>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">List of verbs</h1>
        <Link to={`${BASE}/${VERB_TOPIC}/game`} className={primaryBtn}>
          🎯 Play the game
        </Link>
      </div>
      <p className={`mt-2 ${quiet}`}>
        {VERB_FORMS.filter((v) => learned[v.id]).length} of {VERB_FORMS.length} learnt
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" aria-pressed={!group} onClick={() => change(() => setGroup(''))} className={pillClass(!group)}>
          All groups
        </button>
        {GROUPS.map((g) => (
          <button key={g.id} type="button" aria-pressed={group === g.id} onClick={() => change(() => setGroup(g.id as VerbGroup))} className={pillClass(group === g.id)}>
            {g.title}
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {STATUS.map((s) => (
          <button key={s.id} type="button" aria-pressed={status === s.id} onClick={() => change(() => setStatus(s.id))} className={pillClass(status === s.id)}>
            {s.label}
          </button>
        ))}
      </div>
      <input
        type="search"
        value={query}
        onChange={(e) => change(() => setQuery(e.target.value))}
        placeholder="Search any form or meaning"
        aria-label="Search any form or meaning"
        className="mt-3 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-slate-800 outline-none focus:border-indigo-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
      />

      <p className={`mt-4 ${quiet}`}>
        {found.length} {found.length === 1 ? 'verb' : 'verbs'}
      </p>
      <div className="mt-2 space-y-4">
        {found.slice(0, shown).map((v) => (
          <VerbCard key={v.id} verb={v} learnt={!!learned[v.id]} onToggle={() => toggle(v.id)} />
        ))}
        {found.length > shown && (
          <button type="button" onClick={() => setShown(shown + PAGE)} className={`w-full ${greyBtn}`}>
            Show {Math.min(PAGE, found.length - shown)} more
          </button>
        )}
        {found.length === 0 && <p className={quiet}>Nothing matches.</p>}
      </div>

      <section className={`mt-8 ${card}`}>
        <h2 className={heading}>Verbs with two right forms</h2>
        <p className={`mt-1 ${quiet}`}>Both forms are correct, so the game never asks these.</p>
        <ul className="mt-3 grid gap-x-6 gap-y-1.5 text-slate-700 dark:text-slate-300 sm:grid-cols-2">
          {BOTH_RIGHT.map(([base, forms]) => (
            <li key={base}>
              <b>{base}</b>: {forms}
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

function Example({ text }: { text: string }) {
  const [before, form, after] = text.split(/[[\]]/)
  return (
    <li>
      {before}
      <b className="text-indigo-700 dark:text-indigo-300">{form}</b>
      {after}
    </li>
  )
}

function VerbCard({ verb: v, learnt, onToggle }: { verb: VerbEntry; learnt: boolean; onToggle: () => void }) {
  const forms = [
    { label: 'Verb', form: v.base, also: undefined },
    { label: 'Past', form: v.past, also: v.alsoPast },
    { label: 'Third form', form: v.third, also: v.alsoThird },
  ]
  return (
    <article className={card}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-slate-600 dark:text-slate-400">
          {v.sense && <b className="text-slate-800 dark:text-slate-200">{v.base} ({v.sense}): </b>}
          {v.meaning}
        </p>
        <SpeakerButton word={`${v.base}, ${v.past}, ${v.third}`} />
      </div>
      <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
        {forms.map((f) => (
          <div key={f.label} className="rounded-xl bg-indigo-50 px-1 py-2 dark:bg-indigo-500/10">
            <dt className="text-xs text-slate-500 dark:text-slate-400">{f.label}</dt>
            <dd className="break-words font-bold text-indigo-900 dark:text-indigo-200 sm:text-lg">{f.form}</dd>
            {!!f.also?.length && <dd className="text-xs text-slate-500 dark:text-slate-400">or {f.also.join(', ')}</dd>}
          </div>
        ))}
      </dl>
      <ul className="mt-3 space-y-1 text-slate-700 dark:text-slate-300">
        <Example text={v.pastExample} />
        <Example text={v.thirdExample} />
      </ul>
      {v.note && <p className="mt-3 rounded-xl bg-amber-50 px-4 py-2 text-sm text-slate-700 dark:bg-amber-500/10 dark:text-slate-300">{v.note}</p>}
      <button
        type="button"
        aria-pressed={learnt}
        onClick={onToggle}
        className={`mt-3 ${learnt ? 'rounded-xl bg-emerald-100 px-4 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300' : greyBtn}`}
      >
        {learnt ? '✓ Learnt' : 'Mark as learnt'}
      </button>
    </article>
  )
}
