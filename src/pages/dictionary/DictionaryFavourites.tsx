import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import DateRangeFilter from '../../components/DateRangeFilter'
import MCQQuizRunner from '../../components/MCQQuizRunner'
import { buildDictionaryGame, DICT_BANK, DICT_BASE, GAME_TYPES, pickForGame, recordGame, wordId, type DictEntry, type GameType } from '../../lib/dictionary'
import { loadEntries, toggleFavourite, useDictionaryFavourites } from '../../lib/dictionaryShared'
import { starredWithin, type DateRange } from '../../lib/englishSubject/confusing'
import type { MCQQuestion } from '../../lib/generators'
import { pillClass } from '../../lib/grammarUi'
import { loadMnemonicBank } from '../../lib/mnemonicVocab'
import { card, greyBtn, heading, primaryBtn, quiet } from '../englishSubject/shared'
import EntryCard from './EntryCard'

const COUNTS = [5, 10, 20, 30]
const PAGE = 20
const label = 'font-semibold text-slate-800 dark:text-slate-200'

/** The starred words of a date range, as cards or as a game. */
export default function DictionaryFavourites() {
  const favourites = useDictionaryFavourites()
  const [range, setRange] = useState<DateRange>({ from: '', to: '' })
  const [types, setTypes] = useState<GameType[]>(GAME_TYPES.map((t) => t.id))
  const [count, setCount] = useState(10)
  const [game, setGame] = useState<{ questions: MCQQuestion[]; no: number } | null>(null)
  const [problem, setProblem] = useState('')

  const [shown, setShown] = useState(PAGE)
  const [cards, setCards] = useState<ReadonlyMap<string, DictEntry>>(new Map())
  const [attempt, setAttempt] = useState(0)
  const [failed, setFailed] = useState(false)

  // newest first
  const chosen = useMemo(
    () =>
      [...favourites]
        .filter(([, at]) => starredWithin(at, range))
        .sort((a, b) => (b[1] ?? '').localeCompare(a[1] ?? ''))
        .map(([id]) => id),
    [favourites, range],
  )
  const visible = useMemo(() => chosen.slice(0, shown), [chosen, shown])
  useEffect(() => {
    let current = true
    loadEntries(visible).then(
      (list) => {
        if (!current) return
        setFailed(false)
        setCards((old) => new Map([...old, ...list.map((e): [string, DictEntry] => [wordId(e.word), e])]))
      },
      () => current && setFailed(true),
    )
    return () => {
      current = false
    }
  }, [visible, attempt])

  const start = async () => {
    setProblem('')
    // twice as many words as questions, as some have no antonyms to ask
    const loaded = await Promise.all([loadMnemonicBank(), loadEntries(pickForGame(chosen, count * 2))]).catch(() => null)
    if (!loaded) return setProblem('Could not load the game. Please check your connection and try again.')
    const questions = buildDictionaryGame(loaded[1], types, count, loaded[0])
    if (!questions.length) return setProblem('These words have no antonyms to ask. Choose another kind of question too.')
    setGame((g) => ({ questions, no: (g?.no ?? 0) + 1 }))
    window.scrollTo(0, 0)
  }

  if (game)
    return (
      <MCQQuizRunner
        key={game.no}
        gameId={DICT_BANK}
        questions={game.questions}
        showCorrectInReview
        pronounce={{ term: true, options: true }}
        onExit={() => setGame(null)}
        onRestart={start}
        onFinish={({ missedIds }) => recordGame(game.questions, missedIds)}
      />
    )

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to={DICT_BASE} className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
        ← PrepBuddy Dictionary
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Favourite words</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">Choose when you added them, then read the cards or play the game. Words you missed last time come first. The synonyms and antonyms of uploaded editorials are added here for everyone; removing one only removes it for you.</p>

      {favourites.size === 0 ? (
        <section className={`mt-6 text-center ${card}`}>
          <p className="text-slate-700 dark:text-slate-300">You have no favourites yet. Search a word and tap ☆ to add it here.</p>
          <Link to={DICT_BASE} className={`mt-4 inline-block ${primaryBtn}`}>
            🔎 Search a word
          </Link>
        </section>
      ) : (
        <>
          <section className={`mt-6 space-y-6 ${card}`}>
            <DateRangeFilter range={range} onChange={setRange} />
            <div>
              <h2 className={label}>Kinds of question</h2>
              <div className="mt-2 flex flex-wrap gap-2">
                {GAME_TYPES.map((t) => {
                  const on = types.includes(t.id)
                  return (
                    <button key={t.id} type="button" aria-pressed={on} onClick={() => setTypes(on ? types.filter((x) => x !== t.id) : [...types, t.id])} className={pillClass(on)}>
                      {t.label}
                    </button>
                  )
                })}
              </div>
            </div>
            <div>
              <h2 className={label}>Questions, at most</h2>
              <div className="mt-2 flex gap-2">
                {COUNTS.map((c) => (
                  <button key={c} type="button" aria-pressed={count === c} onClick={() => setCount(c)} className={pillClass(count === c)}>
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <button type="button" onClick={start} disabled={!chosen.length || !types.length} className={`w-full ${primaryBtn}`}>
              {!chosen.length ? 'No favourites in these dates' : !types.length ? 'Choose a kind of question' : `Play with ${chosen.length} ${chosen.length === 1 ? 'word' : 'words'}`}
            </button>
            {problem && (
              <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">
                {problem}
              </p>
            )}
          </section>
          <h2 className={`mt-8 ${heading}`}>
            {chosen.length} of {favourites.size} {favourites.size === 1 ? 'favourite' : 'favourites'}
          </h2>
          {chosen.length === 0 && <p className={`mt-2 ${quiet}`}>Try a wider range of dates.</p>}
          <div className="mt-4 space-y-4">
            {visible.map((id) => {
              const e = cards.get(id)
              return e && <EntryCard key={id} entry={e} isFavorite favoritedAt={favourites.get(id)} onToggle={() => toggleFavourite(e)} />
            })}
          </div>
          {failed && (
            <p role="alert" className="mt-4 text-sm text-rose-600 dark:text-rose-400">
              Some words could not be loaded.{' '}
              <button type="button" onClick={() => setAttempt(attempt + 1)} className="font-semibold underline">
                Try again
              </button>
            </p>
          )}
          {chosen.length > shown && (
            <button type="button" onClick={() => setShown(shown + PAGE)} className={`mt-4 w-full ${greyBtn}`}>
              Show more ({chosen.length - shown} left)
            </button>
          )}
        </>
      )}
    </div>
  )
}
