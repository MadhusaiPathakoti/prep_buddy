import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Keyboard from '../../components/typing/Keyboard'
import { DRILL_CONTENT, DRILL_SECONDS, LESSONS, STAGES, type DrillContent } from '../../lib/typing/lessons'
import { weakKeys } from '../../lib/typing/metrics'
import { getHistory, getKeyTotals, getLessonBests } from '../../lib/typing/store'

const secsLabel = (s: number) => (s < 60 ? `${s} s` : `${s / 60} min`)

export default function TypingHub() {
  const navigate = useNavigate()
  const history = getHistory()
  const bests = getLessonBests()
  const totals = getKeyTotals()
  const weak = weakKeys(totals, 8)
  const [content, setContent] = useState<DrillContent>('words')
  const [secs, setSecs] = useState<number>(60)
  const [showHeat, setShowHeat] = useState(false)

  const recommended = LESSONS.find((l) => (bests[l.id]?.stars ?? 0) < 2) ?? LESSONS[LESSONS.length - 1]
  const recent = history.slice(0, 10)
  const bestWpm = history.length ? Math.max(...history.map((h) => h.wpm)) : null
  const avgAcc = recent.length ? Math.round((recent.reduce((a, h) => a + h.accuracy, 0) / recent.length) * 10) / 10 : null
  const avgWpm = recent.length ? Math.round(recent.reduce((a, h) => a + h.wpm, 0) / recent.length) : null
  const totalStars = Object.values(bests).reduce((a, b) => a + b.stars, 0)

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/" className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">← All modules</Link>
      <div className="mb-6 mt-2">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">Typing</h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">
          Learn touch typing step by step: finger placement row by row, letter combinations, words, then sentences. Timed drills measure your speed, and after every session you can replay exactly the keys and words you got wrong.
        </p>
      </div>

      {/* progress strip */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Best WPM" value={bestWpm ?? '—'} />
        <Stat label="Avg WPM (last 10)" value={avgWpm ?? '—'} />
        <Stat label="Avg accuracy" value={avgAcc !== null ? `${avgAcc}%` : '—'} />
        <Stat label="Stars" value={`${totalStars} / ${LESSONS.length * 3}`} />
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <Link to={`/typing/lesson/${recommended.id}`} className="group rounded-3xl bg-indigo-600 p-5 text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
          <div className="text-xs font-semibold uppercase tracking-wide text-indigo-200">{history.length ? 'Continue' : 'Start here'}</div>
          <div className="mt-1 text-xl font-bold">{recommended.title}</div>
          <div className="text-sm text-indigo-100">{STAGES.find((s) => s.id === recommended.stage)?.title}</div>
          <div className="mt-3 text-sm font-semibold group-hover:translate-x-0.5 transition">Play →</div>
        </Link>
        <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">Your weak keys</div>
          {weak.length ? (
            <>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {weak.map((w) => (
                  <kbd key={w.key} title={`${Math.round(w.errRate * 100)}% errors${w.avgMs !== null ? `, ${w.avgMs} ms` : ''}`} className="min-w-8 rounded-md bg-rose-50 px-2 py-0.5 text-center font-mono font-bold text-rose-700 ring-1 ring-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-500/30">
                    {w.key === ' ' ? 'Space' : w.key}
                  </kbd>
                ))}
              </div>
              <div className="mt-3 flex gap-3 text-sm">
                <button onClick={() => navigate('/typing/weak')} className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">Practise these →</button>
                <button onClick={() => setShowHeat((v) => !v)} className="text-slate-500 hover:underline dark:text-slate-400">{showHeat ? 'Hide' : 'Show'} key map</button>
              </div>
            </>
          ) : (
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Play a few sessions and your most-missed and slowest keys will show up here, with a drill built from them.</p>
          )}
        </div>
      </div>
      {showHeat && (
        <div className="mb-6 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
          <h2 className="mb-3 font-bold text-slate-900 dark:text-slate-100">Error rate per key, across your recent sessions</h2>
          <Keyboard heat={Object.fromEntries(Object.entries(totals).map(([k, s]) => [k, { ...s, n: Math.round(s.n), err: Math.round(s.err) }]))} />
        </div>
      )}

      {/* timed drills */}
      <section className="mb-8 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">⏱ Timed drill</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Type as much as you can before the clock runs out. Errors stay on screen and Backspace works, like a typing test.</p>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {DRILL_CONTENT.map((c) => (
            <button key={c.id} onClick={() => setContent(c.id)} aria-pressed={content === c.id} className={chip(content === c.id)}>
              <span className="block font-bold">{c.label}</span>
              <span className={`text-xs ${content === c.id ? 'text-indigo-100' : 'text-slate-400'}`}>{c.hint}</span>
            </button>
          ))}
        </div>
        <div className="mt-2 grid grid-cols-4 gap-2">
          {DRILL_SECONDS.map((s) => (
            <button key={s} onClick={() => setSecs(s)} aria-pressed={secs === s} className={chip(secs === s)}>
              <span className="font-bold">{secsLabel(s)}</span>
            </button>
          ))}
        </div>
        <button onClick={() => navigate(`/typing/drill/${content}/${secs}`)} className="mt-3 w-full rounded-2xl bg-indigo-600 py-3 text-lg font-bold text-white hover:bg-indigo-700">
          Start {secsLabel(secs)} drill
        </button>
      </section>

      {/* curriculum */}
      <h2 className="mb-3 text-xl font-bold text-slate-900 dark:text-slate-100">Lessons</h2>
      <div className="space-y-6">
        {STAGES.map((stage) => {
          const lessons = LESSONS.filter((l) => l.stage === stage.id)
          const got = lessons.reduce((a, l) => a + (bests[l.id]?.stars ?? 0), 0)
          return (
            <section key={stage.id}>
              <div className="flex items-baseline justify-between">
                <h3 className="font-bold text-slate-900 dark:text-slate-100">{stage.title}</h3>
                <span className="text-xs text-slate-400 dark:text-slate-500">{got} / {lessons.length * 3} ★</span>
              </div>
              <p className="mb-2 text-sm text-slate-500 dark:text-slate-400">{stage.blurb}</p>
              <div className="grid gap-2 sm:grid-cols-3">
                {lessons.map((l) => {
                  const b = bests[l.id]
                  return (
                    <Link
                      key={l.id}
                      to={`/typing/lesson/${l.id}`}
                      title={l.blurb}
                      className={`rounded-2xl bg-white p-3 shadow-sm ring-1 transition hover:-translate-y-0.5 hover:shadow-md dark:bg-slate-800 ${l.id === recommended.id ? 'ring-2 ring-indigo-500' : 'ring-slate-200 dark:ring-slate-700'}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">{l.title}</span>
                        <span className="text-sm tracking-wider text-amber-500">{'★'.repeat(b?.stars ?? 0)}<span className="text-slate-300 dark:text-slate-600">{'★'.repeat(3 - (b?.stars ?? 0))}</span></span>
                      </div>
                      <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {b ? `Best ${b.wpm} WPM · ${b.accuracy}%` : `Target ${l.targetWpm} WPM`}
                      </div>
                    </Link>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>
      <p className="mt-4 text-xs text-slate-400 dark:text-slate-500">★ 90%+ accuracy · ★★ 95%+ · ★★★ 97%+ and the lesson's target speed. The highlighted lesson is the first one below two stars.</p>

      {/* history */}
      {recent.length > 0 && (
        <section className="mt-8 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
          <h2 className="mb-3 font-bold text-slate-900 dark:text-slate-100">Recent sessions</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-slate-400 dark:text-slate-500">
                  <th className="py-1 font-medium">Session</th><th className="py-1 text-right font-medium">WPM</th><th className="py-1 text-right font-medium">Accuracy</th><th className="py-1 text-right font-medium">Errors</th><th className="py-1 text-right font-medium">When</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((h, i) => (
                  <tr key={i} className="border-t border-slate-100 text-slate-700 dark:border-slate-700 dark:text-slate-300">
                    <td className="py-1.5">{h.title}</td>
                    <td className="py-1.5 text-right font-semibold tabular-nums">{h.wpm}</td>
                    <td className="py-1.5 text-right tabular-nums">{h.accuracy}%</td>
                    <td className="py-1.5 text-right tabular-nums">{h.errors}</td>
                    <td className="py-1.5 text-right text-slate-400">{new Date(h.date).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  )
}

const chip = (on: boolean) =>
  `rounded-2xl px-2 py-2.5 text-center text-sm transition ${on ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600'}`

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl bg-white p-3 text-center shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
      <div className="text-2xl font-extrabold tabular-nums text-slate-900 dark:text-slate-100">{value}</div>
      <div className="text-xs font-medium text-slate-400 dark:text-slate-500">{label}</div>
    </div>
  )
}
