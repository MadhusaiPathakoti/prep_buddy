import { useState } from 'react'
import { Link } from 'react-router-dom'
import { topicById } from '../../data/englishSubject'
import type { Round } from '../../lib/englishSubject/game'
import { buildTagGame, TAG_GAME_ID, TAG_RULES, TAG_TOPIC, type TagMode } from '../../lib/englishSubject/tagGame'
import { pillClass } from '../../lib/grammarUi'
import GamePlay from './GamePlay'
import { BASE, card, primaryBtn, quiet } from './shared'

const COUNTS = [10, 15, 20]
const MODES: { id: TagMode; label: string; note: string }[] = [
  { id: 'mixed', label: 'Mixed', note: 'Both kinds, one after the other.' },
  { id: 'fill', label: 'Choose the tag', note: 'The tag is missing. Pick the right one from four.' },
  { id: 'judge', label: 'Correct or wrong', note: 'The sentence has its tag. Decide if the tag is right.' },
]
const RULES = topicById(TAG_TOPIC)?.rules.filter((r) => TAG_RULES.includes(r.id)) ?? []
const label = 'font-semibold text-slate-800 dark:text-slate-200'

export default function TagGame() {
  const [mode, setMode] = useState<TagMode>('mixed')
  /** Empty means every rule. */
  const [rules, setRules] = useState<string[]>([])
  const [count, setCount] = useState(10)
  const [timed, setTimed] = useState(true)
  const [rounds, setRounds] = useState<Round[] | null>(null)
  const [gameNo, setGameNo] = useState(0)

  function start() {
    setRounds(buildTagGame(rules.length ? rules : TAG_RULES, mode, count))
    setGameNo((n) => n + 1)
    window.scrollTo(0, 0)
  }

  if (rounds) return <GamePlay key={gameNo} rounds={rounds} timed={timed} gameId={TAG_GAME_ID} groupBy="rule" onAgain={start} onExit={() => setRounds(null)} />

  const toggle = (id: string) => setRules((r) => (r.includes(id) ? r.filter((x) => x !== id) : [...r, id]))
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link to={`${BASE}/${TAG_TOPIC}`} className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
        ← Question Tags
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Question tag game</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">New sentences every time. You have three lives, and right answers in a row and quick answers earn more points.</p>

      <section className={`mt-6 space-y-6 ${card}`}>
        <div>
          <h2 className={label}>Kind of rounds</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {MODES.map((m) => (
              <button key={m.id} type="button" aria-pressed={mode === m.id} onClick={() => setMode(m.id)} className={pillClass(mode === m.id)}>
                {m.label}
              </button>
            ))}
          </div>
          <p className={`mt-2 ${quiet}`}>{MODES.find((m) => m.id === mode)?.note}</p>
        </div>
        <div>
          <h2 className={label}>Rules</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" aria-pressed={!rules.length} onClick={() => setRules([])} className={pillClass(!rules.length)}>
              All rules
            </button>
            {RULES.map((r) => (
              <button key={r.id} type="button" aria-pressed={rules.includes(r.id)} onClick={() => toggle(r.id)} className={pillClass(rules.includes(r.id))}>
                {r.title}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-x-10 gap-y-6">
          <div>
            <h2 className={label}>Rounds</h2>
            <div className="mt-2 flex gap-2">
              {COUNTS.map((c) => (
                <button key={c} type="button" aria-pressed={count === c} onClick={() => setCount(c)} className={pillClass(count === c)}>
                  {c}
                </button>
              ))}
            </div>
          </div>
          <div>
            <h2 className={label}>Timer</h2>
            <div className="mt-2 flex gap-2">
              <button type="button" aria-pressed={timed} onClick={() => setTimed(true)} className={pillClass(timed)}>
                On
              </button>
              <button type="button" aria-pressed={!timed} onClick={() => setTimed(false)} className={pillClass(!timed)}>
                Off
              </button>
            </div>
          </div>
        </div>
        <button type="button" onClick={start} className={`w-full ${primaryBtn}`}>
          Start game
        </button>
      </section>
    </div>
  )
}
