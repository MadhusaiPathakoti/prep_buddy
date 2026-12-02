import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import BankEntryCard from './BankEntryCard'
import FavoriteRecencyChips from './FavoriteRecencyChips'
import { Phonetic, SpeakerButton } from './Pronounce'
import Stat from './Stat'
import { buildReviseQuestions, explanationOf, headwordOf, pickRevisionEntries, type BankStudy, type ReviseMode, type ReviseOrder, type ReviseQuestion } from '../lib/bankStudy'
import { getFavorites, isFavoritedWithin, toggleFavorite, type FavoriteMap } from '../lib/favorites'
import { formatTime } from '../lib/format'
import { addSession } from '../lib/storage'
import { useBank } from '../lib/useBank'
import type { BankEntry } from '../lib/types'

const ORDERS: { id: ReviseOrder; label: string; hint: string }[] = [
  { id: 'fresh', label: 'Freshest first', hint: 'Ones you starred most recently come first.' },
  { id: 'weak', label: 'Weakest first', hint: 'Ones you missed last time, then ones never asked, then the longest-ago.' },
  { id: 'random', label: 'Random', hint: 'Any favourite in the window.' },
]
const COUNTS = [5, 10, 15, 20]

const chip = (on: boolean) =>
  [
    'rounded-lg px-4 py-2 text-sm font-semibold transition',
    on ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200',
  ].join(' ')

/** "Revise favourites" for a shared bank: a multiple-choice game over the starred entries, like Mnemonic Vocabulary's. */
export default function BankRevise({ study, load }: { study: BankStudy; load: () => Promise<BankEntry[]> }) {
  const { bank, error } = useBank(load)
  const [session, setSession] = useState<{ questions: ReviseQuestion[]; key: number } | null>(null)
  const [mode, setMode] = useState<ReviseMode>('mixed')
  const [order, setOrder] = useState<ReviseOrder>('fresh')
  const [count, setCount] = useState(10)
  const [recency, setRecency] = useState<number | null>(null)
  // read fresh on every visit to setup, so stars added elsewhere are counted
  const [favorites, setFavorites] = useState<FavoriteMap>(() => getFavorites(study.bankKey))

  const modes: { id: ReviseMode; label: string; hint: string }[] = [
    { id: 'forward', label: study.forward.label, hint: study.forward.hint },
    { id: 'reverse', label: study.reverse.label, hint: study.reverse.hint },
    { id: 'mixed', label: '🔀 Mixed', hint: 'A bit of both.' },
  ]

  const back = (
    <Link to={study.basePath} className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
      ← {study.title}
    </Link>
  )

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        {back}
        <p className="mt-6 rounded-lg bg-rose-50 dark:bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">Could not load the shared bank. Check your connection and try again.</p>
      </div>
    )
  }
  if (!bank) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        {back}
        <p className="mt-6 text-slate-400 dark:text-slate-500">Loading the {study.nounPlural}…</p>
      </div>
    )
  }

  function start() {
    if (!bank) return
    const entries = pickRevisionEntries(bank, getFavorites(study.bankKey), recency, order, count, study.stats.getStats())
    if (entries.length === 0) return
    setSession((s) => ({ questions: buildReviseQuestions(bank, entries, mode), key: (s?.key ?? 0) + 1 }))
  }

  if (session) {
    return (
      <Runner
        key={session.key}
        study={study}
        questions={session.questions}
        onRestart={start}
        onExit={() => {
          setFavorites(getFavorites(study.bankKey))
          setSession(null)
        }}
      />
    )
  }

  const poolSize = bank.filter((w) => isFavoritedWithin(favorites, w.id, recency)).length
  const windowLabel = recency === null ? '' : ` in the last ${recency} ${recency === 1 ? 'day' : 'days'}`
  const canStart = poolSize > 0
  const shown = Math.min(count, poolSize)

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      {back}
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Revise favourites</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">Quiz yourself on the {study.nounPlural} you starred. Choose how fresh they should be.</p>

      <div className="mt-8 rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
        <h2 className="font-semibold text-slate-800 dark:text-slate-200">Favourited within</h2>
        <div className="mt-3">
          <FavoriteRecencyChips value={recency} onChange={setRecency} />
        </div>
        <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">
          {poolSize} of your {favorites.size} favourite {favorites.size === 1 ? study.noun : study.nounPlural} saved{recency === null ? ' at any time' : windowLabel}.
        </p>

        <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">Game</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {modes.map((m) => (
            <button key={m.id} onClick={() => setMode(m.id)} className={chip(mode === m.id)}>
              {m.label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">{modes.find((m) => m.id === mode)?.hint}</p>

        <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">Ask first</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {ORDERS.map((o) => (
            <button key={o.id} onClick={() => setOrder(o.id)} className={chip(order === o.id)}>
              {o.label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">{ORDERS.find((o) => o.id === order)?.hint} Matters when you have more favourites than questions.</p>

        <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">Number of questions</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {COUNTS.map((c) => (
            <button key={c} onClick={() => setCount(c)} className={chip(count === c)}>
              {c}
            </button>
          ))}
        </div>

        <button
          onClick={start}
          disabled={!canStart}
          className="mt-8 w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {canStart ? `Start · ${shown} ${shown === 1 ? 'question' : 'questions'}` : favorites.size === 0 ? 'Add favourites first' : `No favourites saved${windowLabel}`}
        </button>
        {!canStart && (
          <p className="mt-3 rounded-lg bg-amber-50 dark:bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300">
            {favorites.size === 0 ? (
              <>
                You haven't starred any {study.nounPlural} yet. Open{' '}
                <Link to={`${study.basePath}/learn`} className="font-semibold underline">
                  Learn today
                </Link>{' '}
                and tap ☆ on the ones you want to keep.
              </>
            ) : (
              'Try a longer window — none of your favourites were saved that recently.'
            )}
          </p>
        )}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* The game                                                            */
/* ------------------------------------------------------------------ */

interface MissedEntry {
  entry: BankEntry
  skipped: boolean
}

function Runner({ study, questions, onExit, onRestart }: { study: BankStudy; questions: ReviseQuestion[]; onExit: () => void; onRestart: () => void }) {
  const [index, setIndex] = useState(0)
  const [eliminated, setEliminated] = useState<Set<string>>(new Set())
  const [flashWrong, setFlashWrong] = useState<string | null>(null)
  const [hintShown, setHintShown] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [missedThis, setMissedThis] = useState(false)
  const [correct, setCorrect] = useState(0)
  const [wrongAttempts, setWrongAttempts] = useState(0)
  const [skipped, setSkipped] = useState(0)
  const [missed, setMissed] = useState<MissedEntry[]>([])
  const [finished, setFinished] = useState(false)
  const [startTime] = useState(() => Date.now())
  const [elapsedMs, setElapsedMs] = useState(0)
  const [favorites, setFavorites] = useState<FavoriteMap>(() => getFavorites(study.bankKey))
  const savedRef = useRef(false)

  const total = questions.length
  const q = questions[index]

  // Each new question (and the end screen) starts at the top, not wherever the last answer's card left the page.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [index, finished])

  useEffect(() => {
    if (finished) return
    const id = setInterval(() => setElapsedMs(Date.now() - startTime), 250)
    return () => clearInterval(id)
  }, [finished, startTime])

  useEffect(() => {
    if (finished && !savedRef.current) {
      savedRef.current = true
      addSession(study.reviseGameId, { date: new Date().toISOString(), correct, wrongAttempts, skipped, total, timeMs: elapsedMs })
    }
  }, [finished, correct, wrongAttempts, skipped, total, elapsedMs, study.reviseGameId])

  function next() {
    if (index + 1 >= total) {
      setFinished(true)
      return
    }
    setIndex((i) => i + 1)
    setEliminated(new Set())
    setFlashWrong(null)
    setHintShown(false)
    setRevealed(false)
    setMissedThis(false)
  }

  // Enter moves on once the answer is on screen.
  useEffect(() => {
    if (!revealed || finished) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Enter') next()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revealed, finished, index])

  function logMiss(isSkip: boolean) {
    setMissedThis(true)
    study.stats.recordAnswer(q.entry.id, false)
    setMissed((m) => (m.some((x) => x.entry.id === q.entry.id) ? m : [...m, { entry: q.entry, skipped: isSkip }]))
  }

  function choose(option: string) {
    if (revealed || eliminated.has(option)) return
    if (option === q.answer) {
      setRevealed(true)
      if (!missedThis) {
        setCorrect((c) => c + 1)
        study.stats.recordAnswer(q.entry.id, true)
      }
    } else {
      setEliminated((prev) => new Set(prev).add(option))
      setWrongAttempts((w) => w + 1)
      setFlashWrong(option)
      setTimeout(() => setFlashWrong(null), 300)
      if (!missedThis) logMiss(false)
    }
  }

  function skip() {
    if (revealed) return
    setSkipped((s) => s + 1)
    logMiss(true)
    setRevealed(true)
  }

  function toggleFav(id: string) {
    setFavorites((prev) => toggleFavorite(study.bankKey, id, prev))
  }

  if (finished) {
    const accuracy = total > 0 ? Math.round((correct / total) * 1000) / 10 : 0
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <div className="rounded-3xl bg-white dark:bg-slate-800 p-8 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Session complete</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Here's how your favourites held up.</p>
          <div className="mt-6 grid grid-cols-2 gap-4">
            <Stat label="Accuracy" value={`${accuracy}%`} accent="text-indigo-600 dark:text-indigo-400" />
            <Stat label="Time taken" value={formatTime(elapsedMs)} accent="text-slate-900 dark:text-slate-100" />
            <Stat label="Correct first try" value={`${correct} / ${total}`} accent="text-emerald-600 dark:text-emerald-400" />
            <Stat label="Mistakes" value={String(wrongAttempts)} accent="text-rose-600 dark:text-rose-400" />
          </div>

          {missed.length > 0 && (
            <div className="mt-6">
              <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Look at these again</h3>
              <div className="mt-2 divide-y divide-slate-100 dark:divide-slate-700 rounded-2xl bg-slate-50 dark:bg-slate-900/40">
                {missed.map(({ entry, skipped: wasSkipped }) => (
                  <div key={entry.id} className="px-3 py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-900 dark:text-slate-100">{headwordOf(study, entry)}</span>
                      <span className={['rounded-full px-2 py-0.5 text-xs font-semibold', wasSkipped ? 'bg-amber-100 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300' : 'bg-rose-100 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300'].join(' ')}>
                        {wasSkipped ? 'Skipped' : 'Missed'}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">{explanationOf(study, entry)}</p>
                    {entry.hint && <p className="mt-0.5 text-xs text-amber-700 dark:text-amber-300">💡 {entry.hint}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 flex flex-col gap-3">
            <button onClick={onRestart} className="w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99]">
              Practice again
            </button>
            <button onClick={onExit} className="w-full rounded-xl bg-slate-100 dark:bg-slate-700 px-4 py-3 font-semibold text-slate-700 dark:text-slate-300 transition hover:bg-slate-200 active:scale-[0.99]">
              Change settings
            </button>
          </div>
        </div>
      </div>
    )
  }

  const isForward = q.kind === 'forward'
  const isLast = index + 1 >= total
  // The word to pronounce, when the shown side is the single word (One Word Substitution, word -> phrase) — or the options are words.
  const shownIsWord = study.pronounce !== null && (study.pronounce === 'term' ? isForward : !isForward)

  return (
    <div className="mx-auto max-w-xl px-4 py-6">
      <div className="mb-4 flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
        <span>
          Question <span className="font-semibold text-slate-700 dark:text-slate-300">{index + 1}</span> / {total}
        </span>
        <span className="font-mono tabular-nums">{formatTime(elapsedMs)}</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-600">
        <div className="h-full rounded-full bg-indigo-500 transition-all duration-300" style={{ width: `${(index / total) * 100}%` }} />
      </div>
      <div className="mt-4 flex justify-center gap-4 text-xs font-medium">
        <span className="text-emerald-600 dark:text-emerald-400">✓ {correct}</span>
        <span className="text-amber-600 dark:text-amber-400">⏭ {skipped}</span>
        <span className="text-rose-600 dark:text-rose-400">✕ {wrongAttempts}</span>
      </div>

      <div className="mt-6 rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
        <div className="text-center">
          <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-indigo-500 dark:text-indigo-400">{isForward ? study.forward.ask : study.reverse.ask}</div>
          <div className="flex items-center justify-center gap-3">
            <div className={['font-extrabold tracking-tight text-slate-900 dark:text-slate-100', q.prompt.length > 60 ? 'text-lg' : 'text-2xl'].join(' ')}>{q.prompt}</div>
            {shownIsWord && <SpeakerButton key={q.entry.id} word={q.prompt} />}
          </div>
          {shownIsWord && <Phonetic word={q.prompt} className="mt-1" />}

          {!hintShown && !revealed && q.entry.hint && (
            <button
              onClick={() => setHintShown(true)}
              className="mt-4 rounded-full bg-amber-50 dark:bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300 transition hover:bg-amber-100"
            >
              💡 Show the hint
            </button>
          )}
          {hintShown && !revealed && <p className="mt-4 text-sm font-semibold text-amber-700 dark:text-amber-300">Hint: {q.entry.hint}</p>}
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          {q.options.map((option) => {
            const isEliminated = eliminated.has(option)
            const isAnswer = option === q.answer
            const showCorrect = revealed && isAnswer
            const showWrong = flashWrong === option
            return (
              <button
                key={option}
                onClick={() => choose(option)}
                disabled={isEliminated || revealed}
                className={[
                  'rounded-xl border-2 px-4 py-3 text-left text-sm font-medium transition-colors',
                  showCorrect ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 animate-pop' : '',
                  showWrong ? 'border-rose-400 bg-rose-50 dark:bg-rose-500/10 text-rose-800 dark:text-rose-300 animate-shake' : '',
                  !showCorrect && !showWrong && isEliminated ? 'border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-300 dark:text-slate-600 line-through' : '',
                  !showCorrect && !showWrong && !isEliminated && !revealed ? 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:border-indigo-300 hover:bg-indigo-50' : '',
                  !showCorrect && !showWrong && !isEliminated && revealed ? 'border-slate-100 dark:border-slate-700 text-slate-400 dark:text-slate-500' : '',
                ].join(' ')}
              >
                {option}
              </button>
            )
          })}
        </div>
      </div>

      {revealed ? (
        <div className="mt-5">
          <p className={['mb-3 text-center text-sm font-semibold', missedThis ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'].join(' ')}>
            {missedThis ? 'Here is the one to remember' : 'Correct!'}
          </p>
          <BankEntryCard study={study} entry={q.entry} isFavorite={favorites.has(q.entry.id)} favoritedAt={favorites.get(q.entry.id)} onToggleFavorite={() => toggleFav(q.entry.id)} />
          <p className="mt-3 text-center text-xs text-slate-400 dark:text-slate-500">Mastered it? Un-star it to drop it from future revision.</p>
          <button onClick={next} className="mt-4 w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99]">
            {isLast ? 'Finish ✓' : 'Next →'}
          </button>
        </div>
      ) : (
        <div className="mt-6 flex justify-center">
          <button onClick={skip} className="rounded-full bg-slate-100 dark:bg-slate-700 px-6 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300 transition hover:bg-slate-200">
            Skip →
          </button>
        </div>
      )}

      <div className="mt-6 text-center">
        <button onClick={onExit} className="text-sm text-slate-400 dark:text-slate-500 underline-offset-2 hover:text-slate-600 hover:underline">
          End session
        </button>
      </div>
    </div>
  )
}
