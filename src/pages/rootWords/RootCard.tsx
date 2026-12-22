import { useState } from 'react'
import { Link } from 'react-router-dom'
import { SpeakerButton } from '../../components/Pronounce'
import { partFor, rootLabel, SOURCE_LABEL, type Root, type RootWord } from '../../lib/rootWords'

import { HOME } from './ui'

export function Page({ title, intro, children, back = HOME, backLabel = 'Root Words', wide = false }: { title: string; intro?: string; children: React.ReactNode; back?: string; backLabel?: string; wide?: boolean }) {
  return (
    <div className={`mx-auto px-4 py-10 ${wide ? 'max-w-4xl' : 'max-w-3xl'}`}>
      <Link to={back} className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← {backLabel}
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">{title}</h1>
      {intro && <p className="mt-2 text-slate-500 dark:text-slate-400">{intro}</p>}
      {children}
    </div>
  )
}

export function Loading({ error }: { error?: boolean }) {
  return error ? (
    <p className="mt-6 rounded-lg bg-rose-50 dark:bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">Could not load the root words. Check your connection and try again.</p>
  ) : (
    <p className="mt-6 text-slate-400 dark:text-slate-500">Loading the roots…</p>
  )
}

/** The word in a sentence, in bold (any ending: "abbreviated", "abbreviating"). */
function Highlight({ text, word }: { text: string; word: string }) {
  const stem = word.length > 4 ? word.toLowerCase().replace(/(e|y)$/, '') : word.toLowerCase()
  const re = new RegExp(`\\b(${stem.replace(/[^a-z]/g, '')}[a-z]*)`, 'i')
  const m = re.exec(text)
  if (!m) return <>{text}</>
  return (
    <>
      {text.slice(0, m.index)}
      <strong className="font-semibold text-slate-900 dark:text-slate-100">{m[0]}</strong>
      {text.slice(m.index + m[0].length)}
    </>
  )
}

function Chips({ label, words, tone }: { label: string; words: string[]; tone: 'green' | 'rose' }) {
  if (words.length === 0) return null
  const cls = tone === 'green' ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' : 'bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300'
  return (
    <div className="flex flex-wrap items-baseline gap-1.5">
      <span className="mr-1 text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">{label}</span>
      {words.map((w) => (
        <span key={w} className={`rounded-md px-2 py-0.5 text-sm ${cls}`}>
          {w}
        </span>
      ))}
    </div>
  )
}

/** Everything about one word of the family: pronunciation, part of speech, meaning, how it is built, usage, examples, synonyms, antonyms. */
export function WordDetail({ w, root }: { w: RootWord; root: Root }) {
  const part = partFor(w, root.id)
  return (
    <div className="rounded-2xl bg-slate-50 dark:bg-slate-900/40 p-4 ring-1 ring-slate-100 dark:ring-slate-700/60">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h3 className="text-xl font-extrabold text-slate-900 dark:text-slate-100">{w.word}</h3>
        <SpeakerButton word={w.word} size="sm" />
        {w.pronunciation && <span className="font-mono text-sm text-slate-500 dark:text-slate-400">/{w.pronunciation}/</span>}
        {w.pos && <span className="rounded-md bg-indigo-50 dark:bg-indigo-500/10 px-2 py-0.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300">{w.pos}</span>}
      </div>
      <p className="mt-2 text-slate-800 dark:text-slate-200">{w.meaning}</p>
      {w.hindi && <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{w.hindi}</p>}
      {part && (
        <p className="mt-2 text-sm">
          <span className="font-semibold text-amber-700 dark:text-amber-300">Built from: </span>
          <span className="text-slate-700 dark:text-slate-300">{part}</span>
        </p>
      )}
      {w.usage && (
        <p className="mt-2 text-sm">
          <span className="font-semibold text-slate-600 dark:text-slate-300">Usage: </span>
          <span className="text-slate-600 dark:text-slate-400">{w.usage}</span>
        </p>
      )}
      {w.examples.length > 0 && (
        <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-400">
          {w.examples.map((e) => (
            <li key={e}>
              <Highlight text={e} word={w.word} />
            </li>
          ))}
        </ol>
      )}
      <div className="mt-3 space-y-1.5">
        <Chips label="Synonyms" words={w.synonyms} tone="green" />
        <Chips label="Antonyms" words={w.antonyms} tone="rose" />
      </div>
      {w.sources.length > 0 && <p className="mt-2 text-[11px] text-slate-400 dark:text-slate-500">In: {w.sources.map((s) => SOURCE_LABEL[s]).join(' · ')}</p>}
    </div>
  )
}

export function StarButton({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      aria-pressed={on}
      aria-label={on ? 'Remove from favourites' : 'Add to favourites'}
      title={on ? 'Remove from favourites' : 'Add to favourites'}
      className={['rounded-xl px-3 py-2 text-sm font-semibold ring-1 transition', on ? 'bg-amber-100 text-amber-700 ring-amber-300 dark:bg-amber-500/20 dark:text-amber-300 dark:ring-amber-500/40' : 'bg-white text-slate-600 ring-slate-200 hover:bg-amber-50 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-600'].join(' ')}
    >
      {on ? '★ Favourite' : '☆ Favourite'}
    </button>
  )
}

export function CompleteButton({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      aria-pressed={on}
      className={['rounded-xl px-3 py-2 text-sm font-semibold ring-1 transition', on ? 'bg-emerald-100 text-emerald-700 ring-emerald-300 dark:bg-emerald-500/20 dark:text-emerald-300 dark:ring-emerald-500/40' : 'bg-white text-slate-600 ring-slate-200 hover:bg-emerald-50 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-600'].join(' ')}
    >
      {on ? '✓ Completed' : 'Mark as completed'}
    </button>
  )
}

/** A root's header: its spellings, meaning and origin, with the favourite and completed buttons. */
export function RootHeader({ root, starred, completed, onStar, onComplete }: { root: Root; starred: boolean; completed: boolean; onStar: () => void; onComplete: () => void }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <div className="flex flex-wrap items-baseline gap-x-3">
          <h2 className="text-3xl font-black tracking-tight text-indigo-700 dark:text-indigo-300">{rootLabel(root)}</h2>
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">{root.origin}</span>
        </div>
        <p className="mt-1 text-lg font-semibold text-slate-800 dark:text-slate-200">“{root.meaning}”</p>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {root.words.length} words from this root
          {root.forms.length > 3 && <> · also spelt {root.forms.slice(3).join(', ')}</>}
        </p>
      </div>
      <div className="flex gap-2">
        <StarButton on={starred} onToggle={onStar} />
        <CompleteButton on={completed} onToggle={onComplete} />
      </div>
    </div>
  )
}

/** The root and every word from it. With `collapsible`, words show as a list until opened (the library). */
export function RootFamily({ root, collapsible = false }: { root: Root; collapsible?: boolean }) {
  const [open, setOpen] = useState<string | null>(null)
  if (!collapsible) {
    return (
      <div className="mt-5 space-y-3">
        {root.words.map((w) => (
          <WordDetail key={w.key} w={w} root={root} />
        ))}
      </div>
    )
  }
  return (
    <ul className="mt-4 space-y-2">
      {root.words.map((w) => (
        <li key={w.key}>
          {open === w.key ? (
            <div>
              <button onClick={() => setOpen(null)} className="mb-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                ▾ {w.word}
              </button>
              <WordDetail w={w} root={root} />
            </div>
          ) : (
            <button onClick={() => setOpen(w.key)} className="flex w-full items-baseline gap-2 rounded-xl px-3 py-2 text-left transition hover:bg-slate-50 dark:hover:bg-slate-700/40">
              <span className="text-slate-400">▸</span>
              <span className="font-bold text-slate-900 dark:text-slate-100">{w.word}</span>
              <span className="truncate text-sm text-slate-500 dark:text-slate-400">— {w.meaning}</span>
            </button>
          )}
        </li>
      ))}
    </ul>
  )
}
