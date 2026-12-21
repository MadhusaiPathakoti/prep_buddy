import { Link } from 'react-router-dom'
import { countBySource, SOURCES } from '../../lib/myWords/pool'
import { dailyDoneToday, dueWords, getReviews } from '../../lib/myWords/review'
import { getSummary } from '../../lib/storage'
import { FailedNote, Loading, NoWords, Page, card } from './shared'
import { useMyWords } from './useMyWords'

const GAMES = [
  { to: 'daily', id: 'my-words-daily', icon: '📅', title: 'Daily Mixed Review', description: 'A short round each day: words due for review and new ones, asked in mixed ways. Missed words come back tomorrow.' },
  { to: 'fill', id: 'my-words-fill', icon: '✏️', title: 'Fill the Blank', description: 'A sentence with your word taken out. Pick it, or type it from memory.' },
  { to: 'match', id: 'my-words-match', icon: '🔗', title: 'Match Pairs', description: 'Join six words to their meanings, synonyms or Hindi, against the clock.' },
  { to: 'usage', id: 'my-words-usage', icon: '✅', title: 'Use It Right', description: 'AI sentences with your words, some used wrongly. Spot which, and see why.' },
]

export default function MyWordsHub() {
  const { words, failed } = useMyWords()
  const counts = words ? countBySource(words) : null
  const due = words ? (({ due, fresh }) => due.length + fresh.length)(dueWords(words, getReviews())) : 0
  const done = dailyDoneToday()

  return (
    <Page title="My Words" back="/english" backLabel="English" intro="Revise everything you have learnt or starred, from every English bank, in one place.">
      {!words || !counts ? (
        <Loading />
      ) : words.length === 0 ? (
        <NoWords />
      ) : (
        <>
          <FailedNote failed={failed} />
          <div className={`mt-6 ${card}`}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-lg font-bold text-slate-900 dark:text-slate-100">{words.length} words</span>
              <Link to="daily" className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                {due > 0 ? `${due} to review today →` : done ? "✓ Today's review done" : 'Nothing due today'}
              </Link>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              {SOURCES.filter((s) => counts[s.id] > 0).map((s) => (
                <span key={s.id} className="rounded-full bg-slate-100 dark:bg-slate-700 px-2.5 py-1 text-slate-600 dark:text-slate-300">
                  {s.icon} {s.label} <span className="font-semibold">{counts[s.id]}</span>
                </span>
              ))}
            </div>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {GAMES.map((g) => {
              const summary = getSummary(g.id)
              return (
                <Link key={g.to} to={g.to} className="group rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700 transition hover:-translate-y-0.5 hover:shadow-md">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 text-2xl">{g.icon}</div>
                  <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-slate-100">{g.title}</h2>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{g.description}</p>
                  <div className="mt-4 flex items-center justify-between text-sm">
                    <span className={summary.bestAccuracy === null ? 'text-slate-400 dark:text-slate-500' : 'font-medium text-emerald-600 dark:text-emerald-400'}>
                      {summary.bestAccuracy === null ? 'Not played yet' : `Best ${Math.round(summary.bestAccuracy)}%`}
                    </span>
                    <span className="font-semibold text-indigo-600 dark:text-indigo-400 transition group-hover:translate-x-0.5">Play →</span>
                  </div>
                </Link>
              )
            })}
          </div>
        </>
      )}
    </Page>
  )
}
