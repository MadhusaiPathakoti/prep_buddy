import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { HeroArt } from '../../components/awareness/ChapterHero'
import { basePath } from '../../lib/awareness/books'
import { useBook } from '../../lib/awareness/bookContext'
import { availableChapterIds, getReadChapters, loadAllQuestions } from '../../lib/awareness/data'
import { EXAM_BANK_PATH } from '../../lib/awareness/examBank'
import { PYQ_PATH } from '../../lib/awareness/pyq'
import { getLearnt } from '../../lib/awareness/learnt'
import { getFavorites } from '../../lib/favorites'
import { getSummary } from '../../lib/storage'

export default function BookHub() {
  const book = useBook()
  const base = basePath(book)
  const [total, setTotal] = useState<number | null>(null)
  const [read] = useState(() => getReadChapters(book))
  const [favouriteCount] = useState(() => getFavorites(book.bankKey).size)
  const [learntCount] = useState(() => Object.keys(getLearnt(book)).length)
  const [summary] = useState(() => getSummary(book.gameId))
  const chaptersOnDisk = availableChapterIds(book).size

  useEffect(() => {
    let cancelled = false
    loadAllQuestions(book)
      .then((qs) => {
        if (!cancelled) setTotal(qs.length)
      })
      .catch(() => {
        // The count is decoration; the pages themselves report a load failure.
      })
    return () => {
      cancelled = true
    }
  }, [book])

  const cards = [
    {
      to: `${base}/book`,
      icon: '📖',
      title: 'Read the book',
      description: 'Every chapter explained with tables, diagrams, timelines, memory tricks and exam traps — and a mind map at the end of each one.',
      cta: 'Open book →',
    },
    {
      to: `${base}/questions`,
      icon: '🗂️',
      title: 'Question bank',
      description: 'Browse every MCQ by chapter, search it, reveal answers and star the ones you keep missing.',
      cta: 'Browse →',
    },
    {
      to: `${base}/quiz`,
      icon: '🎯',
      title: 'Play quiz',
      description: 'Pick chapters and a length, answer with instant explanations, and review every question at the end.',
      cta: 'Play →',
    },
    {
      to: `${base}/quiz?fav=1`,
      icon: '⭐',
      title: 'Favourites quiz',
      description: 'Play only your starred questions — or only the ones you starred in the last few days.',
      cta: 'Revise →',
    },
    ...(book.id === 'banking'
      ? [
          {
            to: EXAM_BANK_PATH,
            icon: '🏦',
            title: 'Exam question bank',
            description: 'Thousands of questions for IBPS PO and SBI Clerk Mains, with a daily quiz, favourites, learnt questions and a practice game.',
            cta: 'Open bank →',
          },
          {
            to: PYQ_PATH,
            icon: '📝',
            title: 'Previous year questions',
            description: 'Questions asked in SBI, IBPS and RRB PO and Clerk Mains, tagged by exam and year. Learn them, star them, and play a quiz.',
            cta: 'Open →',
          },
        ]
      : []),
    {
      to: `${base}/mindmaps`,
      icon: '🗺️',
      title: 'Mind maps',
      description: `Every ${book.unit?.one ?? 'chapter'} on one page. Flip through them all for a last-minute revision.`,
      cta: 'View →',
    },
    {
      to: `${base}/questions?learnt=1`,
      icon: '✅',
      title: 'Learnt questions',
      description: 'The questions you have marked as learnt. Check you still know them, or put one back if it has slipped.',
      cta: 'Review →',
    },
    ...(book.id === 'india' || book.id === 'geography'
      ? [
          {
            to: '/general-awareness/india-map',
            icon: '📍',
            title: 'India Map Quiz',
            description: 'Learn Ramsar sites, parks, UNESCO sites, dances and dams on the map of India, then find them by clicking the right state.',
            cta: 'Play →',
          },
        ]
      : []),
    ...(book.guessGame
      ? [
          {
            to: `${base}/guess`,
            icon: '🕵️',
            title: 'Guess the State',
            description: 'Clues appear one at a time, hardest first. Name the state from as few as you can.',
            cta: 'Play →',
          },
        ]
      : []),
  ]
  const shownIcons = book.chapters.slice(0, 13)

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/general-awareness" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← General Awareness
      </Link>

      <div className={`relative mt-2 overflow-hidden rounded-3xl bg-gradient-to-br ${book.heroGradient} p-6 text-white shadow-lg sm:p-8`}>
        <HeroArt id={`hub-${book.id}`} />
        <div className="relative">
          <div className="text-xs font-bold uppercase tracking-widest text-white/80">General Awareness</div>
          <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">{book.name}</h1>
          <p className="mt-2 max-w-xl text-white/90">{book.tagline}</p>
          <div className="mt-4 flex flex-wrap gap-2 text-2xl" aria-hidden="true">
            {shownIcons.map((c) => (
              <span key={c.id} className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 ring-1 ring-white/30 backdrop-blur-sm">
                {c.icon}
              </span>
            ))}
            {book.chapters.length > shownIcons.length && (
              <span className="flex h-10 items-center rounded-xl bg-white/20 px-3 text-sm font-bold ring-1 ring-white/30 backdrop-blur-sm">+{book.chapters.length - shownIcons.length}</span>
            )}
          </div>
        </div>
      </div>

      <div className="mb-8 mt-5 grid grid-cols-2 gap-3 text-center sm:grid-cols-5">
        <Tally label="Chapters read" value={`${[...read].filter((id) => book.chapters.some((c) => c.id === id)).length} / ${chaptersOnDisk || book.chapters.length}`} />
        <Tally label="Questions" value={total === null ? '…' : String(total)} />
        <Tally label="★ Favourites" value={String(favouriteCount)} />
        <Tally label="✓ Learnt" value={String(learntCount)} />
        <Tally label="Best quiz score" value={summary.bestAccuracy === null ? '—' : `${Math.round(summary.bestAccuracy)}%`} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {cards.map((c) => (
          <Link
            key={c.to}
            to={c.to}
            className="group rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700 transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 text-2xl">{c.icon}</div>
            <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-slate-100">{c.title}</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{c.description}</p>
            <div className="mt-4 text-sm font-semibold text-indigo-600 dark:text-indigo-400 transition group-hover:translate-x-0.5">{c.cta}</div>
          </Link>
        ))}
      </div>
    </div>
  )
}

function Tally({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white dark:bg-slate-800 px-3 py-3 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
      <div className="text-lg font-bold text-indigo-600 dark:text-indigo-400">{value}</div>
      <div className="text-xs text-slate-500 dark:text-slate-400">{label}</div>
    </div>
  )
}
