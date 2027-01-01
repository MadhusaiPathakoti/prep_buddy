import { useState, type ReactNode } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import LearntButton from '../../components/awareness/LearntButton'
import { SpeakerButton } from '../../components/Pronounce'
import { formatDay, isDayKey } from '../../lib/checklist/dates'
import { getEdLearnt, setEdLearnt } from '../../lib/editorial/results'
import { ED_KINDS, ED_LABEL, type EdKind, type EdPhrase, type EdVocab, type EdImages } from '../../lib/editorial/types'
import ChecklistShell from '../checklist/ChecklistShell'
import { ED_BASE } from './EditorialHome'
import { useEditorials, usePictures } from './useEditorials'

/** One day's cards to read through, each with its picture, and the meanings optionally covered to test yourself. */
export default function EditorialDay() {
  const { date = '' } = useParams()
  if (!isDayKey(date)) return <Navigate to={ED_BASE} replace />
  return (
    <ChecklistShell backTo={ED_BASE} backLabel="Daily Editorial Analysis" title={formatDay(date)} intro="Learn the day's cards, then play them. Cover the meanings to test yourself first." signInTitle="Sign in to keep your editorial days">
      {(uid) => <Cards key={date} uid={uid} date={date} />}
    </ChecklistShell>
  )
}

function Cards({ uid, date }: { uid: string; date: string }) {
  const { days, error, retry } = useEditorials(uid, date)
  const { pictures: all, done } = usePictures(uid, [date])
  const pictures = all[date] ?? {}
  const [learnt, setLearnt] = useState(() => !!getEdLearnt()[date])
  const [covered, setCovered] = useState(false)
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set())
  const [zoom, setZoom] = useState<{ src: string; alt: string } | null>(null)

  if (error)
    return (
      <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">
        {error}{' '}
        <button onClick={retry} className="font-semibold underline">
          Try again
        </button>
      </p>
    )
  if (!days) return <p className="text-sm text-slate-500 dark:text-slate-400">Loading…</p>
  const day = days[0]
  if (!day) return <p className="text-sm text-slate-500 dark:text-slate-400">There is no editorial saved for this day.</p>

  const reveal = (key: string) => setOpen((s) => new Set(s).add(key))
  const isHidden = (key: string) => covered && !open.has(key)
  const kinds = ED_KINDS.filter((k) => day[k].length > 0)

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <Link to={`${ED_BASE}/play?day=${date}`} className="rounded-xl bg-indigo-600 px-5 py-2.5 font-semibold text-white shadow-sm transition hover:bg-indigo-500">
          Play this day
        </Link>
        <Link to={`${ED_BASE}/${date}/story`} className="rounded-xl bg-amber-500 px-5 py-2.5 font-semibold text-slate-900 shadow-sm transition hover:bg-amber-400">
          📖 Read the story
        </Link>
        <Link to={`${ED_BASE}/games?days=${date}`} className="rounded-xl bg-violet-600 px-5 py-2.5 font-semibold text-white shadow-sm transition hover:bg-violet-500">
          Practice games
        </Link>
        <button
          onClick={() => {
            setCovered((c) => !c)
            setOpen(new Set())
          }}
          className="rounded-xl bg-slate-100 dark:bg-slate-700 px-5 py-2.5 font-semibold text-slate-700 dark:text-slate-200 transition hover:bg-slate-200 dark:hover:bg-slate-600"
        >
          {covered ? 'Show meanings' : 'Cover meanings'}
        </button>
        <LearntButton on={learnt} onToggle={() => setLearnt(!!setEdLearnt(date, !learnt)[date])} />
        {learnt && (
          <Link to={`${ED_BASE}/banks`} className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
            In your word banks →
          </Link>
        )}
      </div>

      <nav aria-label="Sections" className="sticky top-0 z-10 -mx-4 mt-6 flex gap-2 overflow-x-auto bg-slate-50/90 px-4 py-2 backdrop-blur dark:bg-slate-900/90">
        {kinds.map((k) => (
          <a key={k} href={`#ed-${k}`} className="shrink-0 rounded-full bg-white dark:bg-slate-800 px-3 py-1.5 text-sm font-semibold text-slate-600 dark:text-slate-300 ring-1 ring-slate-200 dark:ring-slate-700 hover:text-indigo-600">
            {ED_LABEL[k]} ({day[k].length})
          </a>
        ))}
      </nav>

      {kinds.map((kind) => (
        <section key={kind} id={`ed-${kind}`} className="mt-6 scroll-mt-16">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{ED_LABEL[kind]}</h2>
          <div className="mt-3 space-y-4">
            {kind === 'vocab'
              ? day.vocab.map((v, i) => (
                  <VocabCard key={v.word} n={i + 1} card={v} picture={<Picture id={v.img} pictures={pictures} loading={!done} alt={v.word} onZoom={setZoom} />} hidden={isHidden(`v:${v.word}`)} onReveal={() => reveal(`v:${v.word}`)} />
                ))
              : day[kind].map((p, i) => (
                  <PhraseCard key={p.term} n={i + 1} kind={kind} card={p} picture={<Picture id={p.img} pictures={pictures} loading={!done} alt={p.term} onZoom={setZoom} />} hidden={isHidden(`${kind}:${p.term}`)} onReveal={() => reveal(`${kind}:${p.term}`)} />
                ))}
          </div>
        </section>
      ))}

      {zoom && (
        <div role="dialog" aria-modal="true" aria-label={zoom.alt} onClick={() => setZoom(null)} className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-6">
          <img src={zoom.src} alt={zoom.alt} className="max-h-full max-w-full rounded-xl" />
        </div>
      )}
    </div>
  )
}

function Picture({ id, pictures, loading, alt, onZoom }: { id: string; pictures: EdImages; loading: boolean; alt: string; onZoom: (z: { src: string; alt: string }) => void }) {
  if (!id) return null
  const src = pictures[id]
  if (!src) return loading ? <div className="h-36 w-full animate-pulse rounded-xl bg-slate-100 dark:bg-slate-700 sm:h-40 sm:w-40" aria-hidden /> : null
  return (
    <button onClick={() => onZoom({ src, alt })} className="shrink-0 self-start" aria-label={`Enlarge the picture for ${alt}`}>
      <img src={src} alt={alt} loading="lazy" className="max-h-56 w-full rounded-xl object-cover ring-1 ring-slate-200 dark:ring-slate-700 sm:h-40 sm:w-40" />
    </button>
  )
}

function Cover({ onReveal }: { onReveal: () => void }) {
  return (
    <button
      onClick={onReveal}
      className="mt-2 w-full rounded-xl border border-dashed border-slate-300 dark:border-slate-600 px-4 py-4 text-sm font-semibold text-slate-500 dark:text-slate-400 transition hover:bg-slate-50 dark:hover:bg-slate-700/50"
    >
      Show the meaning
    </button>
  )
}

function Shell({ picture, children }: { picture: ReactNode; children: ReactNode }) {
  return (
    <article className="flex flex-col gap-4 rounded-2xl bg-white dark:bg-slate-800 p-5 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700 sm:flex-row">
      {picture}
      <div className="min-w-0 flex-1">{children}</div>
    </article>
  )
}

function VocabCard({ n, card, picture, hidden, onReveal }: { n: number; card: EdVocab; picture: ReactNode; hidden: boolean; onReveal: () => void }) {
  return (
    <Shell picture={picture}>
      <div className="flex flex-wrap items-center gap-x-2">
        <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          <span className="mr-1 text-slate-400">{n}.</span>
          {card.word}
        </h3>
        <SpeakerButton word={card.word} size="sm" />
        {card.pron && <span className="text-sm text-slate-500 dark:text-slate-400">({card.pron})</span>}
      </div>
      {hidden ? (
        <Cover onReveal={onReveal} />
      ) : (
        <>
          <p className="mt-1 text-slate-700 dark:text-slate-300">{card.meaning}</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <List title="Synonyms" tone="text-emerald-700 dark:text-emerald-300" words={card.synonyms} />
            <List title="Antonyms" tone="text-rose-700 dark:text-rose-300" words={card.antonyms} />
          </div>
          {card.example && <Example text={card.example} />}
        </>
      )}
    </Shell>
  )
}

const USAGE_LABEL: Record<Exclude<EdKind, 'vocab'>, string> = { oneword: 'Example', phrasal: 'Example', idiom: 'Usage' }

function PhraseCard({ n, kind, card, picture, hidden, onReveal }: { n: number; kind: Exclude<EdKind, 'vocab'>; card: EdPhrase; picture: ReactNode; hidden: boolean; onReveal: () => void }) {
  return (
    <Shell picture={picture}>
      <div className="flex items-center gap-2">
        <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          <span className="mr-1 text-slate-400">{n}.</span>
          {card.term}
        </h3>
        <SpeakerButton word={card.term} size="sm" />
      </div>
      {hidden ? (
        <Cover onReveal={onReveal} />
      ) : (
        <>
          <p className="mt-1 text-slate-700 dark:text-slate-300">{card.meaning}</p>
          {card.example && <Example label={USAGE_LABEL[kind]} text={card.example} />}
        </>
      )}
    </Shell>
  )
}

function List({ title, tone, words }: { title: string; tone: string; words: string[] }) {
  if (words.length === 0) return null
  return (
    <div>
      <h4 className={`text-sm font-bold ${tone}`}>{title}</h4>
      <ul className="mt-1 flex flex-wrap gap-1.5 text-sm">
        {words.map((w) => (
          <li key={w} className="rounded-full bg-slate-100 dark:bg-slate-700 px-2.5 py-0.5 text-slate-700 dark:text-slate-200">
            {w}
          </li>
        ))}
      </ul>
    </div>
  )
}

function Example({ label = 'Example', text }: { label?: string; text: string }) {
  return (
    <p className="mt-3 rounded-xl bg-indigo-50/60 dark:bg-indigo-500/10 px-3 py-2 text-sm text-slate-700 dark:text-slate-300">
      <span className="font-semibold text-indigo-700 dark:text-indigo-300">{label}: </span>
      <span className="italic">{text}</span>
    </p>
  )
}
