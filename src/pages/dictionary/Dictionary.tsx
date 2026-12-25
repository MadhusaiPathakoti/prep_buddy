import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { DICT_BANK, DICT_BASE, lookUp, recentWords, rememberWord, toggleWord, wordId, type LookupResult } from '../../lib/dictionary'
import { getFavorites, type FavoriteMap } from '../../lib/favorites'
import { card, greyBtn, primaryBtn, quiet } from '../englishSubject/shared'
import EntryCard from './EntryCard'

const wordLink = (w: string) => `${DICT_BASE}?w=${encodeURIComponent(w)}`

function Result({ word, favourites, onToggle, onFound }: { word: string; favourites: FavoriteMap; onToggle: (f: FavoriteMap) => void; onFound: (recent: string[]) => void }) {
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<{ result?: LookupResult; error?: string }>({})
  useEffect(() => {
    let current = true
    lookUp(word).then(
      (result) => {
        if (!current) return
        setState({ result })
        if (result.entry) onFound(rememberWord(result.entry.word))
      },
      (err: Error) => current && setState({ error: err.message }),
    )
    return () => {
      current = false
    }
  }, [word, attempt, onFound])

  if (state.error)
    return (
      <div className={`text-center ${card}`} role="alert">
        <p className="text-slate-700 dark:text-slate-300">{state.error}</p>
        <button
          type="button"
          onClick={() => {
            setState({})
            setAttempt(attempt + 1)
          }}
          className={`mt-4 ${greyBtn}`}
        >
          Try again
        </button>
      </div>
    )
  if (!state.result)
    return (
      <p className={`animate-pulse text-center ${card} ${quiet}`} role="status">
        Looking up “{word}”…
      </p>
    )
  const { result } = state
  if (!result.entry)
    return (
      <div className={card}>
        <p className="text-slate-700 dark:text-slate-300">“{word}” does not look like an English word.{result.suggestions.length > 0 && ' Did you mean:'}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {result.suggestions.map((s) => (
            <Link key={s} to={wordLink(s)} className={greyBtn}>
              {s}
            </Link>
          ))}
        </div>
      </div>
    )
  const { entry } = result
  const id = wordId(entry.word)
  return (
    <>
      <EntryCard entry={entry} isFavorite={favourites.has(id)} favoritedAt={favourites.get(id)} onToggle={() => onToggle(toggleWord(entry))} />
      <p className={`mt-3 text-center ${quiet}`}>Written and drawn by AI, so check anything that looks odd.</p>
    </>
  )
}

export default function Dictionary() {
  const [params, setParams] = useSearchParams()
  const word = (params.get('w') ?? '').trim()
  const [favourites, setFavourites] = useState<FavoriteMap>(() => getFavorites(DICT_BANK))
  const [recent, setRecent] = useState(recentWords)
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/english" className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
        ← English
      </Link>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">PrepBuddy Dictionary</h1>
        <Link to={`${DICT_BASE}/favourites`} className={greyBtn}>
          ★ Favourites and game ({favourites.size})
        </Link>
      </div>
      <form
        key={word}
        onSubmit={(e) => {
          e.preventDefault()
          const w = String(new FormData(e.currentTarget).get('w')).trim()
          if (w) setParams({ w })
        }}
        className="mt-6 flex gap-2"
      >
        <input
          name="w"
          type="search"
          defaultValue={word}
          maxLength={40}
          autoCapitalize="none"
          autoComplete="off"
          placeholder="Search any word, phrase or idiom"
          aria-label="Search any word, phrase or idiom"
          className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none focus:border-indigo-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        />
        <button type="submit" className={primaryBtn}>
          Search
        </button>
      </form>

      <div className="mt-6">
        {word ? (
          <Result key={word} word={word} favourites={favourites} onToggle={setFavourites} onFound={setRecent} />
        ) : (
          <p className={quiet}>You get the meaning, part of speech, pronunciation, synonyms, antonyms, two example sentences and a picture to remember it by.</p>
        )}
      </div>
      {recent.length > 0 && (
        <section className="mt-8">
          <h2 className="font-semibold text-slate-800 dark:text-slate-200">Recent searches</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {recent.map((w) => (
              <Link key={w} to={wordLink(w)} className={greyBtn}>
                {favourites.has(wordId(w)) && '★ '}
                {w}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
