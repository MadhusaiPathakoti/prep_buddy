import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import VoiceInputButton from '../../components/VoiceInputButton'
import { lookupWord } from '../../lib/dictionaryApi'
import { addCustomOneWordEntry, getCustomOneWordById } from '../../lib/oneWordStore'
import { getFavoriteIds, toggleFavorite } from '../../lib/favorites'
import { ONE_WORD_BANK } from '../../data/oneWordSubstitutes'
import type { BankEntry, Difficulty } from '../../lib/types'

const BANK_KEY = 'one-word-substitution'

const DIFFICULTIES: { id: Difficulty; label: string }[] = [
  { id: 'easy', label: 'Easy' },
  { id: 'medium', label: 'Medium' },
  { id: 'hard', label: 'Hard' },
]

function slugify(word: string): string {
  return word
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function capitalize(text: string): string {
  return text.length === 0 ? text : text.charAt(0).toUpperCase() + text.slice(1)
}

type Status = 'idle' | 'loading' | 'error' | 'success'

export default function AddOneWord() {
  const [word, setWord] = useState('')
  const [difficulty, setDifficulty] = useState<Difficulty>('medium')
  const [example2, setExample2] = useState('')
  const [status, setStatus] = useState<Status>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const [added, setAdded] = useState<BankEntry | null>(null)
  const [duplicate, setDuplicate] = useState<BankEntry | null>(null)
  const [duplicateIsFavorite, setDuplicateIsFavorite] = useState(false)

  function handleToggleDuplicateFavorite() {
    if (!duplicate) return
    const next = toggleFavorite(BANK_KEY, duplicate.id)
    setDuplicateIsFavorite(next.has(duplicate.id))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const trimmed = word.trim()
    if (trimmed === '') return

    setStatus('loading')
    setErrorMessage('')
    setDuplicate(null)
    try {
      const seedMatch = ONE_WORD_BANK.find((w) => w.meaning.toLowerCase() === trimmed.toLowerCase())
      const [existingCustom, lookupResult] = await Promise.all([
        seedMatch ? Promise.resolve(null) : getCustomOneWordById(`custom-${slugify(trimmed)}`),
        lookupWord(trimmed),
      ])
      const existing = seedMatch ?? existingCustom
      if (existing) {
        setStatus('error')
        setErrorMessage(`"${existing.meaning}" is already in the phrase bank.`)
        setDuplicate(existing)
        setDuplicateIsFavorite(getFavoriteIds(BANK_KEY).has(existing.id))
        return
      }

      // Unlike Vocabulary/Idioms, here the phrase (term) is the definition and the
      // single word is the meaning being tested - so the fields from a normal word
      // lookup are swapped when building the entry.
      const { meaning: definition, example, hint } = lookupResult
      const entry: BankEntry = {
        id: `custom-${slugify(trimmed)}`,
        term: capitalize(definition),
        meaning: capitalize(trimmed),
        hint,
        example,
        // the optional second sentence is only sent when written, so a bank without the field still accepts the entry
        ...(example2.trim() ? { example2: example2.trim() } : {}),
        difficulty,
        createdAt: new Date().toISOString(),
      }
      await addCustomOneWordEntry(entry)
      // New entries are automatically starred for daily revision.
      toggleFavorite(BANK_KEY, entry.id)
      setAdded(entry)
      setStatus('success')
      setWord('')
    } catch (err) {
      setStatus('error')
      setErrorMessage(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link to="/english/one-word-substitution" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← One Word Substitution
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Add a One-Word Substitute</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">
        Type a word — we'll look up its meaning, turn it into a "replace the phrase with one word" question, and add
        it to the shared phrase bank for everyone, for good.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
        <label htmlFor="new-one-word" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
          Word
        </label>
        <div className="mt-2 flex items-center gap-2">
          <input
            id="new-one-word"
            value={word}
            onChange={(e) => {
              setWord(e.target.value)
              if (status !== 'idle') setStatus('idle')
            }}
            placeholder="e.g. bibliophile"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-3 text-lg text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-400"
          />
          <VoiceInputButton
            onResult={(text) => {
              setWord(text)
              if (status !== 'idle') setStatus('idle')
            }}
          />
        </div>

        <label htmlFor="new-example2" className="mt-6 block text-sm font-semibold text-slate-800 dark:text-slate-200">
          Your own example sentence <span className="font-normal text-slate-400 dark:text-slate-500">(optional — shown as the second example)</span>
        </label>
        <input
          id="new-example2"
          value={example2}
          onChange={(e) => setExample2(e.target.value)}
          maxLength={300}
          placeholder="Use the word in a sentence of your own"
          autoComplete="off"
          className="mt-2 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-2.5 text-sm text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-400"
        />

        <h2 className="mt-6 text-sm font-semibold text-slate-800 dark:text-slate-200">Difficulty</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {DIFFICULTIES.map((d) => (
            <button
              type="button"
              key={d.id}
              onClick={() => setDifficulty(d.id)}
              className={[
                'rounded-lg px-4 py-2 text-sm font-semibold transition',
                difficulty === d.id ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200',
              ].join(' ')}
            >
              {d.label}
            </button>
          ))}
        </div>

        <button
          type="submit"
          disabled={status === 'loading' || word.trim() === ''}
          className="mt-8 w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {status === 'loading' ? 'Looking up…' : 'Look up & add'}
        </button>

        {status === 'error' && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-rose-50 dark:bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">
            <span>{errorMessage}</span>
            {duplicate && (
              <button
                type="button"
                onClick={handleToggleDuplicateFavorite}
                className={['shrink-0 whitespace-nowrap font-semibold hover:underline', duplicateIsFavorite ? 'text-amber-600 dark:text-amber-400' : 'text-indigo-600 dark:text-indigo-400'].join(' ')}
              >
                {duplicateIsFavorite ? '★ Added to favourites' : '☆ Add to favourites'}
              </button>
            )}
          </div>
        )}
      </form>

      {status === 'success' && added && (
        <div className="mt-6 rounded-3xl bg-emerald-50 dark:bg-emerald-500/10 p-6 ring-1 ring-emerald-200">
          <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">Added to the shared phrase bank for everyone — and starred for daily revision!</p>
          <div className="mt-3 flex items-center gap-2">
            <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">{added.meaning}</h3>
            <span className="rounded-full bg-emerald-100 dark:bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold capitalize text-emerald-700 dark:text-emerald-300">
              {added.difficulty}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{added.term}</p>
          {added.example ? (
            <>
              <p className="mt-2 text-xs italic text-slate-400 dark:text-slate-500">"{added.example}"</p>
              {added.example2 && <p className="mt-1 text-xs italic text-slate-400 dark:text-slate-500">"{added.example2}"</p>}
            </>
          ) : (
            <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">No example sentence found for this one — feel free to add your own when studying it.</p>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <Link to="/english/one-word-substitution/library" className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
              View in library →
            </Link>
            <Link to="/english/one-word-substitution/quiz" className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
              Play the quiz →
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
