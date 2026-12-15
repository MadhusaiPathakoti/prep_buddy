import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import MindMap from '../../components/awareness/MindMap'
import { basePath, chapterOf } from '../../lib/awareness/books'
import { useBook } from '../../lib/awareness/bookContext'
import { availableChapterIds, loadChapter } from '../../lib/awareness/data'
import { THEMES } from '../../lib/awareness/theme'
import type { CaChapterMeta, CaMindmap } from '../../lib/awareness/types'

/** Every chapter's mind map in one place, for fast revision without opening the chapters. */
export default function MindMapsPage() {
  const book = useBook()
  const base = basePath(book)
  const [params, setParams] = useSearchParams()
  const available = availableChapterIds(book)
  const chapters = book.chapters.filter((c) => available.has(c.id))
  const wanted = chapterOf(book, params.get('chapter') ?? '')
  const current = wanted && available.has(wanted.id) ? wanted : chapters[0]
  const at = chapters.indexOf(current)
  const open = (c: CaChapterMeta) => setParams({ chapter: c.id }, { replace: true })

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Link to={base} className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← {book.name}
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Mind maps</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">One picture per {book.unit?.one ?? 'chapter'}. Pick one, or step through them in order.</p>

      {current && (
        <>
          <div className="mt-6 flex flex-wrap gap-2">
            {chapters.map((c) => {
              const t = THEMES[c.theme]
              const on = c.id === current.id
              return (
                <button
                  key={c.id}
                  onClick={() => open(c)}
                  aria-pressed={on}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${on ? `${t.solid} text-white` : `${t.soft} ${t.text} hover:opacity-80`}`}
                >
                  <span aria-hidden="true">{c.icon}</span> {c.title}
                </button>
              )
            })}
          </div>

          <div className="mb-4 mt-8 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">
              <span aria-hidden="true">{current.icon}</span> {current.title}
            </h2>
            <Link to={`${base}/book/${current.id}`} className="text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
              Read the chapter →
            </Link>
          </div>
          <MapOf key={`${book.id}/${current.id}`} chapter={current} />

          <div className="mt-6 flex justify-between gap-3">
            {at > 0 ? <StepButton label={`← ${chapters[at - 1].title}`} onClick={() => open(chapters[at - 1])} /> : <span />}
            {at < chapters.length - 1 && <StepButton label={`${chapters[at + 1].title} →`} onClick={() => open(chapters[at + 1])} />}
          </div>
        </>
      )}
    </div>
  )
}

function MapOf({ chapter }: { chapter: CaChapterMeta }) {
  const book = useBook()
  const [map, setMap] = useState<CaMindmap | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    loadChapter(book, chapter.id)
      .then((c) => {
        if (!cancelled) setMap(c.mindmap)
      })
      .catch(() => {
        if (!cancelled) setFailed(true)
      })
    return () => {
      cancelled = true
    }
  }, [book, chapter.id])

  if (failed) return <p className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">Could not load this mind map. Try again.</p>
  if (!map) return <p className="text-slate-400 dark:text-slate-500">Loading the mind map…</p>
  return <MindMap map={map} theme={chapter.theme} />
}

function StepButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300">
      {label}
    </button>
  )
}
