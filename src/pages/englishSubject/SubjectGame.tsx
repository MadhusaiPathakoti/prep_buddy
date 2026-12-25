import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { topicById, TOPICS } from '../../data/englishSubject'
import { buildFromPractised, buildFromTopics, type Mode, type Round } from '../../lib/englishSubject/game'
import { GAME_ID, learntTopics, loadRecords, practised, type Practised } from '../../lib/englishSubject/progress'
import { pillClass } from '../../lib/grammarUi'
import GamePlay from './GamePlay'
import { BASE, card, heading, primaryBtn, quiet } from './shared'

type Source = 'learnt' | 'practised'
const COUNTS = [10, 15, 20]
const MODES: { id: Mode; label: string; note: string }[] = [
  { id: 'mixed', label: 'Mixed', note: 'Exam questions with quick sentence rounds in between.' },
  { id: 'quick', label: 'Quick sentences', note: 'Correct or incorrect, and tap the wrong word. Grammar chapters only.' },
  { id: 'exam', label: 'Exam questions', note: 'Error detection, improvement, fillers and passages only.' },
]

/** Leaves out questions of lessons that have their own section. */
const ofChapters = (list: Practised[]) => list.filter((p) => TOPICS.some((t) => t.id === p.topicId))

export default function SubjectGame() {
  const [params] = useSearchParams()
  const [learntIds] = useState(() => {
    const learnt = learntTopics()
    return TOPICS.filter((t) => learnt[t.id]).map((t) => t.id)
  })
  const [records, setRecords] = useState(loadRecords)
  const done = ofChapters(practised(records))
  const wanted = params.get('topic')
  const [source, setSource] = useState<Source>(learntIds.length ? 'learnt' : 'practised')
  const [chosen, setChosen] = useState<string[]>(() => (wanted && learntIds.includes(wanted) ? [wanted] : learntIds))
  const [mode, setMode] = useState<Mode>('mixed')
  const [count, setCount] = useState(10)
  const [timed, setTimed] = useState(true)
  const [rounds, setRounds] = useState<Round[] | null>(null)
  const [gameNo, setGameNo] = useState(0)
  const [message, setMessage] = useState('')

  function start() {
    const fresh = loadRecords()
    setRecords(fresh)
    const next = source === 'learnt' ? buildFromTopics(chosen, mode, count, fresh) : buildFromPractised(ofChapters(practised(fresh)), count)
    if (!next.length) {
      setMessage(source === 'learnt' && chosen.length ? 'Quick sentences need a grammar chapter. Choose one, or change the kind of rounds.' : 'Choose at least one chapter.')
      return
    }
    setMessage('')
    setRounds(next)
    setGameNo((n) => n + 1)
    window.scrollTo(0, 0)
  }

  if (rounds) return <GamePlay key={gameNo} rounds={rounds} timed={timed} gameId={GAME_ID} onAgain={start} onExit={() => setRounds(null)} />

  const toggle = (id: string) => setChosen((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]))
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link to={BASE} className="text-sm text-slate-400 hover:text-slate-600 dark:text-slate-500">
        ← Learn English
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Revision game</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">Three lives. Right answers in a row and quick answers earn more points. Questions you missed before come first.</p>

      {learntIds.length === 0 && done.length === 0 ? (
        <section className={`mt-6 ${card}`}>
          <h2 className={heading}>Nothing to revise yet</h2>
          <p className={`mt-1 ${quiet}`}>Mark a chapter as learnt, or practise a few questions, and they appear here.</p>
          <Link to={BASE} className={`mt-4 inline-block ${primaryBtn}`}>
            Choose a chapter
          </Link>
        </section>
      ) : (
        <section className={`mt-6 space-y-6 ${card}`}>
          <div>
            <h2 className="font-semibold text-slate-800 dark:text-slate-200">Revise from</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {learntIds.length > 0 && (
                <button type="button" aria-pressed={source === 'learnt'} onClick={() => setSource('learnt')} className={pillClass(source === 'learnt')}>
                  Learnt chapters ({learntIds.length})
                </button>
              )}
              {done.length > 0 && (
                <button type="button" aria-pressed={source === 'practised'} onClick={() => setSource('practised')} className={pillClass(source === 'practised')}>
                  Practised questions ({done.length})
                </button>
              )}
            </div>
          </div>
          {source === 'learnt' && (
            <>
              <div>
                <h2 className="font-semibold text-slate-800 dark:text-slate-200">Chapters</h2>
                <div className="mt-2 flex flex-wrap gap-2">
                  {learntIds.map((id) => (
                    <button key={id} type="button" aria-pressed={chosen.includes(id)} onClick={() => toggle(id)} className={pillClass(chosen.includes(id))}>
                      {topicById(id)?.title}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <h2 className="font-semibold text-slate-800 dark:text-slate-200">Kind of rounds</h2>
                <div className="mt-2 flex flex-wrap gap-2">
                  {MODES.map((m) => (
                    <button key={m.id} type="button" aria-pressed={mode === m.id} onClick={() => setMode(m.id)} className={pillClass(mode === m.id)}>
                      {m.label}
                    </button>
                  ))}
                </div>
                <p className={`mt-2 ${quiet}`}>{MODES.find((m) => m.id === mode)?.note}</p>
              </div>
            </>
          )}
          <div className="flex flex-wrap gap-x-10 gap-y-6">
            <div>
              <h2 className="font-semibold text-slate-800 dark:text-slate-200">Rounds</h2>
              <div className="mt-2 flex gap-2">
                {COUNTS.map((c) => (
                  <button key={c} type="button" aria-pressed={count === c} onClick={() => setCount(c)} className={pillClass(count === c)}>
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <h2 className="font-semibold text-slate-800 dark:text-slate-200">Timer</h2>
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
          {message && (
            <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">
              {message}
            </p>
          )}
          <button type="button" onClick={start} className={`w-full ${primaryBtn}`}>
            Start game
          </button>
        </section>
      )}
    </div>
  )
}
