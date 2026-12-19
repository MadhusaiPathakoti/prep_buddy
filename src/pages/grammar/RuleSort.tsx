import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import GrammarScopePicker from '../../components/GrammarScopePicker'
import { emptyScopeMessage, pillClass, rangeErrorText, readRange } from '../../lib/grammarUi'
import RuleSortRunner from '../../components/RuleSortRunner'
import RuleRangePicker from '../../components/RuleRangePicker'
import { RULES, buildSortRounds, canSort, inRange, isSpotScope, type SortRound, type SpotScope } from '../../lib/grammarRules'

const ROUND_COUNTS = [3, 5, 8, 10]
export default function RuleSort() {
  const [params] = useSearchParams()
  const initial = params.get('scope')
  const [scope, setScope] = useState<SpotScope>(isSpotScope(initial) ? initial : 'all')
  const [roundCount, setRoundCount] = useState(5)
  const [rounds, setRounds] = useState<SortRound[] | null>(null)
  const [sessionKey, setSessionKey] = useState(0)
  const [message, setMessage] = useState('')
  const [useRange, setUseRange] = useState(false)
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const range = useRange ? readRange(from, to) : null
  const rangeError = useRange && !range ? rangeErrorText : ''
  const sortable = range ? RULES.filter((r) => inRange(r, range) && canSort(r)).length : 0

  function start() {
    if (rangeError) {
      setMessage(rangeError)
      return
    }
    const built = buildSortRounds(scope, roundCount, undefined, range)
    if (built.length === 0) {
      setMessage(range ? `None of rules ${range.from}–${range.to} can be played with this choice. Try "All rules", or a wider range.` : emptyScopeMessage(scope))
      return
    }
    setMessage('')
    setRounds(built)
    setSessionKey((k) => k + 1)
  }

  if (rounds) {
    return <RuleSortRunner key={sessionKey} rounds={rounds} onExit={() => setRounds(null)} onRestart={start} />
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link to="/english/grammar-rules" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← Grammar Rules
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Rule Sorting</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">
        Each round gives you one rule and a pile of sentences. Drag every sentence into the Correct or Incorrect bucket.
        Sorting a whole set against a single rule shows you exactly where the rule starts and stops applying.
      </p>

      <div className="mt-8 rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
        <GrammarScopePicker scope={scope} onChange={setScope} />

        <RuleRangePicker
          useRange={useRange}
          from={from}
          to={to}
          onUseRange={setUseRange}
          onFrom={(v) => {
            setFrom(v)
            setMessage('')
          }}
          onTo={(v) => {
            setTo(v)
            setMessage('')
          }}
          note={(r) => `${sortable} of rules ${r.from}–${r.to} can be sorted (the others have no incorrect examples). The practice choice above still applies.`}
        />

        <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">Number of rounds (one rule each)</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {ROUND_COUNTS.map((c) => (
            <button key={c} onClick={() => setRoundCount(c)} className={pillClass(roundCount === c)}>
              {c}
            </button>
          ))}
        </div>

        {message && <p className="mt-4 rounded-lg bg-amber-50 dark:bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-300">{message}</p>}

        <button onClick={start} className="mt-8 w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99]">
          Start · {range ? Math.min(roundCount, sortable) : roundCount} rounds
        </button>
      </div>
    </div>
  )
}
