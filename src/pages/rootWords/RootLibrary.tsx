import { useMemo, useState } from 'react'
import { rootLabel } from '../../lib/rootWords'
import { Loading, Page, RootFamily, RootHeader } from './RootCard'
import { card, chip } from './ui'
import { useRoots } from './useRoots'

type Show = 'all' | 'new' | 'completed' | 'starred'
type Origin = 'all' | 'Latin' | 'Greek'

const SHOW: { id: Show; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'new', label: 'Not started' },
  { id: 'completed', label: 'Completed' },
  { id: 'starred', label: '★ Favourites' },
]

/** Every root: search by root, meaning or word; filter by status and origin; open a root to see its word family. */
export default function RootLibrary() {
  const { roots, error, favorites, progress, toggleStar, toggleCompleted } = useRoots()
  const [query, setQuery] = useState('')
  const [show, setShow] = useState<Show>('all')
  const [origin, setOrigin] = useState<Origin>('all')
  const [open, setOpen] = useState<string | null>(null)

  const q = query.trim().toLowerCase()
  const list = useMemo(() => {
    if (!roots) return []
    return roots.filter((r) => {
      if (origin !== 'all' && r.origin !== origin) return false
      if (show === 'completed' && !progress.learned[r.id]) return false
      if (show === 'starred' && !favorites.has(r.id)) return false
      if (show === 'new' && (progress.learned[r.id] || favorites.has(r.id))) return false
      if (!q) return true
      return r.forms.some((f) => f.startsWith(q)) || r.meaning.toLowerCase().includes(q) || r.words.some((w) => w.key.includes(q))
    })
  }, [roots, origin, show, q, progress.learned, favorites])

  return (
    <Page title="All roots" intro="Search a root (“spec”), a meaning (“to see”) or a word (“inspect”). Open a root to see every word built from it." wide>
      {!roots ? (
        <Loading error={error} />
      ) : (
        <>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search roots, meanings or words"
            aria-label="Search roots, meanings or words"
            className="mt-6 w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-4 py-3 text-slate-900 dark:text-slate-100"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            {SHOW.map((s) => (
              <button key={s.id} onClick={() => setShow(s.id)} className={chip(show === s.id)} aria-pressed={show === s.id}>
                {s.label}
              </button>
            ))}
            <span className="mx-1 w-px self-stretch bg-slate-200 dark:bg-slate-700" />
            {(['all', 'Latin', 'Greek'] as Origin[]).map((o) => (
              <button key={o} onClick={() => setOrigin(o)} className={chip(origin === o)} aria-pressed={origin === o}>
                {o === 'all' ? 'Latin + Greek' : o}
              </button>
            ))}
          </div>
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
            {list.length} of {roots.length} roots
          </p>
          <ul className="mt-3 space-y-3">
            {list.map((r) => {
              const isOpen = open === r.id || (!!q && list.length <= 3)
              return (
                <li key={r.id} className={`${card} p-4 sm:p-5`}>
                  {isOpen ? (
                    <>
                      <RootHeader root={r} starred={favorites.has(r.id)} completed={!!progress.learned[r.id]} onStar={() => toggleStar(r.id)} onComplete={() => toggleCompleted(r.id)} />
                      <RootFamily root={r} collapsible />
                      <button onClick={() => setOpen(null)} className="mt-3 text-sm font-semibold text-slate-500 hover:text-slate-700 dark:text-slate-400">
                        Close
                      </button>
                    </>
                  ) : (
                    <button onClick={() => setOpen(r.id)} className="flex w-full items-center justify-between gap-3 text-left">
                      <span className="min-w-0">
                        <span className="text-lg font-black text-indigo-700 dark:text-indigo-300">{rootLabel(r)}</span>
                        <span className="ml-2 text-slate-600 dark:text-slate-300">“{r.meaning}”</span>
                        <span className="block truncate text-sm text-slate-500 dark:text-slate-400">
                          {r.words
                            .slice(0, 6)
                            .map((w) => w.word)
                            .join(', ')}
                          {r.words.length > 6 && ` +${r.words.length - 6}`}
                        </span>
                      </span>
                      <span className="shrink-0 text-sm">
                        {favorites.has(r.id) && <span className="text-amber-500">★ </span>}
                        {progress.learned[r.id] && <span className="text-emerald-600 dark:text-emerald-400">✓ </span>}
                        <span className="text-slate-400">{r.words.length}</span>
                      </span>
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
        </>
      )}
    </Page>
  )
}
