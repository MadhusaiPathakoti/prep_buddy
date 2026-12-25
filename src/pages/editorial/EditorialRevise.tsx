import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { SpeakerButton } from '../../components/Pronounce'
import { formatDay } from '../../lib/checklist/dates'
import { shuffle } from '../../lib/generators'
import { allEntries, bankById, bankEntries, describePeriod, filterQuery, isPerfectionDate, missedKeys, plainDay, readFilters, recordBankGame, sourceName, type BankEntry, type BankFilters } from '../../lib/editorial/banks'
import { ED_LABEL } from '../../lib/editorial/types'
import { loadSomePictures } from '../../lib/editorial/api'
import { picturesOf } from '../../lib/editorial/games'
import type { DayPictures } from '../../lib/editorial/questions'
import ChecklistShell from '../checklist/ChecklistShell'
import { ED_BASE } from './EditorialHome'
import { useBankDays } from './useBankDays'

/** `?bank=idiom` (or `all`) with the bank filters: the learnt cards as flashcards, one at a time. */
export default function EditorialRevise() {
  const [params] = useSearchParams()
  const filters = readFilters(params)
  const bankId = params.get('bank') ?? 'all'
  const bank = bankById(bankId)
  const back = filterQuery(filters)
  return (
    <ChecklistShell
      backTo={`${ED_BASE}/banks${bank ? `/${bank.id}` : ''}${back ? `?${back}` : ''}`}
      backLabel={bank ? `${bank.label} bank` : 'Word banks'}
      title={`Revise: ${bank ? bank.label.toLowerCase() : 'all banks'}`}
      intro={`Flashcards of your learnt cards, ${describePeriod(filters)}${filters.missed ? ', only the ones you missed' : ''}. Try to recall each one, then turn it over.`}
      signInTitle="Sign in to revise your word banks"
    >
      {(uid) => <Revise key={params.toString()} uid={uid} bank={bank?.id ?? 'all'} filters={filters} />}
    </ChecklistShell>
  )
}

function Revise({ uid, bank, filters }: { uid: string; bank: string; filters: BankFilters }) {
  const { days, error, retry } = useBankDays(uid, filters)
  const entries = useMemo(() => {
    if (!days) return null
    const b = bankById(bank)
    const list = b ? bankEntries(days, b.id) : allEntries(days)
    const missed = filters.missed ? missedKeys() : null
    return list.filter((e) => !missed || missed.has(`${e.date}|${e.key}`))
  }, [days, bank, filters.missed])

  if (error)
    return (
      <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">
        {error}{' '}
        <button onClick={retry} className="font-semibold underline">
          Try again
        </button>
      </p>
    )
  if (!entries) return <p className="text-sm text-slate-500 dark:text-slate-400">Loading…</p>
  if (entries.length === 0)
    return (
      <p className="text-sm text-slate-500 dark:text-slate-400">
        {filters.missed ? 'Nothing to repeat here: you knew everything the last time it came up.' : `Nothing to revise for ${describePeriod(filters)}. Change the filters or mark more days as learnt.`}
      </p>
    )
  return <Deck uid={uid} entries={entries} playTo={`${ED_BASE}/play?${filterQuery(filters, { bank })}`} />
}

/** Flashcard pictures are fetched in groups of this many cards. */
const AHEAD = 6

/** Flashcards, one at a time, with "knew it" / "didn't know". Shared with Perfection Vocab. */
export function Deck({ uid, entries, playTo }: { uid: string; entries: BankEntry[]; playTo: string }) {
  const [deck, setDeck] = useState(() => shuffle(entries))
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [unknown, setUnknown] = useState<BankEntry[]>([])
  const [known, setKnown] = useState(0)
  const [pictures, setPictures] = useState<DayPictures>({})
  const card = deck[index]

  // The pictures of the next cards, a group at a time and one group ahead, so a card's picture is there when it comes up.
  const group = Math.floor(index / AHEAD)
  useEffect(() => {
    let cancelled = false
    const show = (from: number) => {
      const want = picturesOf(deck.slice(from * AHEAD, (from + 1) * AHEAD).filter((e) => !isPerfectionDate(e.date)))
      if (!Object.keys(want).length) return Promise.resolve()
      return loadSomePictures(uid, want).then((got) => {
        if (!cancelled) setPictures((old) => Object.fromEntries([...Object.entries(old), ...Object.entries(got).map(([d, images]) => [d, { ...old[d], ...images }] as const)]))
      })
    }
    void show(group).then(() => (cancelled ? undefined : show(group + 1)))
    return () => {
      cancelled = true
    }
  }, [uid, deck, group])

  function answer(knew: boolean) {
    if (!card) return
    recordBankGame([{ date: card.date, itemKey: card.key, right: knew }])
    if (knew) setKnown((n) => n + 1)
    else setUnknown((u) => [...u, card])
    setFlipped(false)
    setIndex((i) => i + 1)
  }

  function restart(list: BankEntry[]) {
    setDeck(shuffle(list))
    setIndex(0)
    setFlipped(false)
    setUnknown([])
    setKnown(0)
  }

  if (!card)
    return (
      <div className="rounded-3xl bg-white dark:bg-slate-800 p-8 text-center shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Round done</h2>
        <p className="mt-2 text-slate-600 dark:text-slate-300">
          You knew <span className="font-bold text-emerald-600 dark:text-emerald-400">{known}</span> of {deck.length}.
          {unknown.length > 0 && ' The ones you did not know are saved, so "Only ones I missed" brings them back.'}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2 font-semibold">
          {unknown.length > 0 && (
            <button onClick={() => restart(unknown)} className="rounded-xl bg-emerald-600 px-5 py-2.5 text-white transition hover:bg-emerald-500">
              Revise the {unknown.length} I didn't know
            </button>
          )}
          <button onClick={() => restart(entries)} className="rounded-xl bg-slate-100 dark:bg-slate-700 px-5 py-2.5 text-slate-700 dark:text-slate-200 transition hover:bg-slate-200 dark:hover:bg-slate-600">
            Start again
          </button>
          <Link to={playTo} className="rounded-xl bg-indigo-600 px-5 py-2.5 text-white transition hover:bg-indigo-500">
            Play these as a game
          </Link>
        </div>
      </div>
    )

  const src = card.img ? (pictures[card.date]?.[card.img] ?? '') : ''
  return (
    <div>
      <div className="mb-3 flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
        <span>
          Card {index + 1} of {deck.length}
        </span>
        <span>
          {known} known · {unknown.length} to repeat
        </span>
      </div>
      <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
        <div className="h-full bg-emerald-500 transition-all" style={{ width: `${(index / deck.length) * 100}%` }} />
      </div>

      <article className="rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
        <p className="text-center text-xs font-semibold uppercase tracking-wide text-indigo-500 dark:text-indigo-400">
          {ED_LABEL[card.kind]} · {sourceName(card.date)} of {formatDay(plainDay(card.date))}
        </p>
        {src && <img src={src} alt="" className="mx-auto mt-4 max-h-56 max-w-full rounded-xl object-contain ring-1 ring-slate-200 dark:ring-slate-700" />}
        <div className="mt-4 flex items-center justify-center gap-2">
          <h2 className="text-center text-3xl font-bold text-slate-900 dark:text-slate-100">{card.term}</h2>
          <SpeakerButton word={card.term} />
        </div>
        {card.pron && <p className="mt-1 text-center text-sm text-slate-500 dark:text-slate-400">({card.pron})</p>}

        {flipped ? (
          <div className="mt-6 space-y-3 border-t border-slate-100 dark:border-slate-700 pt-5">
            <p className="text-lg text-slate-800 dark:text-slate-200">{card.meaning}</p>
            {card.synonyms.length > 0 && (
              <p className="text-sm">
                <span className="font-semibold text-emerald-700 dark:text-emerald-300">Synonyms: </span>
                <span className="text-slate-700 dark:text-slate-300">{card.synonyms.join(', ')}</span>
              </p>
            )}
            {card.antonyms.length > 0 && (
              <p className="text-sm">
                <span className="font-semibold text-rose-700 dark:text-rose-300">Antonyms: </span>
                <span className="text-slate-700 dark:text-slate-300">{card.antonyms.join(', ')}</span>
              </p>
            )}
            {card.example && <p className="rounded-xl bg-indigo-50/60 dark:bg-indigo-500/10 px-3 py-2 text-sm italic text-slate-700 dark:text-slate-300">{card.example}</p>}
            <div className="grid grid-cols-2 gap-3 pt-2 font-semibold">
              <button onClick={() => answer(false)} className="rounded-xl bg-rose-100 dark:bg-rose-500/15 px-4 py-3 text-rose-700 dark:text-rose-300 transition hover:bg-rose-200">
                Didn't know
              </button>
              <button onClick={() => answer(true)} className="rounded-xl bg-emerald-600 px-4 py-3 text-white transition hover:bg-emerald-500">
                Knew it
              </button>
            </div>
          </div>
        ) : (
          <button onClick={() => setFlipped(true)} className="mt-6 w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500">
            Show the meaning
          </button>
        )}
      </article>
    </div>
  )
}
