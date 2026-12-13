import { useState } from 'react'
import { Link } from 'react-router-dom'
import { DW_TYPES, PYQS, PYQ_THEMES, typeInfo } from '../../data/descriptive/pyq'
import { DW_TASKS } from '../../data/descriptive/tasks'
import type { DwType } from '../../data/descriptive/types'

const card = 'rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700'

export default function DescriptivePyq() {
  const [filter, setFilter] = useState<DwType | 'all'>('all')
  const years = [...new Set(PYQS.map((p) => p.year))].sort((a, b) => b - a)
  const maxTheme = Math.max(...PYQ_THEMES.map((t) => t.count))
  const shown = PYQS.filter((p) => filter === 'all' || p.type === filter)
  // practice tasks modelled on a reported question, keyed by year+type so the list can link straight to them
  const practiceFor = (year: number, type: DwType, topic: string) =>
    DW_TASKS.find((t) => t.type === type && t.basedOn?.includes(String(year)) && sameTopic(t.title, topic))

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/english/descriptive" className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
        ← Descriptive Writing
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Previous Year Analysis</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">
        SBI PO Mains descriptive topics, 2015–2024, as reported by candidates. SBI does not publish these papers, so the wording is
        approximate, but the patterns are clear.
      </p>

      <div className={card + ' mt-6'}>
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Which task was asked when</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                <th className="py-2 pr-3">Year</th>
                {DW_TYPES.map((d) => (
                  <th key={d.type} className="px-2 py-2 text-center" title={d.label}>
                    {d.icon}
                    <div className="text-[10px] normal-case">{d.label.split(' ')[0]}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {years.map((y) => (
                <tr key={y} className="border-t border-slate-100 dark:border-slate-700">
                  <td className="py-2 pr-3 font-semibold text-slate-700 dark:text-slate-200">{y}</td>
                  {DW_TYPES.map((d) => {
                    const n = PYQS.filter((p) => p.year === y && p.type === d.type).length
                    return (
                      <td key={d.type} className="px-2 py-2 text-center">
                        {n > 0 ? (
                          <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-indigo-100 px-1.5 text-xs font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                            {n}
                          </span>
                        ) : (
                          <span className="text-slate-300 dark:text-slate-600">·</span>
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-slate-500">Numbers are topics reported in that year (candidates usually chose one of the options given).</p>
      </div>

      <div className={card + ' mt-5'}>
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Key findings</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <li>
            <b>Up to 2023</b> the paper was a <b>letter + essay</b>. <b>From 2024</b> candidates reported shorter, practical tasks:{' '}
            <b>email, situation analysis, report and précis</b>, with a choice in each section.
          </li>
          <li>
            <b>Banking letters and emails are guaranteed scorers.</b> ATM failed debit (2023), minor-to-major account (2022), closing an
            account (2020), address update (2024): all ordinary branch requests.
          </li>
          <li>
            <b>Technology dominates essays and précis</b>: AI (2024), digital literacy and e-commerce (2019), Bitcoin (2018), social
            media (2017).
          </li>
          <li>
            <b>Situation analysis tests judgement</b>: a biased supervisor and friends drifting apart (2024). Expect customer-service and
            ethics dilemmas a bank officer faces.
          </li>
          <li>
            <b>No topic needs specialist knowledge.</b> The difference between 5/10 and 8/10 is format, structure, word control and clean
            grammar.
          </li>
        </ul>
      </div>

      <div className={card + ' mt-5'}>
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Themes and how often they appear</h2>
        <div className="mt-4 space-y-4">
          {PYQ_THEMES.map((t) => (
            <div key={t.theme}>
              <div className="flex justify-between text-sm">
                <span className="font-semibold text-slate-800 dark:text-slate-100">{t.theme}</span>
                <span className="tabular-nums text-slate-500">{t.count} topics</span>
              </div>
              <div className="mt-1 h-2 rounded-full bg-slate-100 dark:bg-slate-700">
                <div className="h-2 rounded-full bg-indigo-500" style={{ width: `${(t.count / maxTheme) * 100}%` }} />
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{t.examples}</p>
              <p className="mt-0.5 text-xs font-medium text-slate-700 dark:text-slate-300">→ {t.takeaway}</p>
            </div>
          ))}
        </div>
      </div>

      <h2 className="mb-3 mt-8 text-lg font-bold text-slate-900 dark:text-slate-100">All reported topics</h2>
      <div className="mb-4 flex flex-wrap gap-2">
        {(['all', ...DW_TYPES.map((d) => d.type)] as const).map((t) => {
          const n = t === 'all' ? PYQS.length : PYQS.filter((p) => p.type === t).length
          if (n === 0) return null
          return (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={[
                'rounded-full px-3 py-1.5 text-sm font-semibold transition',
                filter === t ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300',
              ].join(' ')}
            >
              {t === 'all' ? 'All' : typeInfo(t).label} ({n})
            </button>
          )
        })}
      </div>
      <div className="space-y-4">
        {years.map((y) => {
          const rows = shown.filter((p) => p.year === y)
          if (rows.length === 0) return null
          return (
            <div key={y} className={card}>
              <h3 className="font-bold text-slate-900 dark:text-slate-100">SBI PO Mains {y}</h3>
              <ul className="mt-2 space-y-1.5">
                {rows.map((p, i) => {
                  const task = practiceFor(p.year, p.type, p.topic)
                  return (
                    <li key={i} className="flex flex-wrap items-baseline gap-2 text-sm">
                      <span className="w-28 shrink-0 text-xs font-semibold text-slate-500">
                        {typeInfo(p.type).icon} {typeInfo(p.type).label.replace(' Writing', '')}
                      </span>
                      <span className="flex-1 text-slate-700 dark:text-slate-300">{p.topic}</span>
                      {task && (
                        <Link to={`/english/descriptive/practice/${task.id}`} className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
                          Practise →
                        </Link>
                      )}
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/** Loose match: at least two meaningful words (or one, for short titles) in common between a task title and a reported topic. */
function sameTopic(a: string, b: string): boolean {
  const STOP = new Set(['the', 'and', 'for', 'with', 'from', 'about', 'letter', 'email', 'editor', 'bank', 'branch', 'manager', 'your'])
  const words = (s: string) => new Set((s.toLowerCase().match(/[a-z]{3,}/g) ?? []).filter((w) => !STOP.has(w)))
  const wa = words(a)
  let common = 0
  for (const w of words(b)) if (wa.has(w)) common++
  return common >= Math.min(2, wa.size)
}
