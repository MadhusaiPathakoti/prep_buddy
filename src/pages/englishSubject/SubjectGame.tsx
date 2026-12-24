import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { topicById, TOPICS } from '../../data/englishSubject'
import { buildFromPractised, buildFromTopics, LIVES, pointsFor, secondsFor, type Mode, type Round } from '../../lib/englishSubject/game'
import { GAME_ID, learntTopics, loadRecords, practised, recordAnswer } from '../../lib/englishSubject/progress'
import { pillClass } from '../../lib/grammarUi'
import { addSession } from '../../lib/storage'
import { BASE, card, greyBtn, heading, PairCard, primaryBtn, QuestionView, quiet } from './shared'

type Source = 'learnt' | 'practised'
const COUNTS = [10, 15, 20]
const MODES: { id: Mode; label: string; note: string }[] = [
  { id: 'mixed', label: 'Mixed', note: 'Exam questions with quick sentence rounds in between.' },
  { id: 'quick', label: 'Quick sentences', note: 'Correct or incorrect, and tap the wrong word. Grammar chapters only.' },
  { id: 'exam', label: 'Exam questions', note: 'Error detection, improvement, fillers and passages only.' },
]

export default function SubjectGame() {
  const [params] = useSearchParams()
  const [learntIds] = useState(() => {
    const learnt = learntTopics()
    return TOPICS.filter((t) => learnt[t.id]).map((t) => t.id)
  })
  const [records, setRecords] = useState(loadRecords)
  const done = practised(records)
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
    const next = source === 'learnt' ? buildFromTopics(chosen, mode, count, fresh) : buildFromPractised(practised(fresh), count)
    if (!next.length) {
      setMessage(source === 'learnt' && chosen.length ? 'Quick sentences need a grammar chapter. Choose one, or change the kind of rounds.' : 'Choose at least one chapter.')
      return
    }
    setMessage('')
    setRounds(next)
    setGameNo((n) => n + 1)
    window.scrollTo(0, 0)
  }

  if (rounds) return <Play key={gameNo} rounds={rounds} timed={timed} onAgain={start} onExit={() => setRounds(null)} />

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

/** What the player did in the current round; choice -1 means the time ran out. */
interface Answer {
  choice: number
  ok: boolean
  points: number
}

function Play({ rounds, timed, onAgain, onExit }: { rounds: Round[]; timed: boolean; onAgain: () => void; onExit: () => void }) {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Answer[]>([])
  const [over, setOver] = useState(false)
  const [startedAt] = useState(() => Date.now())
  const round = rounds[index]
  const total = secondsFor(round)
  const [left, setLeft] = useState(total)
  const answer = answers[index]
  const lost = answers.filter((a) => !a.ok).length
  const score = answers.reduce((n, a) => n + a.points, 0)
  let streak = 0
  for (let i = answers.length - 1; i >= 0 && answers[i].ok; i--) streak++

  const respond = useCallback(
    (choice: number, ok: boolean) => {
      if (answers[index]) return
      const points = ok ? pointsFor(streak, timed ? left : 0, timed ? total : 0) : 0
      setAnswers([...answers, { choice, ok, points }])
      if (round.kind === 'exam') recordAnswer(round.item.q, round.topicId, ok)
    },
    [answers, index, left, round, streak, timed, total],
  )

  useEffect(() => {
    if (!timed || answer || over) return
    const timer = setTimeout(() => (left <= 1 ? respond(-1, false) : setLeft(left - 1)), 1000)
    return () => clearTimeout(timer)
  }, [timed, answer, over, left, respond])

  function next() {
    if (lost >= LIVES || index === rounds.length - 1) {
      const correct = answers.filter((a) => a.ok).length
      addSession(GAME_ID, { date: new Date().toISOString(), correct, wrongAttempts: lost, skipped: 0, total: answers.length, timeMs: Date.now() - startedAt })
      setOver(true)
    } else {
      setLeft(secondsFor(rounds[index + 1]))
      setIndex(index + 1)
    }
    window.scrollTo(0, 0)
  }

  if (over) return <Result rounds={rounds.slice(0, answers.length)} answers={answers} score={score} outOfLives={lost >= LIVES} onAgain={onAgain} onExit={onExit} />

  const topic = topicById(round.topicId)
  const ruleTitle = round.kind === 'exam' ? undefined : topic?.rules.find((r) => r.id === round.ruleId)?.title
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="flex items-center justify-between gap-3 text-sm font-semibold text-slate-600 dark:text-slate-300">
        <button type="button" onClick={onExit} className="font-normal text-slate-400 hover:text-slate-600 dark:text-slate-500">
          ← Quit
        </button>
        <span aria-label={`${LIVES - lost} lives left`}>{'❤️'.repeat(LIVES - lost) + '🤍'.repeat(lost)}</span>
        <span>
          {score} points{streak >= 2 && ` · 🔥 ${streak}`}
        </span>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
        <div className={`h-full transition-all ${timed && !answer && left <= 5 ? 'bg-rose-500' : 'bg-indigo-500'}`} style={{ width: `${timed ? (left / total) * 100 : (index / rounds.length) * 100}%` }} />
      </div>
      <div className={`mt-2 flex justify-between ${quiet}`}>
        <span>
          Round {index + 1} of {rounds.length} · {topic?.title}
        </span>
        {timed && <span className="tabular-nums">{left}s</span>}
      </div>

      <section className={`mt-4 ${card}`}>
        <RoundView round={round} answer={answer} onAnswer={respond} />
        {answer && (
          <div className="mt-5" aria-live="polite">
            <p className={`font-bold ${answer.ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
              {answer.ok ? `Correct · +${answer.points}` : answer.choice === -1 ? 'Time is up' : 'Not quite'}
              {!answer.ok && lost >= LIVES && ' · No lives left'}
            </p>
            {round.kind === 'exam' ? (
              <p className="mt-1 leading-relaxed text-slate-700 dark:text-slate-300">{round.item.q.why}</p>
            ) : (
              <>
                <div className="mt-2">
                  <PairCard pair={round.pair} />
                </div>
                {ruleTitle && <p className={`mt-2 ${quiet}`}>Rule: {ruleTitle}</p>}
              </>
            )}
            <button type="button" onClick={next} className={`mt-4 w-full ${primaryBtn}`} autoFocus>
              {lost >= LIVES || index === rounds.length - 1 ? 'See result' : 'Next round'}
            </button>
          </div>
        )}
      </section>
    </div>
  )
}

function RoundView({ round, answer, onAnswer }: { round: Round; answer?: Answer; onAnswer: (choice: number, ok: boolean) => void }) {
  if (round.kind === 'exam') {
    const { item } = round
    return <QuestionView item={item} picked={answer ? answer.choice : null} onPick={(i) => onAnswer(i, i === item.answer)} />
  }
  if (round.kind === 'judge') {
    return (
      <div>
        <p className={`font-semibold ${quiet}`}>Is this sentence correct?</p>
        <p className="mt-3 text-xl leading-relaxed text-slate-900 dark:text-slate-100">{round.sentence}</p>
        {!answer && (
          <div className="mt-5 grid grid-cols-2 gap-3">
            <button type="button" onClick={() => onAnswer(1, round.isRight)} className="rounded-xl bg-emerald-600 px-4 py-3 font-semibold text-white transition hover:bg-emerald-500">
              ✓ Correct
            </button>
            <button type="button" onClick={() => onAnswer(0, !round.isRight)} className="rounded-xl bg-rose-600 px-4 py-3 font-semibold text-white transition hover:bg-rose-500">
              ✗ Incorrect
            </button>
          </div>
        )}
      </div>
    )
  }
  return (
    <div>
      <p className={`font-semibold ${quiet}`}>This sentence has a mistake. Tap the wrong word.</p>
      <div className="mt-3 flex flex-wrap gap-1.5 text-xl">
        {round.words.map((w, i) => (
          <button
            key={i}
            type="button"
            disabled={!!answer}
            onClick={() => onAnswer(i, w.changed)}
            className={[
              'rounded-lg px-2 py-1 text-slate-900 transition dark:text-slate-100',
              !answer ? 'bg-slate-100 hover:bg-indigo-100 dark:bg-slate-700 dark:hover:bg-indigo-500/30' : w.changed ? 'bg-emerald-200 dark:bg-emerald-500/40' : i === answer.choice ? 'bg-rose-200 dark:bg-rose-500/40' : 'bg-slate-50 dark:bg-slate-700/50',
            ].join(' ')}
          >
            {w.word}
          </button>
        ))}
      </div>
    </div>
  )
}

function Result({ rounds, answers, score, outOfLives, onAgain, onExit }: { rounds: Round[]; answers: Answer[]; score: number; outOfLives: boolean; onAgain: () => void; onExit: () => void }) {
  const right = answers.filter((a) => a.ok).length
  const byTopic = new Map<string, { right: number; total: number }>()
  rounds.forEach((r, i) => {
    const s = byTopic.get(r.topicId) ?? { right: 0, total: 0 }
    byTopic.set(r.topicId, { right: s.right + Number(answers[i].ok), total: s.total + 1 })
  })
  const missed = rounds.filter((_, i) => !answers[i].ok)
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <section className={`text-center ${card}`}>
        <p className={quiet}>{outOfLives ? 'Out of lives' : 'Game complete'}</p>
        <p className="mt-1 text-5xl font-extrabold text-slate-900 dark:text-slate-100">{score}</p>
        <p className="mt-1 text-slate-600 dark:text-slate-400">
          points, with {right} of {rounds.length} right
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={onAgain} className={primaryBtn}>
            Play again
          </button>
          <button type="button" onClick={onExit} className={greyBtn}>
            Change settings
          </button>
          <Link to={BASE} className={greyBtn}>
            All chapters
          </Link>
        </div>
      </section>
      <section className={`mt-6 ${card}`}>
        <h2 className={heading}>By chapter</h2>
        <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-700">
          {[...byTopic].map(([id, s]) => (
            <li key={id} className="flex items-center justify-between gap-3 py-2.5">
              <Link to={`${BASE}/${id}`} className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
                {topicById(id)?.title}
              </Link>
              <span className={quiet}>
                {s.right} of {s.total} right
              </span>
            </li>
          ))}
        </ul>
      </section>
      {missed.length > 0 && (
        <>
          <h2 className={`mt-8 ${heading}`}>Look at these again</h2>
          <div className="mt-3 space-y-4">
            {missed.map((r) =>
              r.kind === 'exam' ? (
                <section key={r.id} className={card}>
                  <QuestionView item={r.item} picked={null} revealed onPick={() => {}} />
                  <p className="mt-3 text-slate-700 dark:text-slate-300">{r.item.q.why}</p>
                </section>
              ) : (
                <PairCard key={r.id} pair={r.pair} />
              ),
            )}
          </div>
        </>
      )}
    </div>
  )
}
