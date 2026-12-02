import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import VoiceInputButton from '../../components/VoiceInputButton'
import { lookupWord } from '../../lib/dictionaryApi'
import { addCustomIdiom, getCustomIdiomById } from '../../lib/idiomsStore'
import { getFavoriteIds, toggleFavorite } from '../../lib/favorites'
import { IDIOMS_BANK } from '../../data/idioms'
import type { BankEntry, Difficulty } from '../../lib/types'

const BANK_KEY = 'idioms'

const DIFFICULTIES: { id: Difficulty; label: string }[] = [
  { id: 'easy', label: 'Easy' },
  { id: 'medium', label: 'Medium' },
  { id: 'hard', label: 'Hard' },
]

function slugify(phrase: string): string {
  return phrase
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

type Status = 'idle' | 'loading' | 'error' | 'success'

export default function AddIdiom() {
  const [idiom, setIdiom] = useState('')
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
    const trimmed = idiom.trim()
    if (trimmed === '') return

    setStatus('loading')
    setErrorMessage('')
    setDuplicate(null)
    try {
      const seedMatch = IDIOMS_BANK.find((w) => w.term.toLowerCase() === trimmed.toLowerCase())
      const [existingCustom, lookupResult] = await Promise.all([
        seedMatch ? Promise.resolve(null) : getCustomIdiomById(`custom-${slugify(trimmed)}`),
        lookupWord(trimmed),
      ])
      const existing = seedMatch ?? existingCustom
      if (existing) {
        setStatus('error')
        setErrorMessage(`"${existing.term}" is already in the idiom bank.`)
        setDuplicate(existing)
        setDuplicateIsFavorite(getFavoriteIds(BANK_KEY).has(existing.id))
        return
      }

      const { meaning, example, hint } = lookupResult
      const entry: BankEntry = {
        id: `custom-${slugify(trimmed)}`,
        term: trimmed.charAt(0).toUpperCase() + trimmed.slice(1),
        meaning,
        example,
        // the optional second sentence is only sent when written, so a bank without the field still accepts the entry
        ...(example2.trim() ? { example2: example2.trim() } : {}),
        hint,
        difficulty,
        createdAt: new Date().toISOString(),
      }
      await addCustomIdiom(entry)
      // New idioms are automatically starred for daily revision.
      toggleFavorite(BANK_KEY, entry.id)
      setAdded(entry)
      setStatus('success')
      setIdiom('')
    } catch (err) {
      setStatus('error')
      setErrorMessage(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link to="/english/idioms" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← Idioms
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Add an Idiom</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">
        Type an idiom — we'll look up its meaning and an example sentence and add it to the shared idiom bank for
        everyone, for good.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
        <label htmlFor="new-idiom" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
          Idiom
        </label>
        <div className="mt-2 flex items-center gap-2">
          <input
            id="new-idiom"
            value={idiom}
            onChange={(e) => {
              setIdiom(e.target.value)
              if (status !== 'idle') setStatus('idle')
            }}
            placeholder="e.g. spill the beans"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-3 text-lg text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-400"
          />
          <VoiceInputButton
            onResult={(text) => {
              setIdiom(text)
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
          placeholder="Use the idiom in a sentence of your own"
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
          disabled={status === 'loading' || idiom.trim() === ''}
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
          <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">Added to the shared idiom bank for everyone — and starred for daily revision!</p>
          <div className="mt-3 flex items-center gap-2">
            <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">{added.term}</h3>
            <span className="rounded-full bg-emerald-100 dark:bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold capitalize text-emerald-700 dark:text-emerald-300">
              {added.difficulty}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{added.meaning}</p>
          {added.example ? (
            <>
              <p className="mt-2 text-xs italic text-slate-400 dark:text-slate-500">"{added.example}"</p>
              {added.example2 && <p className="mt-1 text-xs italic text-slate-400 dark:text-slate-500">"{added.example2}"</p>}
            </>
          ) : (
            <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">No example sentence found for this one — feel free to add your own when studying it.</p>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <Link to="/english/idioms/library" className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
              View in library →
            </Link>
            <Link to="/english/idioms/quiz" className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
              Play the quiz →
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
