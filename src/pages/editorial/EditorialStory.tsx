import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { SpeakerButton } from '../../components/Pronounce'
import { formatDay, isDayKey } from '../../lib/checklist/dates'
import { loadStory } from '../../lib/editorial/api'
import { storyCards, storyParts, type Story, type StoryCard } from '../../lib/editorial/story'
import { ED_KINDS, ED_LABEL, type EdKind } from '../../lib/editorial/types'
import ChecklistShell from '../checklist/ChecklistShell'
import { ED_BASE } from './EditorialHome'
import { useEditorials } from './useEditorials'

const TONE: Record<EdKind, string> = {
  vocab: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-500/25 dark:text-indigo-200',
  oneword: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/25 dark:text-emerald-200',
  phrasal: 'bg-amber-100 text-amber-900 dark:bg-amber-500/25 dark:text-amber-200',
  idiom: 'bg-rose-100 text-rose-800 dark:bg-rose-500/25 dark:text-rose-200',
}
const quiet = 'text-sm text-slate-500 dark:text-slate-400'
const grey = 'rounded-xl bg-slate-100 dark:bg-slate-700 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 transition hover:bg-slate-200 dark:hover:bg-slate-600'

/** A fairy tale that uses every word of the day; tap a word for its meaning. */
export default function EditorialStory() {
  const { date = '' } = useParams()
  if (!isDayKey(date)) return <Navigate to={ED_BASE} replace />
  return (
    <ChecklistShell
      backTo={`${ED_BASE}/${date}`}
      backLabel={formatDay(date)}
      title="Story of the day"
      intro="A fairy tale with every word of this day. Tap a coloured word to see its meaning."
      signInTitle="Sign in to read your editorial stories"
    >
      {(uid) => <Tale key={date} uid={uid} date={date} />}
    </ChecklistShell>
  )
}

function Tale({ uid, date }: { uid: string; date: string }) {
  const { days, error, retry } = useEditorials(uid, date)
  const [request, setRequest] = useState({ no: 0, again: false })
  const [state, setState] = useState<{ story?: Story; error?: string; busy: boolean }>({ busy: true })
  const day = days?.[0]
  const cards = useMemo(() => (day ? storyCards(day) : []), [day])

  useEffect(() => {
    if (!day) return
    let current = true
    loadStory(uid, date, request.again).then(
      (story) => current && setState({ story, busy: false }),
      (err: Error) => current && setState((s) => ({ ...s, error: err.message, busy: false })),
    )
    return () => {
      current = false
    }
  }, [uid, date, day, request])

  const ask = (again: boolean) => {
    setState((s) => ({ story: s.story, busy: true }))
    setRequest((r) => ({ no: r.no + 1, again }))
  }

  if (error)
    return (
      <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">
        {error}{' '}
        <button onClick={retry} className="font-semibold underline">
          Try again
        </button>
      </p>
    )
  if (!days) return <p className={quiet}>Loading…</p>
  if (!day) return <p className={quiet}>There is no editorial saved for this day.</p>

  const { story, busy } = state
  return (
    <div>
      {state.error && (
        <p role="alert" className="mb-4 text-sm text-rose-600 dark:text-rose-400">
          {state.error}{' '}
          <button onClick={() => ask(request.again)} className="font-semibold underline">
            Try again
          </button>
        </p>
      )}
      {busy && (
        <p role="status" className={`mb-4 animate-pulse rounded-2xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700 ${quiet}`}>
          📖 Opening the story. A new one takes about a minute to write, with all {cards.length} words of the day…
        </p>
      )}
      {story && !busy && <StoryView story={story} cards={cards} />}
      {story && !busy && (
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link to={`${ED_BASE}/play?day=${date}`} className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500">
            Play this day
          </Link>
          <button onClick={() => ask(true)} className={grey}>
            ✨ Write a different story
          </button>
          <p className={quiet}>Written by AI, so check anything that looks odd.</p>
        </div>
      )}
    </div>
  )
}

export function StoryView({ story, cards }: { story: Story; cards: StoryCard[] }) {
  /** The tapped word and the paragraph it is in; its meaning opens under that paragraph. */
  const [open, setOpen] = useState<{ n: number; at: number } | null>(null)
  const missing = story.missing.map((n) => cards[n - 1]).filter(Boolean)
  return (
    <>
      <article className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700 sm:p-8">
        <h2 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">{story.title}</h2>
        <ul className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
          {ED_KINDS.filter((k) => cards.some((c) => c.kind === k)).map((k) => (
            <li key={k} className={`rounded-full px-2.5 py-0.5 ${TONE[k]}`}>
              {ED_LABEL[k]}
            </li>
          ))}
        </ul>
        {story.paragraphs.map((p, at) => {
          const parts = storyParts(p)
          const card = open?.at === at ? cards[open.n - 1] : undefined
          return (
            <div key={at} className="mt-4">
              <p className="text-lg leading-8 text-slate-700 dark:text-slate-200">
                {parts.map((part, i) => {
                  const c = part.n ? cards[part.n - 1] : undefined
                  if (!part.n || !c) return part.text
                  const on = open?.n === part.n
                  return (
                    <button
                      key={i}
                      type="button"
                      aria-expanded={on}
                      onClick={() => setOpen(on ? null : { n: part.n!, at })}
                      className={`inline rounded px-1 text-left font-semibold transition hover:brightness-95 ${TONE[c.kind]} ${on ? 'ring-2 ring-indigo-400' : ''}`}
                    >
                      {part.text}
                    </button>
                  )
                })}{' '}
                <SpeakerButton word={parts.map((x) => x.text).join('')} size="sm" className="align-middle" />
              </p>
              {card && (
                <p role="status" className="mt-2 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-700 ring-1 ring-slate-200 dark:bg-slate-900/50 dark:text-slate-300 dark:ring-slate-700">
                  <span className="font-bold text-slate-900 dark:text-slate-100">{card.term}</span>: {card.meaning}
                </p>
              )}
            </div>
          )
        })}
        {story.moral && <p className="mt-6 border-t border-slate-200 pt-4 italic text-slate-600 dark:border-slate-700 dark:text-slate-300">🌟 {story.moral}</p>}
      </article>
      {missing.length > 0 && <p className={`mt-3 ${quiet}`}>Not in this story: {missing.map((c) => c.term).join(', ')}.</p>}
    </>
  )
}
