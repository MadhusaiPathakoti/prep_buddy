import { useState } from 'react'
import { Link } from 'react-router-dom'
import { topicById } from '../../data/englishSubject'
import type { Round } from '../../lib/englishSubject/game'
import { buildVerbGame, PLAYABLE, recordVerbGame, VERB_GAME_ID, VERB_TOPIC, verbStore, type VerbMode } from '../../lib/englishSubject/verbGame'
import { pillClass } from '../../lib/grammarUi'
import GamePlay from './GamePlay'
import { BASE, card, primaryBtn, quiet } from './shared'

const COUNTS = [10, 15, 20]
const MODES: { id: VerbMode; label: string; note: string }[] = [
  { id: 'judge', label: 'Correct or wrong', note: 'Read the sentence and decide if its verb form is right.' },
  { id: 'fill', label: 'Choose the form', note: 'The verb is missing. Pick its right form.' },
  { id: 'forms', label: 'Three forms', note: 'Pick the right set, such as fly – flew – flown.' },
  { id: 'mixed', label: 'Mixed', note: 'All three kinds in one game.' },
]
const GROUPS = topicById(VERB_TOPIC)?.rules ?? []
const label = 'font-semibold text-slate-800 dark:text-slate-200'

export default function VerbGame() {
  const [mode, setMode] = useState<VerbMode>('judge')
  /** Empty means every group. */
  const [groups, setGroups] = useState<string[]>([])
  const [onlyLearnt, setOnlyLearnt] = useState(false)
  const [learned] = useState(() => verbStore.getProgress().learned)
  const [count, setCount] = useState(10)
  const [timed, setTimed] = useState(true)
  const [rounds, setRounds] = useState<Round[] | null>(null)
  const [gameNo, setGameNo] = useState(0)

  const anyLearnt = PLAYABLE.some((v) => learned[v.id])
  const pool = PLAYABLE.filter((v) => (!groups.length || groups.includes(v.group)) && (!onlyLearnt || learned[v.id]))

  function start() {
    setRounds(buildVerbGame(pool, mode, count))
    setGameNo((n) => n + 1)
    window.scrollTo(0, 0)
  }

  if (rounds) return <GamePlay key={gameNo} rounds={rounds} timed={timed} gameId={VERB_GAME_ID} groupBy="rule" onFinish={recordVerbGame} onAgain={start} onExit={() => setRounds(null)} />

  const toggle = (id: string) => setGroups((g) => (g.includes(id) ? g.filter((x) => x !== id) : [...g, id]))
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link to={`${BASE}/${VERB_TOPIC}`} className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
        ← Verb Forms
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Verb forms game</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">
        You have three lives, and right answers in a row and quick answers earn more points. Verbs you missed last time come first.{' '}
        <Link to={`${BASE}/${VERB_TOPIC}/list`} className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
          See the list of verbs
        </Link>
      </p>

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
          <h2 className={label}>Verb groups</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" aria-pressed={!groups.length} onClick={() => setGroups([])} className={pillClass(!groups.length)}>
              All groups
            </button>
            {GROUPS.map((g) => (
              <button key={g.id} type="button" aria-pressed={groups.includes(g.id)} onClick={() => toggle(g.id)} className={pillClass(groups.includes(g.id))}>
                {g.title}
              </button>
            ))}
          </div>
        </div>
        {anyLearnt && (
          <div>
            <h2 className={label}>Verbs</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" aria-pressed={!onlyLearnt} onClick={() => setOnlyLearnt(false)} className={pillClass(!onlyLearnt)}>
                All verbs
              </button>
              <button type="button" aria-pressed={onlyLearnt} onClick={() => setOnlyLearnt(true)} className={pillClass(onlyLearnt)}>
                Only learnt verbs
              </button>
            </div>
          </div>
        )}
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
        <button type="button" onClick={start} disabled={!pool.length} className={`w-full ${primaryBtn}`}>
          Start game
        </button>
        {!pool.length && <p className={quiet}>No learnt verbs in these groups yet.</p>}
      </section>
    </div>
  )
}
