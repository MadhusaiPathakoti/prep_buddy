import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { getRootProgress, getTodayRoots, newTodayRoots, ROOT_DAILY_SIZES, type Root } from '../../lib/rootWords'
import { onUserDataApplied } from '../../lib/sync/userDataSync'
import { Loading, Page, RootFamily, RootHeader } from './RootCard'
import { card, chip, primaryBtn, secondaryBtn } from './ui'
import { useRoots } from './useRoots'

/**
 * Learn today: a few new roots (1 to 5) a day, one at a time, each with its whole family of words. The player marks a root
 * completed when they know it, or stars it to revise; today's set stays the same all day, on every device of the account.
 */
export default function RootLearn() {
  const { roots, error, favorites, progress, setProgress, toggleStar, toggleCompleted } = useRoots()
  // a new set chosen on this page; until then, today's saved set
  const [picked, setIds] = useState<string[] | null>(null)
  const ids = useMemo(() => picked ?? (roots ? getTodayRoots(roots) : null), [picked, roots])
  const [index, setIndex] = useState(0)
  // null until the player moves: then a set already fully marked opens on its summary
  const [finishedState, setFinished] = useState<boolean | null>(null)

  // another device's changes arrived while this page is open: show the same set
  const shown = ids?.join(',')
  useEffect(
    () =>
      onUserDataApplied(({ changed }) => {
        const set = roots && changed > 0 ? getTodayRoots(roots) : null
        if (!set || set.join(',') === shown) return
        setIds(set)
        setIndex(0)
        setFinished(null)
      }),
    [roots, shown],
  )

  if (!roots || !ids) {
    return (
      <Page title="Learn today">
        <Loading error={error} />
      </Page>
    )
  }

  const byId = new Map(roots.map((r) => [r.id, r]))
  const today = ids.map((id) => byId.get(id)).filter((r): r is Root => !!r)
  const current = today[index]
  const finished = finishedState ?? (today.length > 0 && today.every((r) => progress.learned[r.id] || favorites.has(r.id)))
  const left = roots.filter((r) => !progress.learned[r.id] && !favorites.has(r.id)).length

  function changeSize(size: number) {
    setIds(newTodayRoots(roots!, size))
    setProgress(getRootProgress())
    setIndex(0)
    setFinished(false)
  }

  const sizePicker = (
    <div className="mt-5 flex flex-wrap items-center gap-2">
      <span className="text-sm text-slate-500 dark:text-slate-400">Roots a day:</span>
      {ROOT_DAILY_SIZES.map((s) => (
        <button key={s} onClick={() => changeSize(s)} className={chip(progress.size === s)} aria-pressed={progress.size === s}>
          {s}
        </button>
      ))}
    </div>
  )

  if (today.length === 0) {
    return (
      <Page title="Learn today">
        <div className={`${card} mt-6 p-6`}>
          <p className="text-lg font-semibold text-slate-800 dark:text-slate-200">🎉 Every root is completed or starred.</p>
          <p className="mt-1 text-slate-500 dark:text-slate-400">Revise them in the game, or un-mark a root in the library to learn it again.</p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Link to="/english/root-words/revise" className={primaryBtn + ' text-center'}>
              Revise roots
            </Link>
            <Link to="/english/root-words/library" className={secondaryBtn + ' text-center'}>
              All roots
            </Link>
          </div>
        </div>
      </Page>
    )
  }

  if (finished || !current) {
    const done = today.filter((r) => progress.learned[r.id]).length
    const starred = today.filter((r) => favorites.has(r.id)).length
    return (
      <Page title="Today's roots done">
        <div className={`${card} mt-6 p-6`}>
          <p className="text-slate-700 dark:text-slate-300">
            You went through <strong>{today.length}</strong> roots and <strong>{today.reduce((n, r) => n + r.words.length, 0)}</strong> words: {done} completed, {starred} starred.
          </p>
          <ul className="mt-4 space-y-2">
            {today.map((r, i) => (
              <li key={r.id}>
                <button
                  onClick={() => {
                    setIndex(i)
                    setFinished(false)
                  }}
                  className="flex w-full items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-900/40 px-4 py-2.5 text-left transition hover:bg-slate-100 dark:hover:bg-slate-700/40"
                >
                  <span>
                    <span className="font-bold text-indigo-700 dark:text-indigo-300">{r.forms[0]}</span>
                    <span className="text-sm text-slate-500 dark:text-slate-400"> — {r.meaning}</span>
                  </span>
                  <span className="text-sm">
                    {favorites.has(r.id) && <span className="text-amber-500">★ </span>}
                    {progress.learned[r.id] ? <span className="text-emerald-600 dark:text-emerald-400">✓</span> : <span className="text-slate-400">not completed</span>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-col gap-3">
            <Link to="/english/root-words/revise" className={primaryBtn + ' text-center'}>
              Revise roots
            </Link>
            {left > 0 && (
              <button onClick={() => changeSize(progress.size)} className={secondaryBtn}>
                Learn {Math.min(progress.size, left)} more roots
              </button>
            )}
          </div>
        </div>
        {sizePicker}
      </Page>
    )
  }

  return (
    <Page title="Learn today" intro={`Root ${index + 1} of ${today.length}. Read every word in the family, then mark the root completed or star it to revise.`}>
      {sizePicker}
      <div className="mt-4 flex gap-1.5" aria-hidden>
        {today.map((r, i) => (
          <div key={r.id} className={`h-1.5 flex-1 rounded-full ${i === index ? 'bg-indigo-500' : progress.learned[r.id] ? 'bg-emerald-400' : 'bg-slate-200 dark:bg-slate-600'}`} />
        ))}
      </div>
      <div className={`${card} mt-4 p-5 sm:p-6`}>
        <RootHeader root={current} starred={favorites.has(current.id)} completed={!!progress.learned[current.id]} onStar={() => toggleStar(current.id)} onComplete={() => toggleCompleted(current.id)} />
        <RootFamily root={current} />
      </div>
      <div className="mt-5 flex gap-3">
        <button
          onClick={() => {
            setIndex((i) => i - 1)
            window.scrollTo({ top: 0 })
          }}
          disabled={index === 0}
          className={secondaryBtn + ' disabled:opacity-40'}
        >
          ← Previous root
        </button>
        <button
          onClick={() => {
            if (index + 1 >= today.length) setFinished(true)
            else setIndex((i) => i + 1)
            window.scrollTo({ top: 0 })
          }}
          className={primaryBtn}
        >
          {index + 1 >= today.length ? 'Finish' : 'Next root →'}
        </button>
      </div>
    </Page>
  )
}
