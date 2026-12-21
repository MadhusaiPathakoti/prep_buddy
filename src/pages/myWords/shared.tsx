import { Link } from 'react-router-dom'
import { pillClass } from '../../lib/grammarUi'
import { countBySource, filterPool, SOURCES, sourceLabel, type MyWord, type PoolFilter, type SourceId, type Which } from '../../lib/myWords/pool'

export const HOME = '/english/my-words'

export function Page({ title, intro, children, back = HOME, backLabel = 'My Words' }: { title: string; intro?: string; children: React.ReactNode; back?: string; backLabel?: string }) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link to={back} className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← {backLabel}
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">{title}</h1>
      {intro && <p className="mt-2 text-slate-500 dark:text-slate-400">{intro}</p>}
      {children}
    </div>
  )
}

export const card = 'rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700'
export const primaryBtn =
  'w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60'
export const secondaryBtn = 'w-full rounded-xl bg-slate-100 dark:bg-slate-700 px-4 py-3 font-semibold text-slate-700 dark:text-slate-300 transition hover:bg-slate-200 active:scale-[0.99]'

export function Loading() {
  return <p className="mt-8 text-center text-sm text-slate-500 dark:text-slate-400">Gathering your words from every bank…</p>
}

/** Shown when the player has not learnt or starred anything yet. */
export function NoWords() {
  return (
    <div className={`mt-8 text-center ${card}`}>
      <p className="text-4xl">🌱</p>
      <h2 className="mt-3 text-xl font-bold text-slate-900 dark:text-slate-100">No words yet</h2>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        Mark words as learnt or star them in Vocabulary, Mnemonic, The Hindu, Idioms, Phrasal Verbs, One Word, Synonyms, Word Usage or a Daily Checklist day, and they show up here.
      </p>
      <Link to="/english" className="mt-5 inline-block rounded-xl bg-indigo-600 px-5 py-2.5 font-semibold text-white transition hover:bg-indigo-500">
        Go to English →
      </Link>
    </div>
  )
}

export function FailedNote({ failed }: { failed: SourceId[] }) {
  if (failed.length === 0) return null
  return (
    <p className="mt-4 rounded-lg bg-amber-50 dark:bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-300">
      Couldn't load {failed.map(sourceLabel).join(', ')} right now, so {failed.length === 1 ? 'its' : 'their'} words are left out.
    </p>
  )
}

/** Which banks and which words (all, starred, learnt) a game draws from. Only banks with words are offered. */
export function PoolPicker({ words, filter, onChange }: { words: readonly MyWord[]; filter: PoolFilter; onChange: (f: PoolFilter) => void }) {
  const counts = countBySource(words)
  const present = SOURCES.filter((s) => counts[s.id] > 0)
  const toggle = (id: SourceId) => {
    const on = filter.sources.includes(id)
    onChange({ ...filter, sources: on ? filter.sources.filter((s) => s !== id) : [...filter.sources, id] })
  }
  const allOn = present.every((s) => filter.sources.includes(s.id))
  const chosen = filterPool(words, filter).length
  return (
    <>
      <h2 className="font-semibold text-slate-800 dark:text-slate-200">Banks</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        <button onClick={() => onChange({ ...filter, sources: allOn ? [] : present.map((s) => s.id) })} className={pillClass(allOn)}>
          All
        </button>
        {present.map((s) => (
          <button key={s.id} onClick={() => toggle(s.id)} className={pillClass(filter.sources.includes(s.id))} aria-pressed={filter.sources.includes(s.id)}>
            {s.icon} {s.label} <span className="opacity-70">{counts[s.id]}</span>
          </button>
        ))}
      </div>

      <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">Words</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {(
          [
            ['all', 'Learnt + starred'],
            ['starred', '★ Starred only'],
            ['learnt', '✓ Learnt only'],
          ] as [Which, string][]
        ).map(([id, label]) => (
          <button key={id} onClick={() => onChange({ ...filter, which: id })} className={pillClass(filter.which === id)}>
            {label}
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400" aria-live="polite">
        {chosen} word{chosen === 1 ? '' : 's'} chosen.
      </p>
    </>
  )
}

export function CountPicker({ value, options, onChange, label = 'Number of questions' }: { value: number; options: number[]; onChange: (n: number) => void; label?: string }) {
  return (
    <>
      <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">{label}</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((c) => (
          <button key={c} onClick={() => onChange(c)} className={pillClass(value === c)}>
            {c}
          </button>
        ))}
      </div>
    </>
  )
}

/** Everything about a word, shown after an answer. */
export function WordFacts({ word }: { word: MyWord }) {
  return (
    <div className="rounded-2xl bg-slate-50 dark:bg-slate-900/40 px-4 py-3 text-sm">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-lg font-bold text-slate-900 dark:text-slate-100">{word.word}</span>
        <span className="text-xs text-slate-400 dark:text-slate-500">{sourceLabel(word.source)}</span>
      </div>
      <p className="mt-1 text-slate-700 dark:text-slate-300">{word.meaning}</p>
      {word.hindi && <p className="mt-0.5 text-slate-500 dark:text-slate-400">{word.hindi}</p>}
      {word.examples[0] && <p className="mt-2 italic text-slate-600 dark:text-slate-400">“{word.examples[0]}”</p>}
      {(word.synonyms.length > 0 || word.antonyms.length > 0) && (
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          {word.synonyms.length > 0 && (
            <>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">Synonyms:</span> {word.synonyms.slice(0, 5).join(', ')}
            </>
          )}
          {word.synonyms.length > 0 && word.antonyms.length > 0 && ' · '}
          {word.antonyms.length > 0 && (
            <>
              <span className="font-semibold text-rose-600 dark:text-rose-400">Antonyms:</span> {word.antonyms.slice(0, 5).join(', ')}
            </>
          )}
        </p>
      )}
    </div>
  )
}
